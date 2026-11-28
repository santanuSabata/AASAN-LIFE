import { auth } from '../firebase';
import {
  isTrustedCmsBlobUrl,
  MAX_FIRESTORE_MEDIA_BYTES,
  uploadMediaToFirestore,
} from './firestoreMediaService';
import {
  createResponseBodySnippet,
  isUploadDiagnosticError,
  logAndCreateUploadError,
  parseSafeResponseHeaders,
} from './uploadDiagnostics';

export type UploadMediaKind = 'image' | 'video' | 'pdf';

export interface UploadMediaResult {
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_PDF_BYTES = 100 * 1024 * 1024; // 100 MB

export const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
];
export const ACCEPTED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/ogg',
];
export const ACCEPTED_PDF_TYPES = ['application/pdf'];

export const IMAGE_ACCEPT_ATTR = '.jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif';
export const VIDEO_ACCEPT_ATTR = '.mp4,.webm,.mov,.ogv,video/mp4,video/webm,video/quicktime,video/ogg';
export const PDF_ACCEPT_ATTR = '.pdf,application/pdf';

const XHR_UPLOAD_TIMEOUT_MS = 120_000;
const UPLOAD_ENDPOINT = '/api/admin/upload';

export function isSafeMediaUrl(raw?: string | null): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (isTrustedCmsBlobUrl(trimmed)) {
    return true;
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Inspects a parsed JSON object (even from an HTTP 200 response) for fields that indicate
 * an application-level or proxy-level error.
 */
function extractJsonErrorContent(payload: Record<string, unknown>): string | null {
  const errField = payload.error;
  if (typeof errField === 'string' && errField.trim().length > 0) {
    return errField.trim();
  }
  if (errField && typeof errField === 'object') {
    const nested = errField as Record<string, unknown>;
    if (typeof nested.message === 'string' && nested.message.trim().length > 0) {
      return nested.message.trim();
    }
    return JSON.stringify(errField);
  }
  if (errField === true) {
    return typeof payload.message === 'string' && payload.message.trim()
      ? payload.message.trim()
      : 'Upload response indicated an error.';
  }

  if (typeof payload.errorMessage === 'string' && payload.errorMessage.trim().length > 0) {
    return payload.errorMessage.trim();
  }

  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    const messages = payload.errors
      .map((item) => {
        if (typeof item === 'string') return item.trim();
        if (item && typeof item === 'object' && 'message' in item) {
          return String((item as { message?: unknown }).message ?? '').trim();
        }
        return JSON.stringify(item);
      })
      .filter(Boolean);
    if (messages.length > 0) {
      return messages.join('; ');
    }
  }

  const statusVal =
    typeof payload.status === 'string' ? payload.status.trim().toLowerCase() : '';
  const explicitlyFailed =
    payload.ok === false ||
    payload.success === false ||
    statusVal === 'error' ||
    statusVal === 'fail' ||
    statusVal === 'failed';

  if (explicitlyFailed) {
    if (typeof payload.message === 'string' && payload.message.trim().length > 0) {
      return payload.message.trim();
    }
    if (typeof payload.detail === 'string' && payload.detail.trim().length > 0) {
      return payload.detail.trim();
    }
    return 'Upload response indicated failure despite HTTP 200 status.';
  }

  return null;
}

