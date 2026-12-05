'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { DatabaseZap, Loader2 } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export default function WakeUpScreen() {
  const isServerAwake = useAppStore(state => state.isServerAwake);
  const setServerAwake = useAppStore(state => state.setServerAwake);
  const [progress, setProgress] = useState(0);

  // Fake progress bar that fills up over ~50 seconds
  useEffect(() => {
    if (isServerAwake) return;
    
    // reset progress
    setProgress(0);
    
    const duration = 50000; // 50 seconds expectation
    const intervalTime = 100; // update every 100ms
    const step = 100 / (duration / intervalTime);
    
    const timer = setInterval(() => {
      setProgress(p => {
        const next = p + step;
        // Hold at 95% if it takes a bit longer
        return next >= 95 ? 95 : next;
      });
    }, intervalTime);
    
    return () => clearInterval(timer);
  }, [isServerAwake]);

  // Ping mechanism to detect when it actually wakes up
  useEffect(() => {
    if (isServerAwake) return;
    
    let isPinging = false;
    
    const pingServer = async () => {
      if (isPinging) return;
      isPinging = true;
      try {
        // Will throw an error if server is 521/sleep
        await axios.get('/ping', { timeout: 3000 });
        
        // If we get here, it succeeded! It woke up!
        setServerAwake(true);
      } catch (err) {
        // Still asleep.
      } finally {
        isPinging = false;
      }
    };

    // Attempt ping immediately, then every 5 seconds
    pingServer();
    const pingTimer = setInterval(pingServer, 5000);
    
    return () => clearInterval(pingTimer);
  }, [isServerAwake, setServerAwake]);

  if (isServerAwake) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-slate-50/90 dark:bg-gray-900/90 backdrop-blur-md flex flex-col items-center justify-center p-6"
    >
      <div className="bg-white dark:bg-gray-800 p-8 md:p-10 rounded-[32px] shadow-2xl max-w-sm w-full text-center border border-slate-100 dark:border-gray-700 relative overflow-hidden">
        
        {/* Decorative elements */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-50 dark:bg-indigo-900/20 rounded-full blur-2xl" />
        <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-emerald-50 dark:bg-emerald-900/10 rounded-full blur-xl" />
        
        <div className="relative z-10">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-600 outline outline-8 outline-indigo-50 dark:outline-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-500/20">
            <DatabaseZap className="w-8 h-8 text-white" />
          </div>
          
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
            Waking up Database...
          </h2>
          <p className="text-sm text-slate-500 dark:text-gray-400 font-medium mb-6 animate-pulse">
            To keep this app free, Render puts it to sleep when inactive. We're booting it back up! Usually takes around 50s.
          </p>
          
          <div className="h-2 w-full bg-slate-100 dark:bg-gray-700 rounded-full mb-4 overflow-hidden relative">
            <motion.div 
              className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full relative"
              style={{ width: `${progress}%` }}
              transition={{ ease: "linear", duration: 0.1 }}
            >
              <div className="absolute inset-0 w-full h-full bg-white/20" />
            </motion.div>
          </div>
          
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Establishing connection...</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
