import { COMPANY_CONFIG, KEY_METRICS, PARTICIPANT_STORIES } from '../config/company';
import { DEFAULT_TEAM_MEMBERS } from '../components/TeamMemberSection';
import { DEFAULT_FAQ_ITEMS } from '../components/FAQSection';
import { DEFAULT_PAYMENT_PLANS_DATA } from '../components/PaymentPlansSection';
import type { CmsPageDoc, CmsPageId, CmsSettingsDoc } from '../types/cms';
import aboutBannerImg from '../assets/images/AasanAboutimage.jpeg';
import internshipBannerImg from '../assets/images/internship_banner.jpeg';
import whatYouLearnBannerImg from '../assets/images/WhatYouLearnPage.jpeg';
import homeBannerImg from '../assets/images/AasanBimaHome.jpeg';
import counsellingImg from '../assets/images/AasanBimaBannerOneOnOneCounselling.jpeg';
import needHelpPortraitImg from '../assets/images/need_help_student_portrait_1795687058432.jpg';

export const DEFAULT_NEED_HELP_DATA = {
  title: 'Need Help?',
  subtitle: "Connect with us & know what's best for you.",
  imageUrl: needHelpPortraitImg,
  defaultCountryCode: 'IN',
  step1Label: 'Details',
  step2Label: 'Preferences',
  step3Label: 'About You',
  mobilePlaceholder: 'Enter your mobile number',
  namePlaceholder: 'Name *',
  otpPlaceholder: 'OTP',
  getOtpLabel: 'GET OTP',
  step1ButtonLabel: 'Submit',
  step2Heading: 'Choose your learning & callback preferences',
  step3Heading: 'Tell us a little about your background',
  finalButtonLabel: 'Submit Request',
  successTitle: 'We have received your request!',
  successMessage:
    'Our counsellor will reach out during your preferred slot to guide you on the right programme.',
  preferenceOptions: [
    'Online Paid Internship Programme',
    'Corporate & Commercial Insurance',
    'Life, Health & General Insurance',
    'Claims & Risk Operations',
    '1-on-1 Career Counselling',
  ],
  callbackSlots: [
    'Morning (10 AM – 1 PM)',
    'Afternoon (1 PM – 5 PM)',
    'Evening (5 PM – 8 PM)',
  ],
  backgroundOptions: [
    'College Student',
    'Fresh Graduate',
    'Working Professional (Non-Insurance)',
    'BFSI / Insurance Professional',
  ],
};

export const DEFAULT_INTERNSHIP_MODAL_DATA = {
  promoImageUrl: '/assets/images/instructor_pallavi.jpeg',
  promoImageAlt: 'AASAN BIMA EDUCATION programme mentor',
  autoOpenOnLoad: true,
  autoOpenDelaySeconds: 120,
  badgeText: 'AASAN BIMA EDUCATION · Paid Internship',
  headlinePrefix: 'Success Stories that Give You',
  headlineHighlight: 'Clarity and Confidence',
  highlights: [
    'Job-focused insurance curriculum',
    'Mentor-led live learning',
    '100% Online Paid Internship',
  ],
  stat1Value: '6000+',
  stat1Label: 'Happy Placed Learners',
  stat2Value: '1200+',
  stat2Label: 'Hiring Partners',
  footerLeft: 'AASAN BIMA EDU',
  footerCenter: 'ISO 9001:2015',
  footerRight: '100% Online',
  formEyebrow: 'AASAN BIMA EDUCATION · Online Paid Internship Programme',
  formTitle: 'Apply for the Insurance Internship Programme',
  formDescription:
    'Share your details below and our team will contact you with programme and enrolment information.',
  brochurePdfUrl: '/assets/aistudio/Aasanbimaedu_Institutional_Profile_2026-27.pptx_29e9d5c9.pdf',
  brochureDownloadLabel: 'Download Institutional Profile (PDF)',
};

export const DEFAULT_CMS_SETTINGS: CmsSettingsDoc = {
  settingId: 'site-config',
  isPublic: true,
  companyName: COMPANY_CONFIG.companyName,
  tagline: COMPANY_CONFIG.tagline,
  shortDescription: COMPANY_CONFIG.shortDescription,
  phoneDisplay: COMPANY_CONFIG.contact.phoneDisplay,
  whatsappDisplay: COMPANY_CONFIG.contact.whatsappDisplay,
  whatsappDigits: COMPANY_CONFIG.contact.whatsappDigits,
  emailDisplay: COMPANY_CONFIG.contact.emailDisplay,
  addressDisplay: COMPANY_CONFIG.contact.addressDisplay,
  linkedinUrl: COMPANY_CONFIG.social.linkedinUrl,
  instagramUrl: COMPANY_CONFIG.social.instagramUrl,
  facebookUrl: COMPANY_CONFIG.social.facebookUrl,
  copyrightText: 'Copyright © 2026 AASAN BIMA EDUCATION. All Rights Reserved.',
  topBarOfferText: 'Online Paid Internship Programme',
  navbarCtaLabel: 'Apply for Internship',
};

const DEFAULT_INSTRUCTORS_DATA = {
  eyebrow: 'Our Instructors',
  title: 'Learn Directly From Lead Educators',
  description:
    'Build job-ready insurance skills under the mentorship of Mr. Parveen, Mr. Shantanu, and Ms. Pallavi Rajput through hands-on training, live case studies, and guided career support.',
  primaryCta: 'Book a Free Demo Session',
  secondaryCta: 'Explore Full Syllabus',
  instructors: [
    {
      id: 'parveen',
      name: 'Mr. Parveen',
      role: 'Lead Educator · Insurance Operations & Risk',
      badge: 'Lead Educator',
      initials: 'MP',
      photoPath: '/assets/images/instructor_parveen.png',
      bio: 'Guides learners through practical insurance operations, policy structuring, risk assessment, and real-world case frameworks with structured mentorship.',
      highlights: [
        'Life, Health & General Policy Operations',
        'Risk Evaluation & Claims Workflow Guidance',
      ],
    },
    {
      id: 'shantanu',
      name: 'Mr. Shantanu',
      role: 'Lead Educator · Corporate Insurance & Advisory',
      badge: 'Lead Educator',
      initials: 'MS',
      photoPath: '/assets/images/instructor_shantanu.png',
      bio: 'Mentors students, graduates, and career-switchers on commercial risk advisory, client consulting, live case projects, and career readiness.',
      highlights: [
        'Corporate & Commercial Risk Advisory',
        'Live Case Studies & Career Mentorship',
      ],
    },
    {
      id: 'pallavi',
      name: 'Ms. Pallavi',
      role: 'Lead Educator · Client Advisory & Policy Servicing',
      badge: 'Lead Educator',
      initials: 'PR',
      photoPath: '/assets/images/instructor_pallavi.jpeg',
      bio: 'Trains aspiring learners on client needs analysis, policy documentation, renewal workflows, and professional communication for insurance roles.',
      highlights: [
        'Policy Servicing & Documentation Standards',
        'Client Advisory & Soft-Skills Readiness',
      ],
    },
  ],
  pillars: [
    {
      title: 'Hands-on Industry Training',
      description: 'Practical insurance workflows and policy structures explained simply',
    },
    {
      title: 'Live Mentorship & Case Studies',
      description: 'Interactive doubt-clearing and real-world case assignments',
    },
    {
      title: 'Career & Placement Guidance',
      description: 'Interview preparation and portfolio project walkthroughs',
    },
  ],
};

