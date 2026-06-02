export function ModulePlaceholderPage({ title }) {
    return (
        <section className="ha-card p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-600">{title}</p>
            <h1 className="mt-3 text-2xl font-semibold text-slate-950">{title} module</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                This route is wired into the protected ERP shell and ready for the next domain build: tables, filters, approvals, services, repositories, policies, and reports.
            </p>
        </section>
    );
}
