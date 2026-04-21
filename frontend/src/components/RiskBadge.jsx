export default function RiskBadge({ action, score }) {
  const config = {
    allow: { border: 'border-success/20', text: 'text-success', label: 'Safe' },
    review: { border: 'border-warning/20', text: 'text-warning', label: 'Review' },
    block: { border: 'border-danger/20', text: 'text-danger', label: 'Blocked' },
  };

  const c = config[action] || config.allow;

  return (
    <span className={`border ${c.border} ${c.text} text-[9px] font-semibold px-2 py-0.5 rounded-full`}>
      {c.label}
    </span>
  );
}