const DEFAULT_KEY_METRICS_DATA = {
  eyebrow: 'Programme Milestones',
  title: 'Key Metrics',
  description:
    'Measuring our commitment to structured online insurance learning and industry readiness.',
  metrics: KEY_METRICS.map((m) => ({ ...m })),
};

const DEFAULT_TESTIMONIALS_DATA = {
  eyebrow: 'Participant Experiences',
  title: 'Student Success Stories',
  description:
    'Hear from past participants across India on how structured online insurance training built their clarity and confidence.',
  stories: PARTICIPANT_STORIES.map((s) => ({ ...s })),
  videoEyebrow: 'Video Testimonials',
  videoTitle: 'Watch Learner Video Walkthroughs',
  videoSubtitle: 'Click any story card to preview the video testimonial.',
  videoTestimonials: [
    {
      id: 'vid-1',
      name: 'Rohan Sharma',
      qualification: 'B.Com Graduate',
      city: 'Jaipur',
      focusArea: 'Corporate & Health Insurance',
      duration: '01:45',
      quote:
        'Practical case discussions and internship tasks made insurance policy structures clear before my first interview.',
      thumbnailUrl: '/assets/images/video-testimonial-1.jpg',
      videoUrl: '',
    },
    {
      id: 'vid-2',
      name: 'Sneha Kulkarni',
      qualification: 'MBA Finance',
      city: 'Pune',
      focusArea: 'Risk Assessment & Operations',
      duration: '02:10',
      quote:
        'Having a structured online curriculum plus hands-on assignments helped me connect classroom concepts to real underwriting workflows.',
      thumbnailUrl: '/assets/images/video-testimonial-2.jpg',
      videoUrl: '',
    },
    {
      id: 'vid-3',
      name: 'Arjun Verma',
      qualification: 'Commerce Student',
      city: 'Bhiwadi',
      focusArea: 'General Insurance & Claims',
      duration: '01:30',
      quote:
        'The step-by-step guidance from mentors gave me confidence when explaining coverage terms and claims processes.',
      thumbnailUrl: '/assets/images/video-testimonial-3.jpg',
      videoUrl: '',
    },
  ],
};

const DEFAULT_TEAM_MEMBERS_DATA = {
  eyebrow: 'Team Members & Leadership',
  title: 'Meet Our Team Members & Mentors',
  description:
    'Meet the dedicated team members and mentors behind AASAN BIMA EDUCATION who guide learners across insurance operations, corporate risk, and client advisory.',
  ctaLabel: 'Book a Free Demo Session',
  certBadge: 'ISO 9001:2015 Certified',
  certSubtitle: 'Structured Mentorship, Operations & Placement Support',
  members: DEFAULT_TEAM_MEMBERS.map((m) => ({
    ...m,
    focusAreas: [...m.focusAreas],
  })),
};

const DEFAULT_FINAL_CTA_DATA = {
  eyebrow: 'AASAN BIMA EDUCATION · Insurance for a Secure Tomorrow.',
  title: 'Your Journey Into the Insurance Industry Starts Here.',
  description:
    'Take the first step towards developing your knowledge and understanding of the insurance industry with AASAN BIMA EDUCATION.',
  ctaLabel: 'Enquire Now',
  ctaTo: '/contact-us',
};

const DEFAULT_PROCESS_DATA = {
  eyebrow: 'How to Join',
  title: 'Start Your Journey in 3 Simple Steps',
  steps: [
    {
      stepNumber: '01',
      label: 'STEP 01',
      title: 'Submit Your Enquiry',
      description: 'Fill out the online enquiry form with your basic details.',
    },
    {
      stepNumber: '02',
      label: 'STEP 02',
      title: 'Connect With Our Team',
      description:
        'Our team will contact you to explain the internship programme, fee structure and enrolment process.',
    },
    {
      stepNumber: '03',
      label: 'STEP 03',
      title: 'Begin Your Learning Journey',
      description: 'Complete the enrolment process and start your online training programme.',
    },
  ],
};

const DEFAULT_FAQ_DATA = {
  eyebrow: 'Quick Answers',
  title: 'Common Questions About Getting Started',
  supportEyebrow: 'Need Personal Guidance?',
  supportTitle: 'Still have a question about the programme?',
  items: DEFAULT_FAQ_ITEMS.map((item) => ({ ...item })),
};

