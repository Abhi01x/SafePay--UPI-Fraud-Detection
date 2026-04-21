import RiskBadge from './RiskBadge';

export default function TransactionCard({ txn }) {
  const time = txn.created_at
    ? new Date(txn.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    : '';
  const date = txn.created_at
    ? new Date(txn.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    : '';

  return (
    <div className="flex items-center justify-between py-3.5 px-2 border-b border-dark-border last:border-0 hover:bg-dark-bg/20 transition-colors rounded-lg">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-dark-bg border border-dark-border flex items-center justify-center text-text-primary font-normal text-sm shadow-[0_0_10px_rgba(0,0,0,0.5)]">
          {(txn.payee_upi || '?')[0].toUpperCase()}
        </div>
        <div>
          <p className="text-sm font-normal text-text-primary tracking-wide">{txn.payee_upi || 'Unknown'}</p>
          <p className="text-[10px] text-text-muted font-light mt-0.5 tracking-wider uppercase">{date} • {time}</p>
        </div>
      </div>
      <div className="flex flex-col items-end gap-1.5">
        <span className="text-sm font-normal text-text-primary tracking-tight">₹{(txn.amount || 0).toLocaleString('en-IN')}</span>
        <RiskBadge action={txn.action} score={txn.risk_score} />
      </div>
    </div>
  );
}
