import React from 'react';
import { COMPANY_CONFIG } from '../config/company';
import { AppLink } from '../context/RouterContext';
import { PageHeader } from '../components/PageHeader';
import { PageMeta } from '../components/PageMeta';
import { Reveal, StaggerGroup, StaggerItem } from '../components/motion/MotionPrimitives';

const DISCLAIMER_SECTIONS = [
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
];

export const DisclaimerPage: React.FC = () => {
  return (
    <>
      <PageMeta
        title="Disclaimer | AASAN BIMA EDUCATION"
        description="Read the official Disclaimer for AASAN BIMA EDUCATION regarding online insurance training, paid internship guidance, educational materials, and career support."
        keywords="AASAN BIMA EDUCATION Disclaimer, Insurance Training Disclaimer, Online Internship Disclaimer"
      />
      <PageHeader
        eyebrow="Legal Notice"
        title="Disclaimer"
        description={`Important disclosures governing educational content, insurance training materials, and internship guidance on ${COMPANY_CONFIG.companyName}.`}
      />

      <section className="py-14 sm:py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal direction="up">
            <div className="bg-[#F5F8FC]/60 border border-[#0A2055]/10 rounded-2xl p-6 sm:p-10 space-y-8">
              <div className="pb-5 border-b border-[#0A2055]/10 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#17233D]/70">
                <span>Effective Year: 2026</span>
                <span>Entity: {COMPANY_CONFIG.companyName}</span>
              </div>

              <StaggerGroup staggerDelay={0.06} className="space-y-8">
                {DISCLAIMER_SECTIONS.map((section) => (
                  <StaggerItem key={section.title}>
                    <article className="space-y-3">
                      <h2 className="text-xl font-bold text-[#0A2055]">{section.title}</h2>
                      {section.body.map((paragraph) => (
                        <p
                          key={paragraph}
                          className="text-sm sm:text-base text-[#17233D]/85 leading-relaxed"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </article>
                  </StaggerItem>
                ))}
              </StaggerGroup>

              <div className="pt-6 border-t border-[#0A2055]/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-5">
                  <AppLink
                    to="/terms-and-conditions"
                    className="text-sm font-semibold text-[#1455D9] hover:text-[#0A2055] transition-colors"
                  >
                    Read Terms &amp; Conditions →
                  </AppLink>
                  <AppLink
                    to="/privacy-policy"
                    className="text-sm font-semibold text-[#1455D9] hover:text-[#0A2055] transition-colors"
                  >
                    Read Privacy Policy →
                  </AppLink>
                </div>

                <AppLink
                  to="/contact-us"
                  className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#1455D9] hover:bg-[#0A2055] rounded-lg transition-colors"
                >
                  Contact Our Team
                </AppLink>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
};