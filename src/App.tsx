import { useEffect, useState } from 'react';
import { Settings } from 'lucide-react';
import { AppLink, useAppRouter } from './context/RouterContext';
import { useCms } from './context/CmsContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingActions } from './components/FloatingActions';
import { InternshipModal } from './components/InternshipModal';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { AasanChatWidget } from './components/AasanChatWidget';
import {
  MotionProvider,
  PageTransitionWrapper,
} from './components/motion/MotionPrimitives';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { InternshipPage } from './pages/InternshipPage';
import { WhatYouLearnPage } from './pages/WhatYouLearnPage';
import { BenefitsPage } from './pages/BenefitsPage';
import { PaymentPage } from './pages/PaymentPage';
import { BlogPage } from './pages/BlogPage';
import { FaqPage } from './pages/FaqPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { DisclaimerPage } from './pages/DisclaimerPage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  const { currentPath, navigate } = useAppRouter();
  const { isAdmin, getPage, cmsLoaded } = useCms();
  const isAdminRoute = currentPath === '/admin';
  const internshipModalSection = getPage('home').sections.find(
    (s) => s.type === 'internship-modal'
  );
  const isModalEnabled = internshipModalSection ? internshipModalSection.visible !== false : true;
  const autoOpenOnLoad = internshipModalSection?.data?.autoOpenOnLoad !== false;

  const [isInternshipModalOpen, setIsInternshipModalOpen] = useState(false);
  const [initialAutoOpenChecked, setInitialAutoOpenChecked] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    if (!cmsLoaded || initialAutoOpenChecked) return;
    setInitialAutoOpenChecked(true);
    if (!isAdminRoute && isModalEnabled && autoOpenOnLoad) {
      setIsInternshipModalOpen(true);
    }
  }, [cmsLoaded, initialAutoOpenChecked, isAdminRoute, isModalEnabled, autoOpenOnLoad]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (currentPath === '/admin') {
      setIsInternshipModalOpen(false);
    }
  }, [currentPath]);

  const handleOpenInternshipModal = () => {
    if (isModalEnabled) {
      setIsInternshipModalOpen(true);
    } else {
      navigate('/contact-us');
    }
  };

  if (isAdminRoute) {
    return <AdminPage />;
  }

  const renderPage = () => {
    switch (currentPath) {
      case '/about-us':
        return <AboutPage onOpenModal={handleOpenInternshipModal} />;
      case '/internship-program':
        return <InternshipPage onOpenModal={handleOpenInternshipModal} />;
      case '/what-you-learn':
        return <WhatYouLearnPage onOpenModal={handleOpenInternshipModal} />;
      case '/benefits':
        return <BenefitsPage onOpenModal={handleOpenInternshipModal} />;
      case '/payment':
        return <PaymentPage onOpenModal={handleOpenInternshipModal} />;
      case '/blog':
        return <BlogPage onOpenModal={handleOpenInternshipModal} />;
      case '/faq':
        return <FaqPage onOpenModal={handleOpenInternshipModal} />;
      case '/contact-us':
        return <ContactPage onOpenModal={handleOpenInternshipModal} />;
      case '/privacy-policy':
        return <PrivacyPolicyPage />;
      case '/terms-and-conditions':
        return <TermsPage />;
      case '/disclaimer':
        return <DisclaimerPage />;
      case '/':
      default:
        return <HomePage onOpenModal={handleOpenInternshipModal} />;
    }
  };

  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-white text-[#17233D]">
        <ScrollProgressBar />
        <Navbar onOpenModal={handleOpenInternshipModal} />
        <main className="flex-1">
          <PageTransitionWrapper routeKey={currentPath}>
            {renderPage()}
          </PageTransitionWrapper>
        </main>
        <Footer />
        <FloatingActions
          isChatOpen={isChatOpen}
          onToggleChat={() => setIsChatOpen((prev) => !prev)}
        />
        <AasanChatWidget isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
        <InternshipModal
          isOpen={isInternshipModalOpen}
          onClose={() => setIsInternshipModalOpen(false)}
        />

        {isAdmin && (
          <AppLink
            to="/admin"
            className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0A2055] hover:bg-[#1455D9] text-white text-xs font-semibold border border-white/15 shadow-lg transition-colors whitespace-nowrap"
          >
            <Settings className="w-3.5 h-3.5 text-[#E4B052]" aria-hidden="true" />
            <span>Admin Panel</span>
          </AppLink>
        )}
      </div>
    </MotionProvider>
  );
}