import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import BottomNav from '../components/BottomNav';
import TransactionCard from '../components/TransactionCard';

const slowTransition = { duration: 0.8, ease: [0.16, 1, 0.3, 1] };
const staggerDelay = 0.1;

function AnimatedBalance({ value }) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    const from = prev.current;
    const to = value;
    if (from === to) return;
    const diff = to - from;
    const steps = 30;
    let step = 0;
    const interval = setInterval(() => {
      step++;
      const progress = step / steps;
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + diff * eased));
      if (step >= steps) { clearInterval(interval); prev.current = to; }
    }, 20);
    return () => clearInterval(interval);
  }, [value]);
  return <>{display.toLocaleString('en-IN')}</>;
}

export default function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [simLoading, setSimLoading] = useState('');
  const userName = localStorage.getItem('userName') || 'User';
  const userId = localStorage.getItem('userId');

  const reload = () => {
    api.getUser(userId).then(setUser).catch((err) => {
      // User not found in DB — stale session, redirect to login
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
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-dark-bg pb-28 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Header */}
      <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={slowTransition} className="px-6 pt-16 pb-4 flex items-center justify-between relative z-10">
        <div>
          <p className="text-text-secondary text-xs font-light tracking-wide uppercase">Welcome Back</p>
          <h1 className="text-text-primary text-2xl font-normal mt-1 tracking-tight">{userName}</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className={`px-3 py-1.5 rounded-full text-[10px] font-medium tracking-widest uppercase flex items-center gap-2 border ${
            user?.model_trained ? 'bg-success/5 text-success border-success/20 shadow-[0_0_15px_rgba(20,184,166,0.1)]' : 'bg-primary/5 text-primary border-primary/20 shadow-[0_0_15px_rgba(197,160,89,0.1)]'
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${user?.model_trained ? 'bg-success' : 'bg-primary animate-pulse'}`} />
            {user?.model_trained ? 'AI Active' : `${user?.txn_count || 0}/15`}
          </div>
        </div>
      </motion.div>

      {/* Risk Status Bar */}
      {transactions.length > 0 && (() => {
        const lastRisk = transactions[0]?.risk_score || 0;
        const lastAction = transactions[0]?.action;
        const barColor = lastAction === 'allow' ? 'bg-success/10 border-success/30 text-success' : lastAction === 'review' ? 'bg-warning/10 border-warning/30 text-warning' : 'bg-danger/10 border-danger/30 text-danger';
        const label = lastAction === 'allow' ? 'Last transaction monitored & secure' : lastAction === 'review' ? 'Last transaction flagged for review' : 'Last transaction blocked by AI';
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: staggerDelay, ...slowTransition }} className="px-6 mb-5 relative z-10">
            <div className={`rounded-xl px-4 py-3 border flex items-center gap-3 ${barColor} shadow-lg`}>
              <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${lastAction === 'allow' ? 'bg-success' : lastAction === 'review' ? 'bg-warning' : 'bg-danger'}`} />
              <span className="text-[11px] font-normal tracking-wide flex-1">{label}</span>
              <span className="text-[10px] font-medium opacity-80 uppercase tracking-widest">Risk: {Math.round(lastRisk)}</span>
            </div>
          </motion.div>
        );
      })()}

      {/* Balance Card */}
      <div className="px-6 mb-6 relative z-10">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 2, ...slowTransition }}
          className="bg-dark-surface border border-dark-border rounded-xl p-6 relative overflow-hidden shadow-xl hover:border-primary/30 transition-colors duration-500">
          <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full -translate-y-10 translate-x-10 blur-[80px]" />
          <p className="text-text-secondary text-xs font-light tracking-widest uppercase mb-2">Total Power</p>
          <h2 className="text-text-primary text-[40px] font-light tracking-tight mb-4 flex items-baseline">
            <span className="text-2xl mr-1 font-normal text-text-secondary">₹</span><AnimatedBalance value={user?.balance != null ? Math.round(parseFloat(user.balance)) : 100000} /><span className="text-lg text-text-muted font-normal">.00</span>
          </h2>
          <div className="flex items-center gap-2 bg-dark-bg/50 border border-dark-border rounded-full px-3 py-1.5 w-fit backdrop-blur-sm">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-primary" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
            <span className="text-text-secondary text-[10px] font-medium tracking-wide uppercase">IsolationForest Secured</span>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div className="px-6 mb-6 relative z-10">
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Scan to Pay', icon: (<svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4h4v4H4V4zm12 0h4v4h-4V4zM4 16h4v4H4v-4zm12 0h4v4h-4v-4zm-6-6h4v4h-4v-4z"/></svg>), path: '/send', state: { openScanner: true } },
            { label: 'Transfer', icon: (<svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5m0 0l-7 7m7-7l7 7"/></svg>), path: '/send' },
            { label: 'Profile', icon: (<svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>), path: '/profile' },
          ].map((action, i) => (
            <motion.button key={action.label} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 3 + (0.1 * i), ...slowTransition }}
              whileTap={{ scale: 0.95 }} onClick={() => navigate(action.path, action.state ? { state: action.state } : undefined)} className="flex flex-col items-center">
              <div className="w-[60px] h-[60px] bg-dark-surface border border-dark-border rounded-xl flex items-center justify-center text-text-primary mb-3 shadow-lg hover:border-text-muted hover:text-white transition-all">
                {action.icon}
              </div>
              <span className="text-[10px] text-text-secondary font-medium tracking-wide uppercase">{action.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* DEMO PANEL — The hackathon killer */}
      <div className="px-6 mb-6 relative z-10">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 4, ...slowTransition }}
          className="bg-dark-surface border border-primary/30 rounded-xl p-6 shadow-[0_0_20px_rgba(197,160,89,0.05)]">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-lg">🎯</span>
            <h3 className="text-text-primary text-sm font-normal tracking-wide uppercase">Live Sandbox</h3>
          </div>
          <p className="text-text-muted text-[11px] mb-5 font-light leading-relaxed">Simulate a transaction with pre-injected behavioral biometric vectors to trigger the AI model.</p>

          <div className="grid grid-cols-2 gap-4">
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleSimulate('normal')} disabled={!!simLoading}
              className="bg-dark-bg border border-success/30 rounded-xl py-4 px-3 flex flex-col items-center relative overflow-hidden hover:bg-success/5 transition-colors">
              {simLoading === 'normal' && <div className="absolute inset-0 bg-success/10 animate-pulse" />}
              <div className="w-10 h-10 bg-success/10 rounded-full flex items-center justify-center mb-3">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#10B981" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
              </div>
              <span className="text-text-primary text-xs font-medium tracking-wide">Standard Profile</span>
              <span className="text-success text-[9px] mt-1 tracking-widest uppercase">Allow Flow</span>
            </motion.button>

            <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleSimulate('fraud')} disabled={!!simLoading}
              className="bg-dark-bg border border-danger/30 rounded-xl py-4 px-3 flex flex-col items-center relative overflow-hidden hover:bg-danger/5 transition-colors">
              {simLoading === 'fraud' && <div className="absolute inset-0 bg-danger/10 animate-pulse" />}
              <div className="w-10 h-10 bg-danger/10 rounded-full flex items-center justify-center mb-3">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#EF4444" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
              </div>
              <span className="text-text-primary text-xs font-medium tracking-wide">Threat Vector</span>
              <span className="text-danger text-[9px] mt-1 tracking-widest uppercase">Block Flow</span>
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* How it works — for judges */}
      <div className="px-6 mb-6 relative z-10">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 5, ...slowTransition }}
          className="bg-dark-bg border border-dark-border rounded-xl p-6">
          <h3 className="text-text-primary text-xs font-normal mb-5 tracking-widest uppercase">Protocol Architecture</h3>
          <div className="space-y-5">
            {[
              { step: '1', title: 'Data Telemetry', desc: 'Invisible capture of keystroke dynamics and pointer metrics.', color: 'text-text-primary', border: 'border-dark-border' },
              { step: '2', title: 'Ensemble Analysis', desc: 'Device, network, and behavior signals assessed in parallel.', color: 'text-warning', border: 'border-warning/30' },
              { step: '3', title: 'IsolationForest', desc: 'Algorithmic anomaly detection trained on individual user topologies.', color: 'text-primary', border: 'border-primary/50' },
            ].map(s => (
              <div key={s.step} className="flex items-start gap-4">
                <div className={`w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0 bg-dark-surface ${s.border}`}>
                  <span className={`text-[10px] font-medium tracking-widest ${s.color}`}>{s.step}</span>
                </div>
                <div>
                  <p className="text-text-primary text-xs font-medium tracking-wide mb-1">{s.title}</p>
                  <p className="text-text-muted text-[10px] leading-relaxed font-light">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Transactions */}
      <div className="px-6 relative z-10">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 6, ...slowTransition }} className="flex items-center justify-between mb-4">
          <h3 className="text-text-primary text-sm font-normal tracking-wide">Recent History</h3>
          <button onClick={() => navigate('/dashboard')} className="text-text-secondary text-xs hover:text-primary transition-colors tracking-widest uppercase">View All</button>
        </motion.div>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 7, ...slowTransition }} className="bg-dark-surface border border-dark-border rounded-xl p-2">
          {transactions.length === 0 ? (
            <p className="text-text-muted text-sm text-center py-8 font-light">No records found</p>
          ) : transactions.slice(0, 4).map((txn) => <TransactionCard key={txn.id} txn={txn} />)}
        </motion.div>
      </div>

      <BottomNav />
    </motion.div>
  );
}
