export default function RiskBadge({ action, score }) {
  const config = {
    allow: { bg: 'bg-success/5 border border-success/30 shadow-[0_0_10px_rgba(16,185,129,0.1)]', text: 'text-success', label: 'Safe' },
    review: { bg: 'bg-warning/5 border border-warning/30 shadow-[0_0_10px_rgba(245,158,11,0.1)]', text: 'text-warning', label: 'Review' },
    block: { bg: 'bg-danger/5 border border-danger/30 shadow-[0_0_10px_rgba(239,68,68,0.1)]', text: 'text-danger', label: 'Blocked' },
  };

  const c = config[action] || config.allow;

  return (
    <span className={`${c.bg} ${c.text} text-[9px] font-medium tracking-widest uppercase px-2.5 py-1 rounded-full`}>
      {c.label}
    </span>
  );
}
