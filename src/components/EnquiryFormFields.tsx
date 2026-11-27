import React, { useState } from 'react';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Copy,
  Check,
  Download,
  FileText,
  Loader2,
  MessageCircle,
  Phone,
  Send,
  Info,
} from 'lucide-react';
import { COMPANY_CONFIG } from '../config/company';
import {
  CurrentStatus,
  EnquiryPayload,
  EnquirySubmissionResult,
  PreferredContactMethod,
  submitEnquiry,
} from '../services/enquiryService';
import { isSafeMediaUrl } from '../services/uploadService';
import { submitEnquiryToGoogleSheet } from './HeroSection';

interface FormErrors {
  fullName?: string;
  mobileNumber?: string;
  email?: string;
  qualification?: string;
  graduationYear?: string;
  currentStatus?: string;
  city?: string;
  preferredContact?: string;
}

interface EnquiryFormFieldsProps {
  idPrefix: string;
  compact?: boolean;
  showGraduationYear?: boolean;
  validationSchema?: z.ZodType<EnquiryPayload>;
  downloadPdfUrl?: string;
  downloadPdfFileName?: string;
  downloadPdfLabel?: string;
  autoDownloadPdfOnSubmit?: boolean;
}

const INITIAL_FORM: EnquiryPayload = {
  fullName: '',
  mobileNumber: '',
  email: '',
  qualification: '',
  graduationYear: '',
  currentStatus: 'Student',
  city: '',
  preferredContact: 'WhatsApp',
};

const STATUS_OPTIONS: CurrentStatus[] = [
  'Student',
  'Graduate',
  'Working Professional',
  'Other',
];

export const DEFAULT_ENQUIRY_SCHEMA: z.ZodType<EnquiryPayload> = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(100, 'Full name must be under 100 characters.'),
  mobileNumber: z
    .string()
    .trim()
    .transform((val) => normalizeIndianMobile(val))
    .refine(
      (val) => /^[6-9]\d{9}$/.test(val),
      'Please enter a valid 10-digit Indian mobile number (starting with 6–9).'
    ),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address (e.g. name@example.com).'),
  qualification: z
    .string()
    .trim()
    .min(2, 'Please enter your current qualification.'),
  graduationYear: z.string().trim().optional(),
  currentStatus: z.enum(['Student', 'Graduate', 'Working Professional', 'Other']),
  city: z.string().trim().min(2, 'Please enter your city.'),
  preferredContact: z.enum(['Call', 'WhatsApp']),
});

function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

