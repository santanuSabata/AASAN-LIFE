import React from 'react';
import { DynamicPageRenderer } from '../components/DynamicPageRenderer';

interface InternshipPageProps {
  onOpenModal?: () => void;
}

export const InternshipPage: React.FC<InternshipPageProps> = ({ onOpenModal }) => {
  return <DynamicPageRenderer pageId="internship-program" onOpenModal={onOpenModal} />;
};
