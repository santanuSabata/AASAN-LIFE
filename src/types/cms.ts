import type { AppRoutePath } from '../context/RouterContext';

export type CmsPageId =
  | 'home'
  | 'about-us'
  | 'internship-program'
  | 'what-you-learn'
  | 'benefits'
  | 'payment'
  | 'blog'
  | 'faq'
  | 'contact-us'
  | 'privacy-policy'
  | 'terms-and-conditions'
  | 'disclaimer';

export type CmsSectionType =
  | 'hero'
  | 'quick-facts'
  | 'page-directory'
  | 'instructors'
  | 'credentials'
  | 'key-metrics'
  | 'career-counsellor'
  | 'testimonials'
  | 'placement-assistance'
  | 'team-members'
  | 'final-cta'
  | 'page-header'
  | 'about-intro'
  | 'about-philosophy'
  | 'internship-overview'
  | 'internship-domains'
  | 'eligibility'
  | 'process'
  | 'curriculum'
  | 'benefits-grid'
  | 'blog-featured'
  | 'blog-articles'
  | 'faq'
  | 'contact-cards'
  | 'enquiry-form'
  | 'need-help'
  | 'internship-modal'
  | 'payment-plans'
  | 'legal-content'
  | 'custom-block';

export interface CmsSection {
  id: string;
  type: CmsSectionType;
  label: string;
  visible: boolean;
  order: number;
  data: Record<string, unknown>;
}

export interface CmsPageDoc {
  pageId: CmsPageId;
  title: string;
  metaDescription: string;
  metaKeywords: string;
  isPublic: true;
  sections: CmsSection[];
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface CmsSettingsDoc {
  settingId: 'site-config';
  isPublic: true;
  companyName: string;
  tagline: string;
  shortDescription: string;
  phoneDisplay: string;
  whatsappDisplay: string;
  whatsappDigits: string;
  emailDisplay: string;
  addressDisplay: string;
  linkedinUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  copyrightText: string;
  topBarOfferText: string;
  navbarCtaLabel: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface AdminUserDoc {
  uid: string;
  email: string;
  role: 'admin';
  createdAt?: unknown;
  createdBy?: string;
}

export interface PageRegistryEntry {
  pageId: CmsPageId;
  route: AppRoutePath;
  label: string;
  group: 'Core Pages' | 'Resources' | 'Legal';
}

export const PAGE_REGISTRY: PageRegistryEntry[] = [
  { pageId: 'home', route: '/', label: 'Home', group: 'Core Pages' },
  { pageId: 'about-us', route: '/about-us', label: 'About Us', group: 'Core Pages' },
  {
    pageId: 'internship-program',
    route: '/internship-program',
    label: 'Internship Program',
    group: 'Core Pages',
  },
  {
    pageId: 'what-you-learn',
    route: '/what-you-learn',
    label: 'What You Learn',
    group: 'Core Pages',
  },
  { pageId: 'benefits', route: '/benefits', label: 'Benefits', group: 'Core Pages' },
  { pageId: 'payment', route: '/payment', label: 'Fee Payment', group: 'Core Pages' },
  { pageId: 'contact-us', route: '/contact-us', label: 'Contact Us', group: 'Core Pages' },
  { pageId: 'blog', route: '/blog', label: 'Blog', group: 'Resources' },
  { pageId: 'faq', route: '/faq', label: 'FAQ', group: 'Resources' },
  {
    pageId: 'privacy-policy',
    route: '/privacy-policy',
    label: 'Privacy Policy',
    group: 'Legal',
  },
  {
    pageId: 'terms-and-conditions',
    route: '/terms-and-conditions',
    label: 'Terms & Conditions',
    group: 'Legal',
  },
  { pageId: 'disclaimer', route: '/disclaimer', label: 'Disclaimer', group: 'Legal' },
];

export const CMS_CONSTRAINTS = {
  slugPattern: /^[a-z0-9-]+$/,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  maxSections: 30,
  page: {
    pageId: 64,
    title: 200,
    metaDescription: 500,
    metaKeywords: 400,
    updatedBy: 128,
  },
  section: {
    id: 64,
    type: 64,
    label: 120,
  },
  settings: {
    settingId: 64,
    companyName: 150,
    tagline: 250,
    shortDescription: 600,
    phoneDisplay: 60,
    whatsappDisplay: 60,
    whatsappDigits: 30,
    emailDisplay: 150,
    addressDisplay: 300,
    linkedinUrl: 300,
    instagramUrl: 300,
    facebookUrl: 300,
    copyrightText: 200,
    topBarOfferText: 120,
    navbarCtaLabel: 60,
    updatedBy: 128,
  },
  admin: {
    uid: 128,
    email: 200,
  },
} as const;
