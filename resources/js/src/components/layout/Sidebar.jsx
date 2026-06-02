import { useEffect, useState } from 'react';
import { ChevronDown, PanelLeftClose, PanelLeftOpen, Gauge, X } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { brand } from '@/config/brand';
import { navigationItems } from '@/config/navigation';

export function Sidebar({ collapsed, open, onClose, onToggleCollapse }) {
    const location = useLocation();
    const activeGroup = navigationItems.find((item) => item.children?.some((child) => child.path && location.pathname.startsWith(child.path)))?.label;
    const [openGroups, setOpenGroups] = useState(() => activeGroup ? { [activeGroup]: true } : {});

    useEffect(() => {
        if (activeGroup) {
            setOpenGroups((current) => ({ ...current, [activeGroup]: true }));
        }
    }, [activeGroup]);

    function toggleGroup(label) {
        if (collapsed) {
            onToggleCollapse();
        }

        setOpenGroups((current) => ({
            ...current,
            [label]: !current[label],
        }));
    }

    return (
        <>
            {open && <button className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden" onClick={onClose} aria-label="Close menu" />}
            <aside className={`sidebar fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200 bg-white text-slate-900 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="sidebar-header relative flex items-center justify-between px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="sidebar-logo flex h-12 w-44 items-center overflow-hidden rounded-md bg-slate-950 transition-all">
                            <img className="h-full w-full object-contain" src={brand.logo} alt={`${brand.name} logo`} />
                        </div>
                    </div>
                    <button
                        className="absolute -right-5 top-1/2 z-50 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 shadow-sm hover:text-brand-600 lg:inline-flex"
                        onClick={onToggleCollapse}
                        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                        type="button"
                    >
                        {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
                    </button>
                    <button className="text-slate-500 lg:hidden" onClick={onClose} title="Close menu">
                        <X size={18} />
                    </button>
                </div>
                <nav className="sidebar-nav flex-1 space-y-1 overflow-y-auto px-5 py-5">
                    <NavLink
                        to="/"
                        end
                        onClick={onClose}
                        className={({ isActive }) =>
                            `sidebar-link mb-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                                isActive ? 'bg-brand-50 text-brand-600' : 'text-slate-700 hover:bg-slate-100 hover:text-brand-600'
                            }`
                        }
                    >
                        <Gauge size={18} />
                        <span className="sidebar-label flex-1">Dashboard</span>
                    </NavLink>
                    {navigationItems.map((item) => {
                        const hasChildren = Boolean(item.children?.length);
                        const isGroupActive = hasChildren && item.children.some((child) => child.path && location.pathname.startsWith(child.path));
                        const isGroupOpen = Boolean(openGroups[item.label]);

                        if (hasChildren) {
                            return (
                                <div key={item.label} className="space-y-1">
                                    <button
                                        className={`sidebar-link flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                                            isGroupActive || isGroupOpen ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-100 hover:text-brand-600'
                                        }`}
                                        onClick={() => toggleGroup(item.label)}
                                        title={item.label}
                                        type="button"
                                        aria-expanded={isGroupOpen}
                                    >
                                        <item.icon size={18} />
                                        <span className="sidebar-label flex-1">{item.label}</span>
                                        <ChevronDown className={`sidebar-chevron transition ${isGroupOpen ? 'rotate-180' : ''}`} size={16} />
                                    </button>
                                    {isGroupOpen && (
                                        <div className="sidebar-children space-y-1 pl-8">
                                            {item.children.map((child) => child.type === 'header' ? (
                                                <div key={child.label} className="sidebar-section-label px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                                                    <span className="sidebar-label">{child.label}</span>
                                                </div>
                                            ) : (
                                                <NavLink
                                                    key={child.path}
                                                    to={child.path}
                                                    onClick={onClose}
                                                    className={({ isActive }) =>
                                                        `sidebar-child-link block rounded-lg px-3 py-2 text-sm font-medium transition ${
                                                            isActive ? 'bg-brand-50 text-brand-600' : 'text-slate-500 hover:bg-slate-100 hover:text-brand-600'
                                                        }`
                                                    }
                                                >
                                                    <span className="sidebar-label">{child.label}</span>
                                                </NavLink>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        }

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={onClose}
                                className={({ isActive }) =>
                                    `sidebar-link flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                                        isActive ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-100 hover:text-brand-600'
                                    }`
                                }
                            >
                                <item.icon size={18} />
                                <span className="sidebar-label">{item.label}</span>
                            </NavLink>
                        );
                    })}
                </nav>
                <div className="sidebar-footer border-t border-slate-200 p-4 text-xs text-slate-500">
                    Hariman Artisan ERP
                </div>
            </aside>
        </>
    );
}
