import React, { useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE_PREMIUM, Reveal } from './motion/MotionPrimitives';
import { MagneticButton, TextReveal } from './motion/SiteEffects';
import { isSafeMediaUrl } from '../services/uploadService';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  specialization: string;
  bio: string;
  focusAreas: string[];
  imageUrl?: string;
}

export const DEFAULT_TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'rohit',
    name: 'Mr. Rohit Verma',
    role: 'Sr. HR Manager · Talent Acquisition & Intern Onboarding',
    specialization: 'Talent Acquisition, Intern Onboarding & Career Readiness',
    bio: 'Leads learner onboarding, internship selection, interview readiness, and career guidance to help aspiring insurance professionals transition smoothly into BFSI and broking roles.',
    focusAreas: ['Talent Acquisition', 'Intern Onboarding', 'Career Readiness'],
    imageUrl: '/assets/images/instructor_parveen.jpeg',
  },
  {
    id: 'parveen',
    name: 'Mr. Parveen',
    role: 'Lead Educator · Insurance Operations & Risk',
    specialization: 'Underwriting, Policy Operations & Claims',
    bio: 'Guides learners through policy lifecycle workflows, proposal scrutiny, endorsement processing, risk evaluation, and practical claims documentation standards.',
    focusAreas: ['Policy Operations', 'Risk Assessment', 'Claims Workflow'],
    imageUrl: '/assets/images/instructor_parveen.png',
  },
  {
    id: 'shantanu',
    name: 'Mr. Shantanu',
    role: 'Lead Educator · Corporate Insurance & Advisory',
    specialization: 'Commercial Risk, SME & Employee Benefits',
    bio: 'Mentors students and graduates on corporate and commercial policy structures, business risk mapping, and career readiness across insurance broking and advisory roles.',
    focusAreas: ['Corporate Insurance', 'Commercial Risk', 'Career Mentoring'],
    imageUrl: '/assets/images/instructor_shantanu.png',
  },
  {
    id: 'pallavi-rajput',
    name: 'Ms. Pallavi Rajput',
    role: 'Lead Educator · Client Advisory & Policy Servicing',
    specialization: 'Needs Analysis, Renewals & Client Trust',
    bio: 'Trains learners in structured client communication, policy comparison, explaining exclusions and deductibles clearly, and long-term renewal servicing.',
    focusAreas: ['Client Advisory', 'Policy Servicing', 'Interview Prep'],
    imageUrl: '/assets/images/instructor_pallavi.jpeg',
  },
  {
    id: 'chavi-sharma',
    name: 'Ms. Chavi Sharma',
    role: 'Team Lead · Relationship Management & Client Advisory',
    specialization: 'Learner Relationship Management, Counselling & Guidance',
    bio: 'Manages ongoing learner relationships, provides structured programme counselling, resolves batch and internship queries, and supports steady progress throughout training.',
    focusAreas: ['Relationship Management', 'Learner Counselling', 'Client Advisory'],
    imageUrl: '/assets/images/instructor_parveen.jpeg',
  },
  {
    id: 'brijesh-kumar',
    name: 'Mr. Brijesh Kumar',
    role: 'Team Lead · Relationship Management & Client Advisory',
    specialization: 'Partner Coordination, Advisory Support & Retention',
    bio: 'Drives stakeholder and learner coordination across relationship management and client advisory, helping cohorts stay aligned on milestones, feedback, and placement support.',
    focusAreas: ['Stakeholder Coordination', 'Advisory Support', 'Cohort Retention'],
    imageUrl: '/assets/images/instructor_parveen.jpeg',
  },
  {
    id: 'om-prakash',
    name: 'Mr. Om Dayma',
    role: 'Social Media Manager · Brand Outreach & Digital Engagement',
    specialization: 'Social Media Strategy, Content Campaigns & Community Growth',
    bio: 'Leads digital outreach, educational social media campaigns, and learner community engagement to connect aspiring insurance professionals with AASAN BIMA EDUCATION programmes.',
    focusAreas: ['Social Media Strategy', 'Brand Outreach', 'Digital Campaigns'],
    imageUrl: '/assets/images/instructor_om_prakash.jpeg',
  }
];

const CARDS_PER_ROW = 3;

interface TeamMemberCardProps {
  member: TeamMember;
  slotIndex: number;
  slideDirection: number;
}

