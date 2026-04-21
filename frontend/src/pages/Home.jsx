import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import { useTheme } from '../context/ThemeContext';
import BottomNav from '../components/BottomNav';
import TransactionCard from '../components/TransactionCard';

function AnimatedBalance({ value }) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    const from = prev.current;
    const to = value;
    if (from === to) return;
    const diff = to - from;
    const steps = 40;
    let step = 0;
    const interval = setInterval(() => {
      step++;
      const eased = 1 - Math.pow(1 - step / steps, 3);
      setDisplay(Math.round(from + diff * eased));
      if (step >= steps) { clearInterval(interval); prev.current = to; }
    }, 18);
    return () => clearInterval(interval);
  }, [value]);
  return <>{display.toLocaleString('en-IN')}</>;
}

export default function Home() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [simLoading, setSimLoading] = useState('');
  const userName = localStorage.getItem('userName') || 'User';
  const userId = localStorage.getItem('userId');

  const reload = () => {
    api.getUser(userId).then(setUser).catch(() => {
      localStorage.clear();
      navigate('/login');
    });
    api.getTransactions(userId).then(setTransactions).catch(() => {});
  };

  useEffect(() => {
    if (!userId) { navigate('/login'); return; }
    reload();
  }, [userId, navigate]);

  const handleSimulate = async (scenario) => {
    setSimLoading(scenario);
    try {
      const data = await api.simulate(parseInt(userId), scenario);
      navigate('/send', { state: { prefill: data } });
    } catch { alert('Simulation failed'); }
    setSimLoading('');
  };

  return (
    <div className="min-h-screen bg-dark-bg pb-28 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/3 rounded-full blur-[160px] -translate-y-1/2" />

      {/* Header */}
      <div className="px-8 pt-16 pb-6 flex items-center justify-between relative z-10">
        <div>
          <p className="text-text-muted text-[11px] font-medium uppercase tracking-wide-premium">Welcome back</p>
          <h1 className="text-text-primary text-xl font-bold mt-1 tracking-premium">{userName}</h1>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggleTheme}
            className="w-10 h-10 bg-dark-card border border-white/[0.06] rounded-xl flex items-center justify-center transition-all duration-300">
            {theme === 'dark' ? (
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#C9A96E" strokeWidth="1.5">
                <circle cx="12" cy="12" r="5"/><path strokeLinecap="round" d="M12 1v2m0 18v2m11-11h-2M3 12H1m16.07-7.07l-1.41 1.41M6.34 17.66l-1.41 1.41m12.73 0l-1.41-1.41M6.34 6.34L4.93 4.93"/>
              </svg>
            ) : (
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#C9A96E" strokeWidth="1.5">
                <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z"/>
              </svg>
            )}
          </button>
          <div className={`px-3 py-1.5 rounded-full text-[10px] font-semibold flex items-center gap-2 border ${
            user?.model_trained ? 'border-success/20 text-success' : 'border-primary/20 text-primary'
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${user?.model_trained ? 'bg-success' : 'bg-primary animate-pulse'}`} />
            {user?.model_trained ? 'AI Active' : `${user?.txn_count || 0}/15`}
          </div>
        </div>
      </div>

      {/* Risk Status Bar */}
      {transactions.length > 0 && (() => {
        const lastAction = transactions[0]?.action;
        const lastRisk = transactions[0]?.risk_score || 0;
        const config = lastAction === 'allow'
          ? { bg: 'bg-success/8', border: 'border-success/15', text: 'text-success', label: 'Last transaction was safe' }
          : lastAction === 'review'
          ? { bg: 'bg-warning/8', border: 'border-warning/15', text: 'text-warning', label: 'Last transaction was flagged' }
          : { bg: 'bg-danger/8', border: 'border-danger/15', text: 'text-danger', label: 'Last transaction was blocked' };
        return (
          <div className="px-8 mb-4 relative z-10">
            <div className={`${config.bg} border ${config.border} rounded-2xl px-4 py-3 flex items-center gap-3`}>
              <div className={`w-1.5 h-1.5 rounded-full ${config.text.replace('text-', 'bg-')}`} />
              <span className={`${config.text} text-[11px] font-medium flex-1`}>{config.label}</span>
              <span className="text-text-muted text-[10px]">Risk {Math.round(lastRisk)}</span>
            </div>
          </div>
        );
      })()}

      {/* Balance Card */}
      <div className="px-8 mb-6 relative z-10">
        <motion.div initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }}
          className="rounded-card p-6 relative overflow-hidden bg-dark-card border border-white/[0.06]">
          <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full -translate-y-16 translate-x-16 blur-3xl" />
          <p className="text-text-muted text-[11px] font-medium mb-2 uppercase tracking-wide-premium">Total Balance</p>
          <h2 className="text-text-primary text-[34px] font-bold tracking-tight mb-4">
            ₹<AnimatedBalance value={user?.balance != null ? Math.round(parseFloat(user.balance)) : 100000} /><span className="text-lg text-text-muted font-normal">.00</span>
          </h2>
          <div className="flex items-center gap-2 text-text-muted">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#C9A96E" strokeWidth="1.5"><path d="M12 2L3 7v6c0 5.25 3.75 10.15 9 11.25C17.25 23.15 21 18.25 21 13V7l-9-5z"/></svg>
            <span className="text-[10px] tracking-wide-premium">IsolationForest Protected</span>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div className="px-8 mb-6 relative z-10">
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Scan QR', icon: (<svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4h4v4H4V4zm12 0h4v4h-4V4zM4 16h4v4H4v-4zm12 0h4v4h-4v-4zm-6-6h4v4h-4v-4z"/></svg>), path: '/send', state: { openScanner: true } },
            { label: 'Send', icon: (<svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5m0 0l-7 7m7-7l7 7"/></svg>), path: '/send' },
            { label: 'Profile', icon: (<svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>), path: '/profile' },
          ].map((action, i) => (
            <motion.button key={action.label} initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.05 * i, duration: 0.5 }}
              whileTap={{ scale: 0.95 }} onClick={() => navigate(action.path, action.state ? { state: action.state } : undefined)}
              className="flex flex-col items-center py-4 bg-dark-card border border-white/[0.06] rounded-2xl">
              <div className="text-primary mb-2">{action.icon}</div>
              <span className="text-[10px] text-text-secondary font-medium tracking-premium">{action.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* DEMO PANEL */}
      <div className="px-8 mb-6 relative z-10">
        <motion.div initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2, duration: 0.5 }}
          className="bg-dark-card border border-white/[0.06] rounded-card p-6">
          <p className="text-[11px] text-text-muted font-medium uppercase tracking-wide-premium mb-1">Live Demo</p>
          <p className="text-text-secondary text-xs mb-5">Simulate transactions with pre-filled biometric data</p>

          <div className="grid grid-cols-2 gap-3">
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => handleSimulate('normal')} disabled={!!simLoading}
              className="bg-dark-surface border border-white/[0.04] rounded-2xl py-4 px-3 flex flex-col items-center relative overflow-hidden">
              {simLoading === 'normal' && <div className="absolute inset-0 bg-success/5 animate-pulse" />}
              <div className="w-8 h-8 border border-success/20 rounded-xl flex items-center justify-center mb-2.5">
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#3CB371" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
              </div>
              <span className="text-success text-xs font-semibold">Normal</span>
              <span className="text-text-muted text-[9px] mt-1">Natural → Allow</span>
            </motion.button>

            <motion.button whileTap={{ scale: 0.97 }} onClick={() => handleSimulate('fraud')} disabled={!!simLoading}
              className="bg-dark-surface border border-white/[0.04] rounded-2xl py-4 px-3 flex flex-col items-center relative overflow-hidden">
              {simLoading === 'fraud' && <div className="absolute inset-0 bg-danger/5 animate-pulse" />}
              <div className="w-8 h-8 border border-danger/20 rounded-xl flex items-center justify-center mb-2.5">
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#D94F4F" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
              </div>
              <span className="text-danger text-xs font-semibold">Fraud</span>
              <span className="text-text-muted text-[9px] mt-1">Bot → Block</span>
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* How it works */}
      <div className="px-8 mb-6 relative z-10">
        <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3, duration: 0.5 }}
          className="bg-dark-card border border-white/[0.06] rounded-2xl p-5">
          <p className="text-[11px] text-text-muted font-medium uppercase tracking-wide-premium mb-4">How It Works</p>
          <div className="space-y-4">
            {[
              { step: '01', title: 'Silent Collection', desc: 'Captures typing speed, mouse patterns, session duration', color: 'text-primary' },
              { step: '02', title: '4-Layer Risk Scoring', desc: 'Device + Network + Behavioral + Transaction signals', color: 'text-warning' },
              { step: '03', title: 'IsolationForest AI', desc: 'Per-user anomaly detection trained on your behavior', color: 'text-success' },
            ].map(s => (
              <div key={s.step} className="flex items-start gap-4">
                <span className={`text-[11px] font-bold ${s.color} w-5 flex-shrink-0 mt-0.5`}>{s.step}</span>
                <div>
                  <p className="text-text-primary text-xs font-semibold">{s.title}</p>
                  <p className="text-text-muted text-[10px] leading-relaxed mt-0.5">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Transactions */}
      <div className="px-8 relative z-10">
        <div className="flex items-center justify-between mb-4">
          <p className="text-[11px] text-text-muted font-medium uppercase tracking-wide-premium">Recent Activity</p>
          <button onClick={() => navigate('/dashboard')} className="text-primary text-[11px] font-medium tracking-premium">View All</button>
        </div>
        <div className="bg-dark-card border border-white/[0.06] rounded-card overflow-hidden">
          {transactions.length === 0 ? (
            <p className="text-text-muted text-sm text-center py-8">No transactions yet</p>
          ) : transactions.slice(0, 4).map((txn) => <TransactionCard key={txn.id} txn={txn} />)}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
