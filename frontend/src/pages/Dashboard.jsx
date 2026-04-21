import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import BottomNav from '../components/BottomNav';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar,
} from 'recharts';

const COLORS = { allow: '#10B981', review: '#F59E0B', block: '#EF4444' };
const slowTransition = { duration: 0.8, ease: [0.16, 1, 0.3, 1] };
const staggerDelay = 0.1;

export default function Dashboard() {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) { navigate('/login'); return; }
    api.getAnalytics(userId).then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  }, [userId, navigate]);

  if (loading) {
    return (
      <div className="h-screen bg-dark-bg flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
        <motion.div
           animate={{ rotate: 360 }}
           transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
           className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full mb-4 relative z-10"
        />
        <p className="text-text-secondary text-sm font-light relative z-10">Fetching Analytics...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="h-screen bg-dark-bg flex items-center justify-center">
        <p className="text-text-muted font-light">Data Unavailable</p>
      </div>
    );
  }

  const { risk_distribution: dist, risk_timeline, hour_heatmap, top_flags, total_transactions, amount_stats, model_trained, model_type } = data;

  const pieData = [
    { name: 'Allowed', value: dist.allow, color: COLORS.allow },
    { name: 'Review', value: dist.review, color: COLORS.review },
    { name: 'Blocked', value: dist.block, color: COLORS.block },
  ].filter(d => d.value > 0);

  const timelineData = risk_timeline.map((t, i) => ({
    name: `#${i + 1}`,
    score: t.score,
    amount: t.amount,
    action: t.action,
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div className="bg-dark-surface border border-dark-border rounded-lg px-4 py-3 text-sm shadow-xl backdrop-blur-md">
        <p className="text-text-primary font-normal mb-1">Risk Score: <span className="font-semibold">{d.score}</span></p>
        <p className="text-text-muted font-light">₹{d.amount?.toLocaleString('en-IN')}</p>
        <p className={`font-medium uppercase text-[10px] tracking-widest mt-2 ${d.action === 'allow' ? 'text-success' : d.action === 'review' ? 'text-warning' : 'text-danger'}`}>
          {d.action}
        </p>
      </div>
    );
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-dark-bg pb-28 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Header */}
      <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={slowTransition} className="px-6 pt-16 pb-6 relative z-10">
        <h1 className="text-text-primary text-2xl font-normal tracking-tight">Intelligence</h1>
        <p className="text-text-secondary text-sm mt-1 font-light">Real-time fraud analytics dashboard</p>
      </motion.div>

      {/* Stat Cards */}
      <div className="px-6 mb-6 grid grid-cols-3 gap-4 relative z-10">
        {[
          { label: 'Transactions', value: total_transactions, color: 'text-text-primary' },
          { label: 'Threats', value: dist.block, color: 'text-danger' },
          { label: 'Avg Vol', value: `₹${Math.round(amount_stats.mean || 0).toLocaleString('en-IN')}`, color: 'text-primary' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * staggerDelay, ...slowTransition }}
            className="bg-dark-surface border border-dark-border rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-lg hover:border-text-muted transition-colors">
            <p className={`text-xl font-normal tracking-tight ${s.color}`}>{s.value}</p>
            <p className="text-[10px] text-text-muted font-medium mt-2 uppercase tracking-wider">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Risk Timeline Chart */}
      <div className="px-6 mb-6 relative z-10">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 3, ...slowTransition }}
          className="bg-dark-surface border border-dark-border rounded-xl p-5 shadow-lg">
          <h3 className="text-sm font-normal text-text-secondary mb-4 tracking-wide uppercase">Risk Evolution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={timelineData}>
              <defs>
                <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C5A059" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#C5A059" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} dy={10} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} width={25} />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--bg-border)', strokeWidth: 1, strokeDasharray: '4 4' }} />
              <Area type="monotone" dataKey="score" stroke="#C5A059" strokeWidth={2} fill="url(#riskGrad)" activeDot={{ r: 5, fill: '#C5A059', stroke: 'var(--bg-main)', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Distribution + Heatmap Row */}
      <div className="px-6 mb-6 grid grid-cols-2 gap-4 relative z-10">
        {/* Pie Chart */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 4, ...slowTransition }}
          className="bg-dark-surface border border-dark-border rounded-xl p-5 shadow-lg flex flex-col items-center">
          <h3 className="text-xs font-normal text-text-secondary mb-3 tracking-wide uppercase self-start">Integrity</h3>
          <ResponsiveContainer width="100%" height={100}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={35} outerRadius={45} dataKey="value" stroke="none">
                {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-col gap-2 mt-4 w-full px-2">
            {pieData.map(d => (
              <div key={d.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: d.color }} />
                  <span className="text-[10px] text-text-muted uppercase tracking-wider">{d.name}</span>
                </div>
                <span className="text-[10px] text-text-primary font-medium">{Math.round((d.value/total_transactions)*100)}%</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Hour Heatmap */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 5, ...slowTransition }}
          className="bg-dark-surface border border-dark-border rounded-xl p-5 shadow-lg">
          <h3 className="text-xs font-normal text-text-secondary mb-3 tracking-wide uppercase">Cadence</h3>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={hour_heatmap.filter(h => h.count > 0)}>
              <XAxis dataKey="hour" tick={{ fontSize: 9, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} dy={8} />
              <Tooltip cursor={{ fill: 'var(--bg-card)' }} contentStyle={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--bg-border)', borderRadius: '8px' }} itemStyle={{ color: 'var(--text-primary)' }} />
              <Bar dataKey="count" fill="#C5A059" radius={[2, 2, 0, 0]} barSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Model Info */}
      <div className="px-6 mb-6 relative z-10">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 6, ...slowTransition }}
          className="bg-dark-surface border border-dark-border rounded-xl p-5 flex items-center gap-4 shadow-lg">
          <div className="w-12 h-12 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
             <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-primary" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-text-primary text-sm font-normal tracking-wide">{model_type}</p>
            <p className="text-text-muted text-xs font-light mt-0.5">{model_trained ? 'Operational & Enforcing' : 'Establishing Baseline'}</p>
          </div>
          <div className="flex items-center gap-2">
              <span className="text-[10px] text-text-secondary uppercase tracking-widest">{model_trained ? 'Active' : 'Learning'}</span>
              <div className={`w-2 h-2 rounded-full ${model_trained ? 'bg-success' : 'bg-warning animate-pulse'}`} />
          </div>
        </motion.div>
      </div>

      {/* Top Risk Flags */}
      {top_flags?.length > 0 && (
        <div className="px-6 mb-6 relative z-10">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: staggerDelay * 7, ...slowTransition }}
            className="bg-dark-surface border border-dark-border rounded-xl p-5 shadow-lg">
            <h3 className="text-sm font-normal text-text-secondary mb-4 tracking-wide uppercase">Threat Vectors</h3>
            <div className="space-y-4">
              {top_flags.slice(0, 5).map((f, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                      <span className="text-text-muted text-xs font-mono">{String(i + 1).padStart(2, '0')}</span>
                      <span className="text-sm text-text-primary font-light">{f.flag}</span>
                  </div>
                  <span className="text-xs font-medium text-danger tracking-widest uppercase">{f.count} Signals</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      <BottomNav />
    </motion.div>
  );
}
