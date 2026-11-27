import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, type Content } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT || 3000);

const BOOTSTRAPPED_ADMIN_EMAIL = 'sabatasantanu@gmail.com';
const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const MAX_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB
const MAX_PDF_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB
const MAX_JSON_UPLOAD_BODY_BYTES = 16 * 1024 * 1024; // 16 MB (~10 MB binary as base64 + JSON wrapper)
const MAX_UPLOAD_BODY_BYTES = Math.max(
  MAX_IMAGE_UPLOAD_BYTES,
  MAX_VIDEO_UPLOAD_BYTES,
  MAX_PDF_UPLOAD_BYTES
);

const UPLOADS_ROOT = path.resolve(__dirname, 'public', 'uploads');
const CMS_UPLOADS_DIR = path.resolve(UPLOADS_ROOT, 'cms');

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId: string;
}

function loadFirebaseAppletConfig(): FirebaseAppletConfig | null {
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<FirebaseAppletConfig>;
    if (typeof parsed.projectId === 'string' && parsed.projectId.trim()) {
      return {
        projectId: parsed.projectId.trim(),
        firestoreDatabaseId:
          typeof parsed.firestoreDatabaseId === 'string' && parsed.firestoreDatabaseId.trim()
            ? parsed.firestoreDatabaseId.trim()
            : '(default)',
      };
    }
  } catch (err) {
    console.warn('Could not read firebase-applet-config.json:', err);
  }
  return null;
}

const FIREBASE_APPLET_CONFIG = loadFirebaseAppletConfig();

let cachedFirebaseCerts: Record<string, string> = {};
let cachedFirebaseCertsExpiresAt = 0;

