import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CreditCard,
  Lock,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react';
import { AppLink } from '../context/RouterContext';
import { useCms } from '../context/CmsContext';
import { Reveal, StaggerGroup, StaggerItem } from './motion/MotionPrimitives';

export interface PaymentPlanItem {
  id: string;
  name: string;
  duration: string;
  price: string;
  taxLabel: string;
  stipendNote: string;
  description?: string;
  featuredLabel?: string;
  highlighted?: boolean;
  active?: boolean;
  features: string[];
  ctaLabel: string;
  razorpayUrl: string;
}

export interface PaymentPlansSectionData {
  eyebrow?: string;
  title?: string;
  description?: string;
  defaultRazorpayUrl?: string;
  paymentNote?: string;
  acceptedMethodsText?: string;
  supportNote?: string;
  plans?: PaymentPlanItem[];
}

const ALLOWED_RAZORPAY_HOSTS = ['razorpay.com', 'rzp.io'];

/**
 * Strictly validates that an external payment redirect URL uses HTTPS and points
 * to an official Razorpay host (razorpay.com, *.razorpay.com, rzp.io, *.rzp.io).
 */
export function isSafeRazorpayUrl(raw?: string | null): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_RAZORPAY_HOSTS.some(
      (allowed) => host === allowed || host.endsWith(`.${allowed}`)
    );
  } catch {
    return false;
  }
}

export const DEFAULT_PAYMENT_PLANS_DATA: Required<PaymentPlansSectionData> = {
  eyebrow: 'Programme Fee Structure',
  title: 'Transparent One-Time Fee for Every Track',
  description:
    'One-time programme fee inclusive of live classes, session recordings, weekly 1:1 mentorship, assessments, and compulsory internship (with ₹100/day OJT stipend).',
  defaultRazorpayUrl: 'https://razorpay.com/',
  paymentNote:
    'Payments are securely processed via Razorpay. GST is applicable as per prevailing tax norms and an official fee receipt is issued upon confirmation.',
  acceptedMethodsText: 'UPI · Credit & Debit Cards · NetBanking · Wallets · EMI',
  supportNote: 'Need help choosing a track or completing your fee payment?',
  plans: [
    {
      id: 'foundation',
      name: 'FOUNDATION',
      duration: '2 MONTHS',
      price: '₹14,999',
      taxLabel: '+ GST',
      stipendNote: 'Includes Compulsory Internship + ₹100/day OJT Stipend',
      description:
        'Essential insurance fundamentals, policy operations, and practical OJT exposure for beginners.',
      featuredLabel: '',
      highlighted: false,
      active: true,
      features: [
        'Live interactive online classes & full session recordings',
        'Weekly 1:1 mentorship with industry practitioners',
        'Structured module assessments & performance feedback',
        'Compulsory internship with ₹100/day OJT stipend',
        'Course & Internship completion certificates',
      ],
      ctaLabel: 'Pay ₹14,999 via Razorpay',
      razorpayUrl: 'https://razorpay.com/',
    },
    {
      id: 'professional',
      name: 'PROFESSIONAL',
      duration: '3 MONTHS',
      price: '₹19,999',
      taxLabel: '+ GST',
      stipendNote: 'Includes Compulsory Internship + ₹100/day OJT Stipend',
      description:
        'Comprehensive life, general, and corporate insurance operations with deeper practical casework.',
      featuredLabel: 'Recommended Track',
      highlighted: true,
      active: true,
      features: [
        'Live interactive online classes & full session recordings',
        'Weekly 1:1 mentorship & guided case study reviews',
        'End-to-end assessments across Life, General & Corporate lines',
        'Compulsory internship with ₹100/day OJT stipend',
        'Verified credentials + interview & placement preparation',
      ],
      ctaLabel: 'Pay ₹19,999 via Razorpay',
      razorpayUrl: 'https://razorpay.com/',
    },
    {
      id: 'advanced',
      name: 'ADVANCED',
      duration: '6 MONTHS',
      price: '₹29,999',
      taxLabel: '+ GST',
      stipendNote: 'Includes Compulsory Internship + ₹100/day OJT Stipend',
      description:
        'Extended specialization covering commercial risk, claims workflows, underwriting basics, and career readiness.',
      featuredLabel: '',
      highlighted: false,
      active: true,
      features: [
        'Full 6-month live curriculum & lifetime session recordings',
        'Weekly 1:1 senior mentor coaching & career roadmap',
        'Advanced corporate risk, claims & broking assessments',
        'Extended compulsory internship with ₹100/day OJT stipend',
        'Dedicated placement assistance & portfolio credentialing',
      ],
      ctaLabel: 'Pay ₹29,999 via Razorpay',
      razorpayUrl: 'https://razorpay.com/',
    },
  ],
};

