import React from 'react';
import { DynamicPageRenderer } from '../components/DynamicPageRenderer';

interface AboutPageProps {
  onOpenModal?: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onOpenModal }) => {
  return <DynamicPageRenderer pageId="about-us" onOpenModal={onOpenModal} />;
};

export default AboutPage;