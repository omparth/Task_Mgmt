const StatCard = ({ label, value, tone = 'slate' }) => {
  const toneClasses = {
    slate: 'border-l-slate-500 text-slate-900',
    amber: 'border-l-amber-500 text-amber-700',
    blue: 'border-l-blue-600 text-blue-700',
    emerald: 'border-l-emerald-600 text-emerald-700',
  };

  return (
    <div
      className={`rounded-lg border border-slate-200 border-l-4 bg-white p-5 shadow-sm ${
        toneClasses[tone] || toneClasses.slate
      }`}
    >
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
    </div>
  );
};

export default StatCard;
