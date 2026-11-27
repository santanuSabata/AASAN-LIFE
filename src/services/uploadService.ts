import { auth } from '../firebase';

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

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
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

export function isSafeMediaUrl(raw?: string | null): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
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

export async function uploadAdminMediaFile(
  file: File,
  kind: UploadMediaKind,
  onProgress?: (percent: number) => void
): Promise<UploadMediaResult> {
  const maxBytes =
    kind === 'image' ? MAX_IMAGE_BYTES : kind === 'pdf' ? MAX_PDF_BYTES : MAX_VIDEO_BYTES;
  if (file.size === 0) {
    throw new Error('The selected file is empty.');
  }
  if (file.size > maxBytes) {
    throw new Error(
      kind === 'image'
        ? `Image must be smaller than 10 MB (selected file is ${formatFileSize(file.size)}).`
        : kind === 'pdf'
          ? `PDF must be smaller than 100 MB (selected file is ${formatFileSize(file.size)}).`
          : `Video must be smaller than 50 MB (selected file is ${formatFileSize(file.size)}).`
    );
  }

  const allowedTypes =
    kind === 'image'
      ? ACCEPTED_IMAGE_TYPES
      : kind === 'pdf'
        ? ACCEPTED_PDF_TYPES
        : ACCEPTED_VIDEO_TYPES;
  if (file.type && !allowedTypes.includes(file.type.toLowerCase())) {
    throw new Error(
      kind === 'image'
        ? 'Please select a JPG, PNG, WebP, or GIF image.'
        : kind === 'pdf'
          ? 'Please select a valid PDF document (.pdf).'
          : 'Please select an MP4, WebM, MOV, or Ogg video file.'
    );
  }

  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in as an administrator before uploading files.');
  }

  const idToken = await user.getIdToken();

  return new Promise<UploadMediaResult>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/upload', true);
    xhr.setRequestHeader('Authorization', `Bearer ${idToken}`);
    xhr.setRequestHeader('X-Upload-Kind', kind);
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading file. Please try again.'));
    };

    xhr.onload = () => {
      let parsed: { error?: string } & Partial<UploadMediaResult> = {};
      try {
        parsed = JSON.parse(xhr.responseText || '{}');
      } catch {
        parsed = {};
      }

      if (xhr.status >= 200 && xhr.status < 300 && typeof parsed.url === 'string') {
        if (onProgress) onProgress(100);
        resolve({
          url: parsed.url,
          filename: parsed.filename || file.name,
          size: parsed.size || file.size,
          mimeType: parsed.mimeType || file.type,
        });
        return;
      }

      reject(
        new Error(
          parsed.error || `Upload failed with status ${xhr.status}. Please try again.`
        )
      );
    };

    xhr.send(file);
  });
}
