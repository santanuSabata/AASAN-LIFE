import React from 'react';
import { DynamicPageRenderer } from '../components/DynamicPageRenderer';

interface BlogPageProps {
  onOpenModal?: () => void;
}

export const BlogPage: React.FC<BlogPageProps> = ({ onOpenModal }) => {
  return <DynamicPageRenderer pageId="blog" onOpenModal={onOpenModal} />;
};