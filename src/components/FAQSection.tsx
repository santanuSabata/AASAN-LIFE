import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  HelpCircle,
  MessageCircle,
  PhoneCall,
  Search,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppLink } from '../context/RouterContext';
import { useCms } from '../context/CmsContext';
import {
  EASE_PREMIUM,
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

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category:
    | 'Programme & Internship'
    | 'Curriculum & Mentors'
    | 'Fees, Demo & Enrolment'
    | 'Certifications & Career';
}

export const DEFAULT_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'What is the AASAN BIMA EDUCATION Online Paid Internship Programme?',
    answer:
      'It is a 100% online insurance training and paid internship programme designed to introduce students, graduates, and career-switchers to practical insurance fundamentals, life and health insurance, corporate insurance, policy operations, and risk assessment.',
    category: 'Programme & Internship',
  },
  {
    id: 'faq-2',
    question: 'Who is eligible to join the training and internship programme?',
    answer:
      'College students (final-year as well as earlier years), commerce and finance graduates, working professionals exploring BFSI or corporate risk roles, and career-switchers looking for structured insurance domain skills can apply.',
    category: 'Programme & Internship',
  },
  {
    id: 'faq-3',
    question: 'Is the training completely online and flexible?',
    answer:
      'Yes. All sessions, case study assignments, and mentorship touchpoints are structured for remote, online access so learners across India can build practical skills alongside college or work commitments.',
    category: 'Programme & Internship',
  },
  {
    id: 'faq-4',
    question: 'Who are the lead educators mentoring learners?',
    answer:
      'Learners are mentored by our lead educators—including Mr. Parveen (Insurance Operations & Risk), Mr. Shantanu (Corporate Insurance & Advisory), and Ms. Pallavi Rajput (Client Advisory & Policy Servicing)—covering real-world workflows, case studies, and career readiness.',
    category: 'Curriculum & Mentors',
  },
  {
    id: 'faq-5',
    question: 'What core insurance topics are covered in the curriculum?',
    answer:
      'The curriculum covers Insurance Fundamentals, Life & General Insurance, Corporate & Commercial Policies, Policy Operations & Underwriting workflows, Claims Processes, and Risk Assessment fundamentals.',
    category: 'Curriculum & Mentors',
  },
  {
    id: 'faq-6',
    question: 'How do I book a Free Demo Session and add it to Google Calendar?',
    answer:
      'Click "Book a Free Demo Session" in the Instructors section, choose your preferred date and IST time slot, fill in your contact details, and submit. Your booking is logged and a pre-filled Google Calendar event link opens so you can save a reminder right away.',
    category: 'Fees, Demo & Enrolment',
  },
  {
    id: 'faq-7',
    question: 'What are the programme fees and batch schedules?',
    answer:
      'Current batch dates, promotional fee offers, and enrolment steps are highlighted in our Hero and Internship Program sections, and our admissions team confirms exact batch and registration details directly after your enquiry.',
    category: 'Fees, Demo & Enrolment',
  },
  {
    id: 'faq-8',
    question: 'Do I receive a certificate and verification ID upon completion?',
    answer:
      'Yes. Eligible participants receive credentials with unique verification IDs that can be shared on resumes and LinkedIn profiles, along with guidance on portfolio projects and placement assistance.',
    category: 'Certifications & Career',
  },
  {
    id: 'faq-9',
    question: 'Does AASAN BIMA EDUCATION provide placement and career assistance?',
    answer:
      'We provide structured career guidance, interview preparation, live case walkthroughs, and placement assistance across insurance broking and BFSI ecosystems. Hiring outcomes depend on individual performance, eligibility, and employer openings.',
    category: 'Certifications & Career',
  },
];

const FAQ_CATEGORIES = [
  'All',
  'Programme & Internship',
  'Curriculum & Mentors',
  'Fees, Demo & Enrolment',
  'Certifications & Career',
] as const;

type FaqCategoryFilter = (typeof FAQ_CATEGORIES)[number];

export interface FAQSectionProps {
  items?: FaqItem[];
  onOpenModal?: () => void;
  showSupportCard?: boolean;
  className?: string;
  data?: Record<string, any>;
}

