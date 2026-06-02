import { brand } from '@/config/brand';

export function AppFooter({ variant = 'light' }) {
    const tone = variant === 'dark' ? 'text-slate-400' : 'text-slate-500';

    return (
        <footer className={`py-4 text-center text-xs font-medium ${tone}`}>
            {brand.footer}
        </footer>
    );
}
