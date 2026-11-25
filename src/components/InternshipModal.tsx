import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, ShieldCheck, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { EnquiryFormFields } from './EnquiryFormFields';
import { EASE_PREMIUM } from './motion/MotionPrimitives';

interface InternshipModalProps {
  isOpen: boolean;
  onClose: () => void;
  autoOpenDelayMs?: number;
}

const TWO_MINUTES_MS = 2 * 60 * 1000;

const PROGRAMME_HIGHLIGHTS = [
  'Job-focused insurance curriculum',
  'Mentor-led live learning',
  '100% Online Paid Internship',
];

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
  autoOpenDelayMs = TWO_MINUTES_MS,
}) => {
  const [promoImgError, setPromoImgError] = useState(false);
  const [timedOpen, setTimedOpen] = useState(false);
  const hasAutoOpenedRef = useRef(false);
  const isSmOrLarger = useIsSmOrLarger();

  // Start a single 2-minute timer on mount
  useEffect(() => {
    if (hasAutoOpenedRef.current) return;

    const timerId = window.setTimeout(() => {
      hasAutoOpenedRef.current = true;
      setTimedOpen(true);
    }, autoOpenDelayMs);

    return () => window.clearTimeout(timerId);
  }, [autoOpenDelayMs]);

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

  const isModalActive = isOpen || timedOpen;
  const shouldShowModal = isModalActive && isSmOrLarger;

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
                  <span>AASAN BIMA EDUCATION · Paid Internship</span>
                </div>

                <h3 className="font-serif italic text-2xl leading-snug text-white">
                  Success Stories that Give You
                  <span className="block not-italic font-sans font-extrabold text-xl bg-gradient-to-r from-white via-[#FDE68A] to-[#E4B052] bg-clip-text text-transparent mt-0.5">
                    Clarity and Confidence
                  </span>
                </h3>

                <div className="bg-white/[0.06] backdrop-blur-xs border border-white/10 rounded-2xl p-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-white/90">
                  {PROGRAMME_HIGHLIGHTS.map((item) => (
                    <span key={item} className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#E4B052] shrink-0" />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative z-10 my-auto pt-4">
                <div className="relative mx-auto max-w-[235px] rounded-2xl border border-white/15 bg-white/[0.05] p-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.5)] overflow-hidden">
                  <div className="relative rounded-xl overflow-hidden aspect-[4/4.3] bg-[#07122B]">
                    {!promoImgError ? (
                      <img
                        src="/assets/images/instructor_pallavi.jpeg"
                        alt="AASAN BIMA EDUCATION programme mentor"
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
                          AASAN BIMA EDU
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
                      6000+ <span className="text-xs">😊</span>
                    </p>
                    <p className="text-[10px] text-white/75 mt-1 leading-tight">
                      Happy Placed Learners
                    </p>
                  </div>

                  <div className="rounded-xl bg-white/[0.08] backdrop-blur-md border border-white/15 px-3 py-2 flex-1 text-right">
                    <p className="text-sm font-extrabold text-white leading-none">
                      1200+ <span className="text-xs text-emerald-400">📈</span>
                    </p>
                    <p className="text-[10px] text-white/75 mt-1 leading-tight">
                      Hiring Partners
                    </p>
                  </div>
                </motion.div>
              </div>

              <div className="relative z-10 pt-3 mt-3 border-t border-white/15 flex items-center justify-between gap-2 text-[10px] font-bold tracking-wider uppercase text-white/85">
                <span className="inline-flex items-center gap-1 text-[#E4B052]">
                  <Sparkles className="w-3 h-3" />
                  <span>AASAN BIMA EDU</span>
                </span>
                <span className="text-white/30">|</span>
                <span>ISO 9001:2015</span>
                <span className="text-white/30">|</span>
                <span className="text-sky-300">100% Online</span>
              </div>
            </div>

            {/* Right White Form Column (7 Cols) */}
            <div className="lg:col-span-7 bg-gradient-to-br from-white via-white to-[#F5F8FC]/60 p-6 sm:p-8 overflow-y-auto flex flex-col justify-center">
              <div className="pr-2 sm:pr-6 mb-5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1455D9]/10 text-[#1455D9] text-[11px] font-bold uppercase tracking-wider mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1455D9] animate-pulse" />
                  AASAN BIMA EDUCATION · Online Paid Internship Programme
                </span>
                <h2
                  id="internship-modal-title"
                  className="text-xl sm:text-2xl font-extrabold text-[#0A2055] leading-snug"
                >
                  Apply for the Insurance Internship Programme
                </h2>
                <p className="text-sm text-[#17233D]/75 mt-1">
                  Share your details below and our team will contact you with programme and
                  enrolment information.
                </p>
              </div>

              <div className="pr-0 sm:pr-2">
                <EnquiryFormFields idPrefix="modal" compact />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};