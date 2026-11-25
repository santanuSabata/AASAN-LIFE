import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Search,
  Sparkles,
  Tag,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { PageHeader } from '../components/PageHeader';
import { PageMeta } from '../components/PageMeta';
import { FinalCTA } from '../components/FinalCTA';
import {
  EASE_PREMIUM,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from '../components/motion/MotionPrimitives';
import {
  FloatingOrb,
  MagneticButton,
  SpotlightCard,
  TextReveal,
} from '../components/motion/SiteEffects';

export interface BlogArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category:
    | 'Corporate Insurance'
    | 'Career & Internships'
    | 'Claims & Operations'
    | 'Industry Fundamentals';
  author: string;
  authorRole: string;
  publishedDate: string;
  readTime: string;
  featured?: boolean;
  tags: string[];
  content: string[];
  keyTakeaways: string[];
}

const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'corporate-insurance-careers-india',
    slug: 'why-corporate-insurance-is-a-high-growth-career-for-graduates',
    title: 'Why Corporate Insurance Is One of India’s Fastest-Growing Careers for Graduates',
    excerpt:
      'Discover how commercial risk advisory, employee benefits, and industrial underwriting create structured, long-term career paths for commerce, management, and fresh graduates.',
    category: 'Career & Internships',
    author: 'Mr. Shantanu',
    authorRole: 'Lead Educator · Corporate Insurance & Advisory',
    publishedDate: 'November 14, 2026',
    readTime: '5 min read',
    featured: true,
    tags: ['Corporate Risk', 'Graduate Careers', 'Insurance Broking'],
    content: [
      'While most graduates focus exclusively on traditional banking or retail finance roles, India’s commercial and corporate insurance sector has quietly expanded into a high-demand advisory ecosystem. Every manufacturing plant, IT firm, logistics operator, and SME requires tailored risk protection.',
      'Unlike transactional retail selling, corporate insurance revolves around risk assessment, policy structuring, statutory compliance, and claims advocacy. Organizations rely on trained professionals who understand Fire & Burglary policies, Marine Transit, Group Health Insurance (GHI), and Liability covers.',
      'For students and early-career professionals, entering the industry through structured practical training and live case projects bridges the gap between textbook definitions and real broking or underwriting desks.',
    ],
    keyTakeaways: [
      'Corporate insurance focuses on B2B risk consulting, policy structuring, and claims servicing.',
      'Indian insurance broking firms actively hire trained graduates for account management and operations.',
      'Hands-on case study familiarity significantly improves interview readiness.',
    ],
  },
  {
    id: 'understanding-policy-operations-claims',
    slug: 'inside-insurance-operations-underwriting-to-claims-settlement',
    title: 'Inside Insurance Operations: From Proposal & Underwriting to Claims Settlement',
    excerpt:
      'A clear walkthrough of what happens behind the scenes once a policy proposal is submitted—covering risk evaluation, endorsement management, and smooth claims documentation.',
    category: 'Claims & Operations',
    author: 'Mr. Parveen',
    authorRole: 'Lead Educator · Insurance Operations & Risk',
    publishedDate: 'November 08, 2026',
    readTime: '6 min read',
    tags: ['Operations', 'Underwriting', 'Claims Workflow'],
    content: [
      'Understanding how an insurance policy moves through its lifecycle is one of the strongest differentiators for any aspiring insurance professional. Operations teams ensure that risk details, sum insured calculations, and policy wordings align accurately with client exposure.',
      'During underwriting, risk engineers and underwriters evaluate hazards, loss history, and deductibles before issuing policy terms. Once active, mid-term endorsements handle asset additions, employee updates, or coverage modifications.',
      'When a loss occurs, meticulous claims documentation—intimation notices, survey reports, and policy clause verification—ensures timely settlement and builds lasting client trust.',
    ],
    keyTakeaways: [
      'Accurate proposal scrutiny prevents coverage gaps during claims.',
      'Endorsements keep active corporate policies aligned with business changes.',
      'Structured claims checklists reduce turnaround times and client friction.',
    ],
  },
  {
    id: 'client-needs-analysis-policy-servicing',
    slug: 'how-effective-client-advisory-builds-long-term-insurance-trust',
    title: 'How Structured Client Advisory & Policy Servicing Build Lasting Trust',
    excerpt:
      'Learn how explaining exclusions, deductibles, and renewal timelines in plain language transforms policy servicing into trusted risk partnership.',
    category: 'Industry Fundamentals',
    author: 'Ms. Pallavi Rajput',
    authorRole: 'Lead Educator · Client Advisory & Policy Servicing',
    publishedDate: 'November 02, 2026',
    readTime: '4 min read',
    tags: ['Client Advisory', 'Policy Servicing', 'Renewals'],
    content: [
      'Insurance is built on clarity and reliability. Clients rarely struggle with buying a cover—they struggle when policy terms, sub-limits, waiting periods, or exclusions were never explained clearly at the start.',
      'Effective policy servicing starts with structured needs analysis: mapping family or business assets, identifying key vulnerabilities, and presenting side-by-side policy comparisons without jargon.',
      'Proactive renewal tracking—reviewing claim ratios and updating sums insured 30 to 45 days before expiry—turns a one-time transaction into a multi-year advisory relationship.',
    ],
    keyTakeaways: [
      'Clear explanation of exclusions and sub-limits prevents surprises at claim time.',
      'Proactive 30-day renewal reviews improve retention and coverage adequacy.',
      'Structured communication is a core skill for advisory and servicing roles.',
    ],
  },
  {
    id: 'sme-corporate-package-policies-explained',
    slug: 'essential-corporate-insurance-covers-every-indian-sme-needs',
    title: '5 Essential Corporate Insurance Covers Every Indian SME & Factory Needs',
    excerpt:
      'From Standard Fire & Special Perils to Workmen Compensation and Marine Transit—explore the core commercial policies protecting Indian businesses.',
    category: 'Corporate Insurance',
    author: 'Mr. Shantanu',
    authorRole: 'Lead Educator · Corporate Insurance & Advisory',
    publishedDate: 'October 25, 2026',
    readTime: '7 min read',
    tags: ['SME Insurance', 'Property & Marine', 'Group Health'],
    content: [
      'Small and medium enterprises across India face interconnected operational risks—ranging from warehouse fires and machinery breakdown to transit damage and workplace injuries.',
      'A well-structured commercial portfolio typically combines Standard Fire & Special Perils (SFSP) for physical assets, Marine Cargo open policies for goods in transit, and Employees’ Compensation (WC) for statutory workforce protection.',
      'Adding Group Health Insurance (GHI) and Public/Product Liability coverage completes a resilient shield that protects balance sheets against unexpected disruptions.',
    ],
    keyTakeaways: [
      'SFSP and Burglary policies safeguard buildings, plant machinery, and stock.',
      'Marine Transit policies protect raw materials and finished goods across supply chains.',
      'Employee benefits and statutory covers strengthen workforce security and compliance.',
    ],
  },
  {
    id: 'preparing-for-insurance-broking-interviews',
    slug: 'how-to-prepare-for-insurance-broking-and-operations-interviews',
    title: 'How to Prepare for Insurance Broking & Operations Interviews as a Fresher',
    excerpt:
      'Practical tips on discussing policy types, risk terminology, and live internship case projects confidently with HR and hiring managers.',
    category: 'Career & Internships',
    author: 'Ms. Pallavi Rajput',
    authorRole: 'Lead Educator · Client Advisory & Policy Servicing',
    publishedDate: 'October 18, 2026',
    readTime: '5 min read',
    tags: ['Interview Prep', 'Freshers', 'Resume Tips'],
    content: [
      'Hiring managers at insurance brokers and corporate agencies look for candidates who can explain fundamental concepts—such as indemnity, insurable interest, deductible, and sum insured—in simple, practical terms.',
      'Rather than memorizing textbook paragraphs, candidates stand out when they can walk through a real scenario: for example, recommending appropriate covers for a mid-sized school, clinic, or warehouse.',
      'Documenting your simulated internship projects and verified training credentials directly on your resume and LinkedIn profile gives recruiters immediate proof of practical readiness.',
    ],
    keyTakeaways: [
      'Master core principles like indemnity, subrogation, proximate cause, and deductibles.',
      'Practice explaining a sample commercial or health policy structure in 2 minutes.',
      'Highlight hands-on internship case projects on your CV and LinkedIn.',
    ],
  },
  {
    id: 'life-vs-health-vs-general-insurance-guide',
    slug: 'life-health-and-general-insurance-structural-differences-explained',
    title: 'Life, Health & General Insurance: Key Structural Differences Every Learner Must Know',
    excerpt:
      'Compare contract duration, indemnity vs. benefit payouts, underwriting parameters, and renewal structures across India’s three primary insurance pillars.',
    category: 'Industry Fundamentals',
    author: 'Mr. Parveen',
    authorRole: 'Lead Educator · Insurance Operations & Risk',
    publishedDate: 'October 10, 2026',
    readTime: '5 min read',
    tags: ['Life Insurance', 'Health Insurance', 'General Insurance'],
    content: [
      'A strong foundation in insurance begins with distinguishing how Life, Health, and General (Non-Life) contracts operate. Life insurance contracts are long-term benefit agreements based on human life value and mortality risk.',
      'General insurance contracts—covering motor, fire, marine, engineering, and liability—are typically annual contracts governed strictly by the principle of indemnity, restoring the insured to the same financial position after a loss.',
      'Health insurance bridges personal protection and indemnity mechanics through cashless hospital networks, room-rent sub-limits, co-payments, and cumulative no-claim bonuses.',
    ],
    keyTakeaways: [
      'Life policies pay a predetermined benefit; General policies indemnify actual financial loss.',
      'Most General and Health policies renew annually with fresh risk evaluation.',
      'Understanding contract mechanics helps learners specialize across verticals.',
    ],
  },
];

