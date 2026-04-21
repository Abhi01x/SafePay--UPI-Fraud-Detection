import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import { getDeviceFingerprint } from '../utils/deviceFingerprint';

const slowTransition = { duration: 0.8, ease: [0.16, 1, 0.3, 1] };
const staggerDelay = 0.1;

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: localStorage.getItem('loginPhone') || '',
    pin: '',
  });
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [loadingMsg, setLoadingMsg] = useState('');

  useEffect(() => {
    getDeviceFingerprint().then(id => {
      localStorage.setItem('deviceId', id);
    });
  }, []);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const isValid = form.name && form.email && form.phone && form.pin.length >= 4;

  const handleSubmit = async () => {
    if (!isValid) return;
    setLoading(true);
    setLoadingMsg('Verifying details...');
    try {
      const res = await api.signup({
        name: form.name,
        email: form.email,
        phone: form.phone,
      });
      localStorage.setItem('userId', String(res.user_id));
      localStorage.setItem('userName', form.name);
      localStorage.setItem('upiId', res.upi_id);

      setToast('Account set up successfully.');
      setTimeout(() => navigate('/home'), 1500);
    } catch (err) {
      setToast(err.message || 'Verification failed');
      setLoading(false);
    }
  };

  const inputCls = "w-full bg-dark-bg border border-dark-border rounded-xl px-5 py-4 outline-none text-base text-text-primary font-medium placeholder:text-text-muted focus:border-primary focus:shadow-glow transition-all duration-500 ease-out";
  const parentCls = "flex items-center bg-dark-bg border border-dark-border rounded-xl px-5 py-4 focus-within:border-primary focus-within:shadow-glow transition-all duration-500 ease-out";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-dark-bg relative overflow-hidden flex flex-col justify-center"
    >
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-primary/10 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />

      {toast && (
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="fixed top-8 left-1/2 -translate-x-1/2 bg-dark-elevated border border-primary/30 text-primary px-8 py-4 rounded-xl shadow-2xl z-50 text-sm font-semibold tracking-wide"
        >
          {toast}
        </motion.div>
      )}

      <div className="px-8 pt-10 pb-8 relative z-10">
        <button onClick={() => navigate('/login')} className="text-text-secondary mb-8 w-12 h-12 bg-dark-surface rounded-full flex items-center justify-center hover:bg-dark-border transition-colors">
          <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-text-primary text-3xl font-normal tracking-tight">Create your profile</h1>
        <p className="text-text-secondary text-base mt-2 font-light">Join the secure payment network.</p>
      </div>

      <div className="px-8 space-y-6 relative z-10">
        <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay, ...slowTransition }}>
          <input type="text" placeholder="Full name" value={form.name}
            onChange={(e) => handleChange('name', e.target.value)} className={inputCls} />
        </motion.div>

        <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 2, ...slowTransition }}>
          <input type="email" placeholder="Email address" value={form.email}
            onChange={(e) => handleChange('email', e.target.value)} className={inputCls} />
        </motion.div>

        <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 3, ...slowTransition }}>
          <div className={parentCls}>
            <span className="text-text-muted font-medium text-base mr-3">+91</span>
            <div className="w-px h-6 bg-dark-border mr-4" />
            <input type="tel" maxLength={10} placeholder="Mobile number" value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value.replace(/\D/g, ''))}
              className="flex-1 outline-none text-base text-text-primary font-medium bg-transparent placeholder:text-text-muted" />
          </div>
        </motion.div>

        <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 4, ...slowTransition }}>
          <div className={parentCls}>
            <input type={showPin ? 'text' : 'password'} maxLength={6} placeholder="Set 4-6 digit PIN" value={form.pin}
              onChange={(e) => handleChange('pin', e.target.value.replace(/\D/g, ''))}
              className="flex-1 outline-none text-base text-text-primary font-medium bg-transparent tracking-widest placeholder:text-text-muted placeholder:tracking-normal" />
            <button onClick={() => setShowPin(!showPin)} className="text-text-muted ml-3 hover:text-text-primary transition-colors">
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                {showPin ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M3 3l18 18" />
                ) : (
                  <>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </motion.div>

        <motion.button
          initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 5, ...slowTransition }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSubmit}
          disabled={loading || !isValid}
          className={`w-full py-5 rounded-btn font-medium text-lg mt-8 transition-all duration-500 ease-out ${
            !loading && isValid
              ? 'bg-gradient-to-r from-[#C5A059] to-[#A68340] text-dark-bg glow-primary shadow-lg hover:shadow-xl'
              : 'bg-dark-surface text-text-muted border border-dark-border cursor-not-allowed'
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-3">
              <svg className="animate-spin w-5 h-5 text-dark-bg" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
              {loadingMsg}
            </span>
          ) : 'Complete Setup'}
        </motion.button>
      </div>
    </motion.div>
  );
}
