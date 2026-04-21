import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import BottomNav from '../components/BottomNav';
import TransactionCard from '../components/TransactionCard';

export default function Profile() {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');
  const [profile, setProfile] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loadingSim, setLoadingSim] = useState('');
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
    { label: 'Avg Amount', value: `₹${profile.avg_amount?.toLocaleString('en-IN')}` },
    { label: 'Known Payees', value: profile.known_payees?.length || 0 },
    { label: 'Transactions', value: profile.txn_count },
  ];

  return (
    <div className="min-h-screen bg-dark-bg pb-28 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-primary/3 rounded-full blur-[160px] -translate-y-1/2" />

      {/* Header / Profile Card */}
      <div className="px-8 pt-16 pb-6 relative z-10">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-dark-card border border-white/[0.06] rounded-2xl flex items-center justify-center text-primary text-lg font-bold">
            {initials}
          </div>
          <div className="flex-1">
            <h1 className="text-text-primary text-lg font-bold tracking-premium">{profile.name}</h1>
            <p className="text-primary text-sm font-medium">{profile.upi_id}</p>
            <p className="text-text-muted text-xs mt-0.5">{profile.email}</p>
          </div>
          <div className={`px-3 py-1.5 rounded-full text-[10px] font-semibold border ${
            profile.model_trained ? 'border-success/20 text-success' : 'border-primary/20 text-primary'
          }`}>
            {profile.model_trained ? 'AI Active' : `${profile.txn_count}/15`}
          </div>
        </div>
      </div>

      {/* Learning Mode Banner */}
      {!profile.model_trained && (
        <div className="px-8 mb-6 relative z-10">
          <motion.div initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}
            className="bg-dark-card border border-white/[0.06] rounded-card p-6 relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-40 h-40 bg-primary/5 rounded-full blur-3xl" />
            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[11px] text-text-muted font-medium uppercase tracking-wide-premium">Learning Mode</p>
                <span className="text-[10px] text-primary font-semibold border border-primary/20 px-2 py-0.5 rounded-full">
                  {profile.txn_count}/15
                </span>
              </div>
              <p className="text-text-secondary text-xs mb-5 leading-relaxed">
                Training on <span className="text-text-primary font-medium">your</span> patterns — typing, timing, payees, amounts.
                <span className="text-primary font-medium"> {15 - profile.txn_count} more</span> to activate IsolationForest.
              </p>

              <div className="h-1.5 bg-dark-surface rounded-full overflow-hidden mb-5">
                <motion.div
                  className="h-full bg-primary rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (profile.txn_count / 15) * 100)}%` }}
                  transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                />
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/send')}
                className="w-full py-3.5 bg-primary text-dark-bg text-xs font-semibold rounded-btn tracking-premium"
              >
                Make a Transaction
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Behavioral Baseline */}
      <div className="px-8 mb-6 relative z-10">
        <motion.div initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}
          className="bg-dark-card border border-white/[0.06] rounded-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C9A96E" strokeWidth="1.5"><path d="M12 2L3 7v6c0 5.25 3.75 10.15 9 11.25C17.25 23.15 21 18.25 21 13V7l-9-5z"/></svg>
            <p className="text-[11px] text-text-muted font-medium uppercase tracking-wide-premium">Behavioral Fingerprint</p>
          </div>
          <div className="space-y-3.5">
            {stats.map(s => (
              <div key={s.label} className="flex justify-between items-center">
                <span className="text-xs text-text-muted">{s.label}</span>
                <span className="text-xs font-semibold text-text-primary">{s.value}</span>
              </div>
            ))}
          </div>
          {profile.known_payees?.length > 0 && (
            <div className="mt-5 pt-4 border-t border-white/[0.04]">
              <p className="text-[11px] text-text-muted font-medium uppercase tracking-wide-premium mb-3">Trusted Payees</p>
              <div className="flex flex-wrap gap-2">
                {profile.known_payees.map((p, i) => (
                  <span key={i} className="text-[10px] border border-primary/15 text-primary px-2.5 py-1 rounded-full font-medium">{p}</span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Model Info */}
      <div className="px-8 mb-6 relative z-10">
        <div className="bg-dark-card border border-white/[0.06] rounded-2xl p-5">
          <div className="flex items-start justify-between mb-3">
            <p className="text-[11px] text-text-muted font-medium uppercase tracking-wide-premium">ML Engine</p>
            <span className="text-[10px] text-primary font-medium border border-primary/15 px-2 py-0.5 rounded-full">scikit-learn</span>
          </div>
          <p className="text-text-muted text-[11px] mb-4 leading-relaxed">
            Unsupervised tree-based anomaly detector. Same algorithm used by AWS Fraud Detector and Stripe Radar.
          </p>
          <div className="space-y-2">
            {[
              { label: 'Algorithm', value: 'IsolationForest (150 trees)' },
              { label: 'Training data', value: 'Your last 15+ transactions' },
              { label: 'Features', value: '7 continuous numeric signals' },
              { label: 'Inference latency', value: '~2 ms' },
              { label: 'Output', value: 'Anomaly score 0–1 → ±15 pts' },
            ].map(r => (
              <div key={r.label} className="flex items-center justify-between bg-dark-surface rounded-xl px-3.5 py-2.5">
                <span className="text-[10px] text-text-muted">{r.label}</span>
                <span className="text-[10px] text-text-primary font-medium">{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Demo Scenarios */}
      <div className="px-8 mb-6 relative z-10">
        <p className="text-[11px] text-text-muted font-medium uppercase tracking-wide-premium mb-3">Demo Scenarios</p>
        <div className="grid grid-cols-2 gap-3">
          <motion.button whileTap={{ scale: 0.97 }} onClick={() => handleSimulate('normal')} disabled={!!loadingSim}
            className="bg-dark-card border border-white/[0.06] rounded-2xl py-4 px-3 flex flex-col items-center">
            <div className="w-8 h-8 border border-success/20 rounded-xl flex items-center justify-center mb-2.5">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#3CB371" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
            </div>
            <span className="text-success text-xs font-semibold">Normal</span>
            <span className="text-text-muted text-[9px] mt-1">Score {'<'} 40</span>
          </motion.button>
          <motion.button whileTap={{ scale: 0.97 }} onClick={() => handleSimulate('fraud')} disabled={!!loadingSim}
            className="bg-dark-card border border-white/[0.06] rounded-2xl py-4 px-3 flex flex-col items-center">
            <div className="w-8 h-8 border border-danger/20 rounded-xl flex items-center justify-center mb-2.5">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#D94F4F" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </div>
            <span className="text-danger text-xs font-semibold">Fraud</span>
            <span className="text-text-muted text-[9px] mt-1">Score {'>'} 70</span>
          </motion.button>
        </div>
      </div>

      {/* Transaction History */}
      <div className="px-8 mb-6 relative z-10">
        <p className="text-[11px] text-text-muted font-medium uppercase tracking-wide-premium mb-3">Transaction History</p>
        <div className="bg-dark-card border border-white/[0.06] rounded-card overflow-hidden">
          {transactions.length === 0 ? (
            <p className="text-text-muted text-sm text-center py-8">No transactions yet</p>
          ) : transactions.slice(0, 10).map((txn) => <TransactionCard key={txn.id} txn={txn} />)}
        </div>
      </div>

      {/* Logout */}
      <div className="px-8 relative z-10">
        <button onClick={handleLogout} className="w-full py-3.5 border border-danger/15 bg-danger/6 rounded-btn text-danger text-sm font-semibold">Logout</button>
      </div>

      <BottomNav />
    </div>
  );
}
