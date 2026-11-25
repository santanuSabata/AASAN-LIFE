import React from 'react';
import { DynamicPageRenderer } from '../components/DynamicPageRenderer';

interface FaqPageProps {
  onOpenModal?: () => void;
}

export const FaqPage: React.FC<FaqPageProps> = ({ onOpenModal }) => {
  return <DynamicPageRenderer pageId="faq" onOpenModal={onOpenModal} />;
};