const CATEGORIES = [
  'All',
  'Career & Internships',
  'Corporate Insurance',
  'Claims & Operations',
  'Industry Fundamentals',
] as const;

type CategoryFilter = (typeof CATEGORIES)[number];

interface BlogPageProps {
  onOpenModal?: () => void;
}

export const BlogPage: React.FC<BlogPageProps> = ({ onOpenModal }) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);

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

  const featuredArticle = useMemo(
    () => BLOG_ARTICLES.find((a) => a.featured) || BLOG_ARTICLES[0],
    []
  );

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return BLOG_ARTICLES.filter((article) => {
      const matchesCategory =
        selectedCategory === 'All' || article.category === selectedCategory;
      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.excerpt.toLowerCase().includes(query) ||
        article.author.toLowerCase().includes(query) ||
        article.tags.some((t) => t.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <>
      <PageMeta
        title="Insurance Knowledge Hub & Blog | AASAN BIMA EDUCATION"
        description="Read practical articles on corporate insurance, underwriting operations, claims workflows, and career opportunities in India's insurance sector."
        keywords="Insurance Blog India, Corporate Insurance Articles, Insurance Internship Career Guide, AASAN BIMA EDUCATION Blog"
      />

        <PageHeader
            eyebrow="Knowledge Hub & Insights"
            title="Insurance Learning & Career Blog"
            description="Practical guides, industry breakdowns, and career insights written by our lead educators."
            ctaLabel="Explore Internship Program"
            ctaTo="/internship-program"
            showQuickForm={false}
        />

      {/* Featured Article Spotlight */}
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
                      <span>Featured Guide</span>
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#1455D9]/10 text-[#1455D9] text-xs font-bold">
                      {featuredArticle.category}
                    </span>
                  </div>

                  <TextReveal>
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0A2055] leading-tight tracking-tight">
                      {featuredArticle.title}
                    </h2>
                  </TextReveal>

                  <p className="text-sm sm:text-base text-[#17233D]/80 leading-relaxed">
                    {featuredArticle.excerpt}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-[#17233D]/70">
                    <span className="inline-flex items-center gap-1.5 text-[#0A2055]">
                      <User className="w-4 h-4 text-[#1455D9]" />
                      <span>{featuredArticle.author}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#C69232]" />
                      <span>{featuredArticle.publishedDate}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#1455D9]" />
                      <span>{featuredArticle.readTime}</span>
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-4 flex flex-col justify-between bg-white rounded-2xl border border-[#0A2055]/10 p-6 space-y-5 shadow-xs">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#1455D9] mb-2.5 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-[#E4B052]" />
                      <span>Key Takeaways</span>
                    </p>
                    <ul className="space-y-2 text-xs sm:text-sm text-[#17233D]/80">
                      {featuredArticle.keyTakeaways.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#1455D9] mt-2 shrink-0" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <MagneticButton strength={0.16} className="w-full">
                    <button
                      type="button"
                      onClick={() => setActiveArticle(featuredArticle)}
                      className="group w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#0A2055] hover:bg-[#1455D9] text-white text-sm font-bold transition-colors cursor-pointer"
                    >
                      <span>Read Full Article</span>
                      <ArrowRight className="w-4 h-4 text-[#E4B052] transition-transform duration-200 group-hover:translate-x-1" />
                    </button>
                  </MagneticButton>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </section>

      {/* Filter Bar + Articles Grid */}
      <section className="py-16 sm:py-20 bg-[#F5F8FC]/65">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Pills & Search Input */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10">
            <div
              role="tablist"
              aria-label="Filter articles by category"
              className="flex flex-wrap items-center gap-2"
            >
              {CATEGORIES.map((category) => {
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
                placeholder="Search topics, authors, tags..."
                aria-label="Search blog articles"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#0A2055]/15 text-sm text-[#0A2055] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1455D9]"
              />
            </div>
          </div>

          {/* Articles Grid */}
          {filteredArticles.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#0A2055]/10 p-10 text-center space-y-3">
              <p className="text-lg font-bold text-[#0A2055]">
                No articles matched your filter
              </p>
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
              {filteredArticles.map((article) => (
                <StaggerItem key={article.id} className="h-full">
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
                        {article.tags.map((tag) => (
                          <span
                            key={tag}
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
                          onClick={() => setActiveArticle(article)}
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

      <FinalCTA />

      {/* Full Article Reader Modal */}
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
              {/* Modal Header */}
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

              {/* Modal Body */}
              <div className="p-6 sm:p-8 overflow-y-auto space-y-5">
                {activeArticle.content.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-sm sm:text-base text-[#17233D]/85 leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}

                <div className="bg-[#F5F8FC] rounded-2xl border border-[#0A2055]/10 p-5 space-y-2.5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#1455D9]">
                    Key Takeaways
                  </p>
                  <ul className="space-y-2 text-xs sm:text-sm text-[#0A2055] font-medium">
                    {activeArticle.keyTakeaways.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E4B052] mt-2 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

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