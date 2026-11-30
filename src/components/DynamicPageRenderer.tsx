import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  FileCheck,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  PhoneCall,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppLink, type AppRoutePath } from '../context/RouterContext';
import { useCms } from '../context/CmsContext';
import { useResolvedCmsValue } from '../services/firestoreMediaService';
import type { CmsPageId, CmsSection } from '../types/cms';
import { PageMeta } from './PageMeta';
import { PageHeader } from './PageHeader';
import { HeroSection } from './HeroSection';
import { AboutSection } from './AboutSection';
import { InstructorSection } from './InstructorSection';
import { KeyMetricsSection } from './KeyMetricsSection';
import { CareerCounsellorSection } from './CareerCounsellorSection';
import { TestimonialsSection } from './TestimonialsSection';
import { PlacementAssistanceSection } from './PlacementAssistanceSection';
import { TeamMemberSection } from './TeamMemberSection';
import { FinalCTA } from './FinalCTA';
import { InternshipSection } from './InternshipSection';
import { AvailableInternshipDomains } from './AvailableInternshipDomains';
import { EligibilitySection } from './EligibilitySection';
import { ProcessSection } from './ProcessSection';
import { LearningSection } from './LearningSection';
import { BenefitsSection } from './BenefitsSection';
import { FAQSection } from './FAQSection';
import { EnquiryForm } from './EnquiryForm';
import { NeedHelpSection } from './NeedHelpSection';
import { PaymentPlansSection } from './PaymentPlansSection';
import {
  AnimatedCounter,
  EASE_PREMIUM,
  MotionCard,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from './motion/MotionPrimitives';
import {
  FloatingOrb,
  MagneticButton,
  SpotlightCard,
  TextReveal,
} from './motion/SiteEffects';

const AASAN_BIMA_LOGO = '/assets/aistudio/logo.png';
const DIRECTORY_ICONS = [Compass, Briefcase, BookOpen, CheckCircle2, PhoneCall];
const CREDENTIAL_ICONS = [Award, FileCheck, Briefcase];

interface BlogArticleItem {
  id: string;
  slug?: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  authorRole: string;
  publishedDate: string;
  readTime: string;
  featured?: boolean;
  tags: string[];
  content: string[];
  keyTakeaways: string[];
}

/* ── 1. Quick Facts Strip ── */
const QuickFactsBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  const items: Array<{ label: string; value: string }> = Array.isArray(data?.items)
    ? data.items
    : [];
  if (items.length === 0) return null;

  return (
    <section className="border-b border-[#0A2055]/10 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <StaggerGroup
          staggerDelay={0.07}
          className="grid grid-cols-2 lg:grid-cols-4 gap-6 divide-y sm:divide-y-0 lg:divide-x divide-[#0A2055]/10"
        >
          {items.map((item, idx) => (
            <StaggerItem
              key={`${item.label}-${idx}`}
              className={`pt-3 sm:pt-0 ${idx > 0 ? 'lg:pl-6' : ''}`}
            >
              <p className="text-xs font-bold uppercase tracking-wider text-[#1455D9] mb-1">
                {item.label}
              </p>
              <p className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-extrabold text-[#0A2055]">
                {item.value}
              </p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
};

/* ── 2. Page Directory Cards ── */
const PageDirectoryBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  const cards: Array<{ title: string; description: string; to: AppRoutePath; cta: string }> =
    Array.isArray(data?.cards) ? data.cards : [];

  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal direction="up" className="max-w-3xl mx-auto text-center mb-12">
          <p className="text-sm font-semibold text-[#1455D9] mb-2">
            {data?.eyebrow ?? 'Explore AASAN BIMA EDUCATION'}
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0A2055] tracking-tight mb-3">
            {data?.title ?? 'Everything You Need to Know Before Enrolling'}
          </h2>
          <p className="text-base sm:text-lg text-[#17233D]/80 leading-relaxed">
            {data?.description ?? ''}
          </p>
        </Reveal>

        <StaggerGroup
          staggerDelay={0.08}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6"
        >
          {cards.map((card, idx) => {
            const Icon = DIRECTORY_ICONS[idx % DIRECTORY_ICONS.length];
            const spanClass =
              cards.length === 5
                ? idx < 3
                  ? 'lg:col-span-2'
                  : idx === 3
                    ? 'lg:col-span-3'
                    : 'lg:col-span-3 sm:col-span-2'
                : 'lg:col-span-2';
            return (
              <StaggerItem key={`${card.title}-${idx}`} className={spanClass}>
                <MotionCard className="group h-full bg-[#F5F8FC]/65 border border-[#0A2055]/10 rounded-2xl p-6 sm:p-7 flex flex-col justify-between hover:bg-white hover:border-[#1455D9]/35 hover:shadow-[0_14px_34px_rgba(10,32,85,0.08)] transition-colors duration-200">
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-[#0A2055] flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
                      <Icon className="w-5 h-5 text-[#E4B052]" aria-hidden="true" />
                    </div>
                    <h3 className="text-xl font-bold text-[#0A2055] mb-2">{card.title}</h3>
                    <p className="text-sm sm:text-base text-[#17233D]/80 leading-relaxed mb-5">
                      {card.description}
                    </p>
                  </div>

                  <AppLink
                    to={card.to || '/contact-us'}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1455D9] hover:text-[#0A2055] transition-colors"
                  >
                    <span>{card.cta || 'Learn More'}</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </AppLink>
                </MotionCard>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
};

/* ── 3. Credentials & Accreditations Showcase ── */
const CredentialsBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  const credentials: Array<{
    id: string;
    title: string;
    subtitle: string;
    completionLabel?: string;
  }> =
    Array.isArray(data?.credentials) && data.credentials.length > 0
      ? data.credentials
      : [
          {
            id: 'certificate',
            title: 'INSURANCE TRAINING CERTIFICATE',
            subtitle: 'COURSE COMPLETION CERTIFICATE',
            completionLabel: 'Insurance Training Course',
          },
        ];

  const [activeId, setActiveId] = useState(credentials[0].id);
  const [verifyId, setVerifyId] = useState('');
  const [verifyMessage, setVerifyMessage] = useState<{
    type: 'error' | 'info';
    text: string;
  } | null>(null);
  const [logoError, setLogoError] = useState(false);

  const activeItem = credentials.find((c) => c.id === activeId) ?? credentials[0];

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = verifyId.trim();
    if (!trimmed) {
      setVerifyMessage({ type: 'error', text: 'Please enter a valid credential verification ID.' });
      return;
    }
    setVerifyMessage({
      type: 'info',
      text: `Verification request logged for ID "${trimmed}". Contact our team for official employer confirmation.`,
    });
  };

  return (
    <section className="py-20 bg-[#F5F8FC] border-t border-b border-[#0A2055]/10 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal direction="up" className="max-w-3xl mx-auto text-center mb-14">
          <span className="inline-block px-3.5 py-1.5 rounded-full bg-[#1455D9]/10 border border-[#1455D9]/20 text-[#1455D9] text-xs font-extrabold tracking-wider uppercase mb-3 shadow-xs">
            {data?.eyebrow ?? 'Accreditations & Credentials'}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0A2055] tracking-tight mb-4 leading-tight">
            {data?.title ?? 'Earn Globally Recognized Professional Credentials'}
          </h2>
          <p className="text-base sm:text-lg text-[#17233D]/80 leading-relaxed">
            {data?.description ?? ''}
          </p>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <Reveal direction="right" className="lg:col-span-4 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0A2055]/65">
              Available Credentials:
            </p>

            {credentials.map((item, idx) => {
              const isActive = activeItem.id === item.id;
              const Icon = CREDENTIAL_ICONS[idx % CREDENTIAL_ICONS.length];
              return (
                <motion.button
                  key={`${item.id}-${idx}`}
                  type="button"
                  whileHover={{ x: 3 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setActiveId(item.id)}
                  className={`relative w-full text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex items-start gap-3.5 cursor-pointer shadow-xs ${
                    isActive
                      ? 'bg-white border-[#1455D9] shadow-md ring-2 ring-[#1455D9]/20'
                      : 'bg-white/80 border-[#0A2055]/10 hover:bg-white hover:border-[#0A2055]/25'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isActive ? 'bg-[#1455D9] text-white' : 'bg-[#0A2055]/10 text-[#0A2055]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4
                      className={`text-sm sm:text-base font-bold ${
                        isActive ? 'text-[#1455D9]' : 'text-[#0A2055]'
                      }`}
                    >
                      {item.title}
                    </h4>
                    <p className="text-xs text-[#17233D]/65 font-medium mt-0.5">{item.subtitle}</p>
                  </div>
                </motion.button>
              );
            })}

            <div className="bg-white rounded-2xl border border-[#0A2055]/10 p-5 mt-6 shadow-xs">
              <h5 className="text-xs font-bold uppercase tracking-wider text-[#1455D9] mb-2 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#C69232]" />
                {data?.recruitmentTitle ?? 'Accelerate Recruitment'}
              </h5>
              <p className="text-xs sm:text-sm text-[#17233D]/80 leading-relaxed">
                {data?.recruitmentPrefix ??
                  'Our graduates can link certificates directly to their LinkedIn resume profile, increasing organic HR direct message requests by up to'}{' '}
                <AnimatedCounter
                  target={typeof data?.recruitmentStat === 'number' ? data.recruitmentStat : 85}
                  suffix={data?.recruitmentSuffix ?? '%.'}
                  className="font-bold text-[#0A2055]"
                />
              </p>
            </div>
          </Reveal>

          <Reveal direction="left" delay={0.1} className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-3xl border border-[#0A2055]/15 p-4 sm:p-6 shadow-[0_20px_50px_rgba(10,32,85,0.12)] relative overflow-hidden">
              <motion.div
                animate={{ scale: [1, 1.08, 1], opacity: [0.85, 1, 0.85] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-16 -right-16 w-48 h-48 bg-[#C69232]/10 rounded-full pointer-events-none"
              />
              <motion.div
                animate={{ scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-16 -left-16 w-48 h-48 bg-[#0A2055]/5 rounded-full pointer-events-none"
              />

              <div className="relative border-2 border-[#0A2055]/25 rounded-2xl p-6 sm:p-10 bg-gradient-to-b from-[#FFFEFA] via-white to-[#F8FAFD] text-center">
                <div className="pointer-events-none absolute inset-2 rounded-xl border border-[#C69232]/40" />

                <div className="relative flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 mb-6 border-b border-[#0A2055]/10">
                  {!logoError ? (
                    <img
                      src={AASAN_BIMA_LOGO}
                      alt="AASAN BIMA EDU — Insurance Education Made Simple"
                      onError={() => setLogoError(true)}
                      className="h-14 sm:h-16 w-auto object-contain"
                    />
                  ) : (
                    <div className="text-center sm:text-left">
                      <div className="font-serif text-xl sm:text-2xl font-bold tracking-wide text-[#0A2055]">
                        AASAN BIMA <span className="text-[#C69232]">EDU</span>
                      </div>
                      <div className="text-[10px] tracking-[0.18em] uppercase text-[#0A2055]/75 font-semibold">
                        Insurance Education Made Simple
                      </div>
                    </div>
                  )}

                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0A2055] text-[#F3D08A] text-[11px] font-bold uppercase tracking-widest shadow-xs">
                    <Award className="w-3.5 h-3.5 text-[#E4B052]" />
                    Official Credential
                  </div>
                </div>

                <p className="relative text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-[#C69232] mb-1.5">
                  {data?.certificateEyebrow ?? 'AASAN BIMA EDU • Credential Registry'}
                </p>
                <h3 className="relative font-serif text-2xl sm:text-4xl font-bold text-[#0A2055] tracking-tight mb-2">
                  {data?.certificateTitle ?? 'Certificate of Achievement'}
                </h3>
                <p className="relative text-xs sm:text-sm text-[#17233D]/65 italic mb-5">
                  This is to formally certify that
                </p>

                <div className="relative inline-block px-6 pb-2 mb-6 border-b-2 border-[#C69232]/60">
                  <p className="font-serif text-3xl sm:text-4xl font-bold text-[#0A2055]">
                    {data?.recipientPlaceholder ?? 'John Doe'}
                  </p>
                </div>

                <AnimatePresence mode="wait">
                  <motion.p
                    key={activeItem.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                    className="relative text-xs sm:text-sm text-[#17233D]/80 max-w-xl mx-auto leading-relaxed mb-8"
                  >
                    has successfully completed the{' '}
                    <strong className="text-[#0A2055] font-semibold">
                      {activeItem.completionLabel || activeItem.title}
                    </strong>{' '}
                    and demonstrated practical proficiency in insurance operations, policy
                    structuring, and risk assessment.
                  </motion.p>
                </AnimatePresence>

                <div className="relative grid grid-cols-1 sm:grid-cols-3 items-end gap-6 pt-6 border-t border-[#0A2055]/10 text-xs">
                  <div className="text-center sm:text-left">
                    <p className="font-serif italic text-base text-[#0A2055]">
                      {data?.directorName ?? 'Amit Soni'}
                    </p>
                    <div className="w-32 mx-auto sm:mx-0 border-t border-[#0A2055]/25 my-1" />
                    <p className="font-bold text-[#0A2055] text-[11px]">
                      {data?.directorName ?? 'Amit Soni'}
                    </p>
                    <p className="text-[11px] text-[#17233D]/60">
                      {data?.directorRole ?? 'Director, AASAN BIMA EDU'}
                    </p>
                  </div>

                  <div className="flex flex-col items-center justify-center">
                    <motion.div
                      whileHover={{ rotate: 12, scale: 1.06 }}
                      transition={{ duration: 0.25 }}
                      className="w-14 h-14 rounded-full border-2 border-dashed border-[#C69232] bg-[#C69232]/10 flex items-center justify-center text-[#0A2055] shadow-2xs"
                    >
                      <ShieldCheck className="w-6 h-6 text-[#C69232]" />
                    </motion.div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A2055]/70 mt-1.5">
                      Authenticated
                    </span>
                  </div>

                  <div className="bg-[#0A2055]/[0.04] border border-[#0A2055]/10 px-4 py-2.5 rounded-xl text-center sm:text-right font-mono text-[11px]">
                    <div className="text-[#0A2055] font-bold">
                      {data?.sampleVerifyId ?? 'ID: AL-INTR-2026-0587'}
                    </div>
                    <div className="text-emerald-700 font-semibold mt-0.5">
                      Verified &amp; Active
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#0A2055]/12 p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0A2055] mb-3 flex items-center gap-2">
                <Search className="w-4 h-4 text-[#1455D9]" />
                {data?.registryTitle ?? 'Employer Credential Verification Registry'}
              </p>
              <form onSubmit={handleVerifySubmit} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Enter verification ID (e.g., AL-829402)"
                    value={verifyId}
                    onChange={(e) => {
                      setVerifyId(e.target.value);
                      if (verifyMessage) setVerifyMessage(null);
                    }}
                    className="w-full px-4 py-3 bg-[#F5F8FC] border border-[#0A2055]/15 rounded-xl text-xs sm:text-sm text-[#0A2055] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1455D9] transition-shadow"
                  />
                </div>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0A2055] hover:bg-[#1455D9] text-white text-xs sm:text-sm font-bold rounded-xl transition-colors cursor-pointer shrink-0 shadow-sm"
                >
                  Verify ID
                </motion.button>
              </form>
              {verifyMessage && (
                <p
                  role="status"
                  className={`mt-3 text-xs font-medium px-3.5 py-2.5 rounded-lg border ${
                    verifyMessage.type === 'error'
                      ? 'bg-red-50 border-red-200 text-red-700'
                      : 'bg-blue-50 border-blue-200 text-[#0A2055]'
                  }`}
                >
                  {verifyMessage.text}
                </p>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

/* ── 4. About Philosophy Callout ── */
const AboutPhilosophyBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => (
  <section className="py-14 sm:py-16 bg-[#F5F8FC] border-y border-[#0A2055]/8 overflow-hidden">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <Reveal direction="right">
        <div className="group bg-white border border-[#0A2055]/10 rounded-2xl p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-[0_6px_24px_rgba(10,32,85,0.04)] hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(10,32,85,0.08)] transition-all duration-300">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1455D9]">
              <ShieldCheck
                className="w-4 h-4 text-[#E4B052] transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
                aria-hidden="true"
              />
              <span>{data?.eyebrow ?? 'Our Educational Philosophy'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0A2055] tracking-tight">
              {data?.title ?? 'Clarity Before Complexity'}
            </h2>
            <p className="text-base text-[#17233D]/80 leading-relaxed">
              {data?.description ?? ''}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            {data?.primaryCtaLabel && (
              <AppLink
                to={(data?.primaryCtaTo as AppRoutePath) || '/what-you-learn'}
                className="group/btn w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1455D9] hover:bg-[#0A2055] active:scale-[0.99] rounded-lg transition-all duration-200"
              >
                <span>{data.primaryCtaLabel}</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                  aria-hidden="true"
                />
              </AppLink>
            )}
            {data?.secondaryCtaLabel && (
              <AppLink
                to={(data?.secondaryCtaTo as AppRoutePath) || '/contact-us'}
                className="w-full inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-[#0A2055] bg-[#F5F8FC] hover:bg-[#0A2055]/8 active:scale-[0.99] border border-[#0A2055]/15 rounded-lg transition-all duration-200"
              >
                {data.secondaryCtaLabel}
              </AppLink>
            )}
          </div>
        </div>
      </Reveal>
    </div>
  </section>
);

/* ── 5. Blog Featured Spotlight ── */
const BlogFeaturedBlock: React.FC<{
  data: Record<string, any>;
  articles: BlogArticleItem[];
  onReadArticle: (article: BlogArticleItem) => void;
}> = ({ data, articles, onReadArticle }) => {
  const featured = useMemo(
    () => articles.find((a) => a.featured) || articles[0],
    [articles]
  );
  if (!featured) return null;

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-[#0A2055]/10 relative overflow-hidden">
      <FloatingOrb
        durationSec={9}
        travelPx={14}
        className="absolute -top-24 right-10 w-80 h-80 rounded-full bg-[#1455D9]/[0.05] blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal direction="up">
          <SpotlightCard
            spotlightColor="rgba(20, 85, 217, 0.08)"
            className="rounded-3xl bg-gradient-to-br from-[#F5F8FC] via-white to-[#F5F8FC]/70 border border-[#0A2055]/12 p-6 sm:p-10 shadow-[0_16px_44px_rgba(10,32,85,0.07)]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0A2055] text-[#E4B052] text-xs font-bold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{data?.badgeLabel ?? 'Featured Guide'}</span>
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#1455D9]/10 text-[#1455D9] text-xs font-bold">
                    {featured.category}
                  </span>
                </div>

                <TextReveal>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0A2055] leading-tight tracking-tight">
                    {featured.title}
                  </h2>
                </TextReveal>

                <p className="text-sm sm:text-base text-[#17233D]/80 leading-relaxed">
                  {featured.excerpt}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-[#17233D]/70">
                  <span className="inline-flex items-center gap-1.5 text-[#0A2055]">
                    <User className="w-4 h-4 text-[#1455D9]" />
                    <span>{featured.author}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#C69232]" />
                    <span>{featured.publishedDate}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#1455D9]" />
                    <span>{featured.readTime}</span>
                  </span>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col justify-between bg-white rounded-2xl border border-[#0A2055]/10 p-6 space-y-5 shadow-xs">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1455D9] mb-2.5 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-[#E4B052]" />
                    <span>{data?.takeawaysHeading ?? 'Key Takeaways'}</span>
                  </p>
                  <ul className="space-y-2 text-xs sm:text-sm text-[#17233D]/80">
                    {(featured.keyTakeaways || []).map((point, idx) => (
                      <li key={`${point}-${idx}`} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1455D9] mt-2 shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <MagneticButton strength={0.16} className="w-full">
                  <button
                    type="button"
                    onClick={() => onReadArticle(featured)}
                    className="group w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#0A2055] hover:bg-[#1455D9] text-white text-sm font-bold transition-colors cursor-pointer"
                  >
                    <span>{data?.ctaLabel ?? 'Read Full Article'}</span>
                    <ArrowRight className="w-4 h-4 text-[#E4B052] transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </MagneticButton>
              </div>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
};

/* ── 6. Blog Articles Grid ── */
const BlogArticlesBlock: React.FC<{
  data: Record<string, any>;
  onReadArticle: (article: BlogArticleItem) => void;
}> = ({ data, onReadArticle }) => {
  const articles: BlogArticleItem[] = Array.isArray(data?.articles) ? data.articles : [];
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(articles.map((a) => a.category).filter(Boolean)));
    return ['All', ...unique];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesCategory =
        selectedCategory === 'All' || article.category === selectedCategory;
      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.excerpt.toLowerCase().includes(query) ||
        article.author.toLowerCase().includes(query) ||
        (article.tags || []).some((t) => t.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });
  }, [articles, selectedCategory, searchQuery]);

  return (
    <section className="py-16 sm:py-20 bg-[#F5F8FC]/65">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10">
          <div
            role="tablist"
            aria-label="Filter articles by category"
            className="flex flex-wrap items-center gap-2"
          >
            {categories.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#0A2055] text-white shadow-sm'
                      : 'bg-white text-[#0A2055] border border-[#0A2055]/12 hover:border-[#1455D9]/40'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              className="w-4 h-4 text-[#0A2055]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={data?.searchPlaceholder ?? 'Search topics, authors, tags...'}
              aria-label="Search blog articles"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#0A2055]/15 text-sm text-[#0A2055] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1455D9]"
            />
          </div>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#0A2055]/10 p-10 text-center space-y-3">
            <p className="text-lg font-bold text-[#0A2055]">No articles matched your filter</p>
            <p className="text-sm text-[#17233D]/70">
              Try clearing your search term or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#1455D9] text-white text-xs font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <StaggerGroup
            staggerDelay={0.07}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
          >
            {filteredArticles.map((article, idx) => (
              <StaggerItem key={article.id || idx} className="h-full">
                <SpotlightCard
                  spotlightColor="rgba(20, 85, 217, 0.08)"
                  className="group h-full bg-white rounded-2xl border border-[#0A2055]/10 p-6 flex flex-col justify-between shadow-[0_8px_28px_rgba(10,32,85,0.05)] hover:border-[#1455D9]/35 hover:shadow-[0_18px_40px_rgba(10,32,85,0.1)] transition-shadow duration-300"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="px-3 py-1 rounded-full bg-[#F5F8FC] border border-[#0A2055]/10 text-[#1455D9] text-[11px] font-bold">
                        {article.category}
                      </span>
                      <span className="text-xs font-medium text-[#17233D]/60 inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {article.readTime}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-extrabold text-[#0A2055] group-hover:text-[#1455D9] transition-colors leading-snug mb-3">
                      {article.title}
                    </h3>

                    <p className="text-sm text-[#17233D]/75 leading-relaxed mb-5">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {(article.tags || []).map((tag, tIdx) => (
                        <span
                          key={`${tag}-${tIdx}`}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#F5F8FC] text-[11px] font-semibold text-[#0A2055]/75"
                        >
                          <Tag className="w-3 h-3 text-[#C69232]" />
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-[#0A2055]/10 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#0A2055] truncate">
                          {article.author}
                        </p>
                        <p className="text-[11px] text-[#17233D]/60 truncate">
                          {article.publishedDate}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onReadArticle(article)}
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1455D9] hover:text-[#0A2055] shrink-0 cursor-pointer transition-colors"
                      >
                        <span>Read</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </button>
                    </div>
                  </div>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </div>
    </section>
  );
};

/* ── 7. Direct Contact Cards ── */
const ContactCardsBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  const { settings } = useCms();
  const cards = [
    { label: data?.phoneLabel ?? 'Phone', value: settings.phoneDisplay, icon: Phone },
    {
      label: data?.whatsappLabel ?? 'WhatsApp',
      value: settings.whatsappDisplay,
      icon: MessageCircle,
    },
    { label: data?.emailLabel ?? 'Email', value: settings.emailDisplay, icon: Mail },
    { label: data?.addressLabel ?? 'Office Address', value: settings.addressDisplay, icon: MapPin },
  ];

  return (
    <section className="py-12 sm:py-14 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cards.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.label}
                className="bg-[#F5F8FC]/70 border border-[#0A2055]/10 rounded-xl p-6"
              >
                <div className="w-10 h-10 rounded-lg bg-[#0A2055] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#E4B052]" aria-hidden="true" />
                </div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#1455D9] mb-1.5">
                  {item.label}
                </h2>
                <p className="text-sm sm:text-base font-semibold text-[#0A2055] break-words">
                  {item.value}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/* ── 8. Legal Content Clauses ── */
const LegalContentBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  const { settings } = useCms();
  const clauses: Array<{ title: string; body: string[] }> = Array.isArray(data?.clauses)
    ? data.clauses
    : [];

  return (
    <section className="py-14 sm:py-16 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#F5F8FC]/60 border border-[#0A2055]/10 rounded-2xl p-6 sm:p-10 space-y-8">
          <div className="pb-5 border-b border-[#0A2055]/10 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#17233D]/70">
            <span>Effective Year: {data?.effectiveYear ?? '2026'}</span>
            <span>Entity: {settings.companyName}</span>
          </div>

          {clauses.map((clause, idx) => (
            <article key={`${clause.title}-${idx}`} className="space-y-3">
              <h2 className="text-xl font-bold text-[#0A2055]">{clause.title}</h2>
              {(clause.body || []).map((paragraph, pIdx) => (
                <p
                  key={pIdx}
                  className="text-sm sm:text-base text-[#17233D]/85 leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </article>
          ))}

          <div className="pt-6 border-t border-[#0A2055]/10 flex flex-wrap items-center justify-between gap-4">
            {data?.footerLinkLabel && (
              <AppLink
                to={(data?.footerLinkTo as AppRoutePath) || '/terms-and-conditions'}
                className="text-sm font-semibold text-[#1455D9] hover:text-[#0A2055] transition-colors"
              >
                {data.footerLinkLabel}
              </AppLink>
            )}
            <AppLink
              to="/contact-us"
              className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#1455D9] hover:bg-[#0A2055] rounded-lg transition-colors"
            >
              Contact Our Team
            </AppLink>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ── 9. Custom Admin-Created Section Block ── */
const CustomBlockSection: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  const theme = data?.theme === 'navy' ? 'navy' : data?.theme === 'tinted' ? 'tinted' : 'light';
  const paragraphs: string[] = Array.isArray(data?.paragraphs)
    ? data.paragraphs.filter((p: string) => typeof p === 'string' && p.trim().length > 0)
    : [];

  const wrapperClass =
    theme === 'navy'
      ? 'bg-[#0A2055] text-white border-y border-white/10'
      : theme === 'tinted'
        ? 'bg-[#F5F8FC] text-[#0A2055] border-y border-[#0A2055]/10'
        : 'bg-white text-[#0A2055] border-y border-[#0A2055]/8';

  return (
    <section className={`py-14 sm:py-18 ${wrapperClass}`}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-4">
          {data?.eyebrow && (
            <p
              className={`text-xs font-bold uppercase tracking-wider ${
                theme === 'navy' ? 'text-[#E4B052]' : 'text-[#1455D9]'
              }`}
            >
              {data.eyebrow}
            </p>
          )}
          {data?.title && (
            <h2
              className={`text-2xl sm:text-4xl font-extrabold tracking-tight ${
                theme === 'navy' ? 'text-white' : 'text-[#0A2055]'
              }`}
            >
              {data.title}
            </h2>
          )}
          {paragraphs.map((para, idx) => (
            <p
              key={idx}
              className={`text-sm sm:text-base leading-relaxed max-w-3xl ${
                theme === 'navy' ? 'text-white/85' : 'text-[#17233D]/80'
              }`}
            >
              {para}
            </p>
          ))}
          {data?.ctaLabel && (
            <div className="pt-3">
              <AppLink
                to={(data?.ctaTo as AppRoutePath) || '/contact-us'}
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-bold transition-colors ${
                  theme === 'navy'
                    ? 'bg-[#E4B052] text-[#0A2055] hover:bg-white'
                    : 'bg-[#1455D9] text-white hover:bg-[#0A2055]'
                }`}
              >
                <span>{data.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </AppLink>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

/* ── Main Unified Dynamic Page Renderer ── */
interface DynamicPageRendererProps {
  pageId: CmsPageId;
  onOpenModal?: () => void;
}

export const DynamicPageRenderer: React.FC<DynamicPageRendererProps> = ({
  pageId,
  onOpenModal,
}) => {
  const { getPage } = useCms();
  const page = getPage(pageId);
  const [activeArticle, setActiveArticle] = useState<BlogArticleItem | null>(null);

  useEffect(() => {
    if (!activeArticle) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeArticle]);

  const rawVisibleSections = useMemo(
    () =>
      [...page.sections]
        .sort((a, b) => a.order - b.order)
        .filter((s) => s.visible !== false),
    [page.sections]
  );

  const visibleSections = useResolvedCmsValue(rawVisibleSections);

  // Pull articles list from the page's blog-articles section so blog-featured can highlight the featured post
  const pageArticles = useMemo<BlogArticleItem[]>(() => {
    const blogSection = page.sections.find((s) => s.type === 'blog-articles');
    const list = blogSection?.data?.articles;
    return Array.isArray(list) ? (list as BlogArticleItem[]) : [];
  }, [page.sections]);

  const renderSection = (section: CmsSection) => {
    const d = (section.data ?? {}) as Record<string, any>;

    switch (section.type) {
      case 'hero':
        return <HeroSection key={section.id} onOpenModal={onOpenModal} data={d} />;
      case 'quick-facts':
        return <QuickFactsBlock key={section.id} data={d} />;
      case 'page-directory':
        return <PageDirectoryBlock key={section.id} data={d} />;
      case 'instructors':
        return <InstructorSection key={section.id} onOpenModal={onOpenModal} data={d} />;
      case 'credentials':
        return <CredentialsBlock key={section.id} data={d} />;
      case 'key-metrics':
        return <KeyMetricsSection key={section.id} data={d} />;
      case 'career-counsellor':
        return <CareerCounsellorSection key={section.id} data={d} />;
      case 'testimonials':
        return <TestimonialsSection key={section.id} data={d} />;
      case 'placement-assistance':
        return <PlacementAssistanceSection key={section.id} data={d} />;
      case 'team-members':
        return <TeamMemberSection key={section.id} onCtaClick={onOpenModal} data={d} />;
      case 'final-cta':
        return <FinalCTA key={section.id} data={d} />;
      case 'page-header':
        return (
          <PageHeader
            key={section.id}
            eyebrow={d.eyebrow ?? ''}
            title={d.title ?? ''}
            description={d.description ?? ''}
            breadcrumbLabel={d.breadcrumbLabel || undefined}
            ctaLabel={d.ctaLabel || undefined}
            ctaTo={(d.ctaTo as AppRoutePath) || undefined}
            imageUrl={d.imageUrl || undefined}
            imageAlt={d.imageAlt || ''}
            imagePosition={d.imagePosition === 'right' ? 'right' : 'left'}
            showQuickForm={Boolean(d.showQuickForm)}
            stats={Array.isArray(d.stats) && d.stats.length > 0 ? d.stats : undefined}
          />
        );
      case 'about-intro':
        return <AboutSection key={section.id} data={d} />;
      case 'about-philosophy':
        return <AboutPhilosophyBlock key={section.id} data={d} />;
      case 'internship-overview':
        return <InternshipSection key={section.id} data={d} />;
      case 'internship-domains':
        return (
          <AvailableInternshipDomains
            key={section.id}
            onSelectDomain={onOpenModal ? () => onOpenModal() : undefined}
            data={d}
          />
        );
      case 'eligibility':
        return <EligibilitySection key={section.id} data={d} />;
      case 'process':
        return <ProcessSection key={section.id} data={d} />;
      case 'curriculum':
        return <LearningSection key={section.id} data={d} />;
      case 'benefits-grid':
        return <BenefitsSection key={section.id} data={d} />;
      case 'blog-featured':
        return (
          <BlogFeaturedBlock
            key={section.id}
            data={d}
            articles={pageArticles}
            onReadArticle={setActiveArticle}
          />
        );
      case 'blog-articles':
        return (
          <BlogArticlesBlock
            key={section.id}
            data={d}
            onReadArticle={setActiveArticle}
          />
        );
      case 'faq':
        return <FAQSection key={section.id} onOpenModal={onOpenModal} data={d} />;
      case 'contact-cards':
        return <ContactCardsBlock key={section.id} data={d} />;
      case 'enquiry-form':
        return <EnquiryForm key={section.id} data={d} />;
      case 'need-help':
        return <NeedHelpSection key={section.id} data={d} />;
      case 'payment-plans':
        return <PaymentPlansSection key={section.id} data={d} />;
      case 'internship-modal':
        return null;
      case 'legal-content':
        return <LegalContentBlock key={section.id} data={d} />;
      case 'custom-block':
        return <CustomBlockSection key={section.id} data={d} />;
      default:
        return null;
    }
  };

  return (
    <>
      <PageMeta
        title={page.title}
        description={page.metaDescription}
        keywords={page.metaKeywords}
      />

      {visibleSections.map((section) => renderSection(section))}

      {/* Blog Full Article Reader Modal */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="blog-article-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveArticle(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.26, ease: EASE_PREMIUM }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl bg-white rounded-3xl border border-[#0A2055]/15 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="px-6 py-5 bg-gradient-to-r from-[#0A2055] to-[#1455D9] text-white flex items-start justify-between gap-4 shrink-0">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-[#E4B052] text-[11px] font-bold uppercase tracking-wider mb-2">
                    {activeArticle.category} · {activeArticle.readTime}
                  </span>
                  <h2
                    id="blog-article-modal-title"
                    className="text-lg sm:text-2xl font-extrabold leading-snug"
                  >
                    {activeArticle.title}
                  </h2>
                  <p className="text-xs text-white/80 mt-1.5">
                    By <strong className="text-white">{activeArticle.author}</strong> (
                    {activeArticle.authorRole}) · {activeArticle.publishedDate}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  aria-label="Close article"
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 sm:p-8 overflow-y-auto space-y-5">
                {(activeArticle.content || []).map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-sm sm:text-base text-[#17233D]/85 leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}

                {(activeArticle.keyTakeaways || []).length > 0 && (
                  <div className="bg-[#F5F8FC] rounded-2xl border border-[#0A2055]/10 p-5 space-y-2.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#1455D9]">
                      Key Takeaways
                    </p>
                    <ul className="space-y-2 text-xs sm:text-sm text-[#0A2055] font-medium">
                      {activeArticle.keyTakeaways.map((item, idx) => (
                        <li key={`${item}-${idx}`} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E4B052] mt-2 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {onOpenModal && (
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#0A2055]/10">
                    <p className="text-xs sm:text-sm font-semibold text-[#0A2055]">
                      Want practical mentorship on this topic?
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveArticle(null);
                        onOpenModal();
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1455D9] hover:bg-[#0A2055] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                    >
                      <span>Apply for Paid Internship</span>
                      <ArrowRight className="w-4 h-4 text-[#E4B052]" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
