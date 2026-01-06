import { useAuthContext } from '../auth/AuthContext';

export function useAuth() {
    const context = useAuthContext();
    return context;
}
