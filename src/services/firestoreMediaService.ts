import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  extractFirebaseErrorCode,
  extractMagicBytesHex,
  isUploadDiagnosticError,
  logAndCreateUploadError,
} from './uploadDiagnostics';

export type FirestoreMediaKind = 'image' | 'video' | 'pdf';

export interface FirestoreUploadResult {
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

export const CMS_MEDIA_PREFIX = '/cms-media/';
// 25 MB cap for Firestore chunked storage (56 chunks of 450 KB binary / 600 KB base64)
export const MAX_FIRESTORE_MEDIA_BYTES = 25 * 1024 * 1024;

// Must be divisible by 3 so each chunk encodes cleanly to 600,000 base64 chars (< 750,000 rule limit)
const CHUNK_BINARY_BYTES = 450_000;
const IMAGE_OPTIMIZE_THRESHOLD_BYTES = 400_000;
const MAX_IMAGE_DIMENSION = 1600;
const MEDIA_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

const ALLOWED_MIME_BY_KIND: Record<FirestoreMediaKind, readonly string[]> = {
  image: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  video: ['video/mp4', 'video/webm', 'video/quicktime', 'video/ogg'],
  pdf: ['application/pdf'],
};

const ALL_ALLOWED_MIMES = new Set<string>([
  ...ALLOWED_MIME_BY_KIND.image,
  ...ALLOWED_MIME_BY_KIND.video,
  ...ALLOWED_MIME_BY_KIND.pdf,
]);

// Runtime caches & trusted Blob URL registry
const resolvedUrlCache = new Map<string, string>(); // '/cms-media/<id>' -> 'blob:...'
const blobToMediaUrlMap = new Map<string, string>(); // 'blob:...' -> '/cms-media/<id>'
const trustedBlobUrls = new Set<string>();
const inflightResolutions = new Map<string, Promise<string>>();
const failedMediaUrls = new Set<string>();
const cacheListeners = new Set<() => void>();

function notifyCacheListeners(): void {
  cacheListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // Ignore individual subscriber errors
    }
  });
}

function registerResolvedBlob(mediaUrl: string, blob: Blob): string {
  const existing = resolvedUrlCache.get(mediaUrl);
  if (existing) {
    return existing;
  }
  const blobUrl = URL.createObjectURL(blob);
  resolvedUrlCache.set(mediaUrl, blobUrl);
  blobToMediaUrlMap.set(blobUrl, mediaUrl);
  trustedBlobUrls.add(blobUrl);
  failedMediaUrls.delete(mediaUrl);
  notifyCacheListeners();
  return blobUrl;
}

export function isCmsMediaUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith(CMS_MEDIA_PREFIX)) return false;
  const mediaId = trimmed.slice(CMS_MEDIA_PREFIX.length);
  return MEDIA_ID_REGEX.test(mediaId);
}

export function extractCmsMediaId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed.startsWith(CMS_MEDIA_PREFIX)) return null;
  const mediaId = trimmed.slice(CMS_MEDIA_PREFIX.length);
  return MEDIA_ID_REGEX.test(mediaId) ? mediaId : null;
}

export function isTrustedCmsBlobUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  return trustedBlobUrls.has(url.trim());
}

/**
 * Maps any trusted in-memory blob: URL minted by this service back to its canonical
 * '/cms-media/<mediaId>' reference so blob URLs are never persisted into Firestore.
 */
export function unresolveCmsMediaUrl(value: string): string {
  const mapped = blobToMediaUrlMap.get(value.trim());
  return mapped || value;
}

export function getCachedResolvedMediaUrl(url: string): string | null {
  return resolvedUrlCache.get(url.trim()) ?? null;
}

function bytesToBase64(bytes: Uint8Array): string {
  const subSliceSize = 0x8000;
  const parts: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += subSliceSize) {
    const slice = bytes.subarray(offset, Math.min(offset + subSliceSize, bytes.length));
    parts.push(String.fromCharCode(...slice));
  }
  return btoa(parts.join(''));
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const len = binary.length;
  const bytes = new Uint8Array(new ArrayBuffer(len));
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function matchesBytes(buf: Uint8Array, offset: number, sig: number[]): boolean {
  if (buf.length < offset + sig.length) return false;
  for (let i = 0; i < sig.length; i++) {
    if (buf[offset + i] !== sig[i]) return false;
  }
  return true;
}