function sanitizeDownloadFileName(raw?: string): string {
  const cleaned = (raw || '')
    .replace(/[/\\?%*:|"<>]/g, '_')
    .replace(/[\r\n\t]+/g, ' ')
    .trim();
  if (!cleaned) return 'AASAN_BIMA_EDU_Institutional_Profile_2026-27.pdf';
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

function triggerFileDownload(url: string, fileName: string): void {
  if (typeof document === 'undefined' || !isSafeMediaUrl(url)) return;
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = 'noopener noreferrer';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export const EnquiryFormFields: React.FC<EnquiryFormFieldsProps> = ({
  idPrefix,
  compact = false,
  showGraduationYear = false,
  validationSchema,
  downloadPdfUrl,
  downloadPdfFileName,
  downloadPdfLabel = 'Download Institutional Profile (PDF)',
  autoDownloadPdfOnSubmit = false,
}) => {
  const [formData, setFormData] = useState<EnquiryPayload>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<EnquirySubmissionResult | null>(null);
  const [copied, setCopied] = useState(false);

  const safePdfUrl =
    typeof downloadPdfUrl === 'string' && isSafeMediaUrl(downloadPdfUrl.trim())
      ? downloadPdfUrl.trim()
      : null;
  const safePdfFileName = sanitizeDownloadFileName(downloadPdfFileName);
  const activeSchema = validationSchema ?? DEFAULT_ENQUIRY_SCHEMA;

  const validateWithZod = (): {
    data: EnquiryPayload | null;
    errors: FormErrors;
  } => {
    const parsed = activeSchema.safeParse(formData);
    if (parsed.success) {
      return { data: parsed.data, errors: {} };
    }

    const nextErrors: FormErrors = {};
    for (const issue of parsed.error.issues) {
      const fieldKey = issue.path[0] as keyof FormErrors | undefined;
      if (fieldKey && !nextErrors[fieldKey]) {
        nextErrors[fieldKey] = issue.message;
      }
    }
    return { data: null, errors: nextErrors };
  };

  const handleFieldChange = <K extends keyof EnquiryPayload>(
    field: K,
    value: EnquiryPayload[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field as keyof FormErrors];
        return updated;
      });
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const { data: validatedPayload, errors: validationErrors } = validateWithZod();

    if (!validatedPayload || Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const normalizedPayload: EnquiryPayload = {
        ...validatedPayload,
        fullName: validatedPayload.fullName.trim(),
        mobileNumber: normalizeIndianMobile(validatedPayload.mobileNumber),
        email: validatedPayload.email.trim(),
        qualification: validatedPayload.qualification.trim(),
        graduationYear: validatedPayload.graduationYear?.trim() || undefined,
        city: validatedPayload.city.trim(),
      };

      const graduationSuffix = normalizedPayload.graduationYear
        ? ` | Graduation Year: ${normalizedPayload.graduationYear}`
        : '';

      // 1. Transmit directly to Google Sheets via your Apps Script Web App
      await submitEnquiryToGoogleSheet({
        ...normalizedPayload,
        name: normalizedPayload.fullName,
        phone: normalizedPayload.mobileNumber,
        course: `${normalizedPayload.qualification} (${normalizedPayload.currentStatus})`,
        message: `City: ${normalizedPayload.city}${graduationSuffix} | Preferred Contact: ${normalizedPayload.preferredContact}`,
        source: idPrefix,
      } as any);

      // 2. Build formatted summary & WhatsApp link using your existing service
      const result = await submitEnquiry(normalizedPayload);

      // 3. Switch mode to 'live-api' so the green confirmation banner displays
      setSubmissionResult({
        ...result,
        mode: 'live-api',
      });

      // 4. Automatically trigger brochure PDF download if configured for this form
      if (safePdfUrl && autoDownloadPdfOnSubmit) {
        triggerFileDownload(safePdfUrl, safePdfFileName);
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while submitting your enquiry.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopySummary = async () => {
    if (!submissionResult) return;
    try {
      await navigator.clipboard.writeText(submissionResult.formattedSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setErrors({});
    setSubmitError(null);
    setSubmissionResult(null);
    setCopied(false);
  };

  const inputPad = compact ? 'px-3.5 py-2.5 text-sm sm:text-base' : 'px-4 py-3 text-base';

  if (submissionResult) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="space-y-5 origin-center"
        role="status"
        aria-live="polite"
      >
        {submissionResult.mode === 'live-api' ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            className="flex items-start gap-3.5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 shadow-xs"
          >
            {/* Animated Success Scale & Checkmark Ring */}
            <div className="relative flex items-center justify-center w-11 h-11 shrink-0">
              <motion.span
                aria-hidden="true"
                initial={{ scale: 0.65, opacity: 0.65 }}
                animate={{ scale: 1.55, opacity: 0 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                className="absolute inset-0 rounded-full bg-emerald-400/50"
              />
              <motion.div
                initial={{ scale: 0, rotate: -18 }}
                animate={{ scale: [0, 1.16, 1], rotate: 0 }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-[0_6px_16px_rgba(5,150,105,0.35)]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-5 h-5"
                  aria-hidden="true"
                >
                  <motion.path
                    d="M5 13l4 4L19 7"
                    stroke="currentColor"
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.16, duration: 0.35, ease: 'easeOut' }}
                  />
                </svg>
              </motion.div>
            </div>
            <div>
              <h3 className="text-lg font-bold">Enquiry Submitted Successfully</h3>
              <p className="text-sm mt-1">
                Thank you, {formData.fullName}. Your enquiry has been recorded and our team will
                contact you via {formData.preferredContact}.
              </p>
            </div>
          </motion.div>
        ) : (
          <div className="flex items-start gap-3.5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-[#0A2055]">
            <Info className="w-6 h-6 text-[#E4B052] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-lg font-bold">Enquiry Validated (Demo Mode Preview)</h3>
              <p className="text-sm text-[#17233D]/85 mt-1">
                No live backend API or Google Sheets webhook is connected yet, so this enquiry was
                not transmitted to a server. You can send your formatted enquiry via WhatsApp (once
                configured) or copy it below.
              </p>
            </div>
          </div>
        )}

        {safePdfUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.12, type: 'spring', stiffness: 300, damping: 24 }}
            className="rounded-xl bg-gradient-to-r from-[#0A2055] to-[#123278] text-white p-4 sm:p-5 border border-[#E4B052]/40 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#E4B052]/20 border border-[#E4B052]/40 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-[#E4B052]" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#E4B052]">
                  Brochure Unlocked
                </p>
                <p className="text-sm font-semibold text-white mt-0.5">
                  AASAN BIMA EDU Institutional Profile (2026–27)
                </p>
                <p className="text-xs text-white/75 mt-1">
                  Your PDF download should begin automatically. Click below anytime to download it again.
                </p>
              </div>
            </div>

            <a
              href={safePdfUrl}
              download={safePdfFileName}
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#E4B052] hover:bg-[#d69f3f] text-[#0A2055] text-sm font-bold transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0 shadow-xs"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{downloadPdfLabel}</span>
            </a>
          </motion.div>
        )}

        <div className="bg-[#F5F8FC] border border-[#0A2055]/10 rounded-xl p-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A2055]">
              Formatted Enquiry Summary
            </span>
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1455D9] bg-white border border-[#1455D9]/25 rounded-md hover:bg-[#1455D9] hover:text-white transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Details</span>
                </>
              )}
            </button>
          </div>
          <pre className="text-sm text-[#17233D] whitespace-pre-wrap font-[family-name:var(--font-sans)] leading-relaxed">
            {submissionResult.formattedSummary}
          </pre>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {submissionResult.whatsappUrl ? (
            <a
              href={submissionResult.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1455D9] hover:bg-[#0A2055] rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Send Enquiry via WhatsApp</span>
            </a>
          ) : (
            <div className="text-xs text-[#17233D]/75 bg-[#F5F8FC] border border-[#0A2055]/10 rounded-lg px-4 py-2.5">
              WhatsApp fallback ready: add{' '}
              <code className="font-mono text-[#0A2055]">whatsappDigits</code> in{' '}
              <code className="font-mono text-[#0A2055]">src/config/company.ts</code> to enable
              one-click WhatsApp submission.
            </div>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-[#0A2055] bg-white border border-[#0A2055]/20 hover:bg-[#F5F8FC] rounded-lg transition-colors"
          >
            Edit or Submit Another Enquiry
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={compact ? 'space-y-4' : 'space-y-5'}>
      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-900 text-sm"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className={`grid grid-cols-1 sm:grid-cols-2 ${compact ? 'gap-4' : 'gap-5'}`}>
        {/* 1. Full Name */}
        <div>
          <label
            htmlFor={`${idPrefix}-fullName`}
            className="block text-sm font-semibold text-[#0A2055] mb-1.5"
          >
            Full Name <span className="text-[#E4B052]">*</span>
          </label>
          <input
            id={`${idPrefix}-fullName`}
            name="fullName"
            type="text"
            required
            value={formData.fullName}
            onChange={(e) => handleFieldChange('fullName', e.target.value)}
            placeholder="Enter your full name"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? `${idPrefix}-fullName-error` : undefined}
            className={`w-full ${inputPad} text-[#17233D] bg-[#F5F8FC]/60 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1455D9]/30 focus:bg-white transition-colors ${
              errors.fullName
                ? 'border-red-600 focus:border-red-600'
                : 'border-[#0A2055]/15 focus:border-[#1455D9]'
            }`}
          />
          {errors.fullName && (
            <p
              id={`${idPrefix}-fullName-error`}
              className="mt-1.5 text-xs font-medium text-red-700 flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        {/* 2. Mobile Number */}
        <div>
          <label
            htmlFor={`${idPrefix}-mobileNumber`}
            className="block text-sm font-semibold text-[#0A2055] mb-1.5"
          >
            Mobile Number <span className="text-[#E4B052]">*</span>
          </label>
          <input
            id={`${idPrefix}-mobileNumber`}
            name="mobileNumber"
            type="tel"
            inputMode="numeric"
            required
            value={formData.mobileNumber}
            onChange={(e) => handleFieldChange('mobileNumber', e.target.value)}
            placeholder="10-digit mobile number"
            aria-invalid={Boolean(errors.mobileNumber)}
            aria-describedby={errors.mobileNumber ? `${idPrefix}-mobileNumber-error` : undefined}
            className={`w-full ${inputPad} text-[#17233D] bg-[#F5F8FC]/60 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1455D9]/30 focus:bg-white transition-colors ${
              errors.mobileNumber
                ? 'border-red-600 focus:border-red-600'
                : 'border-[#0A2055]/15 focus:border-[#1455D9]'
            }`}
          />
          {errors.mobileNumber && (
            <p
              id={`${idPrefix}-mobileNumber-error`}
              className="mt-1.5 text-xs font-medium text-red-700 flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.mobileNumber}</span>
            </p>
          )}
        </div>

        {/* 3. Email Address */}
        <div>
          <label
            htmlFor={`${idPrefix}-email`}
            className="block text-sm font-semibold text-[#0A2055] mb-1.5"
          >
            Email Address <span className="text-[#E4B052]">*</span>
          </label>
          <input
            id={`${idPrefix}-email`}
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => handleFieldChange('email', e.target.value)}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${idPrefix}-email-error` : undefined}
            className={`w-full ${inputPad} text-[#17233D] bg-[#F5F8FC]/60 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1455D9]/30 focus:bg-white transition-colors ${
              errors.email
                ? 'border-red-600 focus:border-red-600'
                : 'border-[#0A2055]/15 focus:border-[#1455D9]'
            }`}
          />
          {errors.email && (
            <p
              id={`${idPrefix}-email-error`}
              className="mt-1.5 text-xs font-medium text-red-700 flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        {/* 4. Current Qualification */}
        <div>
          <label
            htmlFor={`${idPrefix}-qualification`}
            className="block text-sm font-semibold text-[#0A2055] mb-1.5"
          >
            Current Qualification <span className="text-[#E4B052]">*</span>
          </label>
          <input
            id={`${idPrefix}-qualification`}
            name="qualification"
            type="text"
            required
            value={formData.qualification}
            onChange={(e) => handleFieldChange('qualification', e.target.value)}
            placeholder="e.g. B.Com, BBA, MBA, 12th"
            aria-invalid={Boolean(errors.qualification)}
            aria-describedby={errors.qualification ? `${idPrefix}-qualification-error` : undefined}
            className={`w-full ${inputPad} text-[#17233D] bg-[#F5F8FC]/60 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1455D9]/30 focus:bg-white transition-colors ${
              errors.qualification
                ? 'border-red-600 focus:border-red-600'
                : 'border-[#0A2055]/15 focus:border-[#1455D9]'
            }`}
          />
          {errors.qualification && (
            <p
              id={`${idPrefix}-qualification-error`}
              className="mt-1.5 text-xs font-medium text-red-700 flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.qualification}</span>
            </p>
          )}
        </div>

        {/* 5. Current Status */}
        <div>
          <label
            htmlFor={`${idPrefix}-currentStatus`}
            className="block text-sm font-semibold text-[#0A2055] mb-1.5"
          >
            Current Status <span className="text-[#E4B052]">*</span>
          </label>
          <select
            id={`${idPrefix}-currentStatus`}
            name="currentStatus"
            value={formData.currentStatus}
            onChange={(e) =>
              handleFieldChange('currentStatus', e.target.value as CurrentStatus)
            }
            className={`w-full ${inputPad} text-[#17233D] bg-[#F5F8FC]/60 border border-[#0A2055]/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1455D9]/30 focus:border-[#1455D9] focus:bg-white transition-colors`}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {/* 6. City */}
        <div>
          <label
            htmlFor={`${idPrefix}-city`}
            className="block text-sm font-semibold text-[#0A2055] mb-1.5"
          >
            City <span className="text-[#E4B052]">*</span>
          </label>
          <input
            id={`${idPrefix}-city`}
            name="city"
            type="text"
            required
            value={formData.city}
            onChange={(e) => handleFieldChange('city', e.target.value)}
            placeholder="Enter your city"
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? `${idPrefix}-city-error` : undefined}
            className={`w-full ${inputPad} text-[#17233D] bg-[#F5F8FC]/60 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1455D9]/30 focus:bg-white transition-colors ${
              errors.city
                ? 'border-red-600 focus:border-red-600'
                : 'border-[#0A2055]/15 focus:border-[#1455D9]'
            }`}
          />
          {errors.city && (
            <p
              id={`${idPrefix}-city-error`}
              className="mt-1.5 text-xs font-medium text-red-700 flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.city}</span>
            </p>
          )}
        </div>

        {/* 6b. Graduation Year (shown when enabled, e.g. InternshipModal) */}
        {showGraduationYear && (
          <div className="sm:col-span-2">
            <label
              htmlFor={`${idPrefix}-graduationYear`}
              className="block text-sm font-semibold text-[#0A2055] mb-1.5"
            >
              Graduation Year <span className="text-[#E4B052]">*</span>
            </label>
            <input
              id={`${idPrefix}-graduationYear`}
              name="graduationYear"
              type="text"
              inputMode="numeric"
              maxLength={4}
              required
              value={formData.graduationYear ?? ''}
              onChange={(e) =>
                handleFieldChange(
                  'graduationYear',
                  e.target.value.replace(/\D/g, '').slice(0, 4)
                )
              }
              placeholder="e.g. 2026"
              aria-invalid={Boolean(errors.graduationYear)}
              aria-describedby={
                errors.graduationYear ? `${idPrefix}-graduationYear-error` : undefined
              }
              className={`w-full ${inputPad} text-[#17233D] bg-[#F5F8FC]/60 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1455D9]/30 focus:bg-white transition-colors tabular-nums ${
                errors.graduationYear
                  ? 'border-red-600 focus:border-red-600'
                  : 'border-[#0A2055]/15 focus:border-[#1455D9]'
              }`}
            />
            {errors.graduationYear && (
              <p
                id={`${idPrefix}-graduationYear-error`}
                className="mt-1.5 text-xs font-medium text-red-700 flex items-center gap-1"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.graduationYear}</span>
              </p>
            )}
          </div>
        )}
      </div>

      {/* 7. Preferred Contact Method */}
      <fieldset>
        <legend className="block text-sm font-semibold text-[#0A2055] mb-2">
          Preferred Contact Method <span className="text-[#E4B052]">*</span>
        </legend>
        <div className="grid grid-cols-2 gap-3">
          {(['Call', 'WhatsApp'] as PreferredContactMethod[]).map((method) => {
            const isSelected = formData.preferredContact === method;
            return (
              <label
                key={method}
                className={`flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg border cursor-pointer text-sm font-semibold transition-colors ${
                  isSelected
                    ? 'bg-[#1455D9]/8 border-[#1455D9] text-[#0A2055]'
                    : 'bg-[#F5F8FC]/60 border-[#0A2055]/15 text-[#17233D]/80 hover:border-[#1455D9]/40'
                }`}
              >
                <input
                  type="radio"
                  name={`${idPrefix}-preferredContact`}
                  value={method}
                  checked={isSelected}
                  onChange={() => handleFieldChange('preferredContact', method)}
                  className="sr-only"
                />
                {method === 'Call' ? (
                  <Phone
                    className={`w-4 h-4 ${isSelected ? 'text-[#1455D9]' : 'text-[#17233D]/60'}`}
                    aria-hidden="true"
                  />
                ) : (
                  <MessageCircle
                    className={`w-4 h-4 ${isSelected ? 'text-[#1455D9]' : 'text-[#17233D]/60'}`}
                    aria-hidden="true"
                  />
                )}
                <span>{method}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={isSubmitting}
        className={`w-full inline-flex items-center justify-center gap-2 px-6 ${
          compact ? 'py-3.5' : 'py-4'
        } text-base font-semibold text-white bg-[#1455D9] hover:bg-[#0A2055] disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors duration-150 shadow-[0_6px_20px_rgba(20,85,217,0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1455D9]`}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            <span>Processing Enquiry...</span>
          </>
        ) : (
          <>
            <span>Submit Enquiry</span>
            <Send className="w-4 h-4" aria-hidden="true" />
          </>
        )}
      </button>

      {safePdfUrl && (
        <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#0A2055]/75 text-center">
          <FileText className="w-3.5 h-3.5 text-[#1455D9] shrink-0" aria-hidden="true" />
          <span>Submit to unlock &amp; download the Institutional Profile (PDF)</span>
        </p>
      )}
    </form>
  );
};