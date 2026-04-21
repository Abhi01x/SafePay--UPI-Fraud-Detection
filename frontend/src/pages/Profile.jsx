import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import BottomNav from '../components/BottomNav';
import TransactionCard from '../components/TransactionCard';
import { useTheme } from '../context/ThemeContext';

const slowTransition = { duration: 0.8, ease: [0.16, 1, 0.3, 1] };
const staggerDelay = 0.1;

export default function Profile() {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');
  const [profile, setProfile] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loadingSim, setLoadingSim] = useState('');
  const { theme, toggleTheme } = useTheme();
  useEffect(() => {
    if (!userId) { navigate('/login'); return; }
    api.getProfile(userId).then(setProfile).catch(() => {});
    api.getTransactions(userId).then(setTransactions).catch(() => {});
  }, [userId, navigate]);

  const handleSimulate = async (scenario) => {
    setLoadingSim(scenario);
    try {
      const data = await api.simulate(parseInt(userId), scenario);
      navigate('/send', { state: { prefill: data } });
    } catch { alert('Simulation failed'); }
    setLoadingSim('');
  };

  const handleLogout = () => { localStorage.clear(); navigate('/login'); };

  if (!profile) {
    return (<div className="h-screen bg-dark-bg flex items-center justify-center"><div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" /></div>);
  }

  const initials = profile.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const stats = [
    { label: 'Avg Typing', value: `${Math.round(profile.avg_typing_speed)}ms` },
    { label: 'Active Hours', value: `${profile.usual_hour_start}–${profile.usual_hour_end}h` },
    { label: 'Avg Volume', value: `₹${profile.avg_amount?.toLocaleString('en-IN')}` },
    { label: 'Network', value: profile.known_payees?.length || 0 },
    { label: 'Transactions', value: profile.txn_count },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-dark-bg pb-28 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Header / Profile Card */}
      <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={slowTransition} className="px-6 pt-16 pb-6 relative z-10">
        <div className="flex items-center gap-5">
          <div className="w-[72px] h-[72px] bg-dark-surface border border-dark-border rounded-xl flex items-center justify-center text-text-primary text-xl font-light tracking-widest shadow-xl">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-text-primary text-xl font-normal tracking-tight truncate">{profile.name}</h1>
            <p className="text-primary text-sm font-light mt-0.5 truncate">{profile.upi_id}</p>
            <p className="text-text-muted text-xs font-light mt-1 truncate">{profile.email}</p>
          </div>
          <div className={`px-2.5 py-1.5 rounded-full text-[10px] uppercase tracking-widest font-medium border ${
            profile.model_trained ? 'bg-success/5 text-success border-success/20' : 'bg-primary/5 text-primary border-primary/20'
          }`}>
            {profile.model_trained ? 'Active' : `${profile.txn_count}/15`}
          </div>
        </div>
      </motion.div>

      {/* Learning Mode Banner — shown until model is trained */}
      {!profile.model_trained && (
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay, ...slowTransition }} className="px-6 mb-6 relative z-10">
          <div className="bg-dark-surface border border-primary/30 rounded-xl p-6 relative overflow-hidden shadow-lg">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-[60px]" />
            <div className="relative">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-lg">🧠</span>
                <h3 className="text-text-primary text-sm font-normal tracking-wide uppercase">Establishing Baseline</h3>
                <span className="ml-auto text-[10px] text-primary font-medium tracking-widest uppercase bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
                  {profile.txn_count}/15
                </span>
              </div>
              <p className="text-text-muted text-[11px] mb-5 font-light leading-relaxed">
                The AI is silently analyzing your behavior architecture. After <span className="text-text-primary font-medium">{15 - profile.txn_count} more</span> natural transactions, IsolationForest will active to protect you.
              </p>

              {/* Progress bar */}
              <div className="h-1.5 bg-dark-bg/80 rounded-full overflow-hidden mb-5 border border-dark-border">
                <motion.div
                  className="h-full bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (profile.txn_count / 15) * 100)}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                />
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/send')}
                className="w-full py-3 bg-dark-bg border border-dark-border text-text-primary text-xs font-normal tracking-widest uppercase rounded-xl flex items-center justify-center gap-2 hover:bg-dark-border/50 transition-colors shadow-md"
              >
                Perform Transaction
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Behavioral Baseline Grid */}
      <div className="px-6 mb-6 relative z-10">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 2, ...slowTransition }}
          className="bg-dark-surface border border-dark-border rounded-xl p-6 shadow-lg">
          <h3 className="text-xs font-normal tracking-widest uppercase text-text-secondary mb-5 flex items-center gap-3">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-primary"><path strokeLinecap="round" strokeLinejoin="round" d="M12 2L3 7v6c0 5.25 3.75 10.15 9 11.25C17.25 23.15 21 18.25 21 13V7l-9-5z"/></svg>
            Biometric Profile
          </h3>
          <div className="space-y-4">
            {stats.map(s => (
              <div key={s.label} className="flex justify-between items-center">
                <span className="text-xs text-text-muted font-light">{s.label}</span>
                <span className="text-xs font-medium text-text-primary tracking-wide">{s.value}</span>
              </div>
            ))}
          </div>
          {profile.known_payees?.length > 0 && (
            <div className="mt-5 pt-4 border-t border-dark-border">
              <p className="text-[10px] tracking-widest uppercase text-text-muted mb-3 font-medium">Trusted Entities</p>
              <div className="flex flex-wrap gap-2.5">
                {profile.known_payees.map((p, i) => (
                  <span key={i} className="text-[10px] bg-dark-bg border border-dark-border text-text-secondary px-3 py-1.5 rounded-lg font-light tracking-wider">{p}</span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Model Info */}
      <div className="px-6 mb-6 relative z-10">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 3, ...slowTransition }} className="bg-dark-surface border border-dark-border rounded-xl p-6 shadow-lg">
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-xs font-normal tracking-widest uppercase text-text-secondary mb-1 flex items-center gap-3">
               IsolationForest ML
            </h3>
            <span className="text-[9px] text-text-muted font-medium tracking-widest uppercase bg-dark-bg border border-dark-border px-2 py-0.5 rounded-full">scikit-learn</span>
          </div>
          <p className="text-text-muted text-[11px] mb-5 font-light leading-relaxed">
            Unsupervised tree-based anomaly detector. Enterprise-grade algorithm actively monitoring behavioral anomalies in zero-trust environments.
          </p>
          <div className="space-y-3">
            {[
              { label: 'Architecture', value: 'IsolationForest (150 trees)' },
              { label: 'Context window', value: '15+ transactions' },
              { label: 'Dimensionality', value: '7 continuous signals' },
              { label: 'Latency', value: '2ms inference bounds' },
              { label: 'Confidence', value: 'Score 0-100 → Risk mapping' },
            ].map(r => (
              <div key={r.label} className="flex items-center justify-between bg-dark-bg/60 border border-dark-border rounded-lg px-3 py-2.5">
                <span className="text-[10px] text-text-muted font-light">{r.label}</span>
                <span className="text-[10px] text-text-primary tracking-wide font-normal">{r.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Interface Preferences */}
      <div className="px-6 mb-6 relative z-10">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 4, ...slowTransition }} >
          <h3 className="text-xs font-normal tracking-widest uppercase text-text-secondary mb-4">Display</h3>
          <motion.button whileTap={{ scale: 0.95 }} onClick={toggleTheme}
            className="w-full bg-dark-surface border border-dark-border rounded-xl py-4 flex items-center justify-between px-5 shadow-lg hover:bg-dark-border/30 transition-colors">
            <span className="text-text-primary text-sm font-normal tracking-wide flex items-center gap-3">
              {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
            </span>
            <div className={`w-10 h-6 rounded-full p-1 transition-colors ${theme === 'dark' ? 'bg-primary' : 'bg-dark-border'}`}>
              <motion.div 
                layout
                className="w-4 h-4 bg-dark-bg rounded-full shadow-sm"
                animate={{ x: theme === 'dark' ? 16 : 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            </div>
          </motion.button>
        </motion.div>
      </div>

      {/* Demo Scenarios */}
      <div className="px-6 mb-6 relative z-10">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 5, ...slowTransition }} >
          <h3 className="text-xs font-normal tracking-widest uppercase text-text-secondary mb-4">Injection Tools</h3>
          <div className="grid grid-cols-2 gap-4">
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleSimulate('normal')} disabled={!!loadingSim}
              className="bg-dark-surface border border-success/30 rounded-xl py-5 px-3 flex flex-col items-center shadow-lg hover:bg-success/5 transition-colors">
              <div className="w-10 h-10 bg-success/10 rounded-full flex items-center justify-center mb-3">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#10B981" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
              </div>
              <span className="text-text-primary text-xs font-normal tracking-wide">Clean Payload</span>
              <span className="text-success text-[9px] mt-1 tracking-widest uppercase font-medium">Risk {'<'} 40</span>
            </motion.button>
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleSimulate('fraud')} disabled={!!loadingSim}
              className="bg-dark-surface border border-danger/30 rounded-xl py-5 px-3 flex flex-col items-center shadow-lg hover:bg-danger/5 transition-colors">
              <div className="w-10 h-10 bg-danger/10 rounded-full flex items-center justify-center mb-3">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#EF4444" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
              </div>
              <span className="text-text-primary text-xs font-normal tracking-wide">Threat Payload</span>
              <span className="text-danger text-[9px] mt-1 tracking-widest uppercase font-medium">Risk {'>'} 70</span>
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Transaction History */}
      <div className="px-6 relative z-10 w-full mb-8">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 6, ...slowTransition }} className="mb-4">
          <h3 className="text-xs font-normal tracking-widest uppercase text-text-secondary">Audit Log</h3>
        </motion.div>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 7, ...slowTransition }} className="bg-dark-surface border border-dark-border rounded-xl p-2 shadow-lg">
          {transactions.length === 0 ? (
            <p className="text-text-muted text-sm text-center py-6 font-light">No records found</p>
          ) : transactions.slice(0, 10).map((txn) => <TransactionCard key={txn.id} txn={txn} />)}
        </motion.div>
      </div>

      {/* Logout */}
      <div className="px-6 mb-6 relative z-10">
        <motion.button 
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 8, ...slowTransition }} 
          whileTap={{ scale: 0.98 }}
          onClick={handleLogout} 
          className="w-full py-4 bg-dark-bg border border-danger/30 rounded-xl text-danger text-xs tracking-widest uppercase font-medium hover:bg-danger/10 shadow-md transition-colors">
          Terminate Session
        </motion.button>
      </div>

      <BottomNav />
    </motion.div>
  );
}
