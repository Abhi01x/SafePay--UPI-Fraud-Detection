import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { BiometricCollector } from '../utils/biometrics';
import { getDeviceFingerprint, getIpInfo, getDeviceSignals } from '../utils/deviceFingerprint';
import { api } from '../utils/api';
import QRScanner from '../components/QRScanner';

const slowTransition = { duration: 0.8, ease: [0.16, 1, 0.3, 1] };
const staggerDelay = 0.1;

export default function SendMoney() {
  const navigate = useNavigate();
  const location = useLocation();
  const userId = localStorage.getItem('userId');
  const biometrics = useRef(new BiometricCollector());
  const prefill = location.state?.prefill || null;

  const [form, setForm] = useState({
    payee_upi: prefill?.payee_upi || '',
    amount: prefill?.amount?.toString() || '',
    note: prefill?.note || '',
  });
  const [upiValid, setUpiValid] = useState(false);
  const [simulatedData] = useState(prefill || null);
  const [liveBio, setLiveBio] = useState({ typing: 0, mouse: 0, keys: 0, session: 0 });
  const [showScanner, setShowScanner] = useState(location.state?.openScanner === true);
  const [scannedName, setScannedName] = useState('');
  const [reported, setReported] = useState(null);
  const reportCheckTimer = useRef(null);
  const [showTimeout, setShowTimeout] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (!userId) { navigate('/login'); return; }
    biometrics.current.startTracking();
    const interval = setInterval(() => {
      const d = biometrics.current.getData();
      setLiveBio({
        typing: d.typing_speed_ms,
        mouse: d.mouse_movement_score,
        keys: biometrics.current.keyTimestamps.length,
        session: d.session_duration_sec,
      });
    }, 500);
    return () => { biometrics.current.stopTracking(); clearInterval(interval); };
  }, [userId, navigate]);

  useEffect(() => {
    const reset = () => {
      setShowTimeout(false);
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setShowTimeout(true), 120000);
    };
    reset();
    const events = ['keydown', 'mousemove', 'touchstart', 'click'];
    events.forEach(e => window.addEventListener(e, reset));
    return () => {
      clearTimeout(timeoutRef.current);
      events.forEach(e => window.removeEventListener(e, reset));
    };
  }, []);

  useEffect(() => {
    const valid = /^[\w.\-]+@[\w]+$/.test(form.payee_upi);
    setUpiValid(valid);

    if (reportCheckTimer.current) clearTimeout(reportCheckTimer.current);
    if (!valid) { setReported(null); return; }
    reportCheckTimer.current = setTimeout(async () => {
      try {
        const r = await api.checkReported(form.payee_upi);
        setReported(r);
      } catch {
        setReported(null);
      }
    }, 350);
    return () => reportCheckTimer.current && clearTimeout(reportCheckTimer.current);
  }, [form.payee_upi]);

  const handleScan = (parsed) => {
    setShowScanner(false);
    setForm(prev => ({
      ...prev,
      payee_upi: parsed.upi || prev.payee_upi,
      amount: parsed.amount || prev.amount,
      note: parsed.note || prev.note,
    }));
    setScannedName(parsed.name || '');
  };

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));
  const parsedAmount = parseFloat(form.amount) || 0;
  const amountError = parsedAmount > 100000 ? 'Limit exceeded (₹1,00,000 max)' : '';
  const canProceed = upiValid && parsedAmount > 0 && parsedAmount <= 100000;

  const handleProceed = async () => {
    if (!canProceed) return;
    const bio = biometrics.current.getData();
    const deviceId = localStorage.getItem('deviceId') || await getDeviceFingerprint();
    const storedDeviceId = localStorage.getItem('knownDeviceId');
    const isNewDevice = storedDeviceId ? storedDeviceId !== deviceId : false;
    localStorage.setItem('knownDeviceId', deviceId);
    const ipInfo = await getIpInfo();
    const storedIp = localStorage.getItem('lastIp');
    const ipChanged = storedIp ? storedIp !== ipInfo.ip_address : false;
    localStorage.setItem('lastIp', ipInfo.ip_address);
    const deviceSignals = getDeviceSignals();
    let isNewPayee = true;
    try {
      const profile = await api.getProfile(userId);
      if (profile.known_payees?.includes(form.payee_upi)) isNewPayee = false;
    } catch {}
    const now = new Date();
    const userAvg = parseFloat(localStorage.getItem('avgAmount')) || 2400;
    const amount = parseFloat(form.amount);

    const transactionData = {
      user_id: parseInt(userId),
      typing_speed_ms: simulatedData?.typing_speed_ms ?? bio.typing_speed_ms,
      session_duration_sec: simulatedData?.session_duration_sec ?? bio.session_duration_sec,
      copy_paste_detected: simulatedData?.copy_paste_detected ?? bio.copy_paste_detected,
      field_hesitation: simulatedData?.field_hesitation ?? bio.field_hesitation,
      backspace_count: simulatedData?.backspace_count ?? bio.backspace_count,
      mouse_movement_score: simulatedData?.mouse_movement_score ?? bio.mouse_movement_score,
      device_id: deviceId,
      is_new_device: simulatedData?.is_new_device ?? isNewDevice,
      screen_resolution: deviceSignals.screen_resolution,
      timezone: deviceSignals.timezone,
      ip_address: ipInfo.ip_address,
      ip_country: simulatedData?.ip_country ?? ipInfo.ip_country,
      ip_city: simulatedData?.ip_city ?? ipInfo.ip_city,
      is_vpn: simulatedData?.is_vpn ?? ipInfo.is_vpn,
      ip_changed: simulatedData?.ip_changed ?? ipChanged,
      amount, payee_upi: form.payee_upi,
      is_new_payee: simulatedData?.is_new_payee ?? isNewPayee,
      hour_of_day: simulatedData?.hour_of_day ?? now.getHours(),
      day_of_week: simulatedData?.day_of_week ?? now.getDay(),
      amount_vs_avg: amount / userAvg,
      note: form.note,
      ...(simulatedData?.otp_time_sec !== undefined && { otp_time_sec: simulatedData.otp_time_sec }),
    };
    navigate('/otp', { state: { transactionData, form } });
  };

  const inputCls = "w-full bg-dark-bg border border-dark-border rounded-xl px-5 py-4 outline-none text-base text-text-primary font-medium placeholder:text-text-muted focus:border-primary focus:shadow-glow transition-all duration-500 ease-out";
  const parentCls = "flex items-center bg-dark-bg border border-dark-border rounded-xl px-5 py-4 focus-within:border-primary focus-within:shadow-glow transition-all duration-500 ease-out";

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-dark-bg relative overflow-hidden flex flex-col">
      <div className="absolute top-[20%] left-[-10%] w-80 h-80 bg-primary/10 rounded-full blur-[140px] mix-blend-screen pointer-events-none" />

      {/* Header */}
      <div className="px-8 pt-10 pb-4 flex items-center justify-between relative z-10 w-full">
        <button onClick={() => navigate('/home')} className="w-12 h-12 bg-dark-surface rounded-full flex items-center justify-center hover:bg-dark-border transition-colors">
          <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span className="text-text-primary text-lg tracking-wide">Send Money</span>
        <div className="w-12 h-12 flex items-center justify-center">
            <div className="w-2.5 h-2.5 bg-success rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
        </div>
      </div>

      <div className="flex-1 px-8 space-y-8 relative z-10 overflow-y-auto pb-24">
        
        {/* Massive Amount Input */}
        <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay, ...slowTransition }} className="pt-8 text-center flex flex-col items-center">
          <div className="flex items-center justify-center relative w-full h-24 mb-4">
             <span className={`absolute ${form.amount ? 'text-primary' : 'text-text-muted'} font-light transition-all`} style={{ fontSize: form.amount ? '48px' : '48px', left: form.amount ? '10%' : '35%' }}>₹</span>
             <input type="number" placeholder="0" value={form.amount}
              onChange={(e) => handleChange('amount', e.target.value)}
              className="text-center w-full outline-none text-[64px] text-text-primary font-light bg-transparent placeholder:text-text-muted tracking-tight" />
          </div>
          {amountError && <p className="text-danger text-sm mt-2 font-medium">{amountError}</p>}
        </motion.div>

        {/* Scan Details or Recipient */}
        <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 2, ...slowTransition }} className="space-y-4">
            <div className={parentCls}>
                <input type="text" placeholder="Recipient's UPI ID" value={form.payee_upi}
                onChange={(e) => handleChange('payee_upi', e.target.value)}
                className="flex-1 outline-none text-base text-text-primary font-medium bg-transparent placeholder:text-text-muted" />
                
                {form.payee_upi ? (
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${upiValid ? 'bg-success/20 text-success' : 'bg-dark-border text-text-muted'}`}>
                    {upiValid ? <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg> : <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>}
                </div>
                ) : (
                    <button onClick={() => setShowScanner(true)} className="w-8 h-8 flex items-center justify-center text-primary hover:text-primary-light transition-colors">
                        <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4h4v4H4V4zm12 0h4v4h-4V4zM4 16h4v4H4v-4zm12 0h4v4h-4v-4zm-6-6h4v4h-4v-4z" /></svg>
                    </button>
                )}
            </div>

            {scannedName && (
                <p className="text-[13px] text-success mt-2 font-medium flex items-center gap-1.5 justify-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M9 12l2 2 4-4 1.5 1.5L11 17 7.5 13.5z"/></svg>
                {scannedName}
                </p>
            )}

            {/* FEATURE A: reported scammer warning */}
            {reported?.is_reported && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-danger/10 border border-danger/30 rounded-xl px-5 py-4 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-danger/20 flex items-center justify-center flex-shrink-0 text-danger">
                        <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm0 6l7.5 13h-15L12 8zm-1 4v4h2v-4h-2zm0 5v2h2v-2h-2z"/></svg>
                    </div>
                    <div>
                        <p className="text-danger text-sm font-semibold mb-0.5">Reported Account</p>
                        <p className="text-xs text-text-secondary leading-snug">Flagged by <span className="font-medium text-danger">{reported.total_reports}</span> {(reported.total_reports === 1 ? 'user' : 'users')}. Proceeding is risky.</p>
                    </div>
                </motion.div>
            )}

            <div className="pt-2">
                <input type="text" placeholder="Add a note (optional)" value={form.note}
                    onChange={(e) => handleChange('note', e.target.value)}
                    className={inputCls} />
            </div>
        </motion.div>

        {/* Live Biometrics info toggle or minimal visual (to keep it clean) */}
        {!simulatedData && (
            <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 3, ...slowTransition }} className="bg-dark-surface rounded-xl p-4 flex items-center justify-between opacity-60">
                <div className="flex flex-col">
                    <span className="text-xs font-semibold text-text-muted tracking-wide uppercase">AI Shield</span>
                    <span className="text-[10px] text-text-secondary">Analyzing behavioral biometrics</span>
                </div>
                <div className="flex gap-4 text-center">
                    <div className="flex flex-col text-right">
                        <span className="text-xs font-medium text-text-primary">{liveBio.typing}ms</span>
                        <span className="text-[10px] text-text-muted uppercase">Typing</span>
                    </div>
                    <div className="flex flex-col text-right">
                        <span className="text-xs font-medium text-text-primary">{liveBio.keys}</span>
                        <span className="text-[10px] text-text-muted uppercase">Keystrokes</span>
                    </div>
                </div>
            </motion.div>
        )}
      </div>

      <div className="px-8 pb-8 absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-dark-bg via-dark-bg to-transparent pt-12">
        <motion.button whileTap={{ scale: 0.98 }} onClick={handleProceed} disabled={!canProceed}
          className={`w-full py-5 rounded-btn font-medium text-lg transition-all duration-500 ease-out shadow-lg ${
            canProceed ? 'bg-gradient-to-r from-[#C5A059] to-[#A68340] text-dark-bg glow-primary hover:shadow-xl' : 'bg-dark-surface text-text-muted border border-dark-border cursor-not-allowed'
          }`}>
          Proceed to Pay
        </motion.button>
      </div>

      <AnimatePresence>
        {showScanner && (
          <QRScanner onScan={handleScan} onClose={() => setShowScanner(false)} />
        )}
      </AnimatePresence>

      {/* Session timeout */}
      <AnimatePresence>
        {showTimeout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-dark-bg/80 backdrop-blur-md z-50 flex items-center justify-center p-6">
            <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, transition: { duration: 0.2 } }}
              className="bg-dark-card border border-dark-border rounded-xl p-8 text-center max-w-sm w-full shadow-2xl">
              <div className="w-16 h-16 bg-warning/10 border border-warning/20 rounded-full flex items-center justify-center mx-auto mb-5 text-warning">
                <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-text-primary font-normal text-xl mb-2">Session Expiring</h3>
              <p className="text-text-secondary text-sm mb-8 font-light">You've been idle for 2 minutes. Continue transaction or cancel?</p>
              <div className="flex gap-4">
                <button onClick={() => { setShowTimeout(false); navigate('/home'); }} className="flex-1 py-4 bg-dark-surface rounded-xl text-text-secondary text-sm font-medium hover:bg-dark-border transition">Cancel</button>
                <button onClick={() => setShowTimeout(false)} className="flex-1 py-4 bg-primary text-dark-bg rounded-xl text-sm font-medium hover:bg-primary-dark transition">Continue</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
