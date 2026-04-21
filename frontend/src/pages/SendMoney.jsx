import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { BiometricCollector } from '../utils/biometrics';
import { getDeviceFingerprint, getIpInfo, getDeviceSignals } from '../utils/deviceFingerprint';
import { api } from '../utils/api';
import QRScanner from '../components/QRScanner';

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
  const [reported, setReported] = useState(null);   // { is_reported, total_reports }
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

  // Session timeout — 2 min inactivity warning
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

    // Federated scammer blocklist check (FEATURE A) — debounced 350ms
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
  const amountError = parsedAmount > 100000 ? 'Max ₹1,00,000 per transaction' : '';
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

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="min-h-screen bg-dark-bg relative overflow-hidden">
      <div className="absolute top-20 right-0 w-60 h-60 bg-primary/3 rounded-full blur-[120px]" />

      {/* AI Banner */}
      <div className="bg-dark-card border-b border-white/[0.04] py-3 px-4 flex items-center justify-center gap-2">
        <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
        <span className="text-text-secondary text-[11px] font-medium tracking-premium">AI Protection Active</span>
      </div>

      {/* Header */}
      <div className="px-8 pt-5 pb-3 flex items-center gap-4">
        <button onClick={() => navigate('/home')} className="w-10 h-10 bg-dark-card border border-white/[0.06] rounded-xl flex items-center justify-center">
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#8A8A8A" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-text-primary text-lg font-bold tracking-premium">Send Money</h1>
      </div>

      {simulatedData && (
        <div className="mx-8 mt-3 bg-warning/6 border border-warning/15 rounded-2xl px-4 py-3 flex items-center gap-2.5">
          <div className="w-1.5 h-1.5 bg-warning rounded-full" />
          <span className="text-warning text-[11px] font-medium">Simulation mode — biometrics pre-filled</span>
        </div>
      )}

      {/* Live Biometric Indicators */}
      {!simulatedData && (
        <div className="mx-8 mt-4">
          <div className="bg-dark-card border border-white/[0.06] rounded-2xl p-4">
            <p className="text-[10px] text-text-muted font-medium mb-3 uppercase tracking-wide-premium">Live Biometric Collection</p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Typing', value: `${liveBio.typing}ms`, active: liveBio.keys > 0 },
                { label: 'Mouse', value: liveBio.mouse, active: liveBio.mouse > 0 },
                { label: 'Keys', value: liveBio.keys, active: liveBio.keys > 0 },
                { label: 'Time', value: `${liveBio.session}s`, active: true },
              ].map(b => (
                <div key={b.label} className="text-center">
                  <p className={`text-xs font-semibold ${b.active ? 'text-primary' : 'text-text-muted'}`}>{b.value}</p>
                  <p className="text-[8px] text-text-muted mt-0.5">{b.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="px-8 pt-6 space-y-5 relative z-10">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowScanner(true)}
          className="w-full bg-dark-card border border-white/[0.06] rounded-2xl py-4 flex items-center justify-center gap-3"
        >
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#C9A96E" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h4v4H4V4zm12 0h4v4h-4V4zM4 16h4v4H4v-4zm12 0h4v4h-4v-4zm-6-6h4v4h-4v-4z" />
          </svg>
          <span className="text-primary text-sm font-semibold tracking-premium">Scan QR Code</span>
        </motion.button>

        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-white/[0.04]" />
          <span className="text-text-muted text-[9px] uppercase tracking-widest">or enter manually</span>
          <div className="flex-1 h-px bg-white/[0.04]" />
        </div>

        <div>
          <label className="text-[11px] text-text-muted font-medium mb-2 block uppercase tracking-wide-premium">Recipient UPI</label>
          <div className="flex items-center bg-dark-card border border-white/[0.06] rounded-2xl px-5 py-4 focus-within:border-primary/30 transition-colors duration-500">
            <input type="text" placeholder="name@bank" value={form.payee_upi}
              onChange={(e) => handleChange('payee_upi', e.target.value)}
              className="flex-1 outline-none text-sm text-text-primary font-medium bg-transparent placeholder:text-text-muted/50" />
            {form.payee_upi && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                className={`w-5 h-5 rounded-full flex items-center justify-center border ${upiValid ? 'border-success/30 bg-success/10' : 'border-white/[0.06]'}`}>
                <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke={upiValid ? '#3CB371' : '#555'} strokeWidth="3">
                  {upiValid
                    ? <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    : <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  }
                </svg>
              </motion.div>
            )}
          </div>
          {scannedName && (
            <p className="text-[11px] text-success mt-2 font-medium">{scannedName} (from QR)</p>
          )}

          {reported?.is_reported && (
            <motion.div
              initial={{ y: -4, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="mt-3 bg-danger/8 border border-danger/15 rounded-2xl px-4 py-3 flex items-start gap-3"
            >
              <div className="w-6 h-6 rounded-lg border border-danger/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg width="12" height="12" fill="#D94F4F" viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm0 6l7.5 13h-15L12 8zm-1 4v4h2v-4h-2zm0 5v2h2v-2h-2z"/></svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-danger text-xs font-semibold">Reported scammer UPI</p>
                <p className="text-[11px] text-text-muted leading-relaxed mt-0.5">
                  Flagged by <span className="font-semibold text-danger">{reported.total_reports}</span> {reported.total_reports === 1 ? 'user' : 'users'}
                </p>
              </div>
            </motion.div>
          )}
        </div>

        <div>
          <label className="text-[11px] text-text-muted font-medium mb-2 block uppercase tracking-wide-premium">Amount</label>
          <div className="flex items-center bg-dark-card border border-white/[0.06] rounded-2xl px-5 py-4 focus-within:border-primary/30 transition-colors duration-500">
            <span className="gradient-text font-bold text-xl mr-3">₹</span>
            <input type="number" placeholder="0" value={form.amount}
              onChange={(e) => handleChange('amount', e.target.value)}
              className="flex-1 outline-none text-[28px] text-text-primary font-bold bg-transparent placeholder:text-text-muted/30" />
          </div>
          {amountError && <p className="text-danger text-[11px] mt-2 font-medium">{amountError}</p>}
        </div>

        <div>
          <label className="text-[11px] text-text-muted font-medium mb-2 block uppercase tracking-wide-premium">Note (optional)</label>
          <input type="text" placeholder="What's this for?" value={form.note}
            onChange={(e) => handleChange('note', e.target.value)}
            className="w-full bg-dark-card border border-white/[0.06] rounded-2xl px-5 py-4 outline-none text-sm text-text-primary font-medium placeholder:text-text-muted/50 focus:border-primary/30 transition-colors duration-500" />
        </div>

        <motion.button whileTap={{ scale: 0.98 }} onClick={handleProceed} disabled={!canProceed}
          className={`w-full py-4 rounded-btn font-semibold text-sm mt-3 transition-all duration-500 tracking-premium ${
            canProceed ? 'bg-primary text-dark-bg' : 'bg-dark-card text-text-muted border border-white/[0.06] cursor-not-allowed'
          }`}>
          Proceed to Pay
        </motion.button>
      </div>

      <AnimatePresence>
        {showScanner && (
          <QRScanner onScan={handleScan} onClose={() => setShowScanner(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showTimeout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-8">
            <motion.div initial={{ scale: 0.9, y: 15 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
              className="bg-dark-card border border-white/[0.06] rounded-3xl p-7 text-center max-w-xs w-full">
              <div className="w-12 h-12 border border-warning/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="#D4A24E" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="10"/><path strokeLinecap="round" d="M12 6v6l4 2"/>
                </svg>
              </div>
              <h3 className="text-text-primary font-bold text-base mb-2">Still there?</h3>
              <p className="text-text-muted text-xs mb-5 leading-relaxed">Your session has been idle. For security, complete or cancel your transaction.</p>
              <div className="flex gap-3">
                <button onClick={() => { setShowTimeout(false); navigate('/home'); }}
                  className="flex-1 py-3 bg-dark-surface border border-white/[0.06] rounded-btn text-text-secondary text-xs font-semibold">Cancel</button>
                <button onClick={() => setShowTimeout(false)}
                  className="flex-1 py-3 bg-primary rounded-btn text-dark-bg text-xs font-semibold">Continue</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