export const FAQSection: React.FC<FAQSectionProps> = ({
  items = DEFAULT_FAQ_ITEMS,
  onOpenModal,
  showSupportCard = true,
  className = '',
  data,
}) => {
  const { settings } = useCms();
  const resolvedItems: FaqItem[] =
    Array.isArray(data?.items) && data.items.length > 0 ? data.items : items;
  const eyebrow = data?.eyebrow ?? 'Quick Answers';
  const title = data?.title ?? 'Common Questions About Getting Started';
  const supportEyebrow = data?.supportEyebrow ?? 'Need Personal Guidance?';
  const supportTitle = data?.supportTitle ?? 'Still have a question about the programme?';

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(resolvedItems[0]?.id ?? null);

  const categories = useMemo(() => {
    const dynamic = Array.from(new Set(resolvedItems.map((i) => i.category).filter(Boolean)));
    const combined = Array.from(new Set([...FAQ_CATEGORIES.slice(1), ...dynamic]));
    return ['All', ...combined];
  }, [resolvedItems]);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resolvedItems.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [resolvedItems, selectedCategory, searchQuery]);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq-questions"
      aria-label="Frequently Asked Questions"
      className={`py-16 sm:py-20 bg-[#F5F8FC]/65 relative overflow-hidden ${className}`}
    >
      <FloatingOrb
        durationSec={9}
        travelPx={14}
        className="pointer-events-none absolute -top-24 right-10 w-80 h-80 rounded-full bg-[#1455D9]/[0.06] blur-3xl"
      />
      <FloatingOrb
        durationSec={10}
        travelPx={16}
        className="pointer-events-none absolute bottom-10 -left-20 w-80 h-80 rounded-full bg-[#E4B052]/[0.1] blur-3xl"
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal direction="up" className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#1455D9]/10 border border-[#1455D9]/20 text-[#1455D9] text-xs font-extrabold uppercase tracking-wider mb-3">
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{eyebrow}</span>
          </span>
          <TextReveal>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0A2055] tracking-tight">
              {title}
            </h2>
          </TextReveal>
        </Reveal>

        <div className="bg-white rounded-2xl border border-[#0A2055]/10 p-4 sm:p-5 shadow-xs mb-8 space-y-4">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#0A2055]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions (e.g., demo session, internship, certificate, eligibility)..."
              aria-label="Search frequently asked questions"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F5F8FC] border border-[#0A2055]/12 text-sm text-[#0A2055] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1455D9] transition-all"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter FAQs by category"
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
                  className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#0A2055] text-white shadow-xs'
                      : 'bg-[#F5F8FC] text-[#0A2055] border border-[#0A2055]/10 hover:border-[#1455D9]/35'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {filteredFaqs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#0A2055]/10 p-8 text-center space-y-3">
            <p className="text-base sm:text-lg font-bold text-[#0A2055]">
              No matching questions found
            </p>
            <p className="text-sm text-[#17233D]/75">
              Try another keyword or reset the category filter to view all questions.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#1455D9] text-white text-xs font-bold cursor-pointer"
            >
              Show All FAQs
            </button>
          </div>
        ) : (
          <StaggerGroup staggerDelay={0.05} className="space-y-3.5">
            {filteredFaqs.map((item) => {
              const isOpen = openId === item.id;
              return (
                <StaggerItem key={item.id}>
                  <div
                    className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                      isOpen
                        ? 'bg-white border-[#1455D9]/40 shadow-[0_12px_30px_rgba(10,32,85,0.08)]'
                        : 'bg-white/95 border-[#0A2055]/10 hover:border-[#1455D9]/25 shadow-2xs'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleItem(item.id)}
                      className="w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-start sm:items-center justify-between gap-4 cursor-pointer"
                    >
                      <div className="space-y-1">
                        <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#1455D9]">
                          {item.category}
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-[#0A2055] leading-snug">
                          {item.question}
                        </h3>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 ${
                          isOpen
                            ? 'bg-[#1455D9] text-white rotate-180'
                            : 'bg-[#F5F8FC] text-[#0A2055]'
                        }`}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="content"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 sm:px-6 pb-5 pt-1 border-t border-[#0A2055]/8 text-sm sm:text-base text-[#17233D]/80 leading-relaxed">
                            {item.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        )}

        {showSupportCard && (
          <Reveal direction="up" delay={0.08} className="mt-12">
            <SpotlightCard
              spotlightColor="rgba(228, 176, 82, 0.14)"
              className="rounded-2xl bg-white border border-[#0A2055]/12 p-6 sm:p-8 shadow-sm"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1.5 max-w-xl">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#C69232]">
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>{supportEyebrow}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#0A2055]">
                    {supportTitle}
                  </h3>
                  <p className="text-sm text-[#17233D]/75">
                    Reach out at{' '}
                    <strong className="text-[#0A2055]">{settings.emailDisplay}</strong>{' '}
                    or call{' '}
                    <strong className="text-[#0A2055]">{settings.phoneDisplay}</strong>.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {onOpenModal && (
                    <MagneticButton strength={0.16}>
                      <button
                        type="button"
                        onClick={onOpenModal}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A2055] hover:bg-[#1455D9] text-white text-sm font-bold transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4 text-[#E4B052]" />
                        <span>Apply Now</span>
                      </button>
                    </MagneticButton>
                  )}

                  <MagneticButton strength={0.16}>
                    <AppLink
                      to="/contact-us"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1455D9] hover:bg-[#0A2055] text-white text-sm font-bold transition-colors"
                    >
                      <PhoneCall className="w-4 h-4" />
                      <span>Contact Us</span>
                      <ArrowRight className="w-4 h-4" />
                    </AppLink>
                  </MagneticButton>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        )}
      </div>
    </section>
  );
};

 