'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet, PieChart, Target, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import ThemeToggle from '../../components/ThemeToggle';

const slides = [
  { id: 'track', image: '/onboarding/wallet.png', title: 'Track Expenses Easily', description: 'Add and manage your daily spending with beautiful minimalist interfaces.' },
  { id: 'understand', image: '/onboarding/chart.png', title: 'Understand Your Spending', description: 'Interactive visual insights and reports to know exactly where your money goes.' },
  { id: 'control', image: '/onboarding/target.png', title: 'Stay in Control', description: 'Build better financial habits and seamlessly reach your lifestyle goals.' }
];

export default function Welcome() {
  const [phase, setPhase] = useState('welcome'); // 'welcome' | 'onboarding'
  const [currentSlide, setCurrentSlide] = useState(0);
  const router = useRouter();

  const handleComplete = () => {
    localStorage.setItem('hasSeenOnboarding', 'true');
    router.push('/login');
  };

  const nextSlide = () => {
    if (currentSlide === slides.length - 1) {
      handleComplete();
    } else {
      setCurrentSlide(prev => prev + 1);
    }
  };

  return (
    <div className="fixed inset-0 bg-white dark:bg-[#0B1220] flex flex-col transition-colors duration-300 overflow-hidden">
      {/* Top Header */}
      <div 
        className="absolute top-0 w-full px-6 pb-6 flex justify-between items-center z-50"
        style={{ paddingTop: 'calc(env(safe-area-inset-top) + 8px)' }}
      >
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <span className="text-white text-xs font-black">ET</span>
          </div>
          {phase === 'welcome' && <span className="font-extrabold text-slate-800 dark:text-white">ExpenseTrack</span>}
        </div>
        <div className="flex items-center gap-4">
          {phase === 'onboarding' && (
            <button 
              onClick={handleComplete} 
              className="text-sm font-bold text-slate-400 dark:text-gray-500 hover:text-slate-700 dark:hover:text-white transition-colors"
            >
              Skip
            </button>
          )}
          <ThemeToggle buttonSize="w-8 h-8" iconSize="w-4 h-4" rounded="rounded-full" />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {phase === 'welcome' ? (
          <motion.div 
            key="welcome"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            transition={{ duration: 0.4 }}
            className="flex-1 flex flex-col items-center justify-center px-6 relative"
          >
            {/* Background glowing elements for Dark Mode appeal */}
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-500/10 dark:bg-indigo-400/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-500/10 dark:bg-purple-400/5 rounded-full blur-3xl pointer-events-none" />
            
            <motion.div 
              initial={{ scale: 0 }} animate={{ scale: 1, rotate: 12 }} transition={{ type: 'spring', damping: 20 }}
              whileHover={{ rotate: 0 }}
              className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl shadow-2xl shadow-indigo-500/30 flex items-center justify-center mb-8"
            >
              <Wallet className="w-12 h-12 text-white" />
            </motion.div>
            
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white text-center tracking-tight mb-4 max-w-md">
              Track your expenses. <br/>
              <span className="text-indigo-600 dark:text-indigo-400">Take control.</span>
            </h1>
            
            <p className="text-lg text-slate-500 dark:text-gray-400 font-medium text-center mb-12 max-w-max px-4">
              The simplest way to manage your personal finances and build better money habits.
            </p>
            
            <button
              onClick={() => setPhase('onboarding')}
              className="w-full max-w-[280px] bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-gray-100 text-white dark:text-slate-900 py-4 px-8 rounded-2xl font-bold text-lg shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(255,255,255,0.1)] transition-all active:scale-95 flex items-center justify-center gap-2 group"
            >
              Get Started
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        ) : (
          <motion.div 
            key="onboarding"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.4 }}
            className="flex-1 flex flex-col justify-between pt-32 px-6"
            style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 32px)' }}
          >
            <div className="flex-1 flex flex-col items-center justify-center relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.3 }}
                  className="w-full max-w-sm flex flex-col items-center text-center"
                >
                  <div className="w-56 h-56 md:w-72 md:h-72 mb-6 flex items-center justify-center">
                    <motion.img 
                      src={slides[currentSlide].image} 
                      alt={slides[currentSlide].title}
                      className="w-full h-full object-contain rounded-3xl drop-shadow-2xl"
                      whileHover={{ scale: 1.08 }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                    />
                  </div>
                  <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white mb-3">
                    {slides[currentSlide].title}
                  </h2>
                  <p className="text-slate-500 dark:text-gray-400 font-medium text-base leading-relaxed px-4">
                    {slides[currentSlide].description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="w-full max-w-[280px] md:max-w-xs mx-auto flex flex-col gap-8">
              {/* Dots */}
              <div className="flex items-center justify-center gap-2">
                {slides.map((_, i) => (
                  <div
                    key={i}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      i === currentSlide 
                        ? 'w-8 bg-indigo-600 dark:bg-indigo-400' 
                        : 'w-2 bg-slate-200 dark:bg-slate-700'
                    }`}
                  />
                ))}
              </div>

              <button
                onClick={nextSlide}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-bold text-lg shadow-[0_8px_30px_rgb(79,70,229,0.3)] dark:shadow-[0_8px_30px_rgba(79,70,229,0.15)] transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                {currentSlide === slides.length - 1 ? 'Start Tracking' : 'Next'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
