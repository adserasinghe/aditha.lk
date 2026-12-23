'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { NavTab, Project } from '../types/portfolio';
import Preloader from '../components/Preloader';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HeroSection from '../components/sections/HeroSection';
import AboutSection from '../components/sections/AboutSection';
import PortfolioSection from '../components/sections/PortfolioSection';
import ContactSection from '../components/sections/ContactSection';
import ProjectModal from '../components/ProjectModal';
import ResumeModal from '../components/ResumeModal';
import { useNonce } from '../context/NonceContext';

export default function PortfolioApp() {
  const nonce = useNonce();
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>('home');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab') as NavTab | null;
    if (tabParam && ['about', 'portfolio', 'contact'].includes(tabParam)) {
      const timer = window.setTimeout(() => {
        setActiveTab(tabParam);
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, []);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const handleReduceMotion = (event: Event) => {
      const customEvent = event as CustomEvent<boolean>;
      setReduceMotion(Boolean(customEvent.detail));
    };
    window.addEventListener('a11y-reduce-motion', handleReduceMotion);
    return () => window.removeEventListener('a11y-reduce-motion', handleReduceMotion);
  }, []);

  useEffect(() => {
    // Safety fallback in case preloader is interrupted
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2800);

    return () => clearTimeout(timer);
  }, []);

  const handleTabChange = (newTab: NavTab) => {
    setActiveTab(newTab);
  };

  return (
    <MotionConfig reducedMotion={reduceMotion ? 'always' : 'user'} nonce={nonce}>
      <div className="relative min-h-screen bg-slate-50 dark:bg-black text-slate-800 dark:text-gray-100 flex flex-col justify-between overflow-x-hidden transition-colors duration-300">
      {/* Initial Animated Brand Preloader */}
      <AnimatePresence>
        {isLoading && (
          <Preloader
            message="Aditha"
            onComplete={() => setIsLoading(false)}
          />
        )}
      </AnimatePresence>

      {/* Global Background Glow Effects */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-500/5 dark:bg-blue-600/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-cyan-400/5 dark:bg-cyan-500/10 rounded-full blur-[140px]" />
        <div className="absolute bottom-10 left-1/3 w-[700px] h-[700px] bg-purple-500/5 dark:bg-purple-600/10 rounded-full blur-[160px]" />
      </div>

      {/* Sticky Main Navigation */}
      <Navbar activeTab={activeTab} onTabChange={handleTabChange} />

      {/* Main Content Area with Tab Transitions */}
      <main className="flex-grow pt-28">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="tab-home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
            >
              <HeroSection onTabChange={handleTabChange} />
            </motion.div>
          )}

          {activeTab === 'about' && (
            <motion.div
              key="tab-about"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
            >
              <AboutSection
                onOpenResume={() => setIsResumeOpen(true)}
                onTabChange={handleTabChange}
              />
            </motion.div>
          )}

          {activeTab === 'portfolio' && (
            <motion.div
              key="tab-portfolio"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
            >
              <PortfolioSection onSelectProject={(proj) => setSelectedProject(proj)} />
            </motion.div>
          )}

          {activeTab === 'contact' && (
            <motion.div
              key="tab-contact"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
            >
              <ContactSection />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <Footer onTabChange={handleTabChange} />

      {/* Case Study Detail Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      {/* Curriculum Vitae Preview Modal */}
      <ResumeModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
      />
      </div>
    </MotionConfig>
  );
}
