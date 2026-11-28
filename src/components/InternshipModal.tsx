import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, ShieldCheck, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { z } from 'zod';
import { EnquiryFormFields } from './EnquiryFormFields';
import { EASE_PREMIUM } from './motion/MotionPrimitives';
import { useCms } from '../context/CmsContext';
import { DEFAULT_INTERNSHIP_MODAL_DATA } from '../data/defaultCmsContent';
import { isSafeMediaUrl } from '../services/uploadService';
import { useResolvedMediaUrl } from '../services/firestoreMediaService';
import type { EnquiryPayload } from '../services/enquiryService';

const CURRENT_YEAR = new Date().getFullYear();
const MIN_GRADUATION_YEAR = 1970;
const MAX_GRADUATION_YEAR = CURRENT_YEAR + 6;

function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export const internshipModalEnquirySchema: z.ZodType<EnquiryPayload> = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(100, 'Full name must be under 100 characters.'),
  mobileNumber: z
    .string()
    .trim()
    .transform((val) => normalizeIndianPhone(val))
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
  graduationYear: z
    .string()
    .trim()
    .regex(/^\d{4}$/, 'Please enter a valid 4-digit graduation year (e.g. 2026).')
    .refine((val) => {
      const year = Number(val);
      return year >= MIN_GRADUATION_YEAR && year <= MAX_GRADUATION_YEAR;
    }, `Graduation year must be between ${MIN_GRADUATION_YEAR} and ${MAX_GRADUATION_YEAR}.`),
  currentStatus: z.enum(['Student', 'Graduate', 'Working Professional', 'Other']),
  city: z.string().trim().min(2, 'Please enter your city.'),
  preferredContact: z.enum(['Call', 'WhatsApp']),
});

interface InternshipModalProps {
  isOpen: boolean;
  onClose: () => void;
  autoOpenDelayMs?: number;
}

const TWO_MINUTES_MS = 2 * 60 * 1000;

function useIsSmOrLarger(): boolean {
  const [isSmOrLarger, setIsSmOrLarger] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(min-width: 640px)').matches;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 640px)');
    const handleChange = () => setIsSmOrLarger(mediaQuery.matches);
    handleChange();
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return isSmOrLarger;
}

