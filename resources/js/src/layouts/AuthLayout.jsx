import { Outlet } from 'react-router-dom';
import authPanelImage from '@/assets/auth/handi-login-panel.jpeg';
import { AppFooter } from '@/components/layout/AppFooter';
import { brand } from '@/config/brand';

export function AuthLayout() {
    return (
        <div className="min-h-screen bg-slate-100 text-slate-900">
            <div className="grid min-h-screen lg:grid-cols-2">
                <section className="order-2 flex flex-col bg-white px-5 py-8 lg:order-1">
                    <div className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center">
                        <div className="ha-card w-full max-w-[420px] p-6 sm:p-8">
                            <Outlet />
                        </div>
                    </div>
                    <AppFooter />
                </section>
                <section className="order-1 p-4 lg:order-2 lg:p-5">
                    <div className="relative flex min-h-[320px] overflow-hidden rounded-xl border border-slate-200 bg-slate-950 lg:min-h-full">
                        <img className="absolute inset-0 h-full w-full object-cover" src={authPanelImage} alt="Handcrafted interior by Hariman Artisan" />
                        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/55 via-slate-950/10 to-slate-950/50" />
                        <div className="relative z-10 flex flex-col gap-4 p-8 lg:p-16">
                            <div className="flex h-20 max-w-md items-center overflow-hidden rounded-lg bg-slate-950/55 backdrop-blur">
                                <img className="h-full w-full object-contain" src={brand.logo} alt={`${brand.name} logo`} />
                            </div>
                            <div className="max-w-lg pt-2">
                                <h2 className="text-2xl font-semibold text-white">Secure ERP access for artisan manufacturing.</h2>
                                <p className="mt-3 text-sm leading-6 text-white/80">
                                    Manage procurement, inventory, production, and reporting from a single enterprise workspace.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
