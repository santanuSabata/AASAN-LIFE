import React, { useEffect, useState } from 'react';
import { AppLink, AppRoutePath } from '../context/RouterContext';
import { Breadcrumb } from './Breadcrumb';
import { EnquiryFormFields } from './EnquiryFormFields';
import { ArrowRight } from 'lucide-react';
import { isSafeMediaUrl } from '../services/uploadService';

interface StatItem {
  label: string;
  value: string;
  subtext?: string;
}

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbLabel?: string;
  ctaLabel?: string;
  ctaTo?: AppRoutePath;
  onCtaClick?: () => void;
  imageUrl?: string;
  imageAlt?: string;
  imagePosition?: 'left' | 'right';
  variant?: 'light' | 'dark';
  stats?: StatItem[];
  showQuickForm?: boolean;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  description,
  breadcrumbLabel,
  ctaLabel,
  ctaTo,
  onCtaClick,
  imageUrl,
  imageAlt = '',
  imagePosition = 'left',
  variant = 'light',
  stats,
  showQuickForm = true,
}) => {
  const [imgError, setImgError] = useState(false);
  const safeImageUrl = isSafeMediaUrl(imageUrl) ? imageUrl!.trim() : '';

  useEffect(() => {
    setImgError(false);
  }, [safeImageUrl]);

  const isLight = variant === 'light';
  const isImageLeft = imagePosition === 'left';
  const hasImage = Boolean(safeImageUrl) && !imgError;
  const hasForm = Boolean(showQuickForm);

  const imageColClass = hasForm ? 'lg:col-span-4' : 'lg:col-span-5';
  const formColClass = hasImage ? 'lg:col-span-4' : 'lg:col-span-5';
  const textColClass =
    hasImage && hasForm
      ? 'lg:col-span-4'
      : hasImage || hasForm
        ? 'lg:col-span-7'
        : 'lg:col-span-12 max-w-4xl mx-auto';

  return (
    <section
      className={`relative overflow-hidden border-b transition-colors ${
        isLight
          ? 'bg-gradient-to-r from-[#DCE9FB] via-[#EEF5FE] to-[#F4F8FF] text-[#0A2055] border-[#0A2055]/10'
          : 'bg-gradient-to-br from-[#0A2055] via-[#0E2A6B] to-[#1455D9] text-white border-white/10 shadow-lg'
      } pt-6 pb-12 sm:pt-8 sm:pb-14`}
    >
      {/* Subtle Ambient Background Glows */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-28 right-1/4 w-[420px] h-[420px] rounded-full blur-3xl ${
          isLight ? 'bg-white/80' : 'bg-[#1455D9]/40'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-24 left-1/3 w-96 h-96 rounded-full blur-3xl ${
          isLight ? 'bg-[#C9DDFB]/60' : 'bg-[#E4B052]/15'
        }`}
      />

      {/* Bottom Wave Accent (Matches Banner Design) */}
      {isLight && (
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 w-full h-10 sm:h-14"
        >
          <path
            d="M0,18 C360,72 960,72 1440,22 L1440,70 L0,70 Z"
            fill="#E4B052"
            opacity="0.85"
          />
          <path
            d="M0,26 C420,76 1020,74 1440,14 L1440,70 L0,70 Z"
            fill="#0A2055"
          />
        </svg>
      )}

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
        <Breadcrumb
          variant={isLight ? 'light' : 'dark'}
          className="mb-5"
          items={
            breadcrumbLabel
              ? [{ label: 'Home', to: '/' }, { label: breadcrumbLabel }]
              : undefined
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Banner Image Column */}
          {hasImage && (
            <div
              className={`${imageColClass} flex justify-center items-center ${
                isImageLeft ? 'lg:order-1' : 'lg:order-3'
              }`}
            >
              <div
                className={`relative w-full max-w-sm lg:max-w-none overflow-hidden rounded-2xl border select-none ${
                  isLight
                    ? 'bg-white border-[#0A2055]/12 shadow-[0_14px_34px_rgba(10,32,85,0.12)]'
                    : 'bg-white/10 border-white/20 shadow-xl'
                }`}
              >
                <img
                  key={safeImageUrl}
                  src={safeImageUrl}
                  alt={imageAlt}
                  onError={() => setImgError(true)}
                  className="w-full h-56 sm:h-64 lg:h-72 object-cover object-center block"
                />
              </div>
            </div>
          )}

          {/* Centered Hero Copy */}
          <div
            className={`${textColClass} flex flex-col items-center text-center ${
              isImageLeft ? 'lg:order-2' : 'lg:order-1'
            }`}
          >
            {/* Eyebrow Badge with Flanked Lines */}
            <div className="inline-flex items-center gap-3 mb-4">
              <span
                className={`h-[1px] w-7 sm:w-10 ${
                  isLight ? 'bg-[#0A2055]/30' : 'bg-[#E4B052]/50'
                }`}
              />
              <span
                className={`px-4 py-1 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider shadow-xs ${
                  isLight
                    ? 'bg-[#F5C25B] text-[#0A2055]'
                    : 'bg-[#E4B052]/20 border border-[#E4B052]/40 text-[#E4B052]'
                }`}
              >
                {eyebrow}
              </span>
              <span
                className={`h-[1px] w-7 sm:w-10 ${
                  isLight ? 'bg-[#0A2055]/30' : 'bg-[#E4B052]/50'
                }`}
              />
            </div>

            <h1
              className={`text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.15] mb-4 ${
                isLight ? 'text-[#0E3A8A]' : 'text-white'
              }`}
            >
              {title}
            </h1>

            <p
              className={`text-sm sm:text-base lg:text-[17px] leading-relaxed max-w-xl mb-7 ${
                isLight ? 'text-[#17233D]/85' : 'text-white/85'
              }`}
            >
              {description}
            </p>

            {/* Optional Metric Cards */}
            {stats && stats.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-7 w-full max-w-xl">
                {stats.map((stat, index) => (
                  <div
                    key={index}
                    className={`rounded-2xl p-3.5 sm:p-4 text-center transition-all ${
                      isLight
                        ? 'bg-white/80 backdrop-blur-md border border-[#0A2055]/10 shadow-sm'
                        : 'bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/15'
                    }`}
                  >
                    <div
                      className={`text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight ${
                        isLight ? 'text-[#1455D9]' : 'text-[#E4B052]'
                      }`}
                    >
                      {stat.value}
                    </div>
                    <div
                      className={`text-xs sm:text-sm font-bold mt-0.5 ${
                        isLight ? 'text-[#0A2055]' : 'text-white'
                      }`}
                    >
                      {stat.label}
                    </div>
                    {stat.subtext && (
                      <div
                        className={`text-[11px] mt-1 ${
                          isLight ? 'text-[#17233D]/70' : 'text-white/70'
                        }`}
                      >
                        {stat.subtext}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Blended Pill CTA Button */}
            {ctaLabel && (onCtaClick || ctaTo) && (
              <div className="flex flex-wrap items-center justify-center gap-4">
                {onCtaClick ? (
                  <button
                    type="button"
                    onClick={onCtaClick}
                    className={`group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-bold rounded-full transition-all duration-200 whitespace-nowrap cursor-pointer ${
                      isLight
                        ? 'bg-white/90 hover:bg-[#1455D9] text-[#0A2055] hover:text-white border border-[#1455D9]/20 shadow-[0_8px_24px_rgba(20,85,217,0.12)]'
                        : 'text-[#0A2055] bg-[#E4B052] hover:bg-white shadow-[0_6px_20px_rgba(255,133,27,0.3)] hover:-translate-y-0.5'
                    }`}
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                ) : ctaTo ? (
                  <AppLink
                    to={ctaTo}
                    className={`group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-bold rounded-full transition-all duration-200 whitespace-nowrap ${
                      isLight
                        ? 'bg-white/90 hover:bg-[#1455D9] text-[#0A2055] hover:text-white border border-[#1455D9]/20 shadow-[0_8px_24px_rgba(20,85,217,0.12)]'
                        : 'text-[#0A2055] bg-[#E4B052] hover:bg-white shadow-[0_6px_20px_rgba(255,133,27,0.3)] hover:-translate-y-0.5'
                    }`}
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </AppLink>
                ) : null}
              </div>
            )}
          </div>

          {/* Right Floating Enquiry Card */}
          {hasForm && (
            <div
              className={`${formColClass} relative w-full max-w-md mx-auto lg:max-w-none ${
                isImageLeft ? 'lg:order-3' : 'lg:order-2'
              }`}
            >
              <div
                className={`relative rounded-2xl overflow-hidden p-5 sm:p-6 text-[#17233D] ${
                  isLight
                    ? 'bg-white/95 backdrop-blur-md border border-[#0A2055]/10 shadow-[0_18px_45px_rgba(10,32,85,0.12)]'
                    : 'bg-white border border-white/20 shadow-2xl'
                }`}
              >
                <EnquiryFormFields idPrefix="page-header" compact />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};