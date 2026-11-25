import React from 'react';
import {
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
} from './motion/MotionPrimitives';

export interface InternshipDomain {
  id: string;
  title: string;
  description: string;
  topics: string[];
  ctaLabel?: string;
  accentTopClass: string;
  iconBgClass: string;
  iconColorClass: string;
  buttonBorderClass: string;
  buttonTextClass: string;
  buttonHoverClass: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const DEFAULT_INSURANCE_DOMAINS: InternshipDomain[] = [
  {
    id: 'insurance-operations-claims',
    title: 'Insurance Operations & Claims',
    description:
      'Handle policy lifecycle workflows, proposal scrutiny, endorsements, underwriting coordination, and practical claims documentation standards.',
    topics: [
      'Policy Issuance & Endorsements',
      'Underwriting Basics',
      'Claims Documentation & Settlement',
    ],
    ctaLabel: 'Apply Now →',
    accentTopClass: 'border-t-4 border-t-[#1455D9]',
    iconBgClass: 'bg-[#1455D9]/10',
    iconColorClass: 'text-[#1455D9]',
    buttonBorderClass: 'border-[#1455D9]',
    buttonTextClass: 'text-[#1455D9]',
    buttonHoverClass: 'hover:bg-[#1455D9] hover:text-white',
    icon: ClipboardCheck,
  },
  {
    id: 'corporate-commercial-risk',
    title: 'Corporate & Commercial Risk',
    description:
      'Learn commercial risk mapping, SME and industrial policy structures, fire and marine covers, liability protection, and employee benefits.',
    topics: [
      'Commercial & SME Policies',
      'Risk Assessment & Mapping',
      'Group Health & Liability Covers',
    ],
    ctaLabel: 'Apply Now →',
    accentTopClass: 'border-t-4 border-t-[#C69232]',
    iconBgClass: 'bg-[#E4B052]/20',
    iconColorClass: 'text-[#0A2055]',
    buttonBorderClass: 'border-[#C69232]',
    buttonTextClass: 'text-[#0A2055]',
    buttonHoverClass: 'hover:bg-[#0A2055] hover:text-[#E4B052]',
    icon: ShieldCheck,
  },
  {
    id: 'client-advisory-growth',
    title: 'Client Advisory & Insurance Growth',
    description:
      'Practice structured needs analysis, policy comparison, renewal servicing, B2B prospecting workflows, and ethical client advisory communication.',
    topics: [
      'Needs Analysis & Renewals',
      'Policy Comparison & Servicing',
      'B2B Outreach & Advisory',
    ],
    ctaLabel: 'Apply Now →',
    accentTopClass: 'border-t-4 border-t-[#0A2055]',
    iconBgClass: 'bg-[#0A2055]/10',
    iconColorClass: 'text-[#0A2055]',
    buttonBorderClass: 'border-[#0A2055]',
    buttonTextClass: 'text-[#0A2055]',
    buttonHoverClass: 'hover:bg-[#0A2055] hover:text-white',
    icon: TrendingUp,
  } 
];

const DOMAIN_STYLES = [
  {
    accentTopClass: 'border-t-4 border-t-[#1455D9]',
    iconBgClass: 'bg-[#1455D9]/10',
    iconColorClass: 'text-[#1455D9]',
    buttonBorderClass: 'border-[#1455D9]',
    buttonTextClass: 'text-[#1455D9]',
    buttonHoverClass: 'hover:bg-[#1455D9] hover:text-white',
    icon: ClipboardCheck,
  },
  {
    accentTopClass: 'border-t-4 border-t-[#C69232]',
    iconBgClass: 'bg-[#E4B052]/20',
    iconColorClass: 'text-[#0A2055]',
    buttonBorderClass: 'border-[#C69232]',
    buttonTextClass: 'text-[#0A2055]',
    buttonHoverClass: 'hover:bg-[#0A2055] hover:text-[#E4B052]',
    icon: ShieldCheck,
  },
  {
    accentTopClass: 'border-t-4 border-t-[#0A2055]',
    iconBgClass: 'bg-[#0A2055]/10',
    iconColorClass: 'text-[#0A2055]',
    buttonBorderClass: 'border-[#0A2055]',
    buttonTextClass: 'text-[#0A2055]',
    buttonHoverClass: 'hover:bg-[#0A2055] hover:text-white',
    icon: TrendingUp,
  },
];

export interface AvailableInternshipDomainsProps {
  domains?: InternshipDomain[];
  eyebrow?: string;
  title?: string;
  description?: string;
  onSelectDomain?: (domain: InternshipDomain) => void;
  className?: string;
  data?: Record<string, any>;
}

export const AvailableInternshipDomains: React.FC<AvailableInternshipDomainsProps> = ({
  domains = DEFAULT_INSURANCE_DOMAINS,
  eyebrow = 'CHOOSE YOUR PATH',
  title = 'Available Internship Domains',
  description = 'Each track is structured around practical insurance concepts and real-world workflows. Build practical skills with guided modules and task-based assignments.',
  onSelectDomain,
  className = '',
  data,
}) => {
  const resolvedEyebrow = data?.eyebrow ?? eyebrow;
  const resolvedTitle = data?.title ?? title;
  const resolvedDescription = data?.description ?? description;
  const resolvedDomains: InternshipDomain[] =
    Array.isArray(data?.domains) && data.domains.length > 0
      ? data.domains.map((item: any, idx: number) => {
          const style = DOMAIN_STYLES[idx % DOMAIN_STYLES.length];
          return {
            id: item.id || `domain-${idx}`,
            title: item.title || '',
            description: item.description || '',
            topics: Array.isArray(item.topics) ? item.topics : [],
            ctaLabel: item.ctaLabel || 'Apply Now →',
            ...style,
          };
        })
      : domains;

  return (
    <section
      id="internship-domains"
      aria-labelledby="internship-domains-heading"
      className={`py-16 sm:py-20 bg-[#F5F8FC]/60 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Pill Eyebrow, Title & Description */}
        <Reveal direction="up" className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#E4B052]/20 border border-[#C69232]/35 text-[#0A2055] text-[11px] font-extrabold uppercase tracking-[0.12em] mb-4">
            {resolvedEyebrow}
          </span>

          <h2
            id="internship-domains-heading"
            className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0A2055] tracking-tight mb-3"
          >
            {resolvedTitle}
          </h2>

          <p className="text-sm sm:text-base text-[#17233D]/75 leading-relaxed">
            {resolvedDescription}
          </p>
        </Reveal>

        {/* Strictly 3 Cards in One Row on Desktop */}
        <StaggerGroup
          staggerDelay={0.07}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {resolvedDomains.map((domain) => {
            const Icon = domain.icon;
            return (
              <StaggerItem key={domain.id} className="h-full">
                <article
                  className={`group h-full bg-white rounded-2xl border border-[#0A2055]/10 ${domain.accentTopClass} p-6 sm:p-7 flex flex-col justify-between shadow-[0_8px_28px_rgba(10,32,85,0.05)] hover:shadow-[0_16px_40px_rgba(10,32,85,0.1)] transition-all duration-200`}
                >
                  <div>
                    {/* Top Icon Tile */}
                    <div
                      className={`w-11 h-11 rounded-xl ${domain.iconBgClass} ${domain.iconColorClass} flex items-center justify-center mb-5 transition-transform duration-200 group-hover:scale-105`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>

                    {/* Domain Title & Description */}
                    <h3 className="text-xl font-extrabold text-[#0A2055] tracking-tight mb-2.5">
                      {domain.title}
                    </h3>
                    <p className="text-sm text-[#17233D]/75 leading-relaxed mb-5">
                      {domain.description}
                    </p>

                    {/* Check-Prefixed Topic Pills */}
                    <div className="flex flex-wrap gap-2 mb-7">
                      {domain.topics.map((topic, idx) => (
                        <span
                          key={`${topic}-${idx}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F8FC] border border-[#0A2055]/10 text-xs font-semibold text-[#0A2055]"
                        >
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-[#1455D9] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{topic}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Full-Width Outline CTA Button */}
                  <button
                    type="button"
                    onClick={() => onSelectDomain?.(domain)}
                    className={`w-full py-3 px-4 rounded-xl border ${domain.buttonBorderClass} ${domain.buttonTextClass} ${domain.buttonHoverClass} text-sm font-bold text-center transition-colors duration-200 cursor-pointer`}
                  >
                    {domain.ctaLabel ?? 'Apply Now →'}
                  </button>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
};

export default AvailableInternshipDomains;