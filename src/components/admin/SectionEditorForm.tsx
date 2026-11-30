import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
} from 'lucide-react';
import type { CmsSection, CmsSectionType } from '../../types/cms';
import { PAGE_REGISTRY } from '../../types/cms';
import { MediaUploadField } from './MediaUploadField';

type FieldKind =
  | 'text'
  | 'textarea'
  | 'number'
  | 'boolean'
  | 'route'
  | 'select'
  | 'image-upload'
  | 'video-upload'
  | 'pdf-upload'
  | 'string-list'
  | 'object-list';

interface FieldSpec {
  key: string;
  label: string;
  kind: FieldKind;
  placeholder?: string;
  rows?: number;
  options?: Array<{ label: string; value: string }>;
  itemLabel?: string;
  itemTitleKey?: string;
  fields?: FieldSpec[];
  defaultItem?: () => Record<string, unknown>;
}

const ROUTE_OPTIONS = PAGE_REGISTRY.map((p) => ({
  label: `${p.label} (${p.route})`,
  value: p.route,
}));

const FAQ_CATEGORY_OPTIONS = [
  { label: 'Programme & Internship', value: 'Programme & Internship' },
  { label: 'Curriculum & Mentors', value: 'Curriculum & Mentors' },
  { label: 'Fees, Demo & Enrolment', value: 'Fees, Demo & Enrolment' },
  { label: 'Certifications & Career', value: 'Certifications & Career' },
];

const BLOG_CATEGORY_OPTIONS = [
  { label: 'Career & Internships', value: 'Career & Internships' },
  { label: 'Corporate Insurance', value: 'Corporate Insurance' },
  { label: 'Claims & Operations', value: 'Claims & Operations' },
  { label: 'Industry Fundamentals', value: 'Industry Fundamentals' },
];

