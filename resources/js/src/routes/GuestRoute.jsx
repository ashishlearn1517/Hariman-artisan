import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export function GuestRoute() {
    const { booting, isAuthenticated } = useAuth();

    if (booting) {
        return null;
    }

    return isAuthenticated ? <Navigate to="/" replace /> : <Outlet />;
}
