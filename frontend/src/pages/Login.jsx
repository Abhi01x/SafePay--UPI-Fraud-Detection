import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Login() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');

  const handleLogin = () => {
    if (phone.length >= 10) {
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
      transition={{ duration: 0.6 }}
      className="min-h-screen bg-dark-bg flex flex-col relative overflow-hidden"
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-primary/4 rounded-full blur-[140px] -translate-y-1/3" />

      <div className="pt-24 pb-12 px-8 relative z-10">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="w-14 h-14 rounded-xl border border-white/[0.06] bg-dark-card flex items-center justify-center mb-8"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L3 7v6c0 5.25 3.75 10.15 9 11.25C17.25 23.15 21 18.25 21 13V7l-9-5z" stroke="#C9A96E" strokeWidth="1.5"/>
            <path d="M9 12l2 2 4-4" stroke="#C9A96E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.div>
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-text-primary text-[26px] font-bold leading-tight tracking-premium"
        >
          Welcome to<br />Safe<span className="gradient-text">Pay</span>
        </motion.h1>
        <motion.p
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.6 }}
          className="text-text-secondary text-sm mt-4 leading-relaxed"
        >
          AI-powered payments secured by behavioral intelligence
        </motion.p>
      </div>

      <div className="px-8 pt-2 flex-1 relative z-10">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.55, duration: 0.5 }}
        >
          <label className="text-[11px] text-text-muted font-medium mb-2.5 block uppercase tracking-wide-premium">Mobile Number</label>
          <div className="flex items-center bg-dark-card border border-white/[0.06] rounded-2xl px-5 py-4 focus-within:border-primary/30 transition-colors duration-500">
            <span className="text-primary font-semibold text-sm mr-3">+91</span>
            <div className="w-px h-5 bg-white/[0.06] mr-4" />
            <input
              type="tel"
              maxLength={10}
              placeholder="Enter mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              className="flex-1 outline-none text-text-primary font-medium text-base bg-transparent placeholder:text-text-muted/60"
            />
            {phone.length === 10 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="w-6 h-6 bg-success/20 border border-success/30 rounded-full flex items-center justify-center"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#3CB371" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </motion.div>
            )}
          </div>
        </motion.div>

        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.65, duration: 0.5 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleLogin}
          disabled={phone.length < 10}
          className={`w-full py-4 rounded-btn font-semibold text-sm mt-10 transition-all duration-500 tracking-premium ${
            phone.length >= 10
              ? 'bg-primary text-dark-bg'
              : 'bg-dark-card text-text-muted border border-white/[0.06] cursor-not-allowed'
          }`}
        >
          Continue
        </motion.button>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center text-[11px] text-text-muted/60 mt-6"
        >
          By continuing, you agree to our Terms & Privacy Policy
        </motion.p>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="flex items-center justify-center pb-10 pt-4 relative z-10"
      >
        <span className="text-text-muted/40 text-[10px] tracking-widest uppercase">
          Protected by IsolationForest AI
        </span>
      </motion.div>
    </motion.div>
  );
}
