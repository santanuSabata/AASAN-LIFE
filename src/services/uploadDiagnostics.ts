export type UploadErrorStage =
  | 'validation'
  | 'auth'
  | 'magic-bytes'
  | 'firestore-metadata'
  | 'firestore-chunk'
  | 'http-network'
  | 'http-abort'
  | 'http-timeout'
  | 'http-status'
  | 'http-html-fallback'
  | 'http-parse'
  | 'http-200-error-payload'
  | 'http-missing-url'
  | 'unknown';

export type UploadTransport = 'client-precheck' | 'firestore' | 'http-xhr';

export interface UploadErrorDetails {
  stage: UploadErrorStage;
  transport: UploadTransport;
  timestamp: string;
  durationMs?: number;
  kind: 'image' | 'video' | 'pdf';
  fileName: string;
  fileSize: number;
  fileType: string;
  endpoint?: string;
  requestMethod?: string;
  responseUrl?: string;
  redirected?: boolean;
  status?: number;
  statusText?: string;
  readyState?: number;
  contentType?: string;
  responseHeaders?: Record<string, string>;
  responseBodyLength?: number;
  responseBodySnippet?: string;
  parseError?: string;
  parsedResponseKeys?: string[];
  parsedResponseJson?: Record<string, unknown>;
  magicBytesHex?: string;
  firebaseCode?: string;
  firestorePath?: string;
  chunkIndex?: number;
  totalChunks?: number;
  rawErrorMessage?: string;
}

export class UploadDiagnosticError extends Error {
  readonly details: UploadErrorDetails;
  readonly userMessage: string;

  constructor(userMessage: string, details: UploadErrorDetails) {
    super(userMessage);
    this.name = 'UploadDiagnosticError';
    this.userMessage = userMessage;
    this.details = details;
  }
}

export function isUploadDiagnosticError(err: unknown): err is UploadDiagnosticError {
  return err instanceof UploadDiagnosticError;
}

const REDACTED_HEADERS = new Set(['set-cookie', 'cookie', 'authorization', 'x-firebase-auth']);

export function parseSafeResponseHeaders(rawHeaderString: string): Record<string, string> {
  const headers: Record<string, string> = {};
  if (!rawHeaderString) return headers;

  const lines = rawHeaderString.trim().split(/[\r\n]+/);
  for (const line of lines) {
    const colonIdx = line.indexOf(':');
    if (colonIdx <= 0) continue;
    const key = line.slice(0, colonIdx).trim().toLowerCase();
    if (!key || REDACTED_HEADERS.has(key)) continue;
    headers[key] = line.slice(colonIdx + 1).trim();
  }
  return headers;
}

export function createResponseBodySnippet(body: string, maxChars = 600): string {
  if (!body) return '<empty response body>';
  if (body.length <= maxChars) return body;
  const remaining = body.length - maxChars;
  return `${body.slice(0, maxChars)}… [truncated ${remaining} chars]`;
}

export function extractMagicBytesHex(bytes: Uint8Array, maxBytes = 16): string {
  const len = Math.min(bytes.length, maxBytes);
  const parts: string[] = [];
  for (let i = 0; i < len; i++) {
    parts.push(bytes[i].toString(16).padStart(2, '0'));
  }
  return parts.join(' ');
}

export function extractFirebaseErrorCode(err: unknown): string | undefined {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = (err as { code?: unknown }).code;
    if (typeof code === 'string' && code.trim()) return code.trim();
  }
  return undefined;
}

export function logAndCreateUploadError(
  userMessage: string,
  partialDetails: Omit<UploadErrorDetails, 'timestamp'>
): UploadDiagnosticError {
  const details: UploadErrorDetails = {
    ...partialDetails,
    timestamp: new Date().toISOString(),
  };

  if (typeof console !== 'undefined') {
    const label = `[MediaUpload] Failed at stage="${details.stage}" (transport=${details.transport}${
      typeof details.status === 'number' ? `, status=${details.status}` : ''
    })`;

    if (typeof console.groupCollapsed === 'function') {
      console.groupCollapsed(label);
      console.error('Message:', userMessage);
      if (details.status === 200) {
        console.warn(
          'HTTP 200 failure analysis — server responded with 200 OK but indicated an error or invalid upload payload:',
          {
            endpoint: details.endpoint,
            responseUrl: details.responseUrl,
            redirected: details.redirected,
            contentType: details.contentType,
            parseError: details.parseError,
            parsedResponseKeys: details.parsedResponseKeys,
            responseBodyLength: details.responseBodyLength,
            responseBodySnippet: details.responseBodySnippet,
          }
        );
        if (details.parsedResponseJson) {
          console.error('[MediaUpload] Full HTTP 200 response JSON:', details.parsedResponseJson);
        }
      }
      console.error('Diagnostics:', details);
      console.groupEnd();
    } else {
      console.error(label, { userMessage, details });
      if (details.status === 200 && details.parsedResponseJson) {
        console.error('[MediaUpload] Full HTTP 200 response JSON:', details.parsedResponseJson);
      }
    }
  }

  return new UploadDiagnosticError(userMessage, details);
}

export function formatUploadDiagnostics(message: string, details: UploadErrorDetails): string {
  return JSON.stringify(
    {
      message,
      ...details,
    },
    null,
    2
  );
}
