import { Bell, ChevronDown, Grid3X3, LogOut, Menu, MessageCircle, Search, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const headerMenu = [
    { label: 'Home' },
    { label: 'Profiles', dropdown: true },
    { label: 'My Account', dropdown: true },
    { label: 'Network', dropdown: true },
    { label: 'Store', dropdown: true },
    { label: 'Authentication', dropdown: true },
    { label: 'Help' },
];

export function Header({ onMenuClick }) {
    const { signOut, user } = useAuth();
    const navigate = useNavigate();
    const [searchOpen, setSearchOpen] = useState(false);
    const searchInputRef = useRef(null);

    async function handleLogout() {
        await signOut();
        navigate('/auth/signin', { replace: true });
    }

    function openSearch() {
        setSearchOpen(true);
        window.setTimeout(() => searchInputRef.current?.focus(), 50);
    }

    return (
        <header className="header fixed right-0 top-0 z-20 border-b border-slate-200 bg-white">
            <div className="kt-container-fixed flex h-full items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                    <button className="ha-button ha-button-light h-10 w-10 p-0 lg:hidden" onClick={onMenuClick} title="Open menu">
                        <Menu size={18} />
                    </button>
                    <nav className="hidden items-center gap-6 xl:flex">
                        {headerMenu.map((item) => (
                            <button
                                key={item.label}
                                className={`inline-flex items-center gap-1 text-sm font-semibold transition hover:text-brand-600 ${item.label === 'Home' ? 'text-brand-600' : 'text-slate-950'}`}
                                type="button"
                            >
                                {item.label}
                                {item.dropdown && <ChevronDown size={14} className="text-slate-500" />}
                            </button>
                        ))}
                    </nav>
                </div>
                <div className="flex items-center gap-2">
                    <div className={`relative hidden items-center transition-all sm:flex ${searchOpen ? 'w-80' : 'w-9'}`}>
                        {searchOpen ? (
                            <div className="kt-input h-10 w-full">
                                <Search size={17} />
                                <input ref={searchInputRef} placeholder="Search materials, suppliers, orders..." type="text" />
                                <button className="text-slate-400 hover:text-slate-700" onClick={() => setSearchOpen(false)} title="Close search" type="button">
                                    <X size={16} />
                                </button>
                            </div>
                        ) : (
                            <button className="kt-btn kt-btn-icon border-transparent bg-transparent text-slate-500 hover:text-brand-600" onClick={openSearch} title="Search" type="button">
                                <Search size={20} />
                            </button>
                        )}
                    </div>
                    <button className="kt-btn kt-btn-icon border-transparent bg-transparent text-slate-500 hover:text-brand-600" title="Notifications">
                        <Bell size={17} />
                    </button>
                    <button className="kt-btn kt-btn-icon border-transparent bg-transparent text-slate-500 hover:text-brand-600" title="Messages">
                        <MessageCircle size={18} />
                    </button>
                    <button className="kt-btn kt-btn-icon border-transparent bg-transparent text-slate-500 hover:text-brand-600" title="Apps">
                        <Grid3X3 size={18} />
                    </button>
                    <div className="hidden items-center gap-3 sm:flex">
                        <div className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border-2 border-emerald-500 bg-brand-50 text-brand-600">
                            <img className="h-full w-full object-cover" src="/metronic/media/avatars/300-3.png" alt={user?.name || 'User'} />
                        </div>
                    </div>
                    <button className="kt-btn kt-btn-icon border-transparent bg-transparent text-slate-500 hover:text-brand-600" onClick={handleLogout} title="Sign out">
                        <LogOut size={17} />
                    </button>
                </div>
            </div>
        </header>
    );
}
