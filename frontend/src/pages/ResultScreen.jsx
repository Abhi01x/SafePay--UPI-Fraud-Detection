import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { api } from '../utils/api';
import { playSuccess, playFailed } from '../utils/sounds';
import confetti from 'canvas-confetti';

function RiskGauge({ score }) {
  const rotation = (score / 100) * 180 - 90;
  const color = score < 40 ? '#3CB371' : score < 70 ? '#D4A24E' : '#D94F4F';
  return (
    <div className="relative w-48 h-28 mx-auto mb-6">
      <svg viewBox="0 0 200 110" className="w-full">
        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#1F1F1F" strokeWidth="10" strokeLinecap="round" />
        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${(score / 100) * 251} 251`} className="transition-all duration-1000" style={{ filter: `drop-shadow(0 0 6px ${color}40)` }} />
        <motion.line x1="100" y1="100" x2="100" y2="30" stroke={color} strokeWidth="2" strokeLinecap="round"
          initial={{ rotate: -90 }} animate={{ rotate: rotation }} transition={{ duration: 1.2, type: 'spring' }}
          style={{ transformOrigin: '100px 100px' }} />
        <circle cx="100" cy="100" r="4" fill={color} />
      </svg>
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center">
        <span className="text-2xl font-bold" style={{ color }}>{Math.round(score)}</span>
        <span className="text-text-muted text-xs">/100</span>
      </div>
    </div>
  );
}

function FlagRow({ flag }) {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-white/[0.04] last:border-0">
      <div className="w-1 h-1 rounded-full bg-danger mt-1.5 flex-shrink-0" />
      <span className="text-xs text-text-secondary leading-relaxed">{flag}</span>
    </div>
  );
}

function RiskExplanation({ flags, risk_score, layer_scores }) {
  const explanations = [];
  if (flags?.length) {
    flags.forEach(f => {
      const fl = f.toLowerCase();
      if (fl.includes('typing')) explanations.push('Your typing speed was unusual compared to your baseline');
      else if (fl.includes('amount')) explanations.push('The transaction amount is significantly different from your average');
      else if (fl.includes('device') || fl.includes('new device')) explanations.push('A new or unrecognized device was used');
      else if (fl.includes('vpn')) explanations.push('A VPN or proxy connection was detected');
      else if (fl.includes('hour') || fl.includes('time')) explanations.push('Transaction was made outside your usual active hours');
      else if (fl.includes('payee') || fl.includes('new payee')) explanations.push('Sending money to a payee you\'ve never transacted with before');
      else if (fl.includes('paste') || fl.includes('copy')) explanations.push('Copy-paste behavior detected in the form');
      else if (fl.includes('country') || fl.includes('travel')) explanations.push('Transaction originated from an unusual location');
      else if (fl.includes('scam') || fl.includes('blocklist')) explanations.push('The payee UPI has been reported as suspicious by other users');
      else explanations.push(f);
    });
  }
  if (explanations.length === 0) return null;
  const unique = [...new Set(explanations)];
  return (
    <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8, duration: 0.5 }}
      className="w-full bg-dark-card border border-white/[0.06] rounded-card p-5 mb-4 relative z-10">
      <p className="text-[11px] text-text-muted font-medium uppercase tracking-wide-premium mb-3">Why this score</p>
      <div className="space-y-2">
        {unique.slice(0, 4).map((e, i) => (
          <p key={i} className="text-xs text-text-secondary leading-relaxed flex items-start gap-2">
            <span className="text-primary mt-0.5">·</span> {e}
          </p>
        ))}
      </div>
    </motion.div>
  );
}

function TransactionReceipt({ form, action, risk_score, txnId }) {
  const ts = new Date();
  return (
    <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.9, duration: 0.5 }}
      className="w-full bg-dark-card border border-white/[0.06] rounded-card p-5 mb-4 relative z-10">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[11px] text-text-muted font-medium uppercase tracking-wide-premium">Receipt</p>
        <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${
          action === 'allow' ? 'border-success/20 text-success' : action === 'review' ? 'border-warning/20 text-warning' : 'border-danger/20 text-danger'
        }`}>{action?.toUpperCase()}</span>
      </div>
      <div className="space-y-3">
        {[
          { label: 'To', value: form?.payee_upi || '—' },
          { label: 'Amount', value: `₹${parseFloat(form?.amount || 0).toLocaleString('en-IN')}` },
          { label: 'Safety Score', value: `${Math.round(100 - risk_score)}/100` },
          { label: 'Txn ID', value: txnId },
          { label: 'Time', value: ts.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) },
        ].map(r => (
          <div key={r.label} className="flex justify-between items-center">
            <span className="text-[11px] text-text-muted">{r.label}</span>
            <span className="text-[11px] text-text-primary font-medium text-right max-w-[60%] truncate">{r.value}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function ActivationModal({ onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-8"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        className="bg-dark-card border border-white/[0.06] rounded-3xl p-8 text-center max-w-sm w-full relative overflow-hidden"
      >
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-48 h-48 bg-success/10 rounded-full blur-3xl" />
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="relative w-16 h-16 border border-success/20 bg-success/10 rounded-2xl mx-auto mb-5 flex items-center justify-center"
        >
          <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="#3CB371" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L3 7v6c0 5.25 3.75 10.15 9 11.25C17.25 23.15 21 18.25 21 13V7l-9-5z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
          </svg>
        </motion.div>
        <motion.h2 initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}
          className="text-text-primary text-lg font-bold mb-2 relative tracking-premium">AI Model Activated</motion.h2>
        <motion.p initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}
          className="text-success text-sm font-medium mb-3 relative">Trained on 15 transactions</motion.p>
        <motion.p initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}
          className="text-text-muted text-xs leading-relaxed mb-6 relative">
          IsolationForest is now live. Every payment is scored in <span className="text-text-primary font-medium">&lt;50ms</span> against your behavioral baseline.
        </motion.p>
        <motion.button
          initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}
          whileTap={{ scale: 0.98 }}
          onClick={onClose}
          className="w-full py-3.5 bg-primary text-dark-bg text-sm font-semibold rounded-btn relative tracking-premium"
        >
          Continue
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

export default function ResultScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { result, form } = location.state || {};
  const [showActivation, setShowActivation] = useState(false);
  const [reportState, setReportState] = useState('idle');   // idle | loading | done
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
      const t = setTimeout(() => setShowActivation(true), 1400);
      return () => clearTimeout(t);
    }
  }, [result]);

  useEffect(() => {
    if (!result) return;
    if (result.action === 'allow') {
      playSuccess();
      setTimeout(() => {
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 }, colors: ['#3CB371', '#C9A96E', '#D4BC8A', '#EAEAEA'] });
      }, 500);
      setTimeout(() => {
        confetti({ particleCount: 30, spread: 90, origin: { y: 0.5, x: 0.3 }, colors: ['#3CB371', '#C9A96E'] });
        confetti({ particleCount: 30, spread: 90, origin: { y: 0.5, x: 0.7 }, colors: ['#D4BC8A', '#EAEAEA'] });
      }, 1000);
    } else {
      playFailed();
    }
  }, [result]);

  // Store updated balance
  useEffect(() => {
    if (result?.balance != null) localStorage.setItem('balance', result.balance);
  }, [result]);

  if (!result) {
    return (<div className="h-screen bg-dark-bg flex items-center justify-center"><p className="text-text-muted">No result data</p></div>);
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
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}
        className="min-h-screen bg-dark-bg flex flex-col items-center justify-center px-8 relative overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-72 h-72 bg-success/5 rounded-full blur-[140px]" />
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 180, delay: 0.3 }}
          className="w-20 h-20 border border-success/20 bg-success/10 rounded-3xl flex items-center justify-center mb-8 relative z-10">
          <motion.svg width="36" height="36" viewBox="0 0 24 24" fill="none">
            <motion.path d="M5 13l4 4L19 7" stroke="#3CB371" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.6 }} />
          </motion.svg>
        </motion.div>
        <motion.h1 initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5, duration: 0.5 }}
          className="text-[28px] font-bold text-text-primary mb-2 relative z-10 tracking-premium">
          ₹{parseFloat(form?.amount || 0).toLocaleString('en-IN')}
        </motion.h1>
        <motion.p initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}
          className="text-text-secondary text-sm mb-8 relative z-10">Sent to <span className="text-primary font-medium">{form?.payee_upi}</span></motion.p>
        <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }}
          className="border border-success/15 bg-success/6 rounded-2xl px-5 py-2.5 mb-5 relative z-10">
          <span className="text-success font-semibold text-sm">Safety Score: {Math.round(100 - risk_score)}/100</span>
        </motion.div>
        {mode === 'learning' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
            className="border border-primary/15 bg-primary/6 rounded-2xl px-4 py-2 mb-5 relative z-10">
            <span className="text-primary text-xs font-medium tracking-premium">Learning — {txn_count}/15 transactions</span>
          </motion.div>
        )}
        <TransactionReceipt form={form} action={action} risk_score={risk_score} txnId={txnId} />
        {flags?.length > 0 && <RiskExplanation flags={flags} risk_score={risk_score} layer_scores={layer_scores} />}
        <div className="w-full space-y-3 relative z-10">
          {reportState === 'done' ? (
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="w-full py-4 border border-success/15 bg-success/6 rounded-btn text-center">
              <p className="text-success font-semibold text-sm">Added to scammer blocklist</p>
              <p className="text-text-muted text-[11px] mt-0.5">{reportTotal} report{reportTotal === 1 ? '' : 's'}</p>
            </motion.div>
          ) : (
            <motion.button whileTap={{ scale: 0.98 }} onClick={handleReport} disabled={reportState === 'loading'}
              className="w-full py-3 border border-danger/15 bg-danger/6 rounded-btn text-danger font-semibold text-sm disabled:opacity-60">
              {reportState === 'loading' ? 'Reporting…' : 'Report this UPI'}
            </motion.button>
          )}
          <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate('/home')}
            className="w-full py-4 bg-primary rounded-btn text-dark-bg font-semibold text-sm tracking-premium">Done</motion.button>
        </div>
        {activationOverlay}
      </motion.div>
    );
  }

  if (action === 'review') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}
        className="min-h-screen bg-dark-bg flex flex-col items-center px-8 pt-16 pb-8 relative overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-64 h-64 bg-warning/4 rounded-full blur-[140px]" />
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 180 }}
          className="w-20 h-20 border border-warning/20 bg-warning/10 rounded-3xl flex items-center justify-center mb-8 relative z-10">
          <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="#D4A24E" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </motion.div>
        <h1 className="text-xl font-bold text-text-primary mb-2 relative z-10 tracking-premium">Verification Required</h1>
        <p className="text-text-secondary text-sm text-center mb-6 relative z-10">Unusual patterns detected</p>
        <div className="relative z-10 w-full"><RiskGauge score={risk_score} /></div>
        <div className="w-full bg-dark-card border border-white/[0.06] rounded-card p-5 mb-4 relative z-10">
          <p className="text-[11px] text-text-muted font-medium uppercase tracking-wide-premium mb-3">Triggered Signals</p>
          {flags.map((f, i) => <FlagRow key={i} flag={f} />)}
          {flags.length === 0 && <p className="text-text-muted text-xs">Minor deviations detected</p>}
        </div>
        <RiskExplanation flags={flags} risk_score={risk_score} layer_scores={layer_scores} />
        <TransactionReceipt form={form} action={action} risk_score={risk_score} txnId={txnId} />
        <div className="w-full space-y-3 relative z-10">
          {reportState === 'done' ? (
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="w-full py-4 border border-success/15 bg-success/6 rounded-btn text-center">
              <p className="text-success font-semibold text-sm">Added to scammer blocklist</p>
            </motion.div>
          ) : (
            <motion.button whileTap={{ scale: 0.98 }} onClick={handleReport} disabled={reportState === 'loading'}
              className="w-full py-3 border border-danger/15 bg-danger/6 rounded-btn text-danger font-semibold text-sm disabled:opacity-60">
              {reportState === 'loading' ? 'Reporting…' : 'Report this UPI'}
            </motion.button>
          )}
          <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate('/home')}
            className="w-full py-4 bg-primary rounded-btn text-dark-bg font-semibold text-sm tracking-premium">Verify Identity</motion.button>
          <button onClick={() => navigate('/home')}
            className="w-full py-4 bg-dark-card border border-white/[0.06] rounded-btn text-text-secondary font-medium text-sm">Cancel</button>
        </div>
        {activationOverlay}
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}
      className="min-h-screen bg-dark-bg flex flex-col items-center px-8 pt-14 pb-8 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-64 h-64 bg-danger/4 rounded-full blur-[140px]" />
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 180 }}
        className="w-20 h-20 border border-danger/20 bg-danger/10 rounded-3xl flex items-center justify-center mb-8 relative z-10">
        <motion.svg width="32" height="32" viewBox="0 0 24 24" fill="none">
          <motion.path d="M6 18L18 6M6 6l12 12" stroke="#D94F4F" strokeWidth="2" strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.3 }} />
        </motion.svg>
      </motion.div>
      <h1 className="text-xl font-bold text-text-primary mb-2 relative z-10 tracking-premium">Transaction Blocked</h1>
      <p className="text-text-secondary text-sm text-center mb-6 relative z-10">Unusual activity detected</p>
      <div className="relative z-10 w-full"><RiskGauge score={risk_score} /></div>
      <div className="w-full bg-dark-card border border-white/[0.06] rounded-card p-5 mb-4 relative z-10">
        <p className="text-[11px] text-text-muted font-medium uppercase tracking-wide-premium mb-3">Risk Breakdown</p>
        {Object.entries(layer_scores || {}).map(([key, val]) => (
          <div key={key} className="flex items-center justify-between py-3 border-b border-white/[0.04] last:border-0">
            <span className="text-xs text-text-secondary capitalize tracking-premium">{key}</span>
            <div className="flex items-center gap-2.5">
              <div className="w-20 h-1.5 bg-dark-surface rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${val}%` }} transition={{ duration: 1 }}
                  className={`h-full rounded-full ${val < 30 ? 'bg-success' : val < 60 ? 'bg-warning' : 'bg-danger'}`} />
              </div>
              <span className="text-xs font-semibold text-text-primary w-7 text-right">{Math.round(val)}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="w-full bg-dark-card border border-white/[0.06] rounded-card p-5 mb-4 relative z-10">
        <p className="text-[11px] text-text-muted font-medium uppercase tracking-wide-premium mb-3">Detected Anomalies</p>
        {(flags || []).map((f, i) => <FlagRow key={i} flag={f} />)}
      </div>
      <RiskExplanation flags={flags} risk_score={risk_score} layer_scores={layer_scores} />
      <TransactionReceipt form={form} action={action} risk_score={risk_score} txnId={txnId} />
      <div className="w-full space-y-3 mt-auto relative z-10">
        {reportState === 'done' ? (
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="w-full py-4 border border-success/15 bg-success/6 rounded-btn text-center">
            <p className="text-success font-semibold text-sm">Added to scammer blocklist</p>
          </motion.div>
        ) : (
          <motion.button whileTap={{ scale: 0.98 }} onClick={handleReport} disabled={reportState === 'loading'}
            className="w-full py-4 bg-danger/10 border border-danger/15 rounded-btn text-danger font-semibold text-sm disabled:opacity-60">
            {reportState === 'loading' ? 'Reporting…' : 'Report as Scammer'}
          </motion.button>
        )}
        <button onClick={() => navigate('/home')}
          className="w-full py-4 bg-dark-card border border-white/[0.06] rounded-btn text-text-secondary font-medium text-sm">Go Back</button>
      </div>
      {activationOverlay}
    </motion.div>
  );
}
