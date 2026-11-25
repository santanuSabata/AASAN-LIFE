import React from 'react';
import { DynamicPageRenderer } from '../components/DynamicPageRenderer';

interface BenefitsPageProps {
  onOpenModal?: () => void;
}

export const BenefitsPage: React.FC<BenefitsPageProps> = ({ onOpenModal }) => {
  return <DynamicPageRenderer pageId="benefits" onOpenModal={onOpenModal} />;
};