async function getFirebasePublicCerts(forceRefresh = false): Promise<Record<string, string>> {
  const now = Date.now();
  if (!forceRefresh && cachedFirebaseCertsExpiresAt > now && Object.keys(cachedFirebaseCerts).length > 0) {
    return cachedFirebaseCerts;
  }

  const response = await fetch(FIREBASE_CERTS_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch Firebase public certificates (${response.status})`);
  }

  const cacheControl = response.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  const certs = (await response.json()) as Record<string, string>;

  cachedFirebaseCerts = certs;
  cachedFirebaseCertsExpiresAt = now + Math.max(60, maxAgeSec) * 1000;
  return certs;
}

interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseUser | null> {
  if (!FIREBASE_APPLET_CONFIG) return null;

  const parts = idToken.split('.');
  if (parts.length !== 3) return null;

  const [headerB64, payloadB64, sigB64] = parts;

  let header: { alg?: string; kid?: string };
  let payload: {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    auth_time?: number;
    email?: string;
    email_verified?: boolean;
  };

  try {
    header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8'));
    payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) {
    return null;
  }

  let certs = await getFirebasePublicCerts(false);
  let certPem = certs[header.kid];
  if (!certPem) {
    certs = await getFirebasePublicCerts(true);
    certPem = certs[header.kid];
  }
  if (!certPem) return null;

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const signatureValid = verifier.verify(certPem, Buffer.from(sigB64, 'base64url'));
  if (!signatureValid) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://securetoken.google.com/${FIREBASE_APPLET_CONFIG.projectId}`;

  if (
    payload.aud !== FIREBASE_APPLET_CONFIG.projectId ||
    payload.iss !== expectedIssuer ||
    typeof payload.sub !== 'string' ||
    !payload.sub.trim() ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec ||
    typeof payload.iat !== 'number' ||
    payload.iat > nowSec + 300 ||
    (typeof payload.auth_time === 'number' && payload.auth_time > nowSec + 300)
  ) {
    return null;
  }

  return {
    uid: payload.sub,
    email: typeof payload.email === 'string' ? payload.email.toLowerCase() : '',
    emailVerified: payload.email_verified === true,
  };
}

async function isAuthorizedCmsAdmin(user: VerifiedFirebaseUser, idToken: string): Promise<boolean> {
  if (!user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  if (!FIREBASE_APPLET_CONFIG) return false;

  try {
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      FIREBASE_APPLET_CONFIG.projectId
    )}/databases/${encodeURIComponent(
      FIREBASE_APPLET_CONFIG.firestoreDatabaseId
    )}/documents/admins/${encodeURIComponent(user.uid)}`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    return res.ok;
  } catch {
    return false;
  }
}

interface DetectedMediaType {
  ext: string;
  mimeType: string;
}

function detectMediaSignature(
  buf: Buffer,
  kind: 'image' | 'video' | 'pdf'
): DetectedMediaType | null {
  if (kind === 'pdf') {
    if (buf.length < 5) return null;
    // PDF signature: %PDF- (25 50 44 46 2D)
    if (
      buf[0] === 0x25 &&
      buf[1] === 0x50 &&
      buf[2] === 0x44 &&
      buf[3] === 0x46 &&
      buf[4] === 0x2d
    ) {
      return { ext: '.pdf', mimeType: 'application/pdf' };
    }
    return null;
  }

  if (buf.length < 12) return null;

  if (kind === 'image') {
    // JPEG: FF D8 FF
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
      return { ext: '.jpg', mimeType: 'image/jpeg' };
    }
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    ) {
      return { ext: '.png', mimeType: 'image/png' };
    }
    // GIF87a / GIF89a
    if (
      buf[0] === 0x47 &&
      buf[1] === 0x49 &&
      buf[2] === 0x46 &&
      buf[3] === 0x38 &&
      (buf[4] === 0x37 || buf[4] === 0x39) &&
      buf[5] === 0x61
    ) {
      return { ext: '.gif', mimeType: 'image/gif' };
    }
    // WebP: RIFF....WEBP
    if (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
      return { ext: '.webp', mimeType: 'image/webp' };
    }
    return null;
  }

  // Video signatures
  // MP4 / QuickTime MOV: ....ftyp
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buf.subarray(8, 12).toString('ascii');
    if (brand === 'qt  ') {
      return { ext: '.mov', mimeType: 'video/quicktime' };
    }
    return { ext: '.mp4', mimeType: 'video/mp4' };
  }
  // WebM / EBML: 1A 45 DF A3
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
    return { ext: '.webm', mimeType: 'video/webm' };
  }
  // Ogg: OggS
  if (buf.subarray(0, 4).toString('ascii') === 'OggS') {
    return { ext: '.ogv', mimeType: 'video/ogg' };
  }

  return null;
}

const AASAN_CHAT_SYSTEM_INSTRUCTION = `You are the official AASAN BIMA EDUCATION Programme & Insurance Learning Advisor.

Your role:
- Help prospective learners (college students, fresh graduates, job seekers, career explorers, and anyone interested in insurance) understand the AASAN BIMA EDUCATION Online Paid Internship Programme and foundational insurance concepts.
- Explain what the programme covers:
  1. Fundamentals of Insurance (principles of insurance, risk protection, insurance terminology, how the industry works)
  2. Life & General Insurance (key differences and core product categories)
  3. Corporate Insurance (Fire, Marine, Engineering, Group Health, and Liability Insurance)
  4. Insurance Operations (processes, documentation, policy structures, and operational activities)
  5. Risk Assessment (how businesses identify, understand, and manage risks)
  6. Professional Skills (communication, customer interaction, research, and industry readiness)
- Confirm that the programme is 100% online and is a paid internship programme open to students, graduates, job seekers, and individuals interested in learning about the insurance industry.

Strict accuracy rules:
- NEVER invent or guess unconfirmed fee amounts, internship duration, stipend/salary figures, job placement guarantees, or certificate guarantees.
- Whenever asked about exact fees, duration, batch dates, stipends, certificates, or placement opportunities, politely clarify that those details are confirmed directly by the AASAN BIMA EDUCATION team and encourage the user to submit an enquiry on the Contact Us page (or via the Apply for Internship form).
- Keep responses concise, structured, accurate, and warm (under 180 words unless the user asks for a detailed explanation of an insurance topic).`;

interface ChatHistoryMessage {
  role: 'user' | 'model';
  text: string;
}

interface ChatRequestBody {
  message?: string;
  history?: ChatHistoryMessage[];
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  fs.mkdirSync(CMS_UPLOADS_DIR, { recursive: true });

  const app = express();

  // Serve uploaded CMS images & videos in both dev and production with Range support
  app.use(
    '/uploads',
    express.static(UPLOADS_ROOT, {
      dotfiles: 'ignore',
      index: false,
      maxAge: '7d',
      setHeaders: (res, filePath) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        if (filePath.toLowerCase().endsWith('.pdf')) {
          res.setHeader('Content-Disposition', 'attachment');
        } else {
          res.setHeader('Content-Disposition', 'inline');
        }
      },
    })
  );

  function extractAdminTokenFromHeaders(req: Request): string {
    const customHeader = req.headers['x-firebase-auth'];
    if (typeof customHeader === 'string' && customHeader.trim()) {
      return customHeader.trim();
    }
    const authHeader = req.headers.authorization || '';
    const bearerMatch = authHeader.match(/^Bearer\s+(.+)$/i);
    return bearerMatch?.[1]?.trim() || '';
  }

  const uploadJsonParser = express.json({ limit: MAX_JSON_UPLOAD_BODY_BYTES });
  const uploadRawParser = express.raw({ type: '*/*', limit: MAX_UPLOAD_BODY_BYTES });

  // Authenticated Admin Media Upload route (supports JSON base64 for images/small files
  // and raw binary up to 100 MB for large videos/PDFs; uses X-Firebase-Auth to avoid
  // reverse-proxy Authorization header collisions)
  app.post(
    '/api/admin/upload',
    async (req: Request, res: Response, next: express.NextFunction) => {
      try {
        res.setHeader('Cache-Control', 'no-store');
        const contentType = String(req.headers['content-type'] || '').toLowerCase();
        const isJsonRequest = contentType.includes('application/json');
        const headerToken = extractAdminTokenFromHeaders(req);

        if (isJsonRequest) {
          const declaredLength = Number(req.headers['content-length']);
          if (Number.isFinite(declaredLength) && declaredLength > MAX_JSON_UPLOAD_BODY_BYTES) {
            res.status(413).json({ error: 'Uploaded file exceeds the 10 MB image size limit.' });
            return;
          }

          // If X-Firebase-Auth is present, verify admin before buffering JSON body;
          // otherwise verify body.idToken right after parsing.
          if (headerToken) {
            const verifiedUser = await verifyFirebaseIdToken(headerToken);
            if (!verifiedUser) {
              res
                .status(401)
                .json({ error: 'Your admin session has expired. Please sign in again.' });
              return;
            }
            const isAdmin = await isAuthorizedCmsAdmin(verifiedUser, headerToken);
            if (!isAdmin) {
              res
                .status(403)
                .json({ error: 'Only authorized administrators can upload media files.' });
              return;
            }
            res.locals.verifiedAdmin = true;
          }

          next();
          return;
        }

        // Raw binary upload path: authenticate and check size BEFORE buffering up to 100 MB
        if (!headerToken) {
          res.status(401).json({ error: 'Authentication required to upload files.' });
          return;
        }

        const verifiedUser = await verifyFirebaseIdToken(headerToken);
        if (!verifiedUser) {
          res.status(401).json({ error: 'Your admin session has expired. Please sign in again.' });
          return;
        }

        const isAdmin = await isAuthorizedCmsAdmin(verifiedUser, headerToken);
        if (!isAdmin) {
          res.status(403).json({ error: 'Only authorized administrators can upload media files.' });
          return;
        }
        res.locals.verifiedAdmin = true;

        const kindHeader = String(req.headers['x-upload-kind'] || '').toLowerCase();
        if (kindHeader !== 'image' && kindHeader !== 'video' && kindHeader !== 'pdf') {
          res.status(400).json({ error: 'Invalid upload kind. Expected image, video, or pdf.' });
          return;
        }

        const declaredLength = Number(req.headers['content-length']);
        const maxAllowedBytes =
          kindHeader === 'image'
            ? MAX_IMAGE_UPLOAD_BYTES
            : kindHeader === 'pdf'
              ? MAX_PDF_UPLOAD_BYTES
              : MAX_VIDEO_UPLOAD_BYTES;
        if (Number.isFinite(declaredLength) && declaredLength > maxAllowedBytes) {
          res.status(413).json({
            error:
              kindHeader === 'image'
                ? 'Image exceeds the 10 MB size limit.'
                : kindHeader === 'pdf'
                  ? 'PDF exceeds the 100 MB size limit.'
                  : 'Video exceeds the 50 MB size limit.',
          });
          return;
        }

        next();
      } catch (err) {
        console.error('Admin upload authentication error:', err);
        res.status(500).json({ error: 'Unable to verify administrator session right now.' });
      }
    },
    (req: Request, res: Response, next: express.NextFunction) => {
      const contentType = String(req.headers['content-type'] || '').toLowerCase();
      if (contentType.includes('application/json')) {
        uploadJsonParser(req, res, next);
      } else {
        uploadRawParser(req, res, next);
      }
    },
    async (req: Request, res: Response) => {
      try {
        const contentType = String(req.headers['content-type'] || '').toLowerCase();
        const isJsonRequest = contentType.includes('application/json');

        let kindHeader = String(req.headers['x-upload-kind'] || '').toLowerCase();
        let buffer: Buffer;

        if (isJsonRequest) {
          const body = (req.body || {}) as {
            idToken?: unknown;
            kind?: unknown;
            dataBase64?: unknown;
          };

          if (!res.locals.verifiedAdmin) {
            const bodyToken = typeof body.idToken === 'string' ? body.idToken.trim() : '';
            if (!bodyToken) {
              res.status(401).json({ error: 'Authentication required to upload files.' });
              return;
            }
            const verifiedUser = await verifyFirebaseIdToken(bodyToken);
            if (!verifiedUser) {
              res
                .status(401)
                .json({ error: 'Your admin session has expired. Please sign in again.' });
              return;
            }
            const isAdmin = await isAuthorizedCmsAdmin(verifiedUser, bodyToken);
            if (!isAdmin) {
              res
                .status(403)
                .json({ error: 'Only authorized administrators can upload media files.' });
              return;
            }
            res.locals.verifiedAdmin = true;
          }

          if (typeof body.kind === 'string' && body.kind.trim()) {
            kindHeader = body.kind.trim().toLowerCase();
          }

          if (typeof body.dataBase64 !== 'string' || !body.dataBase64.trim()) {
            res.status(400).json({ error: 'Uploaded file payload is missing.' });
            return;
          }

          buffer = Buffer.from(body.dataBase64.trim(), 'base64');
        } else {
          if (!res.locals.verifiedAdmin) {
            res.status(401).json({ error: 'Authentication required to upload files.' });
            return;
          }
          buffer = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
        }

        if (kindHeader !== 'image' && kindHeader !== 'video' && kindHeader !== 'pdf') {
          res.status(400).json({ error: 'Invalid upload kind. Expected image, video, or pdf.' });
          return;
        }

        if (buffer.length === 0) {
          res.status(400).json({ error: 'Uploaded file is empty.' });
          return;
        }

        const maxAllowedBytes =
          kindHeader === 'image'
            ? MAX_IMAGE_UPLOAD_BYTES
            : kindHeader === 'pdf'
              ? MAX_PDF_UPLOAD_BYTES
              : MAX_VIDEO_UPLOAD_BYTES;
        if (buffer.length > maxAllowedBytes) {
          res.status(413).json({
            error:
              kindHeader === 'image'
                ? 'Image exceeds the 10 MB size limit.'
                : kindHeader === 'pdf'
                  ? 'PDF exceeds the 100 MB size limit.'
                  : 'Video exceeds the 50 MB size limit.',
          });
          return;
        }

        const detected = detectMediaSignature(buffer, kindHeader);
        if (!detected) {
          res.status(415).json({
            error:
              kindHeader === 'image'
                ? 'Unsupported image format. Please upload a JPG, PNG, WebP, or GIF file.'
                : kindHeader === 'pdf'
                  ? 'Unsupported document format. Please upload a valid PDF file.'
                  : 'Unsupported video format. Please upload an MP4, WebM, MOV, or Ogg file.',
          });
          return;
        }

        const filename = `${kindHeader}-${crypto.randomUUID()}${detected.ext}`;
        const resolvedPath = path.resolve(CMS_UPLOADS_DIR, filename);
        if (!resolvedPath.startsWith(CMS_UPLOADS_DIR + path.sep)) {
          res.status(400).json({ error: 'Invalid upload destination.' });
          return;
        }

        await fs.promises.writeFile(resolvedPath, buffer);

        res.status(201).json({
          url: `/uploads/cms/${filename}`,
          filename,
          size: buffer.length,
          mimeType: detected.mimeType,
        });
      } catch (err) {
        console.error('Admin media upload error:', err);
        res.status(500).json({ error: 'Unable to save the uploaded file right now.' });
      }
    }
  );

  app.use(
    '/api/admin/upload',
    (
      err: { type?: string; status?: number },
      _req: Request,
      res: Response,
      next: express.NextFunction
    ) => {
      if (err?.type === 'entity.too.large' || err?.status === 413) {
        res.status(413).json({ error: 'File exceeds the maximum allowed upload size (100 MB).' });
        return;
      }
      next(err);
    }
  );

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as ChatRequestBody;
      const userMessage = typeof body.message === 'string' ? body.message.trim() : '';

      if (!userMessage) {
        res.status(400).json({ error: 'Please enter a message before sending.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Gemini API key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const rawHistory = Array.isArray(body.history) ? body.history : [];
      const history: Content[] = rawHistory
        .filter(
          (item): item is ChatHistoryMessage =>
            Boolean(item) &&
            (item.role === 'user' || item.role === 'model') &&
            typeof item.text === 'string' &&
            item.text.trim().length > 0
        )
        .slice(-20)
        .map((item) => ({
          role: item.role,
          parts: [{ text: item.text.trim() }],
        }));

      const chat = ai.chats.create({
        model: 'gemini-4-hydrogen',
        history,
        config: {
          systemInstruction: AASAN_CHAT_SYSTEM_INSTRUCTION,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const response = await chat.sendMessage({
        message: userMessage,
      });
      const reply = response.text?.trim();

      if (!reply) {
        res.status(502).json({
          error: 'The advisor could not generate a response right now. Please try asking again.',
        });
        return;
      }

      res.json({ reply });
    } catch (error) {
      console.error('Gemini chat error:', error);
      const rawMessage =
        error instanceof Error ? error.message : 'Unexpected server error while contacting Gemini.';

      if (
        rawMessage.includes('GEMINI_API_KEY') ||
        rawMessage.includes('API_KEY_INVALID') ||
        rawMessage.includes('PERMISSION_DENIED')
      ) {
        res.status(400).json({
          error:
            'Gemini API key is missing or invalid. Please check your key in Settings > Secrets.',
        });
        return;
      }

      if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
        res.status(429).json({
          error: 'Rate limit reached momentarily. Please wait a few seconds and try again.',
        });
        return;
      }

      if (rawMessage.includes('NOT_FOUND') || rawMessage.includes('404')) {
        res.status(502).json({
          error: 'The configured Gemini model could not be found. Please check model settings.',
        });
        return;
      }

      res.status(500).json({
        error: `Unable to reach the AASAN BIMA EDUCATION Advisor right now (${rawMessage.slice(0, 120)}).`,
      });
    }
  });

  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AASAN BIMA EDUCATION server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start AASAN BIMA EDUCATION server:', err);
  process.exit(1);
});