const SECTION_SCHEMAS: Record<CmsSectionType, FieldSpec[]> = {
  hero: [
    { key: 'batchBadge', label: 'Batch Announcement Badge', kind: 'text' },
    { key: 'eyebrow', label: 'Eyebrow Subtitle', kind: 'text' },
    { key: 'titlePrefix', label: 'Headline Prefix', kind: 'text' },
    { key: 'titleHighlight', label: 'Headline Highlighted Text', kind: 'text' },
    { key: 'description', label: 'Hero Description', kind: 'textarea', rows: 3 },
    { key: 'offerBadge', label: 'Offer Discount Tag', kind: 'text' },
    { key: 'offerLabel', label: 'Offer Label', kind: 'text' },
    { key: 'originalPrice', label: 'Original Price', kind: 'text' },
    { key: 'discountedPrice', label: 'Discounted Price', kind: 'text' },
    { key: 'highlights', label: 'Key Programme Highlights', kind: 'string-list' },
    { key: 'subjectsLabel', label: 'Domains Strip Heading', kind: 'text' },
    { key: 'subjects', label: 'Core Insurance Domains', kind: 'string-list' },
    { key: 'primaryCta', label: 'Primary Button Label', kind: 'text' },
    { key: 'secondaryCta', label: 'Secondary Button Label (Download Brochure)', kind: 'text' },
    {
      key: 'brochurePdfUrl',
      label: 'Download Brochure PDF (Browse PDF)',
      kind: 'pdf-upload',
      placeholder: '/assets/aistudio/...pdf or upload a PDF file (max 100 MB)',
    },
    {
      key: 'secondaryCtaTo',
      label: 'Fallback Page (Used if Brochure PDF is empty)',
      kind: 'route',
    },
    { key: 'accreditationLeft', label: 'Left Accreditation Text', kind: 'text' },
    { key: 'accreditationRight', label: 'Right Accreditation Text', kind: 'text' },
    { key: 'formEyebrow', label: 'Enquiry Card Eyebrow', kind: 'text' },
    { key: 'formTitle', label: 'Enquiry Card Heading', kind: 'text' },
    {
      key: 'bannerImageUrl',
      label: 'Banner Image',
      kind: 'image-upload',
      placeholder: '/uploads/cms/... or image URL',
    },
  ],

  'quick-facts': [
    {
      key: 'items',
      label: 'Quick Fact Columns',
      kind: 'object-list',
      itemLabel: 'Fact',
      itemTitleKey: 'label',
      defaultItem: () => ({ label: 'New Metric', value: 'Value' }),
      fields: [
        { key: 'label', label: 'Label', kind: 'text' },
        { key: 'value', label: 'Value', kind: 'text' },
      ],
    },
  ],

  'page-directory': [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Heading', kind: 'text' },
    { key: 'description', label: 'Description', kind: 'textarea', rows: 3 },
    {
      key: 'cards',
      label: 'Directory Cards',
      kind: 'object-list',
      itemLabel: 'Card',
      itemTitleKey: 'title',
      defaultItem: () => ({
        title: 'New Page Card',
        description: 'Brief summary of what visitors will find on this page.',
        to: '/about-us',
        cta: 'Explore Page',
      }),
      fields: [
        { key: 'title', label: 'Card Title', kind: 'text' },
        { key: 'description', label: 'Card Description', kind: 'textarea', rows: 2 },
        { key: 'cta', label: 'Link Label', kind: 'text' },
        { key: 'to', label: 'Target Page', kind: 'route' },
      ],
    },
  ],

  instructors: [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Section Title', kind: 'text' },
    { key: 'description', label: 'Section Description', kind: 'textarea', rows: 3 },
    { key: 'primaryCta', label: 'Primary CTA Label', kind: 'text' },
    { key: 'secondaryCta', label: 'Secondary CTA Label', kind: 'text' },
    {
      key: 'instructors',
      label: 'Lead Educators',
      kind: 'object-list',
      itemLabel: 'Educator',
      itemTitleKey: 'name',
      defaultItem: () => ({
        id: `educator-${Date.now()}`,
        name: 'New Educator',
        role: 'Lead Educator',
        badge: 'Lead Educator',
        initials: 'NE',
        photoPath: '',
        bio: 'Educator biography and industry background.',
        highlights: ['Key specialization'],
      }),
      fields: [
        { key: 'name', label: 'Full Name', kind: 'text' },
        { key: 'role', label: 'Role / Title', kind: 'text' },
        { key: 'badge', label: 'Badge Text', kind: 'text' },
        { key: 'initials', label: 'Fallback Initials', kind: 'text' },
        {
          key: 'photoPath',
          label: 'Educator Photo',
          kind: 'image-upload',
          placeholder: '/uploads/cms/... or image URL',
        },
        { key: 'bio', label: 'Biography', kind: 'textarea', rows: 3 },
        { key: 'highlights', label: 'Specialization Highlights', kind: 'string-list' },
      ],
    },
    {
      key: 'pillars',
      label: 'Mentorship Pillars',
      kind: 'object-list',
      itemLabel: 'Pillar',
      itemTitleKey: 'title',
      defaultItem: () => ({ title: 'New Pillar', description: 'Pillar description' }),
      fields: [
        { key: 'title', label: 'Title', kind: 'text' },
        { key: 'description', label: 'Description', kind: 'textarea', rows: 2 },
      ],
    },
  ],

  credentials: [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Section Title', kind: 'text' },
    { key: 'description', label: 'Section Description', kind: 'textarea', rows: 3 },
    { key: 'recruitmentTitle', label: 'Recruitment Box Heading', kind: 'text' },
    { key: 'recruitmentPrefix', label: 'Recruitment Box Text', kind: 'textarea', rows: 2 },
    { key: 'recruitmentStat', label: 'Recruitment Stat Number', kind: 'number' },
    { key: 'recruitmentSuffix', label: 'Recruitment Stat Suffix', kind: 'text' },
    { key: 'certificateEyebrow', label: 'Certificate Top Line', kind: 'text' },
    { key: 'certificateTitle', label: 'Certificate Main Heading', kind: 'text' },
    { key: 'recipientPlaceholder', label: 'Sample Recipient Name', kind: 'text' },
    { key: 'directorName', label: 'Director Name', kind: 'text' },
    { key: 'directorRole', label: 'Director Title', kind: 'text' },
    { key: 'sampleVerifyId', label: 'Sample Verification ID', kind: 'text' },
    { key: 'registryTitle', label: 'Verification Registry Heading', kind: 'text' },
    {
      key: 'credentials',
      label: 'Available Credentials',
      kind: 'object-list',
      itemLabel: 'Credential',
      itemTitleKey: 'title',
      defaultItem: () => ({
        id: `cred-${Date.now()}`,
        title: 'NEW CREDENTIAL',
        subtitle: 'CREDENTIAL SUBTITLE',
        completionLabel: 'Programme Track',
      }),
      fields: [
        { key: 'title', label: 'Credential Title', kind: 'text' },
        { key: 'subtitle', label: 'Subtitle', kind: 'text' },
        { key: 'completionLabel', label: 'Certificate Completion Phrase', kind: 'text' },
      ],
    },
  ],

  'key-metrics': [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Section Title', kind: 'text' },
    { key: 'description', label: 'Section Description', kind: 'textarea', rows: 2 },
    {
      key: 'metrics',
      label: 'Metric Cards',
      kind: 'object-list',
      itemLabel: 'Metric',
      itemTitleKey: 'label',
      defaultItem: () => ({
        id: `metric-${Date.now()}`,
        value: '100+',
        label: 'New Milestone',
        detail: 'Supporting metric detail',
      }),
      fields: [
        { key: 'value', label: 'Display Value (e.g. 500+, 100%)', kind: 'text' },
        { key: 'label', label: 'Metric Label', kind: 'text' },
        { key: 'detail', label: 'Supporting Description', kind: 'textarea', rows: 2 },
      ],
    },
  ],

  'career-counsellor': [
    { key: 'badgeTop', label: 'Top Floating Label', kind: 'text' },
    { key: 'badgeBottom', label: 'Bottom Floating Label', kind: 'text' },
    { key: 'mentorTitle', label: 'Mentor Card Title', kind: 'text' },
    { key: 'mentorSubtitle', label: 'Mentor Card Subtitle', kind: 'textarea', rows: 2 },
    { key: 'screenCaption', label: 'Preview Screen Caption', kind: 'text' },
    {
      key: 'mentorImageUrl',
      label: 'Mentor Image',
      kind: 'image-upload',
      placeholder: '/uploads/cms/... or image URL',
    },
    { key: 'formHeading', label: 'Counselling Form Heading', kind: 'text' },
    { key: 'submitLabel', label: 'Submit Button Label', kind: 'text' },
    { key: 'experienceOptions', label: 'Experience Profile Options', kind: 'string-list' },
  ],

  testimonials: [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Section Title', kind: 'text' },
    { key: 'description', label: 'Section Description', kind: 'textarea', rows: 2 },
    {
      key: 'stories',
      label: 'Written Testimonials',
      kind: 'object-list',
      itemLabel: 'Testimonial',
      itemTitleKey: 'name',
      defaultItem: () => ({
        id: `story-${Date.now()}`,
        name: 'Learner Name',
        initials: 'LN',
        avatarUrl: '',
        qualification: 'Graduate',
        city: 'City',
        focusArea: 'Insurance Operations',
        feedback: 'Share participant feedback here.',
      }),
      fields: [
        { key: 'name', label: 'Student Name', kind: 'text' },
        { key: 'initials', label: 'Avatar Initials (fallback)', kind: 'text' },
        {
          key: 'avatarUrl',
          label: 'Student Photo (Optional)',
          kind: 'image-upload',
          placeholder: 'Upload a student photo or leave blank for initials',
        },
        { key: 'qualification', label: 'Qualification', kind: 'text' },
        { key: 'city', label: 'City', kind: 'text' },
        { key: 'focusArea', label: 'Focus Area', kind: 'text' },
        { key: 'feedback', label: 'Feedback Quote', kind: 'textarea', rows: 3 },
      ],
    },
    { key: 'videoEyebrow', label: 'Video Subsection Eyebrow', kind: 'text' },
    { key: 'videoTitle', label: 'Video Subsection Title', kind: 'text' },
    { key: 'videoSubtitle', label: 'Video Subsection Subtitle', kind: 'textarea', rows: 2 },
    {
      key: 'videoTestimonials',
      label: 'Video Walkthroughs',
      kind: 'object-list',
      itemLabel: 'Video',
      itemTitleKey: 'name',
      defaultItem: () => ({
        id: `vid-${Date.now()}`,
        name: 'Learner Name',
        qualification: 'Graduate',
        city: 'City',
        focusArea: 'General Insurance',
        duration: '01:30',
        quote: 'Short summary quote from the video.',
        thumbnailUrl: '',
        videoUrl: '',
      }),
      fields: [
        { key: 'name', label: 'Student Name', kind: 'text' },
        { key: 'qualification', label: 'Qualification', kind: 'text' },
        { key: 'city', label: 'City', kind: 'text' },
        { key: 'focusArea', label: 'Focus Area', kind: 'text' },
        { key: 'duration', label: 'Duration (e.g. 01:45)', kind: 'text' },
        { key: 'quote', label: 'Quote', kind: 'textarea', rows: 2 },
        {
          key: 'thumbnailUrl',
          label: 'Video Thumbnail Image',
          kind: 'image-upload',
          placeholder: 'Upload a thumbnail image or paste URL',
        },
        {
          key: 'videoUrl',
          label: 'Video File or YouTube URL',
          kind: 'video-upload',
          placeholder: 'Upload MP4/WebM/MOV or paste YouTube link',
        },
      ],
    },
  ],

  'placement-assistance': [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'titleLine1', label: 'Heading Line 1', kind: 'text' },
    { key: 'titlePrefix', label: 'Heading Line 2 Prefix', kind: 'text' },
    { key: 'studentCount', label: 'Animated Student Count', kind: 'number' },
    { key: 'titleSuffix', label: 'Heading Line 2 Suffix', kind: 'text' },
    { key: 'tickerLabel', label: 'Bottom Ticker Strip Heading', kind: 'text' },
    {
      key: 'partners',
      label: 'Broking & Ecosystem Partners',
      kind: 'object-list',
      itemLabel: 'Partner',
      itemTitleKey: 'name',
      defaultItem: () => ({ id: `partner-${Date.now()}`, name: 'New Partner' }),
      fields: [{ key: 'name', label: 'Partner Name', kind: 'text' }],
    },
  ],

  'team-members': [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Section Title', kind: 'text' },
    { key: 'description', label: 'Section Description', kind: 'textarea', rows: 3 },
    { key: 'ctaLabel', label: 'Bottom Bar CTA Label', kind: 'text' },
    { key: 'certBadge', label: 'Certification Badge Label', kind: 'text' },
    { key: 'certSubtitle', label: 'Bottom Bar Subtitle', kind: 'text' },
    {
      key: 'members',
      label: 'Team Members',
      kind: 'object-list',
      itemLabel: 'Member',
      itemTitleKey: 'name',
      defaultItem: () => ({
        id: `member-${Date.now()}`,
        name: 'New Team Member',
        role: 'Role & Department',
        specialization: 'Primary Specialization',
        bio: 'Short team member profile.',
        focusAreas: ['Mentorship'],
        imageUrl: '',
      }),
      fields: [
        { key: 'name', label: 'Full Name', kind: 'text' },
        { key: 'role', label: 'Role', kind: 'text' },
        { key: 'specialization', label: 'Specialization', kind: 'text' },
        {
          key: 'imageUrl',
          label: 'Member Photo',
          kind: 'image-upload',
          placeholder: '/uploads/cms/... or image URL',
        },
        { key: 'bio', label: 'Biography', kind: 'textarea', rows: 3 },
        { key: 'focusAreas', label: 'Key Focus Areas', kind: 'string-list' },
      ],
    },
  ],

  'final-cta': [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Headline', kind: 'text' },
    { key: 'description', label: 'Description', kind: 'textarea', rows: 3 },
    { key: 'ctaLabel', label: 'Button Label', kind: 'text' },
    { key: 'ctaTo', label: 'Button Destination', kind: 'route' },
  ],

  'page-header': [
    { key: 'eyebrow', label: 'Eyebrow Label', kind: 'text' },
    { key: 'title', label: 'Page Heading', kind: 'text' },
    { key: 'description', label: 'Page Description', kind: 'textarea', rows: 3 },
    { key: 'breadcrumbLabel', label: 'Custom Breadcrumb Label (optional)', kind: 'text' },
    { key: 'ctaLabel', label: 'CTA Button Label (leave blank to hide)', kind: 'text' },
    { key: 'ctaTo', label: 'CTA Destination', kind: 'route' },
    {
      key: 'imageUrl',
      label: 'Banner Image (Optional)',
      kind: 'image-upload',
      placeholder: '/uploads/cms/... or image URL',
    },
    { key: 'imageAlt', label: 'Banner Image Alt Text', kind: 'text' },
    {
      key: 'imagePosition',
      label: 'Image Position',
      kind: 'select',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
      ],
    },
    { key: 'showQuickForm', label: 'Show Embedded Quick Enquiry Form', kind: 'boolean' },
    {
      key: 'stats',
      label: 'Optional Header Stat Cards',
      kind: 'object-list',
      itemLabel: 'Stat',
      itemTitleKey: 'label',
      defaultItem: () => ({ value: '100%', label: 'Highlight' }),
      fields: [
        { key: 'value', label: 'Value', kind: 'text' },
        { key: 'label', label: 'Label', kind: 'text' },
      ],
    },
  ],

  'about-intro': [
    { key: 'badge', label: 'Eyebrow Badge', kind: 'text' },
    { key: 'titlePrefix', label: 'Heading Prefix', kind: 'text' },
    { key: 'titleHighlight', label: 'Heading Highlight', kind: 'text' },
    { key: 'paragraphs', label: 'Intro Paragraphs', kind: 'string-list' },
    {
      key: 'features',
      label: 'Core Feature Pillars',
      kind: 'object-list',
      itemLabel: 'Feature',
      itemTitleKey: 'title',
      defaultItem: () => ({
        number: '04',
        title: 'New Pillar',
        description: 'Describe this pillar.',
      }),
      fields: [
        { key: 'number', label: 'Step Number (e.g. 01)', kind: 'text' },
        { key: 'title', label: 'Title', kind: 'text' },
        { key: 'description', label: 'Description', kind: 'textarea', rows: 2 },
      ],
    },
  ],

  'about-philosophy': [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Heading', kind: 'text' },
    { key: 'description', label: 'Description', kind: 'textarea', rows: 4 },
    { key: 'primaryCtaLabel', label: 'Primary Button Label', kind: 'text' },
    { key: 'primaryCtaTo', label: 'Primary Button Destination', kind: 'route' },
    { key: 'secondaryCtaLabel', label: 'Secondary Button Label', kind: 'text' },
    { key: 'secondaryCtaTo', label: 'Secondary Button Destination', kind: 'route' },
  ],

  'internship-overview': [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Heading', kind: 'text' },
    { key: 'description', label: 'Description', kind: 'textarea', rows: 3 },
    { key: 'cardTitle', label: 'Overview Card Heading', kind: 'text' },
    { key: 'cardSubtitle', label: 'Overview Card Subtitle', kind: 'text' },
    { key: 'ctaLabel', label: 'CTA Button Label', kind: 'text' },
    { key: 'highlights', label: 'Programme Highlight Chips', kind: 'string-list' },
    {
      key: 'metrics',
      label: 'Top 4-Column Summary Strip',
      kind: 'object-list',
      itemLabel: 'Item',
      itemTitleKey: 'label',
      defaultItem: () => ({ label: 'Metric', value: 'Value' }),
      fields: [
        { key: 'label', label: 'Label', kind: 'text' },
        { key: 'value', label: 'Value', kind: 'text' },
      ],
    },
    {
      key: 'specs',
      label: 'Programme Specification Rows',
      kind: 'object-list',
      itemLabel: 'Specification',
      itemTitleKey: 'label',
      defaultItem: () => ({ label: 'Detail', value: 'Description' }),
      fields: [
        { key: 'label', label: 'Specification Name', kind: 'text' },
        { key: 'value', label: 'Specification Value', kind: 'textarea', rows: 2 },
      ],
    },
  ],

  'internship-domains': [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Heading', kind: 'text' },
    { key: 'description', label: 'Description', kind: 'textarea', rows: 3 },
    {
      key: 'domains',
      label: 'Internship Tracks',
      kind: 'object-list',
      itemLabel: 'Track',
      itemTitleKey: 'title',
      defaultItem: () => ({
        id: `domain-${Date.now()}`,
        title: 'New Internship Track',
        description: 'Outline the practical work learners complete in this domain.',
        topics: ['Core Topic 1'],
        ctaLabel: 'Apply Now →',
      }),
      fields: [
        { key: 'title', label: 'Track Title', kind: 'text' },
        { key: 'description', label: 'Track Description', kind: 'textarea', rows: 3 },
        { key: 'ctaLabel', label: 'Button Label', kind: 'text' },
        { key: 'topics', label: 'Key Topics', kind: 'string-list' },
      ],
    },
  ],

  eligibility: [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Heading', kind: 'text' },
    { key: 'description', label: 'Description', kind: 'textarea', rows: 2 },
    { key: 'ctaLabel', label: 'CTA Button Label', kind: 'text' },
    {
      key: 'segments',
      label: 'Eligible Learner Pathways',
      kind: 'object-list',
      itemLabel: 'Pathway',
      itemTitleKey: 'title',
      defaultItem: () => ({
        id: `seg-${Date.now()}`,
        title: 'New Learner Segment',
        summary: 'Short one-line summary.',
        challenge: 'Common starting challenge.',
        approach: 'How AASAN BIMA EDUCATION helps.',
        takeaways: ['Key learning outcome'],
        focusModules: 'Fundamentals of Insurance',
      }),
      fields: [
        { key: 'title', label: 'Segment Title', kind: 'text' },
        { key: 'summary', label: 'Short Summary', kind: 'text' },
        { key: 'challenge', label: 'Starting Challenge', kind: 'textarea', rows: 2 },
        { key: 'approach', label: 'How We Help', kind: 'textarea', rows: 2 },
        { key: 'focusModules', label: 'Relevant Focus Modules', kind: 'text' },
        { key: 'takeaways', label: 'Key Learning Outcomes', kind: 'string-list' },
      ],
    },
  ],

  process: [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Heading', kind: 'text' },
    {
      key: 'steps',
      label: 'Enrolment Steps',
      kind: 'object-list',
      itemLabel: 'Step',
      itemTitleKey: 'title',
      defaultItem: () => ({
        stepNumber: '04',
        label: 'STEP 04',
        title: 'New Step',
        description: 'Step instructions.',
      }),
      fields: [
        { key: 'stepNumber', label: 'Step Number', kind: 'text' },
        { key: 'label', label: 'Step Label', kind: 'text' },
        { key: 'title', label: 'Title', kind: 'text' },
        { key: 'description', label: 'Description', kind: 'textarea', rows: 2 },
      ],
    },
  ],

  curriculum: [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Heading', kind: 'text' },
    { key: 'description', label: 'Description', kind: 'textarea', rows: 2 },
    {
      key: 'modules',
      label: 'Curriculum Modules',
      kind: 'object-list',
      itemLabel: 'Module',
      itemTitleKey: 'title',
      defaultItem: () => ({
        moduleCode: 'Module 07',
        title: 'New Module',
        description: 'Module overview.',
        topics: ['Key topic covered'],
      }),
      fields: [
        { key: 'moduleCode', label: 'Module Code (e.g. Module 01)', kind: 'text' },
        { key: 'title', label: 'Module Title', kind: 'text' },
        { key: 'description', label: 'Module Description', kind: 'textarea', rows: 2 },
        { key: 'topics', label: 'Key Syllabus Topics', kind: 'string-list' },
      ],
    },
  ],

  'benefits-grid': [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Heading', kind: 'text' },
    {
      key: 'benefits',
      label: 'Benefit Cards',
      kind: 'object-list',
      itemLabel: 'Benefit',
      itemTitleKey: 'title',
      defaultItem: () => ({ title: 'New Benefit', description: 'Benefit explanation.' }),
      fields: [
        { key: 'title', label: 'Title', kind: 'text' },
        { key: 'description', label: 'Description', kind: 'textarea', rows: 2 },
      ],
    },
    { key: 'bannerEyebrow', label: 'Bottom Banner Eyebrow', kind: 'text' },
    { key: 'bannerTitle', label: 'Bottom Banner Title', kind: 'text' },
    { key: 'bannerDescription', label: 'Bottom Banner Description', kind: 'textarea', rows: 2 },
    { key: 'bannerCtaLabel', label: 'Bottom Banner Button Label', kind: 'text' },
    { key: 'bannerCtaTo', label: 'Bottom Banner Destination', kind: 'route' },
  ],

  'blog-featured': [
    { key: 'badgeLabel', label: 'Featured Badge Text', kind: 'text' },
    { key: 'takeawaysHeading', label: 'Takeaways Box Heading', kind: 'text' },
    { key: 'ctaLabel', label: 'Read Button Label', kind: 'text' },
  ],

  'blog-articles': [
    { key: 'searchPlaceholder', label: 'Search Input Placeholder', kind: 'text' },
    {
      key: 'articles',
      label: 'Blog Articles',
      kind: 'object-list',
      itemLabel: 'Article',
      itemTitleKey: 'title',
      defaultItem: () => ({
        id: `article-${Date.now()}`,
        slug: `article-${Date.now()}`,
        title: 'New Blog Article',
        excerpt: 'Short summary displayed on the article card.',
        category: 'Career & Internships',
        author: 'Mr. Shantanu',
        authorRole: 'Lead Educator',
        publishedDate: 'November 2026',
        readTime: '5 min read',
        featured: false,
        tags: ['Insurance'],
        content: ['Write the full article paragraph here.'],
        keyTakeaways: ['Key takeaway from this article'],
      }),
      fields: [
        { key: 'title', label: 'Article Title', kind: 'text' },
        { key: 'category', label: 'Category', kind: 'select', options: BLOG_CATEGORY_OPTIONS },
        { key: 'featured', label: 'Mark as Featured Guide', kind: 'boolean' },
        { key: 'author', label: 'Author Name', kind: 'text' },
        { key: 'authorRole', label: 'Author Role', kind: 'text' },
        { key: 'publishedDate', label: 'Published Date', kind: 'text' },
        { key: 'readTime', label: 'Read Time', kind: 'text' },
        { key: 'excerpt', label: 'Summary Excerpt', kind: 'textarea', rows: 2 },
        { key: 'tags', label: 'Tags', kind: 'string-list' },
        { key: 'content', label: 'Article Paragraphs', kind: 'string-list' },
        { key: 'keyTakeaways', label: 'Key Takeaways', kind: 'string-list' },
      ],
    },
  ],

  faq: [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Section Title', kind: 'text' },
    { key: 'supportEyebrow', label: 'Support Card Eyebrow', kind: 'text' },
    { key: 'supportTitle', label: 'Support Card Title', kind: 'text' },
    {
      key: 'items',
      label: 'FAQ Questions & Answers',
      kind: 'object-list',
      itemLabel: 'FAQ',
      itemTitleKey: 'question',
      defaultItem: () => ({
        id: `faq-${Date.now()}`,
        question: 'New frequently asked question?',
        answer: 'Detailed answer shown when the learner expands this item.',
        category: 'Programme & Internship',
      }),
      fields: [
        { key: 'category', label: 'Category', kind: 'select', options: FAQ_CATEGORY_OPTIONS },
        { key: 'question', label: 'Question', kind: 'text' },
        { key: 'answer', label: 'Answer', kind: 'textarea', rows: 3 },
      ],
    },
  ],

  'contact-cards': [
    { key: 'phoneLabel', label: 'Phone Card Heading', kind: 'text' },
    { key: 'whatsappLabel', label: 'WhatsApp Card Heading', kind: 'text' },
    { key: 'emailLabel', label: 'Email Card Heading', kind: 'text' },
    { key: 'addressLabel', label: 'Address Card Heading', kind: 'text' },
  ],

  'enquiry-form': [
    { key: 'eyebrow', label: 'Eyebrow', kind: 'text' },
    { key: 'title', label: 'Heading', kind: 'text' },
    { key: 'description', label: 'Description', kind: 'textarea', rows: 3 },
    { key: 'stepsHeading', label: 'What Happens Next Heading', kind: 'text' },
    { key: 'steps', label: 'Follow-Up Steps', kind: 'string-list' },
  ],

  'need-help': [
    { key: 'title', label: 'Section Heading', kind: 'text', placeholder: 'Need Help?' },
    {
      key: 'subtitle',
      label: 'Subheading',
      kind: 'textarea',
      rows: 2,
      placeholder: "Connect with us & know what's best for you.",
    },
    {
      key: 'imageUrl',
      label: 'Left Portrait Image',
      kind: 'image-upload',
      placeholder: '/uploads/cms/... or leave blank for default portrait',
    },
    {
      key: 'defaultCountryCode',
      label: 'Default Country Code',
      kind: 'select',
      options: [
        { label: 'India (IN +91)', value: 'IN' },
        { label: 'UAE (AE +971)', value: 'AE' },
        { label: 'United Kingdom (UK +44)', value: 'UK' },
        { label: 'United States (US +1)', value: 'US' },
        { label: 'Singapore (SG +65)', value: 'SG' },
      ],
    },
    { key: 'step1Label', label: 'Step 1 Label', kind: 'text', placeholder: 'Details' },
    { key: 'step2Label', label: 'Step 2 Label', kind: 'text', placeholder: 'Preferences' },
    { key: 'step3Label', label: 'Step 3 Label', kind: 'text', placeholder: 'About You' },
    {
      key: 'mobilePlaceholder',
      label: 'Mobile Input Placeholder',
      kind: 'text',
      placeholder: 'Enter your mobile number',
    },
    { key: 'namePlaceholder', label: 'Name Input Placeholder', kind: 'text', placeholder: 'Name *' },
    { key: 'otpPlaceholder', label: 'OTP Input Placeholder', kind: 'text', placeholder: 'OTP' },
    { key: 'getOtpLabel', label: 'GET OTP Button Label', kind: 'text', placeholder: 'GET OTP' },
    {
      key: 'step1ButtonLabel',
      label: 'Step 1 Submit Button Label',
      kind: 'text',
      placeholder: 'Submit',
    },
    {
      key: 'step2Heading',
      label: 'Step 2 (Preferences) Heading',
      kind: 'text',
    },
    {
      key: 'preferenceOptions',
      label: 'Step 2 Area of Interest Options',
      kind: 'string-list',
    },
    {
      key: 'callbackSlots',
      label: 'Step 2 Preferred Callback Time Slots',
      kind: 'string-list',
    },
    {
      key: 'step3Heading',
      label: 'Step 3 (About You) Heading',
      kind: 'text',
    },
    {
      key: 'backgroundOptions',
      label: 'Step 3 Learner Profile Options',
      kind: 'string-list',
    },
    {
      key: 'finalButtonLabel',
      label: 'Final Submit Button Label',
      kind: 'text',
      placeholder: 'Submit Request',
    },
    { key: 'successTitle', label: 'Confirmation Heading', kind: 'text' },
    { key: 'successMessage', label: 'Confirmation Message', kind: 'textarea', rows: 2 },
  ],

  'internship-modal': [
    {
      key: 'promoImageUrl',
      label: 'Modal Portrait / Banner Image',
      kind: 'image-upload',
      placeholder: '/uploads/cms/... or image URL',
    },
    { key: 'promoImageAlt', label: 'Image Alt Text', kind: 'text' },
    { key: 'autoOpenOnLoad', label: 'Auto-Open Popup on Initial Visit', kind: 'boolean' },
    {
      key: 'autoOpenDelaySeconds',
      label: 'Timed Auto-Open Delay (seconds, 0 to disable)',
      kind: 'number',
    },
    { key: 'badgeText', label: 'Left Top Badge Text', kind: 'text' },
    { key: 'headlinePrefix', label: 'Left Headline Line 1', kind: 'text' },
    { key: 'headlineHighlight', label: 'Left Headline Highlight', kind: 'text' },
    { key: 'highlights', label: 'Programme Highlights', kind: 'string-list' },
    { key: 'stat1Value', label: 'Left Stat Value (e.g. 6000+)', kind: 'text' },
    { key: 'stat1Label', label: 'Left Stat Label', kind: 'text' },
    { key: 'stat2Value', label: 'Right Stat Value (e.g. 1200+)', kind: 'text' },
    { key: 'stat2Label', label: 'Right Stat Label', kind: 'text' },
    { key: 'footerLeft', label: 'Bottom Bar Left Text', kind: 'text' },
    { key: 'footerCenter', label: 'Bottom Bar Center Text', kind: 'text' },
    { key: 'footerRight', label: 'Bottom Bar Right Text', kind: 'text' },
    { key: 'formEyebrow', label: 'Form Top Eyebrow', kind: 'text' },
    { key: 'formTitle', label: 'Form Heading', kind: 'text' },
    { key: 'formDescription', label: 'Form Description', kind: 'textarea', rows: 2 },
    {
      key: 'brochurePdfUrl',
      label: 'Downloadable Brochure PDF (Unlocked After Submit)',
      kind: 'pdf-upload',
      placeholder: '/assets/aistudio/...pdf or upload a PDF file',
    },
    {
      key: 'brochureDownloadLabel',
      label: 'PDF Download Button Label',
      kind: 'text',
      placeholder: 'Download Institutional Profile (PDF)',
    },
  ],

  'payment-plans': [
    { key: 'eyebrow', label: 'Section Eyebrow', kind: 'text', placeholder: 'Programme Fee Structure' },
    {
      key: 'title',
      label: 'Section Heading',
      kind: 'text',
      placeholder: 'Transparent One-Time Fee for Every Track',
    },
    {
      key: 'description',
      label: 'Programme Fee Subtitle',
      kind: 'textarea',
      rows: 3,
      placeholder:
        'One-time programme fee inclusive of live classes, session recordings, weekly 1:1 mentorship, assessments, and compulsory internship (with ₹100/day OJT stipend).',
    },
    {
      key: 'defaultRazorpayUrl',
      label: 'Default Fallback Razorpay Payment URL (https://rzp.io/... or https://pages.razorpay.com/...)',
      kind: 'text',
      placeholder: 'https://pages.razorpay.com/...',
    },
    {
      key: 'acceptedMethodsText',
      label: 'Accepted Payment Methods Line',
      kind: 'text',
      placeholder: 'UPI · Credit & Debit Cards · NetBanking · Wallets · EMI',
    },
    {
      key: 'paymentNote',
      label: 'Payment & GST Assurance Note',
      kind: 'textarea',
      rows: 2,
    },
    {
      key: 'supportNote',
      label: 'Admissions Help Prompt',
      kind: 'text',
    },
    {
      key: 'plans',
      label: 'Fee Plans & Razorpay Checkout Links',
      kind: 'object-list',
      itemLabel: 'Plan',
      itemTitleKey: 'name',
      defaultItem: () => ({
        id: `plan-${Date.now().toString(36)}`,
        name: 'NEW TRACK',
        duration: '3 MONTHS',
        price: '₹19,999',
        taxLabel: '+ GST',
        stipendNote: 'Includes Compulsory Internship + ₹100/day OJT Stipend',
        description: 'Structured live training with practical internship exposure.',
        featuredLabel: '',
        highlighted: false,
        active: true,
        features: [
          'Live interactive online classes & session recordings',
          'Weekly 1:1 mentorship & assessments',
          'Compulsory internship with ₹100/day OJT stipend',
        ],
        ctaLabel: 'Pay Now via Razorpay',
        razorpayUrl: 'https://razorpay.com/',
      }),
      fields: [
        { key: 'name', label: 'Tier Name (e.g. FOUNDATION, PROFESSIONAL, ADVANCED)', kind: 'text' },
        { key: 'duration', label: 'Duration (e.g. 2 MONTHS, 3 MONTHS, 6 MONTHS)', kind: 'text' },
        { key: 'price', label: 'Fee Amount (e.g. ₹14,999)', kind: 'text' },
        { key: 'taxLabel', label: 'Tax Label (e.g. + GST)', kind: 'text' },
        {
          key: 'stipendNote',
          label: 'Internship & Stipend Highlight',
          kind: 'text',
          placeholder: 'Includes Compulsory Internship + ₹100/day OJT Stipend',
        },
        { key: 'description', label: 'Short Plan Summary', kind: 'textarea', rows: 2 },
        {
          key: 'featuredLabel',
          label: 'Optional Highlight Label (e.g. Recommended Track)',
          kind: 'text',
        },
        { key: 'highlighted', label: 'Feature This Tier (Navy Card Highlight)', kind: 'boolean' },
        { key: 'active', label: 'Admissions Open (Uncheck to Pause Payments)', kind: 'boolean' },
        { key: 'features', label: 'Included Features Checklist', kind: 'string-list' },
        {
          key: 'ctaLabel',
          label: 'Payment Button Label',
          kind: 'text',
          placeholder: 'Pay ₹14,999 via Razorpay',
        },
        {
          key: 'razorpayUrl',
          label: 'Razorpay Payment Link URL (https://rzp.io/... or https://pages.razorpay.com/...)',
          kind: 'text',
          placeholder: 'https://rzp.io/l/...',
        },
      ],
    },
  ],

  'legal-content': [
    { key: 'effectiveYear', label: 'Effective Year', kind: 'text' },
    { key: 'footerLinkLabel', label: 'Related Legal Link Label', kind: 'text' },
    { key: 'footerLinkTo', label: 'Related Legal Link Destination', kind: 'route' },
    {
      key: 'clauses',
      label: 'Policy / Legal Clauses',
      kind: 'object-list',
      itemLabel: 'Clause',
      itemTitleKey: 'title',
      defaultItem: () => ({
        title: 'New Clause',
        body: ['Clause paragraph text.'],
      }),
      fields: [
        { key: 'title', label: 'Clause Title', kind: 'text' },
        { key: 'body', label: 'Paragraphs', kind: 'string-list' },
      ],
    },
  ],

  'custom-block': [
    { key: 'eyebrow', label: 'Eyebrow (optional)', kind: 'text' },
    { key: 'title', label: 'Section Heading', kind: 'text' },
    {
      key: 'theme',
      label: 'Background Theme',
      kind: 'select',
      options: [
        { label: 'White (Light)', value: 'light' },
        { label: 'Soft Ice Tinted', value: 'tinted' },
        { label: 'Deep Navy', value: 'navy' },
      ],
    },
    { key: 'paragraphs', label: 'Body Paragraphs', kind: 'string-list' },
    { key: 'ctaLabel', label: 'CTA Button Label (optional)', kind: 'text' },
    { key: 'ctaTo', label: 'CTA Button Destination', kind: 'route' },
  ],
};

