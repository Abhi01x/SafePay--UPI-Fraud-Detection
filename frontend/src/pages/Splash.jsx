import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const slowTransition = { duration: 0.8, ease: [0.16, 1, 0.3, 1] };

export default function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      const userId = localStorage.getItem('userId');
      navigate(userId ? '/home' : '/login');
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
      className="h-screen w-full flex flex-col items-center justify-center relative overflow-hidden bg-dark-bg"
    >
      {/* Ambient glow orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-48 h-48 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Shield icon with glow ring */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 150, damping: 20 }}
        className="relative mb-10"
      >
        <div className="w-28 h-28 rounded-2xl bg-dark-surface border border-dark-border flex items-center justify-center shadow-[0_0_30px_rgba(197,160,89,0.15)] mx-auto">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L3 7v6c0 5.25 3.75 10.15 9 11.25C17.25 23.15 21 18.25 21 13V7l-9-5z" stroke="#C5A059" strokeWidth="1" fill="#C5A059" fillOpacity="0.05" />
            <path d="M9 12l2 2 4-4" stroke="#C5A059" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        {/* Pulse rings */}
        <motion.div
          animate={{ scale: [1, 2], opacity: [0.3, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut' }}
          className="absolute inset-0 rounded-2xl border border-primary/30"
        />
        <motion.div
          animate={{ scale: [1, 2.5], opacity: [0.15, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut', delay: 0.8 }}
          className="absolute inset-0 rounded-2xl border border-primary/20"
        />
      </motion.div>

      <motion.h1
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, ...slowTransition }}
        className="text-text-primary text-[36px] font-normal tracking-tight"
      >
        Safe<span className="text-primary font-medium tracking-tight">Pay</span>
      </motion.h1>

      <motion.p
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.7, ...slowTransition }}
        className="text-text-secondary text-sm mt-3 tracking-widest uppercase font-light"
      >
        Secured by Intelligence
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, ...slowTransition }}
        className="flex gap-2.5 mt-14"
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.2, 1, 0.2],
            }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
            className="w-1.5 h-1.5 rounded-full bg-primary"
          />
        ))}
      </motion.div>

      {/* Bottom tagline */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, ...slowTransition }}
        className="absolute bottom-12 flex items-center gap-2"
      >
        <div className="w-1 h-1 rounded-full bg-success/80 animate-pulse" />
        <span className="text-text-muted text-[10px] tracking-[0.2em] font-medium uppercase">
          IsolationForest • AI Active
        </span>
      </motion.div>
    </motion.div>
  );
}
