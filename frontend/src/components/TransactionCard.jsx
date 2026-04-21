import RiskBadge from './RiskBadge';

export default function TransactionCard({ txn }) {
  const amount = txn.amount ? `₹${parseFloat(txn.amount).toLocaleString('en-IN')}` : '—';
  const payee = txn.payee_upi || 'Unknown';
  const score = Math.round(txn.risk_score || 0);

  return (
    <div className="flex items-center justify-between py-4 px-5 border-b border-white/[0.04] last:border-0">
      <div className="flex-1 min-w-0 mr-3">
        <div className="flex items-center gap-2">
          <p className="text-sm text-text-primary font-medium truncate">{payee}</p>
          <RiskBadge action={txn.action} score={score} />
        </div>
        <p className="text-[11px] text-text-muted mt-1">Score {score}</p>
      </div>
      <p className={`text-sm font-semibold ${txn.action === 'allow' ? 'text-text-primary' : txn.action === 'review' ? 'text-warning' : 'text-danger'}`}>{amount}</p>
    </div>
  );
}