const DEFAULT_BLOG_ARTICLES = [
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
    featured: false,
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
    featured: false,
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
    featured: false,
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
    featured: false,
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
    featured: false,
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

export const DEFAULT_CMS_PAGES: Record<CmsPageId, CmsPageDoc> = {
  home: {
    pageId: 'home',
    title: 'Online Insurance Training & Internship | AASAN BIMA',
    metaDescription:
      "Join AASAN BIMA EDUCATION's online insurance training and internship programme. Learn insurance basics, operations and risk management.",
    metaKeywords:
      'Online Insurance Training, Paid Insurance Internship, Insurance Internship Programme, AASAN BIMA EDUCATION',
    isPublic: true,
    sections: [
      {
        id: 'hero',
        type: 'hero',
        label: 'Hero Banner & Quick Enquiry',
        visible: true,
        order: 0,
        data: {
          batchBadge: 'New Batch Starting 15th Oct',
          eyebrow: 'AASAN BIMA EDUCATION · Online Insurance Training & Paid Internship Programme',
          titlePrefix: 'Build Your Career in the',
          titleHighlight: 'Insurance Industry',
          description:
            "Learn. Train. Grow. Join AASAN BIMA EDUCATION's Online Paid Internship Programme and develop the knowledge and professional skills needed to explore opportunities in the insurance sector.",
          offerBadge: '29% OFF',
          offerLabel: 'Limited Time Offer',
          originalPrice: '₹20,999/-',
          discountedPrice: '₹14,999/-',
          highlights: [
            '100% Online Learning',
            'Industry-Focused Training',
            'Paid Internship Programme',
          ],
          subjectsLabel: 'Master Insurance Domains & Tools',
          subjects: [
            'Fundamentals',
            'Life & General',
            'Corporate Insurance',
            'Operations',
            'Risk Assessment',
          ],
          primaryCta: 'Book Free Demo Class',
          secondaryCta: 'Download Brochure',
          brochurePdfUrl: DEFAULT_INTERNSHIP_MODAL_DATA.brochurePdfUrl,
          secondaryCtaTo: '/internship-program',
          accreditationLeft: 'ISO 9001:2015',
          accreditationRight: '100% Job Assistance',
          formEyebrow: 'AASAN BIMA EDUCATION · Online Training',
          formTitle: 'Enquire About Paid Internship Programme',
          bannerImageUrl: homeBannerImg,
        },
      },
      {
        id: 'quick-facts',
        type: 'quick-facts',
        label: '4-Column Programme Overview Strip',
        visible: true,
        order: 1,
        data: {
          items: [
            { label: 'Programme Type', value: 'Online Internship' },
            { label: 'Category', value: 'Insurance Training' },
            { label: 'Programme Nature', value: 'Paid Internship' },
            { label: 'Learning Mode', value: '100% Online' },
          ],
        },
      },
      {
        id: 'need-help',
        type: 'need-help',
        label: 'Need Help? (3-Step Callback Form)',
        visible: true,
        order: 2,
        data: structuredClone(DEFAULT_NEED_HELP_DATA),
      },
      {
        id: 'page-directory',
        type: 'page-directory',
        label: 'Explore Dedicated Pages Directory',
        visible: true,
        order: 3,
        data: {
          eyebrow: 'Explore AASAN BIMA EDUCATION',
          title: 'Everything You Need to Know Before Enrolling',
          description:
            'Navigate directly to dedicated sections for our background, curriculum, programme structure, learner benefits, and enquiry support.',
          cards: [
            {
              title: 'About AASAN BIMA EDUCATION',
              description:
                'Discover our mission to make insurance education accessible, structured, and practical for aspiring learners.',
              to: '/about-us',
              cta: 'Read About Us',
            },
            {
              title: 'Internship Program',
              description:
                'Review programme highlights, eligible learner segments, and the 3-step enrolment journey.',
              to: '/internship-program',
              cta: 'Explore Internship',
            },
            {
              title: 'What You Learn',
              description:
                'Inspect all 6 curriculum modules from Insurance Fundamentals and Corporate Policies to Risk Assessment.',
              to: '/what-you-learn',
              cta: 'View Curriculum',
            },
            {
              title: 'Programme Benefits',
              description:
                'See why flexible online learning, industry focus, and practical knowledge set your foundation apart.',
              to: '/benefits',
              cta: 'Explore Benefits',
            },
            {
              title: 'Contact & Enquire',
              description:
                'Connect with our team directly via our full enquiry form, phone, WhatsApp, or email.',
              to: '/contact-us',
              cta: 'Contact Us',
            },
          ],
        },
      },
      {
        id: 'instructors',
        type: 'instructors',
        label: 'Lead Educators & Mentors',
        visible: true,
        order: 4,
        data: structuredClone(DEFAULT_INSTRUCTORS_DATA),
      },
      {
        id: 'credentials',
        type: 'credentials',
        label: 'Accreditations & Credentials Showcase',
        visible: true,
        order: 5,
        data: {
          eyebrow: 'Accreditations & Credentials',
          title: 'Earn Globally Recognized Professional Credentials',
          description:
            'Stand out in recruitment funnels. Our certificates are integrated with unique verification IDs, allowing employers to confirm your skills instantly.',
          recruitmentTitle: 'Accelerate Recruitment',
          recruitmentPrefix:
            'Our graduates can link certificates directly to their LinkedIn resume profile, increasing organic HR direct message requests by up to',
          recruitmentStat: 85,
          recruitmentSuffix: '%.',
          certificateEyebrow: 'AASAN BIMA EDU • Credential Registry',
          certificateTitle: 'Certificate of Achievement',
          recipientPlaceholder: 'John Doe',
          directorName: 'Amit Soni',
          directorRole: 'Director, AASAN BIMA EDU',
          sampleVerifyId: 'ID: AL-INTR-2026-0587',
          registryTitle: 'Employer Credential Verification Registry',
          credentials: [
            {
              id: 'certificate',
              title: 'INSURANCE TRAINING CERTIFICATE',
              subtitle: 'COURSE COMPLETION CERTIFICATE',
              completionLabel: 'Insurance Training Course',
            },
            {
              id: 'excellence',
              title: 'CORPORATE PROJECTS EXCELLENCE',
              subtitle: 'PORTFOLIO CASE PROJECTS LETTER',
              completionLabel: 'Corporate Projects Excellence',
            },
            {
              id: 'internship',
              title: 'INDUSTRY INTERNSHIP PROGRAM',
              subtitle: 'SIMULATED INTERNSHIP LETTER',
              completionLabel: 'Industry Internship Program',
            },
          ],
        },
      },
      {
        id: 'key-metrics',
        type: 'key-metrics',
        label: 'Programme Milestones & Key Metrics',
        visible: true,
        order: 6,
        data: structuredClone(DEFAULT_KEY_METRICS_DATA),
      },
      {
        id: 'career-counsellor',
        type: 'career-counsellor',
        label: 'Free 1-on-1 Career Counselling',
        visible: true,
        order: 7,
        data: {
          badgeTop: 'Free Career Counselling',
          badgeBottom: 'Help & Support',
          mentorTitle: 'AASAN BIMA EDUCATION Mentors',
          mentorSubtitle:
            '1-on-1 guidance on insurance career paths, syllabus fit, and paid internship eligibility',
          screenCaption: 'Live 1-on-1 Counselling & Internship Guidance',
          mentorImageUrl: counsellingImg,
          formHeading: 'Reach out to our career counsellor for free',
          submitLabel: 'Book Free Counselling',
          experienceOptions: [
            'Working professional - Insurance & BFSI roles',
            'Working professional - Non insurance',
            'College student - Final year',
            'College student - 1st to pre-final year',
          ],
        },
      },
      {
        id: 'testimonials',
        type: 'testimonials',
        label: 'Student Success Stories & Videos',
        visible: true,
        order: 8,
        data: structuredClone(DEFAULT_TESTIMONIALS_DATA),
      },
      {
        id: 'placement-assistance',
        type: 'placement-assistance',
        label: 'Placement Assistance & Broking Ecosystem',
        visible: true,
        order: 9,
        data: {
          eyebrow: 'Placement & Career Ecosystem',
          titleLine1: 'World class placement assistance',
          titlePrefix: 'that helped',
          studentCount: 30000,
          titleSuffix: 'students',
          tickerLabel: 'Indian Insurance Broking & Career Ecosystem',
          partners: [
            { id: 'v2c-insurance-brokers', name: 'V2C Insurance Brokers' },
            { id: 'policybazaar', name: 'Policybazaar' },
            { id: 'marsh-india', name: 'Marsh India' },
            { id: 'aon-india', name: 'Aon India' },
            { id: 'prudent-brokers', name: 'Prudent Insurance Brokers' },
            { id: 'wtw-india', name: 'Willis Towers Watson (WTW)' },
            { id: 'gallagher-india', name: 'Gallagher India' },
            { id: 'howden-india', name: 'Howden Insurance Brokers' },
            { id: 'mahindra-brokers', name: 'Mahindra Insurance Brokers' },
            { id: 'bajaj-capital-broking', name: 'Bajaj Capital Insurance Broking' },
          ],
        },
      },
      {
        id: 'team-members',
        type: 'team-members',
        label: 'Team Members & Leadership',
        visible: true,
        order: 10,
        data: structuredClone(DEFAULT_TEAM_MEMBERS_DATA),
      },
      {
        id: 'final-cta',
        type: 'final-cta',
        label: 'Final Call-to-Action Banner',
        visible: true,
        order: 11,
        data: structuredClone(DEFAULT_FINAL_CTA_DATA),
      },
      {
        id: 'internship-modal',
        type: 'internship-modal',
        label: 'InternshipModal (Popup Banner)',
        visible: true,
        order: 12,
        data: structuredClone(DEFAULT_INTERNSHIP_MODAL_DATA),
      },
    ],
  },

  'about-us': {
    pageId: 'about-us',
    title: 'About Us | AASAN BIMA EDUCATION Insurance Training',
    metaDescription:
      'Learn about AASAN BIMA EDUCATION, our mission to simplify online insurance education, and how we prepare aspiring learners for industry opportunities.',
    metaKeywords: 'About AASAN BIMA EDUCATION, Insurance Training Platform, Online Insurance Education',
    isPublic: true,
    sections: [
      {
        id: 'page-header',
        type: 'page-header',
        label: 'Page Header Banner',
        visible: true,
        order: 0,
        data: {
          eyebrow: 'About Us',
          title: 'Making Insurance Learning Easier',
          description:
            'AASAN BIMA EDUCATION is an online insurance training platform focused on educating and preparing aspiring individuals for opportunities in the insurance sector.',
          ctaLabel: 'Explore Internship Program',
          ctaTo: '/internship-program',
          imageUrl: aboutBannerImg,
          imageAlt: 'Student learning insurance career skills on laptop',
          imagePosition: 'left',
          showQuickForm: true,
          stats: [],
        },
      },
      {
        id: 'about-intro',
        type: 'about-intro',
        label: 'About Mission & 3 Core Pillars',
        visible: true,
        order: 1,
        data: {
          badge: 'About AASAN BIMA EDUCATION',
          titlePrefix: 'Making Insurance Learning',
          titleHighlight: 'Easier',
          paragraphs: [
            'At AASAN BIMA EDUCATION, we believe that understanding the insurance industry should be accessible to everyone. Our online training and paid internship programme is designed to introduce aspiring professionals to insurance concepts, industry operations and practical knowledge.',
            'We aim to help individuals develop the understanding and confidence required to explore opportunities in the insurance sector.',
          ],
          features: [
            {
              number: '01',
              title: 'Learn from Basics',
              description:
                'Understand insurance concepts, products and industry fundamentals from the ground up.',
            },
            {
              number: '02',
              title: 'Industry-Oriented Learning',
              description:
                'Explore how insurance works in real business environments with practical use cases.',
            },
            {
              number: '03',
              title: 'Career Development',
              description:
                'Develop professional knowledge, skills, and confidence relevant to the insurance sector.',
            },
          ],
        },
      },
      {
        id: 'about-philosophy',
        type: 'about-philosophy',
        label: 'Educational Philosophy Callout',
        visible: true,
        order: 2,
        data: {
          eyebrow: 'Our Educational Philosophy',
          title: 'Clarity Before Complexity',
          description:
            'Many students, graduates, and job seekers want to explore careers in insurance but struggle to find structured training that explains how policies, corporate coverage, risk assessment, and operations work in practice. AASAN BIMA EDUCATION bridges that gap through focused online training designed for real-world understanding.',
          primaryCtaLabel: 'See What You Learn',
          primaryCtaTo: '/what-you-learn',
          secondaryCtaLabel: 'Contact Our Team',
          secondaryCtaTo: '/contact-us',
        },
      },
      {
        id: 'key-metrics',
        type: 'key-metrics',
        label: 'Key Metrics',
        visible: true,
        order: 3,
        data: structuredClone(DEFAULT_KEY_METRICS_DATA),
      },
      {
        id: 'team-members',
        type: 'team-members',
        label: 'Team Members & Mentors',
        visible: true,
        order: 4,
        data: structuredClone(DEFAULT_TEAM_MEMBERS_DATA),
      },
      {
        id: 'final-cta',
        type: 'final-cta',
        label: 'Final Call-to-Action Banner',
        visible: true,
        order: 5,
        data: structuredClone(DEFAULT_FINAL_CTA_DATA),
      },
    ],
  },

  'internship-program': {
    pageId: 'internship-program',
    title: 'Online Paid Internship Program | AASAN BIMA EDUCATION',
    metaDescription:
      "Explore AASAN BIMA EDUCATION's Online Paid Internship Programme, learner eligibility pathways, and 3-step enrolment process for aspiring professionals.",
    metaKeywords:
      'Online Paid Internship Programme, Insurance Internship Eligibility, Enrolment Process, AASAN BIMA EDUCATION',
    isPublic: true,
    sections: [
      {
        id: 'page-header',
        type: 'page-header',
        label: 'Page Header Banner',
        visible: true,
        order: 0,
        data: {
          eyebrow: 'Paid Internship Programme',
          title: 'Start Your Insurance Career',
          description:
            'Gain hands-on professional training and industry experience with AASAN BIMA EDUCATION.',
          breadcrumbLabel: 'Internship Programme',
          ctaLabel: 'Apply Now',
          ctaTo: '/contact-us',
          imageUrl: internshipBannerImg,
          imageAlt: 'Students attending online insurance training session',
          imagePosition: 'left',
          showQuickForm: true,
          stats: [
            { value: '100%', label: 'Online Training' },
            { value: 'Paid', label: 'Internship Stipend' },
            { value: '100%', label: 'Job Assistance' },
          ],
        },
      },
      {
        id: 'internship-overview',
        type: 'internship-overview',
        label: 'Programme Metrics & Overview Card',
        visible: true,
        order: 1,
        data: {
          eyebrow: 'Internship Programme',
          title: 'Explore Our Online Paid Internship Programme',
          description:
            'Start your journey into the insurance industry with structured online training and industry-focused learning.',
          cardTitle: 'Programme Overview',
          cardSubtitle: 'AASAN BIMA EDUCATION · Insurance Industry Training',
          ctaLabel: 'Enquire About Programme',
          metrics: [
            { label: 'Programme Type', value: 'Online Internship' },
            { label: 'Category', value: 'Insurance Training' },
            { label: 'Programme Nature', value: 'Paid Internship' },
            { label: 'Learning Mode', value: '100% Online' },
          ],
          highlights: [
            'Online Training',
            'Insurance Industry Knowledge',
            'Practical Learning Exposure',
            'Professional Skill Development',
          ],
          specs: [
            { label: 'Programme Type', value: 'Online Internship' },
            { label: 'Programme Category', value: 'Insurance Industry Training' },
            { label: 'Programme Nature', value: 'Paid Internship' },
            { label: 'Learning Mode', value: 'Online' },
            {
              label: 'Programme Details',
              value: 'Contact our team for duration, fee structure and enrolment information.',
            },
          ],
        },
      },
      {
        id: 'internship-domains',
        type: 'internship-domains',
        label: 'Available Internship Domains',
        visible: true,
        order: 2,
        data: {
          eyebrow: 'CHOOSE YOUR PATH',
          title: 'Available Internship Domains',
          description:
            'Each track is structured around practical insurance concepts and real-world workflows. Build practical skills with guided modules and task-based assignments.',
          domains: [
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
            },
          ],
        },
      },
      {
        id: 'eligibility',
        type: 'eligibility',
        label: 'Who Can Apply (Learner Pathways)',
        visible: true,
        order: 3,
        data: {
          eyebrow: 'Who Can Apply',
          title: 'Who Can Join Our Internship Programme?',
          description:
            'Our programme is designed for individuals who are interested in learning about the insurance industry.',
          ctaLabel: 'Start Your Journey',
          segments: [
            {
              id: 'college-students',
              title: 'College Students',
              summary: 'Build insurance sector awareness alongside your ongoing college studies.',
              challenge:
                'Academic coursework rarely explains how life, general, and corporate insurance teams actually work day-to-day.',
              approach:
                'A flexible online learning format that introduces insurance terminology, policy structures, and industry workflows from the ground up.',
              takeaways: [
                'Understand core insurance principles before graduation',
                'Explore corporate and retail insurance product categories',
                'Build practical industry vocabulary and communication skills',
              ],
              focusModules: 'Fundamentals of Insurance · Life & General Insurance',
            },
            {
              id: 'fresh-graduates',
              title: 'Fresh Graduates',
              summary: 'Gain structured industry knowledge as you prepare for professional opportunities.',
              challenge:
                'Stepping out of college without domain familiarity makes it harder to navigate interviews and entry-level industry conversations.',
              approach:
                'Industry-oriented online training covering insurance operations, policy documentation, and risk assessment fundamentals.',
              takeaways: [
                'Bridge classroom theory with real insurance sector operations',
                'Understand policy documentation and operational workflows',
                'Strengthen research, communication, and client interaction skills',
              ],
              focusModules: 'Insurance Operations · Professional Skills',
            },
            {
              id: 'job-seekers',
              title: 'Job Seekers',
              summary: 'Develop foundational insurance knowledge to explore opportunities in the sector.',
              challenge:
                'Exploring openings in insurance without clear knowledge of products, risk concepts, and documentation slows down confidence.',
              approach:
                'Structured online training designed to clarify both retail and corporate insurance products alongside operational essentials.',
              takeaways: [
                'Build clarity across Life, General, and Corporate Insurance',
                'Learn how businesses assess and manage risk',
                'Prepare thoughtfully for insurance sector discussions',
              ],
              focusModules: 'Corporate Insurance · Risk Assessment',
            },
            {
              id: 'career-explorers',
              title: 'Career Explorers',
              summary: 'Discover how the insurance sector operates before making your next move.',
              challenge:
                'Evaluating a new industry feels uncertain when reliable, structured introductory training is hard to find.',
              approach:
                'An accessible online internship programme offering guided exposure to insurance concepts and real business applications.',
              takeaways: [
                'Explore how insurance supports individuals and enterprises',
                'Understand key policy types including Fire, Marine, and Group Health',
                'Assess where your strengths align inside the insurance industry',
              ],
              focusModules: 'Corporate Insurance · Insurance Operations',
            },
            {
              id: 'interested-individuals',
              title: 'Individuals Interested in Insurance',
              summary: 'Learn insurance concepts from scratch in a structured online environment.',
              challenge:
                'Technical policy jargon and scattered resources make insurance seem overly complex to newcomers.',
              approach:
                'Clear, step-by-step online modules tailored for anyone curious to learn how insurance works in practice.',
              takeaways: [
                'Learn risk protection principles in plain, accessible language',
                'Gain structured exposure through a paid online internship',
                'Develop confidence across core insurance concepts',
              ],
              focusModules: 'Fundamentals of Insurance · Risk Assessment',
            },
          ],
        },
      },
      {
        id: 'process',
        type: 'process',
        label: '3-Step Enrolment Process',
        visible: true,
        order: 4,
        data: structuredClone(DEFAULT_PROCESS_DATA),
      },
      {
        id: 'final-cta',
        type: 'final-cta',
        label: 'Final Call-to-Action Banner',
        visible: true,
        order: 5,
        data: structuredClone(DEFAULT_FINAL_CTA_DATA),
      },
    ],
  },

  'what-you-learn': {
    pageId: 'what-you-learn',
    title: 'Insurance Curriculum & Modules | AASAN BIMA EDUCATION',
    metaDescription:
      "Explore all 6 modules in AASAN BIMA EDUCATION's online training: insurance fundamentals, life and general, corporate policies, operations, risk, and skills.",
    metaKeywords:
      'Insurance Curriculum, Corporate Insurance Training, Life and General Insurance, Risk Assessment, AASAN BIMA EDUCATION',
    isPublic: true,
    sections: [
      {
        id: 'page-header',
        type: 'page-header',
        label: 'Page Header Banner',
        visible: true,
        order: 0,
        data: {
          eyebrow: 'Programme Curriculum',
          title: 'What Will You Learn During the Programme?',
          description:
            'Explore the 6 foundational insurance modules covering risk protection, life and general insurance, corporate policies, operations, risk assessment, and professional skills.',
          ctaLabel: 'Enquire About Curriculum',
          ctaTo: '/contact-us',
          imageUrl: whatYouLearnBannerImg,
          imageAlt: 'Programme Curriculum Overview',
          imagePosition: 'left',
          showQuickForm: true,
          stats: [],
        },
      },
      {
        id: 'curriculum',
        type: 'curriculum',
        label: '6 Curriculum Modules & Topics',
        visible: true,
        order: 1,
        data: {
          eyebrow: 'Programme Curriculum',
          title: 'What Will You Learn During the Programme?',
          description:
            'Explore the 6 structured modules covering insurance fundamentals, corporate products, operations, risk assessment, and professional skills.',
          modules: [
            {
              moduleCode: 'Module 01',
              title: 'Fundamentals of Insurance',
              description:
                'Learn the basic principles of insurance, risk protection, insurance terminology and how the insurance industry works.',
              topics: [
                'Core principles of risk protection and pooling',
                'Essential insurance terminology and key roles',
                'Overview of how the insurance ecosystem operates',
              ],
            },
            {
              moduleCode: 'Module 02',
              title: 'Life & General Insurance',
              description:
                'Understand the difference between life insurance and general insurance and explore their key products.',
              topics: [
                'Life insurance vs. general insurance structures',
                'Overview of personal protection and health policies',
                'How policyholders and insurers interact across products',
              ],
            },
            {
              moduleCode: 'Module 03',
              title: 'Corporate Insurance',
              description:
                'Get introduced to corporate insurance products such as Fire, Marine, Engineering, Group Health and Liability Insurance.',
              topics: [
                'Fire, Marine, and Engineering policy introductions',
                'Employee protection via Group Health insurance',
                'Business protection through Liability coverage basics',
              ],
            },
            {
              moduleCode: 'Module 04',
              title: 'Insurance Operations',
              description:
                'Understand insurance processes, documentation, policy structures and basic operational activities.',
              topics: [
                'Proposal, policy issuance, and documentation basics',
                'Understanding policy structure and schedules',
                'Day-to-day operational workflows in insurance teams',
              ],
            },
            {
              moduleCode: 'Module 05',
              title: 'Risk Assessment',
              description:
                'Learn how businesses identify, understand and manage different types of risks.',
              topics: [
                'Identifying operational and financial risk exposures',
                'Understanding how risk evaluation guides coverage',
                'Practical frameworks for risk awareness and mitigation',
              ],
            },
            {
              moduleCode: 'Module 06',
              title: 'Professional Skills',
              description:
                'Develop communication, customer interaction, research and professional understanding of the insurance sector.',
              topics: [
                'Clear professional communication and client interaction',
                'Structured industry research and policy comparison',
                'Workplace readiness for insurance sector environments',
              ],
            },
          ],
        },
      },
      {
        id: 'faq',
        type: 'faq',
        label: 'Frequently Asked Questions',
        visible: true,
        order: 2,
        data: structuredClone(DEFAULT_FAQ_DATA),
      },
      {
        id: 'final-cta',
        type: 'final-cta',
        label: 'Final Call-to-Action Banner',
        visible: true,
        order: 3,
        data: structuredClone(DEFAULT_FINAL_CTA_DATA),
      },
    ],
  },

  benefits: {
    pageId: 'benefits',
    title: 'Internship Benefits & Learning | AASAN BIMA EDUCATION',
    metaDescription:
      "Discover the benefits of AASAN BIMA EDUCATION's 100% online insurance training—flexible learning, industry focus, and practical career preparation.",
    metaKeywords:
      'Insurance Internship Benefits, Online Insurance Learning, Student Success Stories, AASAN BIMA EDUCATION',
    isPublic: true,
    sections: [
      {
        id: 'page-header',
        type: 'page-header',
        label: 'Page Header Banner',
        visible: true,
        order: 0,
        data: {
          eyebrow: 'Programme Benefits',
          title: 'Why Start Your Insurance Learning Journey With Us?',
          description:
            'Explore the flexible online learning format, industry-focused curriculum, and career-oriented foundation offered by AASAN BIMA EDUCATION.',
          ctaLabel: 'Enquire Now',
          ctaTo: '/contact-us',
          imageUrl: internshipBannerImg,
          imageAlt: 'Why Start Your Insurance Journey With Us?',
          imagePosition: 'left',
          showQuickForm: true,
          stats: [],
        },
      },
      {
        id: 'benefits-grid',
        type: 'benefits-grid',
        label: 'Benefits Grid & Training Standard Banner',
        visible: true,
        order: 1,
        data: {
          eyebrow: 'Why Choose AASAN BIMA EDUCATION',
          title: 'Why Start Your Insurance Learning Journey With Us?',
          benefits: [
            {
              title: 'Flexible Online Learning',
              description: 'Learn through an online training environment.',
            },
            {
              title: 'Industry-Focused Curriculum',
              description: 'Explore concepts relevant to the insurance industry.',
            },
            {
              title: 'Practical Knowledge',
              description: 'Understand insurance products, operations and business applications.',
            },
            {
              title: 'Career-Oriented Development',
              description:
                'Build foundational knowledge to prepare for opportunities in the insurance sector.',
            },
          ],
          bannerEyebrow: 'AASAN BIMA EDUCATION Training Standard',
          bannerTitle: 'Learn Insurance Concepts Clearly, Practically, and Online.',
          bannerDescription:
            'Designed to help students, fresh graduates, job seekers, and aspiring professionals understand real-world insurance operations and products with confidence.',
          bannerCtaLabel: 'Request Programme Info',
          bannerCtaTo: '/contact-us',
        },
      },
      {
        id: 'instructors',
        type: 'instructors',
        label: 'Lead Educators & Mentors',
        visible: true,
        order: 2,
        data: structuredClone(DEFAULT_INSTRUCTORS_DATA),
      },
      {
        id: 'testimonials',
        type: 'testimonials',
        label: 'Student Success Stories & Videos',
        visible: true,
        order: 3,
        data: structuredClone(DEFAULT_TESTIMONIALS_DATA),
      },
      {
        id: 'final-cta',
        type: 'final-cta',
        label: 'Final Call-to-Action Banner',
        visible: true,
        order: 4,
        data: structuredClone(DEFAULT_FINAL_CTA_DATA),
      },
    ],
  },

  blog: {
    pageId: 'blog',
    title: 'Insurance Knowledge Hub & Blog | AASAN BIMA EDUCATION',
    metaDescription:
      "Read practical articles on corporate insurance, underwriting operations, claims workflows, and career opportunities in India's insurance sector.",
    metaKeywords:
      'Insurance Blog India, Corporate Insurance Articles, Insurance Internship Career Guide, AASAN BIMA EDUCATION Blog',
    isPublic: true,
    sections: [
      {
        id: 'page-header',
        type: 'page-header',
        label: 'Page Header Banner',
        visible: true,
        order: 0,
        data: {
          eyebrow: 'Knowledge Hub & Insights',
          title: 'Insurance Learning & Career Blog',
          description:
            'Practical guides, industry breakdowns, and career insights written by our lead educators.',
          ctaLabel: 'Explore Internship Program',
          ctaTo: '/internship-program',
          imageUrl: '',
          imageAlt: '',
          imagePosition: 'left',
          showQuickForm: false,
          stats: [],
        },
      },
      {
        id: 'blog-featured',
        type: 'blog-featured',
        label: 'Featured Guide Spotlight',
        visible: true,
        order: 1,
        data: {
          badgeLabel: 'Featured Guide',
          takeawaysHeading: 'Key Takeaways',
          ctaLabel: 'Read Full Article',
        },
      },
      {
        id: 'blog-articles',
        type: 'blog-articles',
        label: 'Blog Articles & Category Directory',
        visible: true,
        order: 2,
        data: {
          searchPlaceholder: 'Search topics, authors, tags...',
          articles: structuredClone(DEFAULT_BLOG_ARTICLES),
        },
      },
      {
        id: 'final-cta',
        type: 'final-cta',
        label: 'Final Call-to-Action Banner',
        visible: true,
        order: 3,
        data: structuredClone(DEFAULT_FINAL_CTA_DATA),
      },
    ],
  },

  faq: {
    pageId: 'faq',
    title: 'Frequently Asked Questions (FAQ) | AASAN BIMA EDUCATION',
    metaDescription:
      "Find answers to common questions about AASAN BIMA EDUCATION's online insurance training, paid internship programme, free demo sessions, syllabus, and certifications.",
    metaKeywords:
      'AASAN BIMA EDUCATION FAQ, Insurance Internship Questions, Online Insurance Course FAQ, Demo Session',
    isPublic: true,
    sections: [
      {
        id: 'page-header',
        type: 'page-header',
        label: 'Page Header Banner',
        visible: true,
        order: 0,
        data: {
          eyebrow: 'Help & Answers',
          title: 'Frequently Asked Questions',
          description:
            'Everything you need to know about our 100% online insurance training, paid internship programme, free demo sessions, mentorship, and career support.',
          ctaLabel: 'Explore Internship Program',
          ctaTo: '/internship-program',
          imageUrl: '',
          imageAlt: '',
          imagePosition: 'left',
          showQuickForm: false,
          stats: [],
        },
      },
      {
        id: 'faq',
        type: 'faq',
        label: 'FAQ Search & Accordion List',
        visible: true,
        order: 1,
        data: structuredClone(DEFAULT_FAQ_DATA),
      },
      {
        id: 'final-cta',
        type: 'final-cta',
        label: 'Final Call-to-Action Banner',
        visible: true,
        order: 2,
        data: structuredClone(DEFAULT_FINAL_CTA_DATA),
      },
    ],
  },

  'contact-us': {
    pageId: 'contact-us',
    title: 'Contact Us & Enquire | AASAN BIMA EDUCATION',
    metaDescription:
      'Contact AASAN BIMA EDUCATION to enquire about our Online Paid Insurance Internship Programme, schedule details, and enrolment guidance from our team.',
    metaKeywords:
      'Contact AASAN BIMA EDUCATION, Insurance Internship Enquiry, Apply Online Internship, AASAN BIMA EDUCATION',
    isPublic: true,
    sections: [
      {
        id: 'page-header',
        type: 'page-header',
        label: 'Page Header Banner',
        visible: true,
        order: 0,
        data: {
          eyebrow: 'Contact Us',
          title: 'Ready to Start Your Insurance Career Journey?',
          description:
            'Reach out to the AASAN BIMA EDUCATION team for internship duration, fee structure, and enrolment guidance.',
          ctaLabel: '',
          ctaTo: '/contact-us',
          imageUrl: internshipBannerImg,
          imageAlt: 'Why Start Your Insurance Learning Journey With Us?',
          imagePosition: 'left',
          showQuickForm: true,
          stats: [],
        },
      },
      {
        id: 'contact-cards',
        type: 'contact-cards',
        label: 'Direct Contact Cards (Phone, WhatsApp, Email, Address)',
        visible: true,
        order: 1,
        data: {
          phoneLabel: 'Phone',
          whatsappLabel: 'WhatsApp',
          emailLabel: 'Email',
          addressLabel: 'Office Address',
        },
      },
      {
        id: 'enquiry-form',
        type: 'enquiry-form',
        label: 'Programme Registration & Enquiry Form',
        visible: true,
        order: 2,
        data: {
          eyebrow: 'Programme Registration & Enquiry',
          title: 'Ready to Start Your Insurance Career Journey?',
          description:
            'Share your details and our team will contact you with complete information about the AASAN BIMA EDUCATION Online Paid Internship Programme.',
          stepsHeading: 'What happens after you enquire?',
          steps: [
            'Our team connects with you via your preferred contact method (Call or WhatsApp).',
            'You receive full clarity on programme structure, applicable fee, duration, and enrolment steps.',
            'Zero automated spam—your details are used strictly for programme guidance.',
          ],
        },
      },
      {
        id: 'process',
        type: 'process',
        label: '3-Step Enrolment Process',
        visible: true,
        order: 3,
        data: structuredClone(DEFAULT_PROCESS_DATA),
      },
      {
        id: 'faq',
        type: 'faq',
        label: 'Frequently Asked Questions',
        visible: true,
        order: 4,
        data: structuredClone(DEFAULT_FAQ_DATA),
      },
    ],
  },

  'privacy-policy': {
    pageId: 'privacy-policy',
    title: 'Privacy Policy | AASAN BIMA EDUCATION Training',
    metaDescription:
      'Read the AASAN BIMA EDUCATION Privacy Policy explaining how internship enquiry details, newsletter emails, and advisor chat sessions are handled.',
    metaKeywords: 'AASAN BIMA EDUCATION Privacy Policy, Data Protection, Internship Enquiry Privacy',
    isPublic: true,
    sections: [
      {
        id: 'page-header',
        type: 'page-header',
        label: 'Page Header Banner',
        visible: true,
        order: 0,
        data: {
          eyebrow: 'Legal & Privacy',
          title: 'Privacy Policy',
          description: `How ${COMPANY_CONFIG.companyName} collects, uses, and safeguards the personal information you share with us.`,
          ctaLabel: '',
          ctaTo: '/contact-us',
          imageUrl: '',
          imageAlt: '',
          imagePosition: 'left',
          showQuickForm: false,
          stats: [],
        },
      },
      {
        id: 'legal-content',
        type: 'legal-content',
        label: 'Privacy Policy Clauses',
        visible: true,
        order: 1,
        data: {
          effectiveYear: '2026',
          footerLinkLabel: 'Read Terms & Conditions →',
          footerLinkTo: '/terms-and-conditions',
          clauses: [
            {
              title: '1. Information We Collect',
              body: [
                `When you submit an internship enquiry or newsletter subscription on the ${COMPANY_CONFIG.companyName} website, we collect the details you voluntarily provide. For internship enquiries, this includes your Full Name, Mobile Number, Email Address, Current Qualification, Current Status, City, and Preferred Contact Method.`,
                'For industry updates subscriptions, we collect your Email Address. If you interact with the AASAN BIMA EDUCATION Advisor chat, messages sent during your session are processed to generate responses to your questions.',
              ],
            },
            {
              title: '2. How We Use Your Information',
              body: [
                'Your enquiry details are used strictly to contact you via your preferred method (Call or WhatsApp), share accurate information about the Online Paid Internship Programme (including fee structure, schedule, and enrolment steps), and address your questions.',
                'Newsletter email addresses are used solely to deliver insurance industry insights, training updates, and upcoming internship cohort announcements.',
              ],
            },
            {
              title: '3. No Sale or Unsolicited Sharing of Data',
              body: [
                `${COMPANY_CONFIG.companyName} does not sell, rent, or trade your personal contact details to third-party marketers or unrelated advertisers.`,
                'If you choose to continue your enquiry via WhatsApp, your formatted enquiry details will be opened in WhatsApp in accordance with your device and WhatsApp privacy terms.',
              ],
            },
            {
              title: '4. Data Security & Retention',
              body: [
                'We take reasonable administrative and technical care to protect submitted enquiry details against unauthorized access or disclosure. When the website is operated in Demo Mode without a configured webhook endpoint, form submissions are validated locally in your browser and are not transmitted to an external server.',
              ],
            },
            {
              title: '5. Your Rights & Contact Information',
              body: [
                `You may request access to, correction of, or deletion of your enquiry information at any time by contacting ${COMPANY_CONFIG.companyName} using our official contact details:`,
                `Email: ${COMPANY_CONFIG.contact.emailDisplay} · Phone: ${COMPANY_CONFIG.contact.phoneDisplay} · Address: ${COMPANY_CONFIG.contact.addressDisplay}`,
              ],
            },
          ],
        },
      },
    ],
  },

  'terms-and-conditions': {
    pageId: 'terms-and-conditions',
    title: 'Terms & Conditions | AASAN BIMA EDUCATION',
    metaDescription:
      'Review the AASAN BIMA EDUCATION Terms and Conditions governing website access, online insurance training information, and internship enquiries.',
    metaKeywords:
      'AASAN BIMA EDUCATION Terms and Conditions, Paid Internship Terms, Online Training Terms',
    isPublic: true,
    sections: [
      {
        id: 'page-header',
        type: 'page-header',
        label: 'Page Header Banner',
        visible: true,
        order: 0,
        data: {
          eyebrow: 'Legal Terms',
          title: 'Terms & Conditions',
          description: `Terms governing website usage and internship programme enquiries with ${COMPANY_CONFIG.companyName}.`,
          ctaLabel: '',
          ctaTo: '/contact-us',
          imageUrl: '',
          imageAlt: '',
          imagePosition: 'left',
          showQuickForm: false,
          stats: [],
        },
      },
      {
        id: 'legal-content',
        type: 'legal-content',
        label: 'Terms & Conditions Clauses',
        visible: true,
        order: 1,
        data: {
          effectiveYear: '2026',
          footerLinkLabel: 'Read Privacy Policy →',
          footerLinkTo: '/privacy-policy',
          clauses: [
            {
              title: '1. Acceptance of Terms',
              body: [
                `By accessing and using the ${COMPANY_CONFIG.companyName} website, you agree to comply with and be bound by these Terms & Conditions. If you do not agree with any part of these terms, please refrain from using the website.`,
              ],
            },
            {
              title: '2. Programme Information & Enquiry Scope',
              body: [
                `${COMPANY_CONFIG.companyName} provides online insurance training and offers an Online Paid Internship Programme designed to introduce participants to insurance fundamentals, life and general insurance, corporate insurance, operations, risk assessment, and professional skills.`,
                'Submitting an enquiry form on this website expresses interest in receiving programme details and does not constitute automatic enrolment or a binding contract.',
              ],
            },
            {
              title: '3. Paid Internship Fees & Enrolment Confirmation',
              body: [
                'The AASAN BIMA EDUCATION internship is a paid internship programme. Applicable fee structures, training schedules, duration, and enrolment procedures are communicated directly by our team prior to registration.',
                'Any programme benefits or career opportunities are subject to the terms formally confirmed by the AASAN BIMA EDUCATION team at the time of enrolment.',
              ],
            },
            {
              title: '4. Online Learning & Advisor Guidance',
              body: [
                'The AASAN BIMA EDUCATION Advisor chat and website materials are provided for informational and educational guidance. While we strive for accuracy across all training descriptions, learners must rely on direct communication from our official team for final enrolment terms.',
              ],
            },
            {
              title: '5. Intellectual Property',
              body: [
                `All trademarks, logos (including the official ${COMPANY_CONFIG.companyName} brand mark), website copy, curriculum outlines, and training materials displayed on this website remain the intellectual property of ${COMPANY_CONFIG.companyName} and may not be copied, altered, or redistributed without prior written consent.`,
              ],
            },
            {
              title: '6. Limitation of Liability & Updates',
              body: [
                `${COMPANY_CONFIG.companyName} reserves the right to update programme modules, schedules, or these Terms & Conditions as needed. For questions regarding these terms, please reach us at ${COMPANY_CONFIG.contact.emailDisplay} or ${COMPANY_CONFIG.contact.phoneDisplay}.`,
              ],
            },
          ],
        },
      },
    ],
  },

  disclaimer: {
    pageId: 'disclaimer',
    title: 'Disclaimer | AASAN BIMA EDUCATION',
    metaDescription:
      'Read the official Disclaimer for AASAN BIMA EDUCATION regarding online insurance training, paid internship guidance, educational materials, and career support.',
    metaKeywords:
      'AASAN BIMA EDUCATION Disclaimer, Insurance Training Disclaimer, Online Internship Disclaimer',
    isPublic: true,
    sections: [
      {
        id: 'page-header',
        type: 'page-header',
        label: 'Page Header Banner',
        visible: true,
        order: 0,
        data: {
          eyebrow: 'Legal Notice',
          title: 'Disclaimer',
          description: `Important disclosures governing educational content, insurance training materials, and internship guidance on ${COMPANY_CONFIG.companyName}.`,
          ctaLabel: '',
          ctaTo: '/contact-us',
          imageUrl: '',
          imageAlt: '',
          imagePosition: 'left',
          showQuickForm: false,
          stats: [],
        },
      },
      {
        id: 'legal-content',
        type: 'legal-content',
        label: 'Disclaimer Clauses',
        visible: true,
        order: 1,
        data: {
          effectiveYear: '2026',
          footerLinkLabel: 'Read Terms & Conditions →',
          footerLinkTo: '/terms-and-conditions',
          clauses: [
            {
              title: '1. Educational & Informational Purpose Only',
              body: [
                `All content, training modules, case studies, brochures, and resources published on the ${COMPANY_CONFIG.companyName} website are intended strictly for educational and informational purposes.`,
                'The materials provided are designed to build conceptual and operational understanding of the insurance sector and do not constitute formal legal, financial, actuarial, tax, or regulated insurance solicitation advice.',
              ],
            },
            {
              title: '2. Not an Insurance Company or Regulator',
              body: [
                `${COMPANY_CONFIG.companyName} is an online insurance education and skill-training platform. We are not an insurance carrier, underwriting entity, or government regulatory authority (such as IRDAI).`,
                'Any references to insurance policies, corporate coverage structures, claims workflows, or industry terminology are presented solely as instructional examples for learner comprehension.',
              ],
            },
            {
              title: '3. Internship, Career & Placement Disclaimer',
              body: [
                `The ${COMPANY_CONFIG.companyName} Online Paid Internship Programme and career assistance services are structured to equip participants with practical industry knowledge, interview readiness, and portfolio exposure.`,
                'While we provide dedicated placement guidance and mentor support, career progression, hiring timelines, and compensation outcomes depend on individual learner performance, eligibility criteria, and employer requirements.',
              ],
            },
            {
              title: '4. Participant Stories, Metrics & Partner References',
              body: [
                'Learner testimonials, video walkthroughs, and illustrative metrics shared on this website reflect individual learning experiences and programme milestones. Individual results may vary based on prior background, effort, and market conditions.',
                'References to insurance broking firms, corporate ecosystems, or third-party organizations are provided for industry awareness and placement ecosystem context only and do not imply formal endorsement unless explicitly stated.',
              ],
            },
            {
              title: '5. AI Advisor & External Links',
              body: [
                `Automated chat responses (including the ${COMPANY_CONFIG.companyName} Advisor), demo calendar links, and external third-party links are offered for convenience and general guidance. Users should verify final fee structures, batch schedules, and enrolment terms directly with our official team.`,
              ],
            },
            {
              title: '6. Accuracy & Contact Information',
              body: [
                `While ${COMPANY_CONFIG.companyName} strives to keep all programme details accurate and up to date, we make no warranties regarding completeness or uninterrupted availability and reserve the right to modify content at any time without prior notice.`,
                `For official clarification regarding any programme details or this Disclaimer, please contact us at ${COMPANY_CONFIG.contact.emailDisplay} or ${COMPANY_CONFIG.contact.phoneDisplay}.`,
              ],
            },
          ],
        },
      },
    ],
  },

  payment: {
    pageId: 'payment',
    title: 'Programme Fee Structure & Payment | AASAN BIMA EDUCATION',
    metaDescription:
      'Review the AASAN BIMA EDUCATION internship programme fee structure (Foundation 2 Months, Professional 3 Months, Advanced 6 Months) and pay securely via Razorpay.',
    metaKeywords:
      'AASAN BIMA EDUCATION Fee Payment, Internship Programme Fees, Razorpay Payment, OJT Stipend Internship',
    isPublic: true,
    sections: [
      {
        id: 'page-header',
        type: 'page-header',
        label: 'Page Header Banner',
        visible: true,
        order: 0,
        data: {
          eyebrow: 'Internship Admissions & Fee Payment',
          title: 'Programme Fee Structure',
          description:
            'One-time programme fee inclusive of live classes, session recordings, weekly 1:1 mentorship, assessments, and compulsory internship (with ₹100/day OJT stipend).',
          breadcrumbLabel: 'Fee Payment',
          ctaLabel: 'Have Questions? Contact Us',
          ctaTo: '/contact-us',
          imageUrl: '',
          imageAlt: '',
          imagePosition: 'left',
          showQuickForm: false,
          stats: [
            { value: '3 Tracks', label: '2, 3 & 6 Months' },
            { value: '₹100/day', label: 'OJT Internship Stipend' },
            { value: 'Razorpay', label: 'Verified Secure Checkout' },
          ],
        },
      },
      {
        id: 'payment-plans',
        type: 'payment-plans',
        label: 'Programme Fee Structure & Razorpay',
        visible: true,
        order: 1,
        data: structuredClone(DEFAULT_PAYMENT_PLANS_DATA) as unknown as Record<string, unknown>,
      },
      {
        id: 'need-help',
        type: 'need-help',
        label: 'Need Help? (3-Step Callback Form)',
        visible: true,
        order: 2,
        data: structuredClone(DEFAULT_NEED_HELP_DATA),
      },
    ],
  },
};
