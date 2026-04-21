import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const slowTransition = { duration: 0.8, ease: [0.16, 1, 0.3, 1] };

export default function Login() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');

  const handleLogin = () => {
    if (phone.length >= 10) {
      // Clear stale session data
      localStorage.removeItem('userId');
      localStorage.removeItem('userName');
      localStorage.removeItem('upiId');
      localStorage.setItem('loginPhone', phone);
      navigate('/signup');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-dark-bg flex flex-col relative overflow-hidden"
    >
      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[140px] -translate-y-1/2 pointer-events-none" />

      {/* Header */}
      <div className="pt-24 pb-12 px-8 relative z-10 text-center">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 20 }}
          className="w-20 h-20 rounded-2xl bg-dark-surface border border-dark-border flex items-center justify-center mx-auto mb-8 shadow-xl"
        >
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L3 7v6c0 5.25 3.75 10.15 9 11.25C17.25 23.15 21 18.25 21 13V7l-9-5z" stroke="#C5A059" strokeWidth="1.5" />
            <path d="M9 12l2 2 4-4" stroke="#C5A059" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.div>
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, ...slowTransition }}
          className="text-text-primary text-[32px] font-light leading-tight tracking-tight"
        >
          Welcome to
        </motion.h1>
        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, ...slowTransition }}
          className="text-text-primary text-[32px] font-normal leading-tight tracking-tight"
        >
          Safe<span className="text-primary font-medium tracking-tight">Pay</span>
        </motion.h2>
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, ...slowTransition }}
          className="text-text-secondary text-sm mt-4 font-light tracking-wide"
        >
          AI-powered protection engine
        </motion.p>
      </div>

      {/* Form */}
      <div className="px-6 pt-4 flex-1 relative z-10 flex flex-col">
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, ...slowTransition }}
        >
          <div className="flex items-center bg-dark-surface border border-dark-border rounded-xl px-5 py-5 transition-all hover:border-text-muted focus-within:border-primary focus-within:shadow-[0_0_15px_rgba(197,160,89,0.1)]">
            <span className="text-text-primary font-normal text-lg mr-3">+91</span>
            <div className="w-px h-6 bg-dark-border mr-4" />
            <input
              type="tel"
              maxLength={10}
              placeholder="Enter mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              className="flex-1 outline-none text-text-primary font-light tracking-wider text-xl bg-transparent placeholder:text-text-muted"
            />
            {phone.length === 10 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-6 h-6 bg-success/20 rounded-full flex items-center justify-center border border-success/40 ml-2"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </motion.div>
            )}
          </div>
        </motion.div>

        <motion.button
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7, ...slowTransition }}
          whileTap={{ scale: 0.98 }}
          onClick={handleLogin}
          disabled={phone.length < 10}
          className={`w-full py-5 rounded-xl font-normal text-base mt-8 transition-all duration-500 shadow-lg ${
            phone.length >= 10
              ? 'bg-gradient-to-r from-primary to-primary-dark text-dark-bg hover:shadow-xl hover:from-[#d5b36a] hover:to-[#b5924a]'
              : 'bg-dark-surface text-text-muted border border-dark-border cursor-not-allowed opacity-70'
          }`}
        >
          Continue
        </motion.button>
        
        <div className="flex-1" />

        <p className="text-center text-[11px] text-text-muted mt-6 font-light">
          By continuing, you agree to our Terms & Privacy Policy
        </p>

        {/* Bottom */}
        <div className="flex items-center justify-center pb-8 pt-4">
          <div className="flex items-center gap-2 text-text-secondary text-[10px] tracking-widest uppercase font-medium">
            <div className="w-1.5 h-1.5 rounded-full bg-primary/70 animate-pulse" />
            Protected by IsolationForest
          </div>
        </div>
      </div>
    </motion.div>
  );
}
