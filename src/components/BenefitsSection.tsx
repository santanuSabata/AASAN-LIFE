import React from 'react';
import {
  MonitorPlay,
  BookCheck,
  BriefcaseBusiness,
  TrendingUp,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { AppLink, type AppRoutePath } from '../context/RouterContext';

interface BenefitItem {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const BENEFITS: BenefitItem[] = [
  {
    title: 'Flexible Online Learning',
    description: 'Learn through an online training environment.',
    icon: MonitorPlay,
  },
  {
    title: 'Industry-Focused Curriculum',
    description: 'Explore concepts relevant to the insurance industry.',
    icon: BookCheck,
  },
  {
    title: 'Practical Knowledge',
    description: 'Understand insurance products, operations and business applications.',
    icon: BriefcaseBusiness,
  },
  {
    title: 'Career-Oriented Development',
    description:
      'Build foundational knowledge to prepare for opportunities in the insurance sector.',
    icon: TrendingUp,
  },
];

const BENEFIT_ICONS = [MonitorPlay, BookCheck, BriefcaseBusiness, TrendingUp];

interface BenefitsSectionProps {
  data?: Record<string, any>;
}

export const BenefitsSection: React.FC<BenefitsSectionProps> = ({ data }) => {
  const eyebrow = data?.eyebrow ?? 'Why Choose AASAN BIMA EDUCATION';
  const title = data?.title ?? 'Why Start Your Insurance Learning Journey With Us?';
  const benefits: BenefitItem[] =
    Array.isArray(data?.benefits) && data.benefits.length > 0
      ? data.benefits.map((b: any, idx: number) => ({
          title: b.title || '',
          description: b.description || '',
          icon: BENEFIT_ICONS[idx % BENEFIT_ICONS.length],
        }))
      : BENEFITS;

  const bannerEyebrow = data?.bannerEyebrow ?? 'AASAN BIMA EDUCATION Training Standard';
  const bannerTitle =
    data?.bannerTitle ?? 'Learn Insurance Concepts Clearly, Practically, and Online.';
  const bannerDescription =
    data?.bannerDescription ??
    'Designed to help students, fresh graduates, job seekers, and aspiring professionals understand real-world insurance operations and products with confidence.';
  const bannerCtaLabel = data?.bannerCtaLabel ?? 'Request Programme Info';
  const bannerCtaTo = (data?.bannerCtaTo as AppRoutePath) || '/contact-us';

  return (
    <section id="benefits" className="py-16 sm:py-20 bg-[#F5F8FC]/65 border-t border-[#0A2055]/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-14">
          <p className="text-sm font-semibold text-[#1455D9] mb-2">{eyebrow}</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0A2055] tracking-tight">
            {title}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit, idx) => {
            const Icon = benefit.icon;
            return (
              <article
                key={`${benefit.title}-${idx}`}
                className="bg-white border border-[#0A2055]/10 rounded-xl p-6 hover:border-[#1455D9]/35 hover:shadow-[0_10px_28px_rgba(10,32,85,0.06)] transition-all duration-200"
              >
                <div className="w-12 h-12 rounded-xl bg-[#0A2055] flex items-center justify-center mb-5">
                  <Icon className="w-6 h-6 text-[#E4B052]" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-[#0A2055] mb-2">{benefit.title}</h3>
                <p className="text-sm sm:text-base text-[#17233D]/80 leading-relaxed">
                  {benefit.description}
                </p>
              </article>
            );
          })}
        </div>

        {/* Navy Standards Callout Banner (cbacademy.online advantage callout band) */}
        <div className="mt-12 bg-[#0A2055] text-white p-7 sm:p-10 rounded-2xl relative overflow-hidden shadow-[0_16px_40px_rgba(10,32,85,0.16)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 w-64 h-64 bg-[#E4B052]/12 rounded-full blur-3xl"
          />
          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E4B052]">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>{bannerEyebrow}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                {bannerTitle}
              </h3>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                {bannerDescription}
              </p>
            </div>

            <AppLink
              to={bannerCtaTo}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-bold text-[#0A2055] bg-[#E4B052] hover:bg-white rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>{bannerCtaLabel}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </AppLink>
          </div>
        </div>
      </div>
    </section>
  );
};