export const InternshipModal: React.FC<InternshipModalProps> = ({
  isOpen,
  onClose,
  autoOpenDelayMs,
}) => {
  const { getPage } = useCms();
  const modalSection = getPage('home').sections.find((s) => s.type === 'internship-modal');
  const isEnabled = modalSection ? modalSection.visible !== false : true;
  const d = (modalSection?.data ?? {}) as Record<string, any>;

  const rawPromoImageUrl =
    typeof d.promoImageUrl === 'string' && d.promoImageUrl.trim()
      ? d.promoImageUrl.trim()
      : DEFAULT_INTERNSHIP_MODAL_DATA.promoImageUrl;
  const { resolvedUrl: promoImageUrl } = useResolvedMediaUrl(rawPromoImageUrl);
  const promoImageAlt =
    typeof d.promoImageAlt === 'string' && d.promoImageAlt.trim()
      ? d.promoImageAlt
      : DEFAULT_INTERNSHIP_MODAL_DATA.promoImageAlt;
  const badgeText =
    typeof d.badgeText === 'string' && d.badgeText.trim()
      ? d.badgeText
      : DEFAULT_INTERNSHIP_MODAL_DATA.badgeText;
  const headlinePrefix =
    typeof d.headlinePrefix === 'string' && d.headlinePrefix.trim()
      ? d.headlinePrefix
      : DEFAULT_INTERNSHIP_MODAL_DATA.headlinePrefix;
  const headlineHighlight =
    typeof d.headlineHighlight === 'string' && d.headlineHighlight.trim()
      ? d.headlineHighlight
      : DEFAULT_INTERNSHIP_MODAL_DATA.headlineHighlight;
  const highlights: string[] =
    Array.isArray(d.highlights) && d.highlights.length > 0
      ? d.highlights.filter((item: unknown): item is string => typeof item === 'string' && item.trim().length > 0)
      : DEFAULT_INTERNSHIP_MODAL_DATA.highlights;
  const stat1Value =
    typeof d.stat1Value === 'string' && d.stat1Value.trim()
      ? d.stat1Value
      : DEFAULT_INTERNSHIP_MODAL_DATA.stat1Value;
  const stat1Label =
    typeof d.stat1Label === 'string' && d.stat1Label.trim()
      ? d.stat1Label
      : DEFAULT_INTERNSHIP_MODAL_DATA.stat1Label;
  const stat2Value =
    typeof d.stat2Value === 'string' && d.stat2Value.trim()
      ? d.stat2Value
      : DEFAULT_INTERNSHIP_MODAL_DATA.stat2Value;
  const stat2Label =
    typeof d.stat2Label === 'string' && d.stat2Label.trim()
      ? d.stat2Label
      : DEFAULT_INTERNSHIP_MODAL_DATA.stat2Label;
  const footerLeft =
    typeof d.footerLeft === 'string' && d.footerLeft.trim()
      ? d.footerLeft
      : DEFAULT_INTERNSHIP_MODAL_DATA.footerLeft;
  const footerCenter =
    typeof d.footerCenter === 'string' && d.footerCenter.trim()
      ? d.footerCenter
      : DEFAULT_INTERNSHIP_MODAL_DATA.footerCenter;
  const footerRight =
    typeof d.footerRight === 'string' && d.footerRight.trim()
      ? d.footerRight
      : DEFAULT_INTERNSHIP_MODAL_DATA.footerRight;
  const formEyebrow =
    typeof d.formEyebrow === 'string' && d.formEyebrow.trim()
      ? d.formEyebrow
      : DEFAULT_INTERNSHIP_MODAL_DATA.formEyebrow;
  const formTitle =
    typeof d.formTitle === 'string' && d.formTitle.trim()
      ? d.formTitle
      : DEFAULT_INTERNSHIP_MODAL_DATA.formTitle;
  const formDescription =
    typeof d.formDescription === 'string' && d.formDescription.trim()
      ? d.formDescription
      : DEFAULT_INTERNSHIP_MODAL_DATA.formDescription;
  const rawBrochurePdfUrl =
    typeof d.brochurePdfUrl === 'string' && d.brochurePdfUrl.trim()
      ? d.brochurePdfUrl.trim()
      : DEFAULT_INTERNSHIP_MODAL_DATA.brochurePdfUrl;
  const { resolvedUrl: brochurePdfUrl } = useResolvedMediaUrl(rawBrochurePdfUrl);
  const brochureDownloadLabel =
    typeof d.brochureDownloadLabel === 'string' && d.brochureDownloadLabel.trim()
      ? d.brochureDownloadLabel.trim()
      : DEFAULT_INTERNSHIP_MODAL_DATA.brochureDownloadLabel;

  const configuredDelaySeconds =
    typeof d.autoOpenDelaySeconds === 'number' && !Number.isNaN(d.autoOpenDelaySeconds)
      ? Math.max(0, d.autoOpenDelaySeconds)
      : DEFAULT_INTERNSHIP_MODAL_DATA.autoOpenDelaySeconds;
  const effectiveDelayMs =
    typeof autoOpenDelayMs === 'number'
      ? autoOpenDelayMs
      : configuredDelaySeconds > 0
        ? configuredDelaySeconds * 1000
        : 0;

  const [promoImgError, setPromoImgError] = useState(false);
  const [timedOpen, setTimedOpen] = useState(false);
  const hasAutoOpenedRef = useRef(false);
  const isSmOrLarger = useIsSmOrLarger();

  useEffect(() => {
    setPromoImgError(false);
  }, [promoImageUrl]);

  // Start a single timed popup trigger if enabled and delay > 0
  useEffect(() => {
    if (!isEnabled || hasAutoOpenedRef.current || effectiveDelayMs <= 0) return;

    const timerId = window.setTimeout(() => {
      hasAutoOpenedRef.current = true;
      setTimedOpen(true);
    }, effectiveDelayMs || TWO_MINUTES_MS);

    return () => window.clearTimeout(timerId);
  }, [effectiveDelayMs, isEnabled]);

  // If manually opened before timer fires, mark auto-open as already handled
  useEffect(() => {
    if (isOpen) {
      hasAutoOpenedRef.current = true;
      setTimedOpen(false);
    }
  }, [isOpen]);

  const handleClose = useCallback(() => {
    setTimedOpen(false);
    onClose();
  }, [onClose]);

  const isModalActive = isEnabled && (isOpen || timedOpen);
  const shouldShowModal = isModalActive && isSmOrLarger;
  const hasValidPromoImage = isSafeMediaUrl(promoImageUrl) && !promoImgError;

  useEffect(() => {
    if (!shouldShowModal) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [shouldShowModal, handleClose]);

  return (
    <AnimatePresence>
      {shouldShowModal && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="internship-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={handleClose}
          className="hidden sm:flex fixed inset-0 z-50 items-center justify-center p-3 sm:p-5 bg-[#040917]/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.3, ease: EASE_PREMIUM }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-white rounded-3xl border border-[#0A2055]/15 shadow-[0_32px_90px_rgba(4,9,23,0.65)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 max-h-[92vh]"
          >
            {/* Top-Right Close Button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close internship enquiry modal"
              className="absolute top-3.5 right-3.5 z-30 w-9 h-9 rounded-full bg-white/95 hover:bg-[#0A2055] hover:text-white border border-[#0A2055]/15 text-[#0A2055] inline-flex items-center justify-center shadow-md transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1455D9]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            {/* Left Dark Showcase Column (5 Cols) */}
            <div className="group/panel hidden lg:flex lg:col-span-5 relative flex-col justify-between bg-gradient-to-b from-[#0A2055] via-[#0C1D44] to-[#050811] text-white p-6 overflow-hidden select-none">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
                  backgroundSize: '28px 28px',
                }}
              />
              <motion.div
                aria-hidden="true"
                animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.7, 0.45] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -top-20 -left-20 w-64 h-64 rounded-full bg-[#1455D9]/35 blur-3xl"
              />
              <motion.div
                aria-hidden="true"
                animate={{ scale: [1, 1.15, 1], opacity: [0.35, 0.6, 0.35] }}
                transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute bottom-16 -right-16 w-60 h-60 rounded-full bg-[#E4B052]/25 blur-3xl"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-8 bottom-8 right-0 w-[2px] bg-gradient-to-b from-transparent via-[#E4B052]/70 to-transparent"
              />

              <div className="relative z-10 text-center space-y-2.5">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-xs border border-[#E4B052]/45 text-[11px] font-bold tracking-wide text-[#E4B052] shadow-xs">
                  <Award className="w-3.5 h-3.5 text-[#E4B052]" aria-hidden="true" />
                  <span>{badgeText}</span>
                </div>

                <h3 className="font-serif italic text-2xl leading-snug text-white">
                  {headlinePrefix}
                  <span className="block not-italic font-sans font-extrabold text-xl bg-gradient-to-r from-white via-[#FDE68A] to-[#E4B052] bg-clip-text text-transparent mt-0.5">
                    {headlineHighlight}
                  </span>
                </h3>

                <div className="bg-white/[0.06] backdrop-blur-xs border border-white/10 rounded-2xl p-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-white/90">
                  {highlights.map((item, idx) => (
                    <span key={`${item}-${idx}`} className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#E4B052] shrink-0" />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative z-10 my-auto pt-4">
                <div className="relative mx-auto max-w-[235px] rounded-2xl border border-white/15 bg-white/[0.05] p-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.5)] overflow-hidden">
                  <div className="relative rounded-xl overflow-hidden aspect-[4/4.3] bg-[#07122B]">
                    {hasValidPromoImage ? (
                      <img
                        key={promoImageUrl}
                        src={promoImageUrl}
                        alt={promoImageAlt}
                        onError={() => setPromoImgError(true)}
                        className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover/panel:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                        <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#1455D9] to-[#E4B052] p-0.5 mb-2">
                          <div className="w-full h-full rounded-full bg-[#0A2055] flex items-center justify-center">
                            <ShieldCheck className="w-9 h-9 text-[#E4B052]" />
                          </div>
                        </div>
                        <span className="text-xs font-bold uppercase tracking-wider text-white">
                          {footerLeft}
                        </span>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#050811]/90 to-transparent"
                    />
                  </div>
                </div>

                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="mt-3 flex items-center justify-between gap-2"
                >
                  <div className="rounded-xl bg-white/[0.08] backdrop-blur-md border border-white/15 px-3 py-2 flex-1">
                    <p className="text-sm font-extrabold text-[#E4B052] leading-none">
                      {stat1Value}
                    </p>
                    <p className="text-[10px] text-white/75 mt-1 leading-tight">
                      {stat1Label}
                    </p>
                  </div>

                  <div className="rounded-xl bg-white/[0.08] backdrop-blur-md border border-white/15 px-3 py-2 flex-1 text-right">
                    <p className="text-sm font-extrabold text-white leading-none">
                      {stat2Value}
                    </p>
                    <p className="text-[10px] text-white/75 mt-1 leading-tight">
                      {stat2Label}
                    </p>
                  </div>
                </motion.div>
              </div>

              <div className="relative z-10 pt-3 mt-3 border-t border-white/15 flex items-center justify-between gap-2 text-[10px] font-bold tracking-wider uppercase text-white/85">
                <span className="inline-flex items-center gap-1 text-[#E4B052]">
                  <Sparkles className="w-3 h-3" />
                  <span>{footerLeft}</span>
                </span>
                <span className="text-white/30">|</span>
                <span>{footerCenter}</span>
                <span className="text-white/30">|</span>
                <span className="text-sky-300">{footerRight}</span>
              </div>
            </div>

            {/* Right White Form Column (7 Cols) */}
            <div className="lg:col-span-7 bg-gradient-to-br from-white via-white to-[#F5F8FC]/60 p-6 sm:p-8 overflow-y-auto flex flex-col justify-center">
              <div className="pr-2 sm:pr-6 mb-5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1455D9]/10 text-[#1455D9] text-[11px] font-bold uppercase tracking-wider mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1455D9] animate-pulse" />
                  {formEyebrow}
                </span>
                <h2
                  id="internship-modal-title"
                  className="text-xl sm:text-2xl font-extrabold text-[#0A2055] leading-snug"
                >
                  {formTitle}
                </h2>
                <p className="text-sm text-[#17233D]/75 mt-1">
                  {formDescription}
                </p>
              </div>

              <div className="pr-0 sm:pr-2">
                <EnquiryFormFields
                  idPrefix="modal"
                  compact
                  showGraduationYear
                  validationSchema={internshipModalEnquirySchema}
                  downloadPdfUrl={brochurePdfUrl}
                  downloadPdfFileName="AASAN_BIMA_EDU_Institutional_Profile_2026-27.pdf"
                  downloadPdfLabel={brochureDownloadLabel}
                  autoDownloadPdfOnSubmit
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};