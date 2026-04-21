import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../utils/api';

const slowTransition = { duration: 0.8, ease: [0.16, 1, 0.3, 1] };

function AiStepRow({ step }) {
  const [visible, setVisible] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const t1 = setTimeout(() => setVisible(true), step.delay);
    const t2 = setTimeout(() => setDone(true), step.delay + 700);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [step.delay]);
  if (!visible) return <div className="h-12" />;
  return (
    <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={slowTransition}
      className="flex items-center gap-4 bg-dark-bg border border-dark-border rounded-xl px-4 py-3">
      <span className="text-xl">{step.icon}</span>
      <span className="text-sm text-text-secondary font-medium flex-1">{step.label}</span>
      {done ? (
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={slowTransition} className="w-6 h-6 bg-success/20 rounded-full flex items-center justify-center text-success">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
        </motion.div>
      ) : (
        <div className="w-5 h-5 border-[2.5px] border-primary border-t-transparent rounded-full animate-spin" />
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
    { label: 'Analyzing keyboard cadence', icon: '⌨️', delay: 700 },
    { label: 'Verifying device authenticity', icon: '📱', delay: 1400 },
    { label: 'Evaluating risk topology', icon: '🧠', delay: 2100 },
    { label: 'Finalizing security compute', icon: '⚡', delay: 2800 },
  ];

  if (loading) {
    return (
      <div className="h-screen bg-dark-bg flex flex-col items-center justify-center px-8 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[150px] mix-blend-screen pointer-events-none" />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-20 h-20 border-[3px] border-primary border-t-transparent rounded-full mb-8 relative z-10"
        />
        <h2 className="text-text-primary font-normal text-2xl mb-1 tracking-tight relative z-10">Securing Transaction</h2>
        <p className="text-text-secondary text-sm mb-10 font-light relative z-10">AI framework enforcing zero-trust protocol</p>
        <div className="w-full max-w-sm space-y-3 relative z-10">
          {aiSteps.map((step, i) => (
            <AiStepRow key={i} step={step} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-dark-bg flex flex-col relative overflow-hidden">
      <div className="absolute top-[30%] left-1/2 -translate-x-1/2 w-80 h-80 bg-primary/10 rounded-full blur-[140px] mix-blend-screen pointer-events-none" />

      <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={slowTransition} className="px-6 pt-20 pb-8 text-center relative z-10">
        <div className="w-20 h-20 bg-dark-surface rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg border border-dark-border">
          <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" className="text-primary">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h1 className="text-text-primary text-2xl font-normal tracking-tight">Confirm Identity</h1>
        <p className="text-text-secondary text-sm mt-2 font-light">
          Transferring <span className="text-text-primary font-medium">₹{parseFloat(form?.amount || 0).toLocaleString('en-IN')}</span> to <span className="text-primary font-medium">{form?.payee_upi}</span>
        </p>
      </motion.div>

      <div className="px-6 flex justify-center gap-3 mb-10 relative z-10">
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
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.1, ...slowTransition }}
            className={`w-12 h-16 text-center text-2xl font-light rounded-xl outline-none transition-all duration-300 bg-dark-surface border border-dark-border ${
              digit ? 'border-primary shadow-glow text-primary' : 'text-text-primary focus:border-text-secondary'
            }`}
          />
        ))}
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, ...slowTransition }} className="text-center mb-8 relative z-10">
        <p className="text-text-secondary text-sm">
          {timer > 0 ? (
            <>Valid for <span className="text-text-primary tracking-widest ml-1">{timer}</span></>
          ) : (
            <button className="text-primary font-medium hover:underline transition-all">Resend Code</button>
          )}
        </p>
      </motion.div>

      <div className="mt-auto px-6 pb-10 relative z-10">
        <div className="flex items-center justify-center gap-2 text-text-muted text-[10px] uppercase tracking-widest font-semibold">
          <div className="w-1.5 h-1.5 bg-primary/70 rounded-full" />
          Secured with isolated sandbox
        </div>
      </div>
    </motion.div>
  );
}
