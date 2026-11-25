import React from 'react';
import { DynamicPageRenderer } from '../components/DynamicPageRenderer';

interface ContactPageProps {
  onOpenModal?: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onOpenModal }) => {
  return <DynamicPageRenderer pageId="contact-us" onOpenModal={onOpenModal} />;
};
