import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { getCurrentUser, logout } from "./authService";
import type { User } from "./authService";

// context data template
interface AuthContextType {
    user: User | null;
    loading: boolean;
    error: boolean;
    logout: () => Promise<void>;
}

// context: as template type or undefined
const AuthContext = createContext<AuthContextType | undefined>(undefined);


// provide auth context data
export default function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    // Retrieve the current authenticated user when the app starts
    useEffect(() => {
    getCurrentUser()
        .then(setUser)
        .catch(() => setError(true))
        .finally(() => setLoading(false));
    }, []);

    // Invalidate the backend session and clear frontend state.
    const handleLogout = async () => {
        await logout();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{user, loading, error, logout: handleLogout}}>
            {children}
        </AuthContext.Provider>
    );
}

// fetch context
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }

    return context;
}