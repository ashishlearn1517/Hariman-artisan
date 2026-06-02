const toneClasses = {
    amber: 'bg-amber-50 text-amber-700 ring-amber-100',
    blue: 'bg-blue-50 text-blue-700 ring-blue-100',
    emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    rose: 'bg-rose-50 text-rose-700 ring-rose-100',
};

export function StatCard({ label, value, change, tone = 'blue' }) {
    return (
        <div className="ha-card p-5">
            <p className="text-sm font-medium text-slate-500">{label}</p>
            <div className="mt-4 flex items-end justify-between gap-3">
                <p className="text-3xl font-semibold tracking-normal text-slate-950">{value}</p>
                <span className={`rounded-md px-2 py-1 text-xs font-semibold ring-1 ${toneClasses[tone] || toneClasses.blue}`}>{change}</span>
            </div>
        </div>
    );
}