interface PaymentPlansSectionProps {
  data?: Record<string, any>;
}

export const PaymentPlansSection: React.FC<PaymentPlansSectionProps> = ({ data }) => {
  const { settings } = useCms();
  const [urlWarningPlanId, setUrlWarningPlanId] = useState<string | null>(null);

  const eyebrow =
    typeof data?.eyebrow === 'string' && data.eyebrow.trim()
      ? data.eyebrow.trim()
      : DEFAULT_PAYMENT_PLANS_DATA.eyebrow;
  const title =
    typeof data?.title === 'string' && data.title.trim()
      ? data.title.trim()
      : DEFAULT_PAYMENT_PLANS_DATA.title;
  const description =
    typeof data?.description === 'string' && data.description.trim()
      ? data.description.trim()
      : DEFAULT_PAYMENT_PLANS_DATA.description;
  const defaultRazorpayUrl =
    typeof data?.defaultRazorpayUrl === 'string' && data.defaultRazorpayUrl.trim()
      ? data.defaultRazorpayUrl.trim()
      : DEFAULT_PAYMENT_PLANS_DATA.defaultRazorpayUrl;
  const paymentNote =
    typeof data?.paymentNote === 'string' && data.paymentNote.trim()
      ? data.paymentNote.trim()
      : DEFAULT_PAYMENT_PLANS_DATA.paymentNote;
  const acceptedMethodsText =
    typeof data?.acceptedMethodsText === 'string' && data.acceptedMethodsText.trim()
      ? data.acceptedMethodsText.trim()
      : DEFAULT_PAYMENT_PLANS_DATA.acceptedMethodsText;
  const supportNote =
    typeof data?.supportNote === 'string' && data.supportNote.trim()
      ? data.supportNote.trim()
      : DEFAULT_PAYMENT_PLANS_DATA.supportNote;

  const plans: PaymentPlanItem[] =
    Array.isArray(data?.plans) && data.plans.length > 0
      ? (data.plans as PaymentPlanItem[])
      : DEFAULT_PAYMENT_PLANS_DATA.plans;

  const resolvePlanRazorpayUrl = (plan: PaymentPlanItem): string | null => {
    const candidate =
      typeof plan.razorpayUrl === 'string' && plan.razorpayUrl.trim()
        ? plan.razorpayUrl.trim()
        : defaultRazorpayUrl;
    return isSafeRazorpayUrl(candidate) ? candidate : null;
  };

  return (
    <section
      id="programme-fee-structure"
      className="py-16 sm:py-20 bg-[#F5F8FC] border-b border-[#0A2055]/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <Reveal direction="up" className="max-w-3xl mx-auto text-center mb-12 sm:mb-14">
          <p className="text-sm font-semibold text-[#1455D9] mb-2">{eyebrow}</p>
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0A2055] tracking-tight leading-tight text-balance mb-4">
            {title}
          </h2>
          <p className="text-base sm:text-lg text-[#17233D]/80 leading-relaxed">
            {description}
          </p>
        </Reveal>

        {/* Pricing Plans Grid */}
        <StaggerGroup
          staggerDelay={0.08}
          className={`grid grid-cols-1 gap-6 lg:gap-7 items-stretch ${
            plans.length === 1
              ? 'max-w-lg mx-auto'
              : plans.length === 2
                ? 'md:grid-cols-2 max-w-4xl mx-auto'
                : 'lg:grid-cols-3'
          }`}
        >
          {plans.map((plan, index) => {
            const isHighlighted = Boolean(plan.highlighted);
            const isActive = plan.active !== false;
            const safeUrl = resolvePlanRazorpayUrl(plan);
            const features = Array.isArray(plan.features)
              ? plan.features.filter((f) => typeof f === 'string' && f.trim().length > 0)
              : [];
            const planKey = plan.id || `${plan.name}-${index}`;

            return (
              <StaggerItem key={planKey} className="h-full flex">
                <article
                  className={`w-full flex flex-col justify-between rounded-2xl p-7 sm:p-8 transition-transform duration-200 hover:-translate-y-1 ${
                    isHighlighted
                      ? 'bg-[#0A2055] text-white border border-[#0A2055] shadow-[0_20px_50px_rgba(10,32,85,0.22)]'
                      : 'bg-white text-[#0A2055] border border-[#0A2055]/12 shadow-[0_8px_24px_rgba(10,32,85,0.05)]'
                  }`}
                >
                  <div>
                    {/* Plan Name & Duration Header (unboxed typography, zero pill clutter) */}
                    <div
                      className={`pb-5 mb-6 border-b ${
                        isHighlighted ? 'border-white/15' : 'border-[#0A2055]/10'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <h3
                          className={`font-[family-name:var(--font-display)] text-xl sm:text-2xl font-extrabold tracking-tight ${
                            isHighlighted ? 'text-white' : 'text-[#0A2055]'
                          }`}
                        >
                          {plan.name || 'Programme Track'}
                        </h3>
                        <span
                          className={`text-xs font-bold tracking-wider whitespace-nowrap shrink-0 ${
                            isHighlighted ? 'text-[#E4B052]' : 'text-[#1455D9]'
                          }`}
                        >
                          {plan.duration}
                        </span>
                      </div>

                      {plan.featuredLabel && (
                        <p
                          className={`mt-1.5 text-xs font-semibold ${
                            isHighlighted ? 'text-[#E4B052]' : 'text-[#1455D9]'
                          }`}
                        >
                          {plan.featuredLabel}
                        </p>
                      )}

                      {plan.description && (
                        <p
                          className={`mt-2.5 text-sm leading-relaxed ${
                            isHighlighted ? 'text-white/80' : 'text-[#17233D]/75'
                          }`}
                        >
                          {plan.description}
                        </p>
                      )}
                    </div>

                    {/* Price & Tax Lockup */}
                    <div className="mb-5">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span
                          className={`font-[family-name:var(--font-display)] text-4xl sm:text-[42px] font-extrabold tracking-tight tabular-nums leading-none ${
                            isHighlighted ? 'text-white' : 'text-[#0A2055]'
                          }`}
                        >
                          {plan.price}
                        </span>
                        {plan.taxLabel && (
                          <span
                            className={`text-sm font-bold ${
                              isHighlighted ? 'text-white/80' : 'text-[#17233D]/70'
                            }`}
                          >
                            {plan.taxLabel}
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-2 text-xs font-medium ${
                          isHighlighted ? 'text-white/70' : 'text-[#17233D]/65'
                        }`}
                      >
                        One-time programme fee
                      </p>
                    </div>

                    {/* Compulsory Internship & OJT Stipend Highlight */}
                    {plan.stipendNote && (
                      <div
                        className={`rounded-xl px-4 py-3 mb-6 border text-xs sm:text-sm font-semibold leading-snug ${
                          isHighlighted
                            ? 'bg-white/10 border-[#E4B052]/40 text-[#FDE68A]'
                            : 'bg-[#F5F8FC] border-[#1455D9]/20 text-[#0A2055]'
                        }`}
                      >
                        {plan.stipendNote}
                      </div>
                    )}

                    {/* Included Features */}
                    {features.length > 0 && (
                      <ul className="space-y-3 mb-8">
                        {features.map((feature, fIdx) => (
                          <li
                            key={`${planKey}-feat-${fIdx}`}
                            className={`flex items-start gap-2.5 text-sm leading-relaxed ${
                              isHighlighted ? 'text-white/90' : 'text-[#17233D]/85'
                            }`}
                          >
                            <Check
                              className={`w-4 h-4 mt-1 shrink-0 ${
                                isHighlighted ? 'text-[#E4B052]' : 'text-[#1455D9]'
                              }`}
                              aria-hidden="true"
                            />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Razorpay Redirect Action */}
                  <div className="pt-2 space-y-2.5">
                    {!isActive ? (
                      <button
                        type="button"
                        disabled
                        className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-bold cursor-not-allowed whitespace-nowrap ${
                          isHighlighted
                            ? 'bg-white/15 text-white/60'
                            : 'bg-slate-100 text-slate-400 border border-slate-200'
                        }`}
                      >
                        <span>Admissions Currently Paused</span>
                      </button>
                    ) : safeUrl ? (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 ${
                          isHighlighted
                            ? 'bg-[#E4B052] hover:bg-[#F3C873] text-[#0A2055] focus-visible:outline-[#E4B052]'
                            : 'bg-[#1455D9] hover:bg-[#0A2055] text-white focus-visible:outline-[#1455D9]'
                        }`}
                      >
                        <CreditCard className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{plan.ctaLabel || 'Pay Now via Razorpay'}</span>
                        <ArrowUpRight
                          className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setUrlWarningPlanId(planKey)}
                          className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                            isHighlighted
                              ? 'bg-[#E4B052] hover:bg-[#F3C873] text-[#0A2055]'
                              : 'bg-[#1455D9] hover:bg-[#0A2055] text-white'
                          }`}
                        >
                          <CreditCard className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{plan.ctaLabel || 'Pay Now via Razorpay'}</span>
                        </button>
                        {urlWarningPlanId === planKey && (
                          <p
                            role="status"
                            className={`text-xs leading-relaxed ${
                              isHighlighted ? 'text-amber-200' : 'text-amber-800'
                            }`}
                          >
                            Razorpay payment link for this track is being updated. Please contact our
                            admissions desk at {settings.phoneDisplay} or add an official{' '}
                            <code>https://rzp.io/...</code> /{' '}
                            <code>https://pages.razorpay.com/...</code> link in the Admin Panel.
                          </p>
                        )}
                      </>
                    )}

                    <p
                      className={`flex items-center justify-center gap-1.5 text-[11px] font-medium ${
                        isHighlighted ? 'text-white/70' : 'text-[#17233D]/60'
                      }`}
                    >
                      <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>Redirects to official Razorpay checkout</span>
                    </p>
                  </div>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        {/* Payment Assurance & Admissions Support Footer Row */}
        <Reveal direction="up" delay={0.12} className="mt-12 pt-8 border-t border-[#0A2055]/12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A2055]">
                <ShieldCheck className="w-4 h-4 text-[#1455D9]" aria-hidden="true" />
                <span>Razorpay Verified Checkout</span>
                <span className="text-[#0A2055]/30" aria-hidden="true">
                  ·
                </span>
                <span className="font-semibold text-[#17233D]/70 normal-case tracking-normal">
                  {acceptedMethodsText}
                </span>
              </div>
              <p className="text-sm text-[#17233D]/75 leading-relaxed">{paymentNote}</p>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:justify-end items-start sm:items-center gap-3">
              <p className="text-xs font-medium text-[#17233D]/75 lg:hidden">{supportNote}</p>
              <AppLink
                to="/contact-us"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-[#0A2055] text-[#0A2055] hover:text-white border border-[#0A2055]/15 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <PhoneCall className="w-4 h-4" aria-hidden="true" />
                <span>Talk to Admissions</span>
              </AppLink>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
