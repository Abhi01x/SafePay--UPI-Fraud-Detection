import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { playSuccess, playFailed } from '../utils/sounds';
import confetti from 'canvas-confetti';

const slowTransition = { duration: 0.8, ease: [0.16, 1, 0.3, 1] };
const staggerDelay = 0.1;

function RiskGauge({ score }) {
  const rotation = (score / 100) * 180 - 90;
  const color = score < 40 ? '#10B981' : score < 70 ? '#F59E0B' : '#EF4444';
  return (
    <div className="relative w-56 h-32 mx-auto mb-6 mt-4">
      <svg viewBox="0 0 200 110" className="w-full">
        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="var(--bg-border)" strokeWidth="8" strokeLinecap="round" />
        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={`${(score / 100) * 251} 251`} className="transition-all duration-[1.5s] ease-out" style={{ filter: `drop-shadow(0 0 12px ${color}40)` }} />
        <motion.line x1="100" y1="100" x2="100" y2="25" stroke={color} strokeWidth="3" strokeLinecap="round"
          initial={{ rotate: -90 }} animate={{ rotate: rotation }} transition={{ duration: 1.5, type: 'spring', bounce: 0.2 }}
          style={{ transformOrigin: '100px 100px' }} />
        <circle cx="100" cy="100" r="8" fill={color} className="shadow-lg" />
        <circle cx="100" cy="100" r="4" fill="var(--bg-main)" />
      </svg>
      <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 text-center">
        <span className="text-4xl font-extralight tracking-tight" style={{ color }}>{Math.round(score)}</span>
        <span className="text-text-muted text-sm ml-1 font-light">/100</span>
      </div>
    </div>
  );
}

function FlagRow({ flag }) {
  return (
    <div className="flex items-start gap-4 py-3 border-b border-dark-border last:border-0">
      <div className="mt-0.5 w-5 h-5 rounded-full bg-danger/10 flex items-center justify-center flex-shrink-0">
        <span className="text-danger text-[10px]">⚠</span>
      </div>
      <span className="text-sm text-text-primary tracking-wide font-light">{flag}</span>
    </div>
  );
}

function RiskExplanation({ flags }) {
  const explanations = [];
  if (flags?.length) {
    flags.forEach(f => {
      const fl = f.toLowerCase();
      if (fl.includes('typing')) explanations.push('Typing cadence deviated from established baseline.');
      else if (fl.includes('amount')) explanations.push('Transaction volume exceeded historical averages.');
      else if (fl.includes('device') || fl.includes('new device')) explanations.push('Unrecognized device fingerprint detected.');
      else if (fl.includes('vpn')) explanations.push('Network masking or VPN usage identified.');
      else if (fl.includes('hour') || fl.includes('time')) explanations.push('Activity outside standard behavioral windows.');
      else if (fl.includes('payee') || fl.includes('new payee')) explanations.push('First-time transfer to this recipient.');
      else if (fl.includes('paste') || fl.includes('copy')) explanations.push('Clipboard manipulation detected in input fields.');
      else if (fl.includes('country') || fl.includes('travel')) explanations.push('Geographic location anomaly identified.');
      else if (fl.includes('scam') || fl.includes('blocklist')) explanations.push('Recipient flagged by decentralized risk network.');
      else explanations.push(f);
    });
  }
  if (explanations.length === 0) return null;
  const unique = [...new Set(explanations)];
  return (
    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4, ...slowTransition }}
      className="w-full bg-dark-bg border border-dark-border rounded-xl p-5 mb-5 relative z-10 shadow-lg">
      <h3 className="text-sm font-normal text-text-secondary mb-4 tracking-wide uppercase">AI Insights</h3>
      <div className="space-y-3">
        {unique.slice(0, 4).map((e, i) => (
          <p key={i} className="text-sm text-text-primary font-light leading-relaxed flex gap-3">
            <span className="text-primary mt-1 text-[10px]">❖</span> {e}
          </p>
        ))}
      </div>
    </motion.div>
  );
}

