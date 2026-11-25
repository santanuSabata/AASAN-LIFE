import React from 'react';
import { DynamicPageRenderer } from '../components/DynamicPageRenderer';

interface WhatYouLearnPageProps {
  onOpenModal?: () => void;
}

export const WhatYouLearnPage: React.FC<WhatYouLearnPageProps> = ({ onOpenModal }) => {
  return <DynamicPageRenderer pageId="what-you-learn" onOpenModal={onOpenModal} />;
};
