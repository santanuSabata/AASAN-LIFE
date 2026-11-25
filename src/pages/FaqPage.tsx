import React from 'react';
import { PageHeader } from '../components/PageHeader';
import { PageMeta } from '../components/PageMeta';
import { FAQSection } from '../components/FAQSection';
import { FinalCTA } from '../components/FinalCTA';

interface FaqPageProps {
  onOpenModal?: () => void;
}

export const FaqPage: React.FC<FaqPageProps> = ({ onOpenModal }) => {
  return (
    <>
      <PageMeta
        title="Frequently Asked Questions (FAQ) | AASAN BIMA EDUCATION"
        description="Find answers to common questions about AASAN BIMA EDUCATION's online insurance training, paid internship programme, free demo sessions, syllabus, and certifications."
        keywords="AASAN BIMA EDUCATION FAQ, Insurance Internship Questions, Online Insurance Course FAQ, Demo Session"
      />

      <PageHeader
        eyebrow="Help & Answers"
        title="Frequently Asked Questions"
        description="Everything you need to know about our 100% online insurance training, paid internship programme, free demo sessions, mentorship, and career support."
        ctaLabel="Explore Internship Program"
        ctaTo="/internship-program"
        showQuickForm={false}
      />

      <FAQSection onOpenModal={onOpenModal} />

      <FinalCTA />
    </>
  );
};

export default FaqPage;