function TransactionReceipt({ form, action, risk_score, txnId }) {
  const ts = new Date();
  const statusColor = action === 'allow' ? 'text-success' : action === 'review' ? 'text-warning' : 'text-danger';
  
  return (
    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5, ...slowTransition }}
      className="w-full bg-dark-surface border border-dark-border rounded-xl p-6 mb-6 relative z-10 shadow-lg">
      <div className="flex items-center justify-between mb-5 pb-4 border-b border-dark-border">
        <h3 className="text-sm font-normal text-text-primary tracking-wide">Transaction Details</h3>
        <span className={`text-[11px] font-semibold uppercase tracking-widest ${statusColor}`}>{action}</span>
      </div>
      <div className="space-y-4">
        {[
          { label: 'Recipient', value: form?.payee_upi || '—' },
          { label: 'Amount', value: `₹${parseFloat(form?.amount || 0).toLocaleString('en-IN')}` },
          { label: 'Risk Score', value: `${Math.round(risk_score)}/100` },
          { label: 'Ref Num', value: txnId },
          { label: 'Timestamp', value: ts.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) },
        ].map(r => (
          <div key={r.label} className="flex justify-between items-center">
            <span className="text-xs text-text-muted font-medium">{r.label}</span>
            <span className="text-sm text-text-primary font-light text-right max-w-[60%] truncate">{r.value}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function ActivationModal({ onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-dark-bg/80 backdrop-blur-md z-50 flex items-center justify-center p-6"
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0 }} transition={slowTransition}
        className="bg-dark-card border border-primary/30 rounded-2xl p-8 text-center max-w-sm w-full relative overflow-hidden shadow-2xl"
      >
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-48 bg-primary/20 rounded-full blur-[80px]" />
        
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 relative z-10 border border-primary/20">
            <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-primary" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        </div>

        <h2 className="text-text-primary text-xl font-normal tracking-tight mb-2 relative z-10">AI Model Active</h2>
        <p className="text-primary text-xs tracking-widest uppercase font-semibold mb-6 relative z-10">Baseline Established</p>
        
        <p className="text-text-secondary text-sm font-light leading-relaxed mb-8 relative z-10">
          IsolationForest algorithms are now monitoring your transactions. Each payment is dynamically scored against your behavioral profile in <span className="text-text-primary font-medium">&lt;50ms</span>.
        </p>

        <button onClick={onClose} className="w-full py-4 bg-primary text-dark-bg text-sm font-semibold rounded-xl hover:bg-primary-dark transition-colors relative z-10">
          Continue
        </button>
      </motion.div>
    </motion.div>
  );
}