const INPUT_CLASS =
  'w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm text-[#0A2055] placeholder:text-slate-400 focus:outline-none focus:border-[#1455D9] focus:ring-2 focus:ring-[#1455D9]/15 transition-all';

interface FieldRendererProps {
  spec: FieldSpec;
  value: unknown;
  onChange: (nextValue: unknown) => void;
}

const StringListEditor: React.FC<{
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
}> = ({ label, values, onChange }) => {
  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= values.length) return;
    const copy = [...values];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    onChange(copy);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-slate-700">
          {label}{' '}
          <span className="text-slate-400 font-normal tabular-nums">({values.length})</span>
        </label>
        <button
          type="button"
          onClick={() => onChange([...values, ''])}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0A2055] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add</span>
        </button>
      </div>

      {values.length === 0 ? (
        <p className="text-xs text-slate-400 italic py-2 px-3 rounded-lg border border-dashed border-slate-200">
          No items yet. Click Add to create one.
        </p>
      ) : (
        <div className="space-y-2">
          {values.map((item, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span className="w-6 pt-2 text-[11px] font-semibold text-slate-400 tabular-nums text-right shrink-0">
                {String(idx + 1).padStart(2, '0')}
              </span>
              {item.length > 90 || label.toLowerCase().includes('paragraph') ? (
                <textarea
                  rows={2}
                  value={item}
                  onChange={(e) => {
                    const copy = [...values];
                    copy[idx] = e.target.value;
                    onChange(copy);
                  }}
                  className={INPUT_CLASS}
                />
              ) : (
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const copy = [...values];
                    copy[idx] = e.target.value;
                    onChange(copy);
                  }}
                  className={INPUT_CLASS}
                />
              )}
              <div className="flex items-center gap-1 pt-1 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  aria-label="Move item up"
                  className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-[#0A2055] hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === values.length - 1}
                  onClick={() => moveItem(idx, 1)}
                  aria-label="Move item down"
                  className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-[#0A2055] hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(values.filter((_, i) => i !== idx))}
                  aria-label="Delete item"
                  className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ObjectListEditor: React.FC<{
  spec: FieldSpec;
  items: Record<string, unknown>[];
  onChange: (next: Record<string, unknown>[]) => void;
}> = ({ spec, items, onChange }) => {
  const [openIndices, setOpenIndices] = useState<Record<number, boolean>>({ 0: true });

  const toggleOpen = (idx: number) => {
    setOpenIndices((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    onChange(copy);
  };

  const handleAdd = () => {
    const created = spec.defaultItem ? spec.defaultItem() : {};
    const nextIdx = items.length;
    onChange([...items, created]);
    setOpenIndices((prev) => ({ ...prev, [nextIdx]: true }));
  };

  return (
    <div className="space-y-3 pt-1">
      <div className="flex items-center justify-between gap-2 pb-1 border-b border-slate-200">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
          {spec.label}{' '}
          <span className="text-slate-400 font-semibold tabular-nums">({items.length})</span>
        </span>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#0A2055] hover:bg-[#1455D9] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add {spec.itemLabel || 'Item'}</span>
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-slate-400 italic py-3 px-4 rounded-lg border border-dashed border-slate-200">
          No entries added yet.
        </p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item, idx) => {
            const isOpen = Boolean(openIndices[idx]);
            const rawTitle = spec.itemTitleKey ? item[spec.itemTitleKey] : undefined;
            const summaryTitle =
              typeof rawTitle === 'string' && rawTitle.trim()
                ? rawTitle
                : `${spec.itemLabel || 'Item'} ${idx + 1}`;

            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/60 overflow-hidden"
              >
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-white border-b border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => toggleOpen(idx)}
                    className="flex items-center gap-2 min-w-0 text-left flex-1 cursor-pointer"
                  >
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                    <span className="text-[11px] font-bold text-slate-400 tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-semibold text-[#0A2055] truncate">
                      {summaryTitle}
                    </span>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                      aria-label="Move entry up"
                      className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-[#0A2055] hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => moveItem(idx, 1)}
                      aria-label="Move entry down"
                      className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-[#0A2055] hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange(items.filter((_, i) => i !== idx))}
                      aria-label="Remove entry"
                      className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="p-4 space-y-4">
                    {(spec.fields ?? []).map((subField) => (
                      <FieldRenderer
                        key={subField.key}
                        spec={subField}
                        value={item[subField.key]}
                        onChange={(nextVal) => {
                          const copy = [...items];
                          copy[idx] = { ...item, [subField.key]: nextVal };
                          onChange(copy);
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const FieldRenderer: React.FC<FieldRendererProps> = ({ spec, value, onChange }) => {
  switch (spec.kind) {
    case 'text':
      return (
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">{spec.label}</label>
          <input
            type="text"
            value={typeof value === 'string' ? value : ''}
            placeholder={spec.placeholder}
            onChange={(e) => onChange(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      );

    case 'textarea':
      return (
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">{spec.label}</label>
          <textarea
            rows={spec.rows ?? 3}
            value={typeof value === 'string' ? value : ''}
            placeholder={spec.placeholder}
            onChange={(e) => onChange(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      );

    case 'number':
      return (
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">{spec.label}</label>
          <input
            type="number"
            value={typeof value === 'number' && !Number.isNaN(value) ? value : 0}
            onChange={(e) => onChange(Number(e.target.value) || 0)}
            className={`${INPUT_CLASS} tabular-nums`}
          />
        </div>
      );

    case 'boolean':
      return (
        <label className="flex items-center justify-between gap-3 py-2 px-3 rounded-lg border border-slate-200 bg-white cursor-pointer">
          <span className="text-xs font-semibold text-slate-700">{spec.label}</span>
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            className="w-4 h-4 accent-[#1455D9] rounded cursor-pointer"
          />
        </label>
      );

    case 'route':
      return (
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">{spec.label}</label>
          <select
            value={typeof value === 'string' ? value : '/contact-us'}
            onChange={(e) => onChange(e.target.value)}
            className={INPUT_CLASS}
          >
            {ROUTE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      );

    case 'select':
      return (
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">{spec.label}</label>
          <select
            value={typeof value === 'string' ? value : spec.options?.[0]?.value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            className={INPUT_CLASS}
          >
            {(spec.options ?? []).map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      );

    case 'image-upload':
      return (
        <MediaUploadField
          label={spec.label}
          kind="image"
          value={typeof value === 'string' ? value : ''}
          placeholder={spec.placeholder}
          onChange={(nextUrl) => onChange(nextUrl)}
        />
      );

    case 'video-upload':
      return (
        <MediaUploadField
          label={spec.label}
          kind="video"
          value={typeof value === 'string' ? value : ''}
          placeholder={spec.placeholder}
          onChange={(nextUrl) => onChange(nextUrl)}
        />
      );

    case 'pdf-upload':
      return (
        <MediaUploadField
          label={spec.label}
          kind="pdf"
          value={typeof value === 'string' ? value : ''}
          placeholder={spec.placeholder}
          onChange={(nextUrl) => onChange(nextUrl)}
        />
      );

    case 'string-list':
      return (
        <StringListEditor
          label={spec.label}
          values={Array.isArray(value) ? value.map((v) => String(v ?? '')) : []}
          onChange={(next) => onChange(next)}
        />
      );

    case 'object-list':
      return (
        <ObjectListEditor
          spec={spec}
          items={
            Array.isArray(value)
              ? (value.filter((v) => v && typeof v === 'object') as Record<string, unknown>[])
              : []
          }
          onChange={(next) => onChange(next)}
        />
      );

    default:
      return null;
  }
};

interface SectionEditorFormProps {
  section: CmsSection;
  onChangeSection: (updated: CmsSection) => void;
}

export const SectionEditorForm: React.FC<SectionEditorFormProps> = ({
  section,
  onChangeSection,
}) => {
  const schema = SECTION_SCHEMAS[section.type] ?? [];
  const data = section.data ?? {};

  const handleFieldChange = (key: string, nextValue: unknown) => {
    onChangeSection({
      ...section,
      data: {
        ...data,
        [key]: nextValue,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Section Metadata Bar */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Admin Section Name
          </label>
          <input
            type="text"
            value={section.label}
            onChange={(e) =>
              onChangeSection({
                ...section,
                label: e.target.value,
              })
            }
            className={INPUT_CLASS}
          />
        </div>
        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-slate-700">Section Component</span>
          <div className="px-3 py-2 rounded-lg bg-slate-100 border border-slate-200 text-xs font-mono text-slate-600">
            {section.type}
          </div>
        </div>
      </div>

      {/* Section Content Fields */}
      <div className="space-y-4">
        {schema.map((field) => (
          <FieldRenderer
            key={field.key}
            spec={field}
            value={data[field.key]}
            onChange={(nextVal) => handleFieldChange(field.key, nextVal)}
          />
        ))}
      </div>
    </div>
  );
};
