import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../services/AuthContext";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
    const { user, loading, error } = useAuth();

    if (loading) {
        return <div>Loading...</div>;
    }
    if (error) {
        return <div>Unable to connect to the server.</div>;
    }
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
}