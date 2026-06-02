import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '@/services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [booting, setBooting] = useState(true);

    const refreshUser = useCallback(async () => {
        try {
            const currentUser = await authService.getCurrentUser();
            setUser(currentUser);
            return currentUser;
        } catch {
            setUser(null);
            return null;
        } finally {
            setBooting(false);
        }
    }, []);

    useEffect(() => {
        refreshUser();
    }, [refreshUser]);

    const signIn = useCallback(async (payload) => {
        const signedInUser = await authService.login(payload);
        setUser(signedInUser);
        return signedInUser;
    }, []);

    const signUp = useCallback(async (payload) => {
        const registeredUser = await authService.register(payload);
        setUser(registeredUser);
        return registeredUser;
    }, []);

    const signOut = useCallback(async () => {
        await authService.logout();
        setUser(null);
    }, []);

    const value = useMemo(
        () => ({
            booting,
            isAuthenticated: Boolean(user),
            user,
            refreshUser,
            signIn,
            signOut,
            signUp,
        }),
        [booting, refreshUser, signIn, signOut, signUp, user],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider.');
    }

    return context;
}
