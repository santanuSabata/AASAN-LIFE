import React from 'react';
import { DynamicPageRenderer } from '../components/DynamicPageRenderer';

interface HomePageProps {
  onOpenModal: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onOpenModal }) => {
  return <DynamicPageRenderer pageId="home" onOpenModal={onOpenModal} />;
};