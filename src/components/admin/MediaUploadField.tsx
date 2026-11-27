import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileText,
  Film,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  IMAGE_ACCEPT_ATTR,
  PDF_ACCEPT_ATTR,
  VIDEO_ACCEPT_ATTR,
  isSafeMediaUrl,
  uploadAdminMediaFile,
  type UploadMediaKind,
} from '../../services/uploadService';

interface MediaUploadFieldProps {
  label: string;
  kind: UploadMediaKind;
  value: string;
  placeholder?: string;
  onChange: (nextUrl: string) => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm text-[#0A2055] placeholder:text-slate-400 focus:outline-none focus:border-[#1455D9] focus:ring-2 focus:ring-[#1455D9]/15 transition-all';

function isYouTubeUrl(url: string): boolean {
  return /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)/i.test(url);
}

export const MediaUploadField: React.FC<MediaUploadFieldProps> = ({
  label,
  kind,
  value,
  placeholder,
  onChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);

  const trimmedValue = value.trim();
  const hasSafePreview = isSafeMediaUrl(trimmedValue);

  useEffect(() => {
    setPreviewFailed(false);
  }, [trimmedValue]);

  const handleBrowseClick = () => {
    setErrorMessage(null);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    // Reset input so choosing the same file again triggers onChange
    event.target.value = '';
    if (!selected) return;

    setErrorMessage(null);
    setIsUploading(true);
    setProgress(5);

    try {
      const result = await uploadAdminMediaFile(selected, kind, (pct) => {
        setProgress(pct);
      });
      onChange(result.url);
      toast.success(
        kind === 'image'
          ? 'Image uploaded successfully.'
          : kind === 'pdf'
            ? 'PDF uploaded successfully.'
            : 'Video uploaded successfully.'
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to upload file.';
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleClear = () => {
    setErrorMessage(null);
    onChange('');
  };

  const acceptAttr =
    kind === 'image'
      ? IMAGE_ACCEPT_ATTR
      : kind === 'pdf'
        ? PDF_ACCEPT_ATTR
        : VIDEO_ACCEPT_ATTR;
  const formatHint =
    kind === 'image'
      ? 'Browse to upload JPG, PNG, WebP, or GIF (max 10 MB), or paste an image URL.'
      : kind === 'pdf'
        ? 'Browse to upload a PDF brochure (max 100 MB), or paste a PDF file URL.'
        : 'Browse to upload MP4, WebM, MOV, or Ogg (max 50 MB), or paste a YouTube / video URL.';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-slate-700">{label}</label>
        {trimmedValue && !isUploading && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-red-600 transition-colors cursor-pointer whitespace-nowrap"
          >
            <X className="w-3 h-3" aria-hidden="true" />
            <span>Remove</span>
          </button>
        )}
      </div>

      {/* Hidden File Picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptAttr}
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Preview + Browse Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {/* Media Preview Box */}
          <div className="w-full sm:w-28 h-20 rounded-lg border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center shrink-0 relative">
            {hasSafePreview && !previewFailed ? (
              kind === 'image' ? (
                <img
                  src={trimmedValue}
                  alt={label}
                  onError={() => setPreviewFailed(true)}
                  className="w-full h-full object-cover object-top"
                />
              ) : kind === 'pdf' ? (
                <div className="text-center px-2">
                  <FileText className="w-6 h-6 text-[#1455D9] mx-auto mb-1" aria-hidden="true" />
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#0A2055]">
                    PDF Ready
                  </span>
                </div>
              ) : isYouTubeUrl(trimmedValue) ? (
                <div className="text-center px-2">
                  <Film className="w-5 h-5 text-[#1455D9] mx-auto mb-1" aria-hidden="true" />
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#0A2055]">
                    YouTube Link
                  </span>
                </div>
              ) : (
                <video
                  src={trimmedValue}
                  muted
                  playsInline
                  preload="metadata"
                  onError={() => setPreviewFailed(true)}
                  className="w-full h-full object-cover bg-black"
                />
              )
            ) : (
              <div className="text-center px-2 text-slate-400">
                {kind === 'image' ? (
                  <ImageIcon className="w-5 h-5 mx-auto mb-0.5" aria-hidden="true" />
                ) : kind === 'pdf' ? (
                  <FileText className="w-5 h-5 mx-auto mb-0.5" aria-hidden="true" />
                ) : (
                  <Film className="w-5 h-5 mx-auto mb-0.5" aria-hidden="true" />
                )}
                <span className="block text-[10px] font-medium">
                  {trimmedValue && previewFailed ? 'Preview unavailable' : 'No file'}
                </span>
              </div>
            )}
          </div>

          {/* Action Controls */}
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isUploading}
                onClick={handleBrowseClick}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0A2055] hover:bg-[#1455D9] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <span>Uploading {progress}%</span>
                  </>
                ) : (
                  <>
                    <FolderOpen className="w-3.5 h-3.5 text-[#E4B052]" aria-hidden="true" />
                    <span>
                      Browse {kind === 'image' ? 'Image' : kind === 'pdf' ? 'PDF' : 'Video'}
                    </span>
                  </>
                )}
              </button>

              {hasSafePreview && !isUploading && (
                <>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Attached</span>
                  </span>

                  {kind === 'pdf' && (
                    <a
                      href={trimmedValue}
                      download
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#0A2055] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5 text-[#1455D9]" aria-hidden="true" />
                      <span>Download PDF</span>
                    </a>
                  )}
                </>
              )}
            </div>

            <p className="text-[11px] text-slate-500 leading-snug">{formatHint}</p>
          </div>
        </div>

        {/* Upload Progress Bar */}
        {isUploading && (
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-[#1455D9] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Playable Mini Video Bar when a direct video file is attached */}
        {kind === 'video' &&
          hasSafePreview &&
          !isYouTubeUrl(trimmedValue) &&
          !previewFailed &&
          !isUploading && (
            <video
              key={trimmedValue}
              src={trimmedValue}
              controls
              preload="metadata"
              className="w-full max-h-44 rounded-lg bg-black border border-slate-200"
            />
          )}

        {/* Direct URL / Path Input (still editable for manual URLs or YouTube links) */}
        <input
          type="text"
          value={value}
          placeholder={
            placeholder ||
            (kind === 'image'
              ? '/uploads/cms/... or https://...'
              : kind === 'pdf'
                ? '/uploads/cms/... or /assets/...pdf'
                : '/uploads/cms/... or YouTube URL')
          }
          onChange={(e) => {
            setErrorMessage(null);
            onChange(e.target.value);
          }}
          className={INPUT_CLASS}
        />

        {errorMessage && (
          <div className="flex items-start gap-1.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-2">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
};