const TeamMemberCard: React.FC<TeamMemberCardProps> = ({
  member,
  slotIndex,
  slideDirection,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [member.imageUrl]);

  const hasValidPhoto = isSafeMediaUrl(member.imageUrl) && !imgError;

  const initials = member.name
    .replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.)\s+/i, '')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <motion.article
      initial={{
        opacity: 0,
        x: slideDirection >= 0 ? 72 + slotIndex * 20 : -(72 + slotIndex * 20),
        scale: 0.96,
      }}
      animate={{
        opacity: 1,
        x: 0,
        scale: 1,
      }}
      exit={{
        opacity: 0,
        x: slideDirection >= 0 ? -(72 + slotIndex * 16) : 72 + slotIndex * 16,
        scale: 0.96,
      }}
      transition={{
        duration: 0.46,
        delay: slotIndex * 0.065,
        ease: EASE_PREMIUM,
      }}
      whileHover={{ y: -5 }}
      className="group h-full bg-white rounded-xl border border-[#0A2055]/20 overflow-hidden flex flex-col justify-between shadow-[0_10px_28px_rgba(10,32,85,0.08)] hover:border-[#1455D9] hover:shadow-[0_18px_42px_rgba(10,32,85,0.16)] transition-colors duration-200"
    >
      {/* Bold Top Corporate Accent Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#0A2055] via-[#1455D9] to-[#E4B052]" />

      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          {/* Prominent Portrait & Executive Title Block */}
          <div className="flex items-start gap-4 pb-4 mb-4 border-b border-[#0A2055]/12">
            <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#0A2055] border-2 border-[#C69232]/60 shrink-0 flex items-center justify-center text-white font-extrabold text-lg tracking-wide shadow-xs">
              {hasValidPhoto ? (
                <img
                  src={member.imageUrl}
                  alt={member.name}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-xl font-extrabold text-[#0A2055] leading-snug">
                {member.name}
              </h3>
              <p className="text-xs sm:text-[13px] font-bold text-[#1455D9] mt-0.5 leading-snug">
                {member.role}
              </p>
              <span className="inline-block mt-2 px-2.5 py-1 rounded-md bg-[#F5F8FC] border border-[#0A2055]/12 text-[11px] font-semibold text-[#0A2055] leading-snug">
                {member.specialization}
              </span>
            </div>
          </div>

          {/* Bio */}
          <p className="text-sm text-[#17233D]/85 leading-relaxed mb-5">
            {member.bio}
          </p>
        </div>

        {/* Structured Focus Areas */}
        <div className="pt-4 border-t border-[#0A2055]/12">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0A2055] mb-2.5 flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-[#C69232]" aria-hidden="true" />
            <span>Key Focus Areas</span>
          </p>
          <ul className="space-y-2">
            {member.focusAreas.map((area) => (
              <li
                key={area}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#F5F8FC] border border-[#0A2055]/10 text-xs font-semibold text-[#0A2055]"
              >
                <CheckCircle2
                  className="w-3.5 h-3.5 text-[#1455D9] shrink-0"
                  aria-hidden="true"
                />
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.article>
  );
};

export interface TeamMemberSectionProps {
  members?: TeamMember[];
  eyebrow?: string;
  title?: string;
  description?: string;
  ctaLabel?: string;
  onCtaClick?: () => void;
  className?: string;
  data?: Record<string, any>;
}

export const TeamMemberSection: React.FC<TeamMemberSectionProps> = ({
  members = DEFAULT_TEAM_MEMBERS,
  eyebrow = 'Team Members & Leadership',
  title = 'Meet Our Team Members & Mentors',
  description = 'Meet the dedicated team members and mentors behind AASAN BIMA EDUCATION who guide learners across insurance operations, corporate risk, and client advisory.',
  ctaLabel = 'Book a Free Demo Session',
  onCtaClick,
  className = '',
  data,
}) => {
  const resolvedMembers: TeamMember[] =
    Array.isArray(data?.members) && data.members.length > 0 ? data.members : members;
  const resolvedEyebrow = data?.eyebrow ?? eyebrow;
  const resolvedTitle = data?.title ?? title;
  const resolvedDescription = data?.description ?? description;
  const resolvedCtaLabel = data?.ctaLabel ?? ctaLabel;
  const certBadge = data?.certBadge ?? 'ISO 9001:2015 Certified';
  const certSubtitle =
    data?.certSubtitle ?? 'Structured Mentorship, Operations & Placement Support';

  const totalPages = Math.max(1, Math.ceil(resolvedMembers.length / CARDS_PER_ROW));
  const [[pageIndex, slideDirection], setPageState] = useState<[number, number]>([0, 1]);
  const safePageIndex = Math.min(pageIndex, totalPages - 1);

  const handlePrev = () => {
    setPageState(([prevPage]) => [
      (prevPage - 1 + totalPages) % totalPages,
      -1,
    ]);
  };

  const handleNext = () => {
    setPageState(([prevPage]) => [
      (prevPage + 1) % totalPages,
      1,
    ]);
  };

  const handleSelectPage = (targetPage: number) => {
    setPageState(([prevPage]) => [
      targetPage,
      targetPage >= prevPage ? 1 : -1,
    ]);
  };

  const startIdx = safePageIndex * CARDS_PER_ROW;
  const visibleMembers = resolvedMembers.slice(startIdx, startIdx + CARDS_PER_ROW);

  return (
    <section
      id="team-members"
      aria-labelledby="team-section-heading"
      className={`py-16 sm:py-20 bg-[#F5F8FC] border-y-2 border-[#0A2055]/15 overflow-x-clip ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* High-Contrast Corporate Header Block */}
        <Reveal
          direction="right"
          className="rounded-2xl bg-[#0A2055] text-white p-6 sm:p-8 lg:p-10 mb-8 border border-[#0A2055] shadow-[0_14px_34px_rgba(10,32,85,0.16)] flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/10 border border-[#E4B052]/40 text-xs font-bold uppercase tracking-[0.12em] text-[#E4B052] mb-3">
              <Users className="w-3.5 h-3.5 text-[#E4B052]" aria-hidden="true" />
              <span>{resolvedEyebrow}</span>
            </div>

            <TextReveal>
              <h2
                id="team-section-heading"
                className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight"
              >
                {resolvedTitle}
              </h2>
            </TextReveal>
          </div>

          <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl lg:text-right border-t lg:border-t-0 lg:border-l border-white/15 pt-4 lg:pt-0 lg:pl-6">
            {resolvedDescription}
          </p>
        </Reveal>

        {/* Left / Right Slider Controls Bar */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const active = idx === safePageIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectPage(idx)}
                    aria-label={`Show team row ${idx + 1} of ${totalPages}`}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      active
                        ? 'w-9 bg-[#1455D9]'
                        : 'w-2.5 bg-[#0A2055]/25 hover:bg-[#0A2055]/50'
                    }`}
                  />
                );
              })}
              <span className="ml-2 text-xs font-bold text-[#0A2055]/75">
                Row {safePageIndex + 1} / {totalPages}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <motion.button
                type="button"
                onClick={handlePrev}
                whileHover={{ scale: 1.06, x: -2 }}
                whileTap={{ scale: 0.94 }}
                aria-label="Slide team cards left"
                className="w-11 h-11 rounded-xl bg-white hover:bg-[#0A2055] text-[#0A2055] hover:text-[#E4B052] border border-[#0A2055]/20 shadow-sm inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </motion.button>
              <motion.button
                type="button"
                onClick={handleNext}
                whileHover={{ scale: 1.06, x: 2 }}
                whileTap={{ scale: 0.94 }}
                aria-label="Slide team cards right"
                className="w-11 h-11 rounded-xl bg-[#0A2055] hover:bg-[#1455D9] text-white border border-[#0A2055] shadow-sm inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5 text-[#E4B052]" aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        )}

        {/* 3-Card Row with Directional Slide Motion */}
        <div className="relative min-h-[420px]">
          <AnimatePresence mode="wait" custom={slideDirection}>
            <motion.div
              key={pageIndex}
              custom={slideDirection}
              initial={{ opacity: 0, x: slideDirection >= 0 ? 64 : -64 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: slideDirection >= 0 ? -64 : 64 }}
              transition={{ duration: 0.42, ease: EASE_PREMIUM }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {visibleMembers.map((member, slotIndex) => (
                <TeamMemberCard
                  key={member.id}
                  member={member}
                  slotIndex={slotIndex}
                  slideDirection={slideDirection}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* High-Visibility Governance & Demo Bar */}
        <Reveal direction="left" delay={0.08} className="mt-10">
          <div className="rounded-xl bg-white border border-[#0A2055]/20 px-6 py-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-2 text-xs sm:text-sm font-semibold text-[#0A2055]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#0A2055] text-[#E4B052] font-bold">
                <Award className="w-4 h-4 text-[#E4B052]" aria-hidden="true" />
                <span>{certBadge}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#0A2055] font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#1455D9]" aria-hidden="true" />
                <span>{certSubtitle}</span>
              </span>
            </div>

            {onCtaClick && (
              <MagneticButton strength={0.14}>
                <button
                  type="button"
                  onClick={onCtaClick}
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#1455D9] hover:bg-[#0A2055] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer shrink-0"
                >
                  {resolvedCtaLabel}
                </button>
              </MagneticButton>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default TeamMemberSection;