function asciiSlice(buf: Uint8Array, start: number, end: number): string {
  if (buf.length < end) return '';
  let out = '';
  for (let i = start; i < end; i++) {
    out += String.fromCharCode(buf[i]);
  }
  return out;
}

export function detectClientMediaMime(
  bytes: Uint8Array,
  kind: FirestoreMediaKind
): string | null {
  if (kind === 'image') {
    if (matchesBytes(bytes, 0, [0xff, 0xd8, 0xff])) return 'image/jpeg';
    if (matchesBytes(bytes, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
      return 'image/png';
    }
    const gifHeader = asciiSlice(bytes, 0, 6);
    if (gifHeader === 'GIF87a' || gifHeader === 'GIF89a') return 'image/gif';
    if (asciiSlice(bytes, 0, 4) === 'RIFF' && asciiSlice(bytes, 8, 12) === 'WEBP') {
      return 'image/webp';
    }
    return null;
  }

  if (kind === 'pdf') {
    const scanLimit = Math.min(bytes.length, 1024);
    for (let i = 0; i <= scanLimit - 5; i++) {
      if (
        bytes[i] === 0x25 && // %
        bytes[i + 1] === 0x50 && // P
        bytes[i + 2] === 0x44 && // D
        bytes[i + 3] === 0x46 && // F
        bytes[i + 4] === 0x2d // -
      ) {
        return 'application/pdf';
      }
    }
    return null;
  }

  // Video signatures
  if (asciiSlice(bytes, 4, 8) === 'ftyp') {
    const brand = asciiSlice(bytes, 8, 12).trim();
    if (brand === 'qt') return 'video/quicktime';
    return 'video/mp4';
  }
  if (matchesBytes(bytes, 0, [0x1a, 0x45, 0xdf, 0xa3])) return 'video/webm';
  if (asciiSlice(bytes, 0, 4) === 'OggS') return 'video/ogg';
  return null;
}

function generateMediaId(kind: FirestoreMediaKind): string {
  const prefix = kind === 'image' ? 'img' : kind === 'pdf' ? 'pdf' : 'vid';
  const randBytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(randBytes);
  } else {
    for (let i = 0; i < randBytes.length; i++) {
      randBytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(randBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${prefix}_${Date.now()}_${hex}`.slice(0, 64);
}

async function optimizeImageIfLarge(file: File, detectedMime: string): Promise<Blob> {
  // Keep small images and GIFs (which may be animated) untouched
  if (file.size <= IMAGE_OPTIMIZE_THRESHOLD_BYTES || detectedMime === 'image/gif') {
    return file;
  }
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return file;
  }

  const tempUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image decode failed'));
      el.src = tempUrl;
    });

    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight));
    const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
    const targetH = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const targetMime = detectedMime === 'image/png' ? 'image/webp' : 'image/jpeg';
    const candidate = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((blob) => resolve(blob), targetMime, 0.85);
    });

    if (candidate && candidate.size > 0 && candidate.size < file.size) {
      return candidate;
    }
    return file;
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(tempUrl);
  }
}

export async function uploadMediaToFirestore(
  file: File,
  kind: FirestoreMediaKind,
  onProgress?: (percent: number) => void
): Promise<FirestoreUploadResult> {
  const startedAt = Date.now();
  const baseFileInfo = {
    kind,
    fileName: file.name || '(unnamed)',
    fileSize: file.size,
    fileType: file.type || '(empty)',
  };

  const user = auth.currentUser;
  if (!user) {
    throw logAndCreateUploadError(
      'Please sign in as an administrator before uploading files.',
      {
        ...baseFileInfo,
        stage: 'auth',
        transport: 'firestore',
        durationMs: Date.now() - startedAt,
      }
    );
  }
  if (!user.emailVerified) {
    throw logAndCreateUploadError(
      'Administrator email must be verified before uploading files.',
      {
        ...baseFileInfo,
        stage: 'auth',
        transport: 'firestore',
        durationMs: Date.now() - startedAt,
      }
    );
  }

  if (onProgress) onProgress(5);

  const initialBytes = new Uint8Array(await file.arrayBuffer());
  const detectedMime = detectClientMediaMime(initialBytes, kind);
  if (!detectedMime || !ALLOWED_MIME_BY_KIND[kind].includes(detectedMime)) {
    const msg =
      kind === 'image'
        ? 'Unsupported image file. Please select a valid JPG, PNG, WebP, or GIF image.'
        : kind === 'pdf'
          ? 'Invalid PDF file. File signature verification failed.'
          : 'Unsupported video file. Please select a valid MP4, WebM, MOV, or Ogg video.';
    throw logAndCreateUploadError(msg, {
      ...baseFileInfo,
      stage: 'magic-bytes',
      transport: 'firestore',
      magicBytesHex: extractMagicBytesHex(initialBytes),
      durationMs: Date.now() - startedAt,
    });
  }

  let finalBlob: Blob = file;
  let finalMime = detectedMime;

  if (kind === 'image') {
    const optimized = await optimizeImageIfLarge(file, detectedMime);
    if (optimized !== file) {
      const optBytes = new Uint8Array(await optimized.arrayBuffer());
      const optMime = detectClientMediaMime(optBytes, 'image');
      if (optMime && ALLOWED_MIME_BY_KIND.image.includes(optMime)) {
        finalBlob = optimized;
        finalMime = optMime;
      }
    }
  }

  const finalBytes =
    finalBlob === file ? initialBytes : new Uint8Array(await finalBlob.arrayBuffer());

  if (finalBytes.length === 0) {
    throw logAndCreateUploadError('The selected file is empty.', {
      ...baseFileInfo,
      stage: 'validation',
      transport: 'firestore',
      durationMs: Date.now() - startedAt,
    });
  }
  if (finalBytes.length > MAX_FIRESTORE_MEDIA_BYTES) {
    throw logAndCreateUploadError('File exceeds the 25 MB cloud media limit.', {
      ...baseFileInfo,
      stage: 'validation',
      transport: 'firestore',
      durationMs: Date.now() - startedAt,
    });
  }

  const totalChunks = Math.ceil(finalBytes.length / CHUNK_BINARY_BYTES);
  if (totalChunks < 1 || totalChunks > 200) {
    throw logAndCreateUploadError('File is too large for chunked cloud storage.', {
      ...baseFileInfo,
      stage: 'validation',
      transport: 'firestore',
      totalChunks,
      durationMs: Date.now() - startedAt,
    });
  }

  const mediaId = generateMediaId(kind);
  const safeFileName = (file.name || `${mediaId}.${kind}`).trim().slice(0, 180) || mediaId;
  const metaPath = `cms_media/${mediaId}`;

  if (onProgress) onProgress(15);

  // 1. Write parent metadata document first (required by chunk security rules)
  try {
    await setDoc(doc(db, 'cms_media', mediaId), {
      mediaId,
      kind,
      mimeType: finalMime,
      fileName: safeFileName,
      sizeBytes: finalBytes.length,
      chunkCount: totalChunks,
      isPublic: true,
      createdAt: serverTimestamp(),
      createdBy: user.uid,
    });
  } catch (err) {
    const firebaseCode = extractFirebaseErrorCode(err);
    const rawMsg = err instanceof Error ? err.message : String(err);
    let structuredMsg = rawMsg;
    try {
      handleFirestoreError(err, OperationType.WRITE, metaPath);
    } catch (wrapped) {
      structuredMsg = wrapped instanceof Error ? wrapped.message : rawMsg;
    }

    const userMsg =
      firebaseCode === 'permission-denied' || rawMsg.toLowerCase().includes('permission')
        ? 'Administrator permission required to upload media. Please ensure you are signed in with an authorized admin account.'
        : `Unable to start cloud upload (${firebaseCode || 'firestore error'}): ${rawMsg}`;

    throw logAndCreateUploadError(userMsg, {
      ...baseFileInfo,
      stage: 'firestore-metadata',
      transport: 'firestore',
      firestorePath: metaPath,
      firebaseCode,
      totalChunks,
      durationMs: Date.now() - startedAt,
      rawErrorMessage: structuredMsg,
    });
  }

  // 2. Write base64 chunks in small concurrent batches
  const batchSize = 3;
  let completedChunks = 0;

  try {
    for (let start = 0; start < totalChunks; start += batchSize) {
      const end = Math.min(start + batchSize, totalChunks);
      const writes: Promise<void>[] = [];

      for (let i = start; i < end; i++) {
        const byteStart = i * CHUNK_BINARY_BYTES;
        const byteEnd = Math.min(byteStart + CHUNK_BINARY_BYTES, finalBytes.length);
        const chunkData = bytesToBase64(finalBytes.subarray(byteStart, byteEnd));
        const chunkId = `chunk_${i}`;
        const chunkPath = `cms_media/${mediaId}/chunks/${chunkId}`;

        writes.push(
          setDoc(doc(db, 'cms_media', mediaId, 'chunks', chunkId), {
            mediaId,
            chunkIndex: i,
            data: chunkData,
            isPublic: true,
            createdAt: serverTimestamp(),
            createdBy: user.uid,
          })
            .then(() => {
              completedChunks += 1;
              if (onProgress) {
                const pct = Math.min(98, 15 + Math.round((completedChunks / totalChunks) * 83));
                onProgress(pct);
              }
            })
            .catch((err) => {
              const firebaseCode = extractFirebaseErrorCode(err);
              const rawMsg = err instanceof Error ? err.message : String(err);
              let structuredMsg = rawMsg;
              try {
                handleFirestoreError(err, OperationType.WRITE, chunkPath);
              } catch (wrapped) {
                structuredMsg = wrapped instanceof Error ? wrapped.message : rawMsg;
              }

              const userMsg =
                firebaseCode === 'permission-denied' ||
                rawMsg.toLowerCase().includes('permission')
                  ? 'Administrator permission denied while uploading file data. Please sign in again and retry.'
                  : `Upload interrupted on chunk ${i + 1}/${totalChunks} (${firebaseCode || 'firestore error'}): ${rawMsg}`;

              throw logAndCreateUploadError(userMsg, {
                ...baseFileInfo,
                stage: 'firestore-chunk',
                transport: 'firestore',
                firestorePath: chunkPath,
                firebaseCode,
                chunkIndex: i,
                totalChunks,
                durationMs: Date.now() - startedAt,
                rawErrorMessage: structuredMsg,
              });
            })
        );
      }

      await Promise.all(writes);
    }
  } catch (err) {
    if (isUploadDiagnosticError(err)) {
      throw err;
    }
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw logAndCreateUploadError(`Upload interrupted while saving file chunks: ${rawMsg}`, {
      ...baseFileInfo,
      stage: 'firestore-chunk',
      transport: 'firestore',
      firestorePath: `${metaPath}/chunks`,
      firebaseCode: extractFirebaseErrorCode(err),
      totalChunks,
      durationMs: Date.now() - startedAt,
      rawErrorMessage: rawMsg,
    });
  }

  const canonicalUrl = `${CMS_MEDIA_PREFIX}${mediaId}`;
  const readyBlob = new Blob([finalBytes], { type: finalMime });
  registerResolvedBlob(canonicalUrl, readyBlob);

  if (onProgress) onProgress(100);

  return {
    url: canonicalUrl,
    filename: safeFileName,
    size: finalBytes.length,
    mimeType: finalMime,
  };
}

export async function resolveCmsMediaUrl(rawUrl: string): Promise<string> {
  const trimmed = rawUrl.trim();
  const mediaId = extractCmsMediaId(trimmed);
  if (!mediaId) return trimmed;

  const cached = resolvedUrlCache.get(trimmed);
  if (cached) return cached;

  const existingPromise = inflightResolutions.get(trimmed);
  if (existingPromise) return existingPromise;

  const task = (async (): Promise<string> => {
    try {
      const metaSnap = await getDoc(doc(db, 'cms_media', mediaId));
      if (!metaSnap.exists()) {
        failedMediaUrls.add(trimmed);
        notifyCacheListeners();
        return '';
      }
      const meta = metaSnap.data();
      const mimeType =
        typeof meta.mimeType === 'string' && ALL_ALLOWED_MIMES.has(meta.mimeType)
          ? meta.mimeType
          : 'application/octet-stream';

      const chunksQuery = query(
        collection(db, 'cms_media', mediaId, 'chunks'),
        where('isPublic', '==', true)
      );
      const chunksSnap = await getDocs(chunksQuery);
      if (chunksSnap.empty) {
        failedMediaUrls.add(trimmed);
        notifyCacheListeners();
        return '';
      }

      const orderedChunks = chunksSnap.docs
        .map((snap) => snap.data())
        .filter(
          (item): item is { chunkIndex: number; data: string } =>
            typeof item.chunkIndex === 'number' && typeof item.data === 'string'
        )
        .sort((a, b) => a.chunkIndex - b.chunkIndex);

      if (orderedChunks.length === 0) {
        failedMediaUrls.add(trimmed);
        notifyCacheListeners();
        return '';
      }

      const byteParts = orderedChunks.map((chunk) => base64ToBytes(chunk.data));
      const blob = new Blob(byteParts, { type: mimeType });
      return registerResolvedBlob(trimmed, blob);
    } catch (err) {
      console.warn('Unable to resolve CMS media asset:', mediaId, err);
      failedMediaUrls.add(trimmed);
      notifyCacheListeners();
      return '';
    } finally {
      inflightResolutions.delete(trimmed);
    }
  })();

  inflightResolutions.set(trimmed, task);
  return task;
}

/**
 * React hook that resolves a single '/cms-media/<id>' reference into a trusted Blob URL.
 * Non-CMS URLs are returned immediately untouched.
 */
export function useResolvedMediaUrl(rawUrl?: string | null): {
  resolvedUrl: string;
  isLoading: boolean;
  failed: boolean;
} {
  const trimmed = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  const isCmsAsset = isCmsMediaUrl(trimmed);
  const [, setVersion] = useState(0);

  useEffect(() => {
    if (!isCmsAsset) return;

    const handleUpdate = () => setVersion((v) => v + 1);
    cacheListeners.add(handleUpdate);

    if (!resolvedUrlCache.has(trimmed) && !failedMediaUrls.has(trimmed)) {
      void resolveCmsMediaUrl(trimmed);
    }

    return () => {
      cacheListeners.delete(handleUpdate);
    };
  }, [isCmsAsset, trimmed]);

  if (!isCmsAsset) {
    return { resolvedUrl: trimmed, isLoading: false, failed: false };
  }

  const cached = resolvedUrlCache.get(trimmed);
  if (cached) {
    return { resolvedUrl: cached, isLoading: false, failed: false };
  }

  const failed = failedMediaUrls.has(trimmed);
  return {
    resolvedUrl: '',
    isLoading: !failed,
    failed,
  };
}

function collectCmsMediaUrls(value: unknown, out: Set<string>): void {
  if (typeof value === 'string') {
    if (isCmsMediaUrl(value)) {
      out.add(value.trim());
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectCmsMediaUrls(item, out);
    }
    return;
  }
  if (value && typeof value === 'object') {
    for (const v of Object.values(value as Record<string, unknown>)) {
      collectCmsMediaUrls(v, out);
    }
  }
}

function replaceCmsMediaUrls<T>(value: T): T {
  if (typeof value === 'string') {
    if (isCmsMediaUrl(value)) {
      const trimmed = value.trim();
      return (resolvedUrlCache.get(trimmed) ?? '') as unknown as T;
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => replaceCmsMediaUrls(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      result[k] = replaceCmsMediaUrls(v);
    }
    return result as T;
  }
  return value;
}

/**
 * Recursively resolves any '/cms-media/<id>' strings inside a CMS page/section tree
 * to live trusted Blob URLs while keeping the source state untouched.
 */
export function useResolvedCmsValue<T>(value: T): T {
  const [cacheVersion, setCacheVersion] = useState(0);

  const mediaUrls = useMemo(() => {
    const urls = new Set<string>();
    collectCmsMediaUrls(value, urls);
    return Array.from(urls);
  }, [value]);

  const mediaUrlKey = mediaUrls.join('|');

  useEffect(() => {
    if (mediaUrls.length === 0) return;

    const handleUpdate = () => setCacheVersion((v) => v + 1);
    cacheListeners.add(handleUpdate);

    for (const url of mediaUrls) {
      if (!resolvedUrlCache.has(url) && !failedMediaUrls.has(url)) {
        void resolveCmsMediaUrl(url);
      }
    }

    return () => {
      cacheListeners.delete(handleUpdate);
    };
  }, [mediaUrlKey]);

  return useMemo(() => {
    if (mediaUrls.length === 0) return value;
    void cacheVersion;
    return replaceCmsMediaUrls(value);
  }, [value, mediaUrls.length, cacheVersion]);
}
