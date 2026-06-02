import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export function ProtectedRoute() {
    const { booting, isAuthenticated } = useAuth();
    const location = useLocation();

    if (booting) {
        return (
            <div className="grid min-h-screen place-items-center bg-slate-50">
                <div className="ha-card px-6 py-5 text-sm font-medium text-slate-600">Loading workspace...</div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/auth/signin" replace state={{ from: location }} />;
    }

    return <Outlet />;
}