export default function ResultScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { result, form } = location.state || {};
  const [showActivation, setShowActivation] = useState(false);
  const [reportState, setReportState] = useState('idle');
  const [reportTotal, setReportTotal] = useState(0);

  const handleReport = async () => {
    if (reportState !== 'idle') return;
    setReportState('loading');
    try {
      const userId = parseInt(localStorage.getItem('userId'));
      const r = await api.reportPayee({
        user_id: userId,
        payee_upi: form?.payee_upi,
        reason: 'Reported from blocked transaction',
      });
      setReportTotal(r.total_reports || 1);
      setReportState('done');
    } catch {
      setReportState('idle');
    }
  };

  useEffect(() => {
    if (result?.just_trained) {
      const t = setTimeout(() => setShowActivation(true), 1500);
      return () => clearTimeout(t);
    }
  }, [result]);

  useEffect(() => {
    if (!result) return;
    if (result.action === 'allow') {
      playSuccess();
      setTimeout(() => {
        confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 }, colors: ['#C5A059', '#10B981', '#ffffff'] });
      }, 500);
    } else {
      playFailed();
    }
  }, [result]);

  useEffect(() => {
    if (result?.balance != null) localStorage.setItem('balance', result.balance);
  }, [result]);

  if (!result) {
    return (<div className="h-screen bg-dark-bg flex items-center justify-center"><p className="text-text-muted">Analyzing...</p></div>);
  }

  const { action, risk_score, layer_scores, flags, mode, txn_count } = result;
  const txnId = `TXN${Date.now().toString().slice(-8)}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

  const activationOverlay = (
    <AnimatePresence>
      {showActivation && <ActivationModal onClose={() => setShowActivation(false)} />}
    </AnimatePresence>
  );

  if (action === 'allow') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-dark-bg flex flex-col items-center px-6 py-12 relative overflow-y-auto">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-success/5 rounded-full blur-[120px] pointer-events-none" />
        
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={slowTransition}
          className="w-24 h-24 bg-success/10 border border-success/30 rounded-full flex items-center justify-center mb-8 relative z-10 shadow-[0_0_40px_rgba(16,185,129,0.15)]">
          <motion.svg width="40" height="40" viewBox="0 0 24 24" fill="none">
            <motion.path d="M5 13l4 4L19 7" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: 0.3 }} />
          </motion.svg>
        </motion.div>

        <motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay, ...slowTransition }}
          className="text-4xl font-light text-text-primary mb-2 relative z-10 tracking-tight text-center">
          ₹{parseFloat(form?.amount || 0).toLocaleString('en-IN')}
        </motion.h1>
        
        <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 2, ...slowTransition }}
          className="text-text-secondary text-sm mb-10 relative z-10 font-light text-center">Paid securely to <span className="text-text-primary">{form?.payee_upi}</span></motion.p>
        
        {mode === 'learning' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: staggerDelay * 3, ...slowTransition }}
            className="w-full bg-primary/10 border border-primary/20 rounded-xl px-5 py-3 mb-6 relative z-10 text-center">
            <span className="text-primary text-xs font-medium tracking-wide uppercase">Learning Mode ({txn_count}/15)</span>
          </motion.div>
        )}

        <TransactionReceipt form={form} action={action} risk_score={risk_score} txnId={txnId} />
        {flags?.length > 0 && <RiskExplanation flags={flags} />}

        <div className="w-full mt-auto pt-6 space-y-4 relative z-10">
          <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate('/home')}
            className="w-full py-5 bg-gradient-to-r from-[#C5A059] to-[#A68340] rounded-xl text-dark-bg font-semibold text-base shadow-lg transition-all hover:shadow-xl">
            Done
          </motion.button>
        </div>
        
        {activationOverlay}
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-dark-bg flex flex-col items-center px-6 py-12 relative overflow-y-auto">
      <div className={`absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] ${action === 'review' ? 'bg-warning/5' : 'bg-danger/5'} rounded-full blur-[120px] pointer-events-none`} />
      
      <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={slowTransition}
        className={`w-24 h-24 border rounded-full flex items-center justify-center mb-6 relative z-10 ${action === 'review' ? 'bg-warning/10 border-warning/30 shadow-[0_0_40px_rgba(245,158,11,0.15)]' : 'bg-danger/10 border-danger/30 shadow-[0_0_40px_rgba(239,68,68,0.15)]'}`}>
        <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke={action === 'review' ? '#F59E0B' : '#EF4444'} strokeWidth="1.5">
          {action === 'review' ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          )}
        </svg>
      </motion.div>

      <motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay, ...slowTransition }}
        className="text-2xl font-normal text-text-primary mb-2 relative z-10 tracking-tight text-center">
        {action === 'review' ? 'Verification Required' : 'Transaction Blocked'}
      </motion.h1>
      
      <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 2, ...slowTransition }}
        className="text-text-secondary text-sm mb-6 relative z-10 font-light text-center">
        {action === 'review' ? 'Behavioral anomalies detected.' : 'High risk signals identified by AI.'}
      </motion.p>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: staggerDelay * 3, ...slowTransition }} className="relative z-10 w-full mb-6">
        <RiskGauge score={risk_score} />
      </motion.div>

      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 4, ...slowTransition }}
        className="w-full bg-dark-bg border border-dark-border rounded-xl p-5 mb-5 relative z-10">
        <h3 className="text-sm font-normal text-text-secondary mb-4 tracking-wide uppercase">Risk Breakdown</h3>
        {Object.entries(layer_scores || {}).map(([key, val]) => (
          <div key={key} className="flex items-center justify-between py-3 border-b border-dark-border last:border-0">
            <span className="text-sm text-text-primary capitalize font-light">{key}</span>
            <div className="flex items-center gap-3">
              <div className="w-20 h-1.5 bg-dark-surface rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${val}%` }} transition={{ duration: 1, ease: "easeOut" }}
                  className={`h-full rounded-full ${val < 40 ? 'bg-success' : val < 70 ? 'bg-warning' : 'bg-danger'}`} />
              </div>
              <span className="text-xs font-medium text-text-primary w-6 text-right leading-none">{Math.round(val)}</span>
            </div>
          </div>
        ))}
      </motion.div>

      <RiskExplanation flags={flags} />
      <TransactionReceipt form={form} action={action} risk_score={risk_score} txnId={txnId} />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: staggerDelay * 5, ...slowTransition }} className="w-full mt-6 space-y-4 relative z-10">
        {reportState === 'done' ? (
          <div className="w-full py-4 bg-success/10 border border-success/20 rounded-xl text-center">
            <p className="text-success font-medium text-sm">Added to blocklist</p>
          </div>
        ) : (
          <button
            onClick={handleReport}
            disabled={reportState === 'loading'}
            className="w-full py-4 bg-dark-surface border border-danger/20 rounded-xl text-danger font-normal text-sm disabled:opacity-60 transition-colors hover:bg-danger/10"
          >
            {reportState === 'loading' ? 'Reporting...' : 'Report UPI ID'}
          </button>
        )}
        
        {action === 'review' ? (
          <button onClick={() => navigate('/home')} className="w-full py-5 bg-gradient-to-r from-warning to-yellow-600 rounded-xl text-dark-bg font-semibold text-base shadow-lg">
            Verify Identity
          </button>
        ) : (
          <button onClick={() => navigate('/home')} className="w-full py-5 bg-dark-surface border border-dark-border rounded-xl text-text-primary font-medium text-base hover:bg-dark-border transition-colors">
            Return Home
          </button>
        )}
      </motion.div>
      
      {activationOverlay}
    </motion.div>
  );
}
