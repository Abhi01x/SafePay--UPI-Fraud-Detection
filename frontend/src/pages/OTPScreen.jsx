import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../utils/api';

function AiStepRow({ step }) {
  const [visible, setVisible] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const t1 = setTimeout(() => setVisible(true), step.delay);
    const t2 = setTimeout(() => setDone(true), step.delay + 600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [step.delay]);
  if (!visible) return <div className="h-12" />;
  return (
    <motion.div initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.4 }}
      className="flex items-center gap-3 bg-dark-card border border-white/[0.06] rounded-2xl px-4 py-3">
      <span className="text-sm">{step.icon}</span>
      <span className="text-xs text-text-secondary font-medium flex-1 tracking-premium">{step.label}</span>
      {done ? (
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-5 h-5 border border-success/30 bg-success/10 rounded-full flex items-center justify-center">
          <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="#3CB371" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
        </motion.div>
      ) : (
        <div className="w-5 h-5 border-2 border-primary/40 border-t-primary rounded-full animate-spin" />
      )}
    </motion.div>
  );
}

export default function OTPScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { transactionData, form } = location.state || {};

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [loading, setLoading] = useState(false);
  const [otpPasted, setOtpPasted] = useState(false);
  const inputRefs = useRef([]);
  const pageStart = useRef(Date.now());

  useEffect(() => {
    if (!transactionData) {
      navigate('/send');
      return;
    }
    inputRefs.current[0]?.focus();
    const interval = setInterval(() => {
      setTimer(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [transactionData, navigate]);

  const handleDigitChange = (index, value) => {
    if (value.length > 1) {
      // Paste detected
      const chars = value.slice(0, 6).split('');
      const newDigits = [...digits];
      chars.forEach((c, i) => {
        if (i + index < 6) newDigits[i + index] = c;
      });
      setDigits(newDigits);
      setOtpPasted(true);
      const nextIdx = Math.min(index + chars.length, 5);
      inputRefs.current[nextIdx]?.focus();
      if (newDigits.every(d => d !== '')) {
        submitOTP(newDigits);
      }
      return;
    }

    const newDigits = [...digits];
    newDigits[index] = value;
    setDigits(newDigits);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newDigits.every(d => d !== '')) {
      submitOTP(newDigits);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const submitOTP = async (finalDigits) => {
    setLoading(true);
    const otpTime = (Date.now() - pageStart.current) / 1000;

    const fullData = {
      ...transactionData,
      otp_time_sec: transactionData.otp_time_sec !== undefined
        ? transactionData.otp_time_sec
        : Math.round(otpTime * 10) / 10,
      otp_paste_detected: otpPasted,
    };

    try {
      const result = await api.createTransaction(fullData);
      navigate('/result', {
        state: {
          result,
          form,
          transactionData: fullData,
        },
      });
    } catch (err) {
      alert(err.message || 'Transaction failed');
      setLoading(false);
    }
  };

  const aiSteps = [
    { label: 'Capturing biometric signals', icon: '🧬', delay: 0 },
    { label: 'Analyzing typing patterns', icon: '⌨️', delay: 600 },
    { label: 'Checking device fingerprint', icon: '📱', delay: 1200 },
    { label: 'Scoring with IsolationForest', icon: '🧠', delay: 1800 },
    { label: 'Computing risk verdict', icon: '⚡', delay: 2400 },
  ];

  if (loading) {
    return (
      <div className="h-screen bg-dark-bg flex flex-col items-center justify-center px-8">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-2 border-primary/30 border-t-primary rounded-full mb-8"
        />
        <p className="text-text-primary font-bold text-lg mb-1 tracking-premium">AI Analysis</p>
        <p className="text-text-muted text-xs mb-8">Real-time fraud detection pipeline</p>
        <div className="w-full space-y-3">
          {aiSteps.map((step, i) => (
            <AiStepRow key={i} step={step} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}
      className="min-h-screen bg-dark-bg flex flex-col relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-80 h-80 bg-primary/3 rounded-full blur-[140px]" />

      <div className="px-8 pt-20 pb-10 text-center relative z-10">
        <div className="w-14 h-14 border border-white/[0.06] bg-dark-card rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="#C9A96E" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h1 className="text-text-primary text-xl font-bold tracking-premium">Enter UPI PIN</h1>
        <p className="text-text-secondary text-sm mt-3">
          Paying <span className="text-text-primary font-semibold">₹{parseFloat(form?.amount || 0).toLocaleString('en-IN')}</span> to <span className="text-primary font-medium">{form?.payee_upi}</span>
        </p>
      </div>

      <div className="px-8 flex justify-center gap-3 mb-10 relative z-10">
        {digits.map((digit, i) => (
          <motion.input
            key={i}
            ref={(el) => (inputRefs.current[i] = el)}
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={digit}
            onChange={(e) => handleDigitChange(i, e.target.value.replace(/\D/g, ''))}
            onKeyDown={(e) => handleKeyDown(i, e)}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
            className={`w-12 h-14 text-center text-xl font-bold rounded-2xl border outline-none transition-all duration-500 bg-dark-card ${
              digit ? 'border-primary/40 text-primary' : 'border-white/[0.06] text-text-primary'
            }`}
          />
        ))}
      </div>

      <div className="text-center mb-10 relative z-10">
        <p className="text-text-muted text-sm">
          {timer > 0 ? (
            <>Valid for <span className="text-primary font-semibold">{timer}s</span></>
          ) : (
            <button className="text-primary font-semibold">Resend</button>
          )}
        </p>
      </div>

      <div className="mt-auto px-8 pb-10 relative z-10">
        <p className="text-center text-text-muted/50 text-[10px] tracking-widest uppercase">
          End-to-end encrypted
        </p>
      </div>
    </motion.div>
  );
}
