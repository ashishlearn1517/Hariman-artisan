import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AppFooter } from '@/components/layout/AppFooter';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';

export function AppLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    return (
        <div className={`demo1 sidebar-fixed header-fixed min-h-screen bg-slate-50 ${sidebarCollapsed ? 'sidebar-collapse' : ''}`}>
            <Sidebar
                collapsed={sidebarCollapsed}
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                onToggleCollapse={() => setSidebarCollapsed((collapsed) => !collapsed)}
            />
            <div className="wrapper flex min-h-screen flex-col transition-all">
                <Header onMenuClick={() => setSidebarOpen(true)} />
                <main className="grow px-5 pt-5 sm:px-6 lg:px-8" role="content">
                    <Outlet />
                </main>
                <AppFooter />
            </div>
        </div>
    );
}