export async function uploadAdminMediaFile(
  file: File,
  kind: UploadMediaKind,
  onProgress?: (percent: number) => void
): Promise<UploadMediaResult> {
  const startedAt = Date.now();
  const baseFileInfo = {
    kind,
    fileName: file.name || '(unnamed)',
    fileSize: file.size,
    fileType: file.type || '(empty)',
  };

  const maxBytes =
    kind === 'image' ? MAX_IMAGE_BYTES : kind === 'pdf' ? MAX_PDF_BYTES : MAX_VIDEO_BYTES;
  if (file.size === 0) {
    throw logAndCreateUploadError('The selected file is empty.', {
      ...baseFileInfo,
      stage: 'validation',
      transport: 'client-precheck',
      durationMs: Date.now() - startedAt,
    });
  }
  if (file.size > maxBytes) {
    const msg =
      kind === 'image'
        ? `Image must be smaller than 10 MB (selected file is ${formatFileSize(file.size)}).`
        : kind === 'pdf'
          ? `PDF must be smaller than 100 MB (selected file is ${formatFileSize(file.size)}).`
          : `Video must be smaller than 50 MB (selected file is ${formatFileSize(file.size)}).`;
    throw logAndCreateUploadError(msg, {
      ...baseFileInfo,
      stage: 'validation',
      transport: 'client-precheck',
      durationMs: Date.now() - startedAt,
    });
  }

  const allowedTypes =
    kind === 'image'
      ? ACCEPTED_IMAGE_TYPES
      : kind === 'pdf'
        ? ACCEPTED_PDF_TYPES
        : ACCEPTED_VIDEO_TYPES;
  if (file.type && !allowedTypes.includes(file.type.toLowerCase())) {
    const msg =
      kind === 'image'
        ? 'Please select a JPG, PNG, WebP, or GIF image.'
        : kind === 'pdf'
          ? 'Please select a valid PDF document (.pdf).'
          : 'Please select an MP4, WebM, MOV, or Ogg video file.';
    throw logAndCreateUploadError(msg, {
      ...baseFileInfo,
      stage: 'validation',
      transport: 'client-precheck',
      durationMs: Date.now() - startedAt,
    });
  }

  const user = auth.currentUser;
  if (!user) {
    throw logAndCreateUploadError(
      'Please sign in as an administrator before uploading files.',
      {
        ...baseFileInfo,
        stage: 'auth',
        transport: 'client-precheck',
        durationMs: Date.now() - startedAt,
      }
    );
  }

  // Primary cloud path: store all images (<= 10 MB) and PDFs/videos <= 25 MB directly in Firestore
  // so uploads work reliably across dev previews, shared links, and static deployments.
  if (kind === 'image' || file.size <= MAX_FIRESTORE_MEDIA_BYTES) {
    try {
      return await uploadMediaToFirestore(file, kind, onProgress);
    } catch (err) {
      if (isUploadDiagnosticError(err)) {
        throw err;
      }
      throw logAndCreateUploadError(
        err instanceof Error ? err.message : 'Unable to upload file to cloud storage.',
        {
          ...baseFileInfo,
          stage: 'unknown',
          transport: 'firestore',
          durationMs: Date.now() - startedAt,
          rawErrorMessage: err instanceof Error ? err.message : String(err),
        }
      );
    }
  }

  // Fallback for very large PDFs/videos (> 25 MB up to 100 MB) via the Node upload endpoint
  let idToken: string;
  try {
    idToken = await user.getIdToken();
  } catch (err) {
    throw logAndCreateUploadError(
      'Unable to verify administrator session before uploading. Please sign in again.',
      {
        ...baseFileInfo,
        stage: 'auth',
        transport: 'http-xhr',
        endpoint: UPLOAD_ENDPOINT,
        requestMethod: 'POST',
        durationMs: Date.now() - startedAt,
        rawErrorMessage: err instanceof Error ? err.message : String(err),
      }
    );
  }

  return new Promise<UploadMediaResult>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', UPLOAD_ENDPOINT, true);
    xhr.timeout = XHR_UPLOAD_TIMEOUT_MS;
    xhr.withCredentials = true;
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.setRequestHeader('X-Firebase-Auth', idToken);
    xhr.setRequestHeader('X-Upload-Kind', kind);
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');

    const buildXhrDiagnostics = () => {
      const responseText = typeof xhr.responseText === 'string' ? xhr.responseText : '';
      const contentType = (xhr.getResponseHeader('content-type') || '').trim();
      const responseUrl = xhr.responseURL || '';
      const redirected = Boolean(
        responseUrl && !responseUrl.split('?')[0].endsWith(UPLOAD_ENDPOINT)
      );
      return {
        ...baseFileInfo,
        transport: 'http-xhr' as const,
        endpoint: UPLOAD_ENDPOINT,
        requestMethod: 'POST',
        responseUrl: responseUrl || undefined,
        redirected,
        status: xhr.status,
        statusText: xhr.statusText || undefined,
        readyState: xhr.readyState,
        contentType: contentType || undefined,
        responseHeaders: parseSafeResponseHeaders(xhr.getAllResponseHeaders()),
        responseBodyLength: responseText.length,
        responseBodySnippet: createResponseBodySnippet(responseText),
        durationMs: Date.now() - startedAt,
        responseText,
      };
    };

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onerror = () => {
      const { responseText: _rt, ...diag } = buildXhrDiagnostics();
      reject(
        logAndCreateUploadError(
          'Network error while uploading file. Please check your connection and try again.',
          {
            ...diag,
            stage: 'http-network',
          }
        )
      );
    };

    xhr.ontimeout = () => {
      const { responseText: _rt, ...diag } = buildXhrDiagnostics();
      reject(
        logAndCreateUploadError(
          'Upload timed out before the server responded. Please retry or use a smaller file.',
          {
            ...diag,
            stage: 'http-timeout',
          }
        )
      );
    };

    xhr.onabort = () => {
      const { responseText: _rt, ...diag } = buildXhrDiagnostics();
      reject(
        logAndCreateUploadError('File upload was cancelled before completion.', {
          ...diag,
          stage: 'http-abort',
        })
      );
    };

    xhr.onload = () => {
      const { responseText, ...diag } = buildXhrDiagnostics();
      const lowerContentType = (diag.contentType || '').toLowerCase();
      const looksLikeHtml =
        lowerContentType.includes('text/html') || responseText.trimStart().startsWith('<');

      let parsed: Record<string, unknown> | null = null;
      let parseError: string | undefined;

      if (responseText.trim().length === 0) {
        parseError = 'Response body was empty.';
      } else {
        try {
          const jsonValue: unknown = JSON.parse(responseText);
          if (jsonValue && typeof jsonValue === 'object' && !Array.isArray(jsonValue)) {
            parsed = jsonValue as Record<string, unknown>;
          } else {
            parseError = `Expected JSON object but received ${Array.isArray(jsonValue) ? 'array' : typeof jsonValue}.`;
          }
        } catch (err) {
          parseError = err instanceof Error ? err.message : String(err);
        }
      }

      const parsedResponseKeys = parsed ? Object.keys(parsed) : undefined;
      const detectedJsonError = parsed ? extractJsonErrorContent(parsed) : null;

      // Always log full parsed JSON for HTTP 200 responses to aid troubleshooting
      if (xhr.status === 200) {
        if (parsed) {
          console.info('[MediaUpload] HTTP 200 parsed response JSON:', parsed);
        } else {
          console.error('[MediaUpload] HTTP 200 non-JSON response body:', {
            contentType: diag.contentType,
            responseUrl: diag.responseUrl,
            parseError,
            body: responseText,
          });
        }
      }

      // Check for error content inside an HTTP 2xx JSON response BEFORE treating it as success
      if (xhr.status >= 200 && xhr.status < 300 && parsed && detectedJsonError) {
        reject(
          logAndCreateUploadError(
            `Upload failed despite HTTP ${xhr.status}: ${detectedJsonError}`,
            {
              ...diag,
              stage: 'http-200-error-payload',
              parsedResponseKeys,
              parsedResponseJson: parsed,
            }
          )
        );
        return;
      }

      // Happy path: 2xx with no error indicators and a valid non-empty URL string
      if (
        xhr.status >= 200 &&
        xhr.status < 300 &&
        parsed &&
        typeof parsed.url === 'string' &&
        parsed.url.trim().length > 0
      ) {
        if (onProgress) onProgress(100);
        resolve({
          url: parsed.url,
          filename: typeof parsed.filename === 'string' ? parsed.filename : file.name,
          size: typeof parsed.size === 'number' ? parsed.size : file.size,
          mimeType: typeof parsed.mimeType === 'string' ? parsed.mimeType : file.type,
        });
        return;
      }

      // Granular diagnosis for 2xx (especially HTTP 200) unexpected responses
      if (xhr.status >= 200 && xhr.status < 300) {
        if (looksLikeHtml) {
          reject(
            logAndCreateUploadError(
              'Large files over 25 MB require the live Node upload server, but the server returned an HTML page (HTTP 200). Please compress the file under 25 MB to upload directly to cloud storage.',
              {
                ...diag,
                stage: 'http-html-fallback',
                parseError,
              }
            )
          );
          return;
        }

        if (parseError) {
          reject(
            logAndCreateUploadError(
              `Upload returned HTTP ${xhr.status} with an unreadable response (${diag.contentType || 'unknown type'}). Check technical details or browser console.`,
              {
                ...diag,
                stage: 'http-parse',
                parseError,
              }
            )
          );
          return;
        }

        reject(
          logAndCreateUploadError(
            `Upload returned HTTP ${xhr.status} without a file URL in the JSON payload.`,
            {
              ...diag,
              stage: 'http-missing-url',
              parsedResponseKeys,
              parsedResponseJson: parsed ?? undefined,
            }
          )
        );
        return;
      }

      // Non-2xx HTTP status failure
      reject(
        logAndCreateUploadError(
          detectedJsonError ||
            `Upload failed with HTTP ${xhr.status}${xhr.statusText ? ` ${xhr.statusText}` : ''}. Please try again.`,
          {
            ...diag,
            stage: 'http-status',
            parseError,
            parsedResponseKeys,
            parsedResponseJson: parsed ?? undefined,
          }
        )
      );
    };

    xhr.send(file);
  });
}
