import React from 'react';
import { DynamicPageRenderer } from '../components/DynamicPageRenderer';

interface PaymentPageProps {
  onOpenModal?: () => void;
}

export const PaymentPage: React.FC<PaymentPageProps> = ({ onOpenModal }) => {
  return <DynamicPageRenderer pageId="payment" onOpenModal={onOpenModal} />;
};
