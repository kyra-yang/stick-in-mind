import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { getCurrentUser } from "../services/authService";

interface ProtectedRouteProps {
    children: ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const [status, setStatus] = useState<"loading" | "authenticated" | "unauthenticated" | "error">("loading");

    useEffect(() => {
    getCurrentUser()
        .then(user => {
            setStatus(user ? "authenticated" : "unauthenticated");
        })
        .catch(() => {
            setStatus("error");
        });
    }, []);

    if (status === "loading") {
        return <div>Loading...</div>;
    }

    if (status === "error") {
        return <div>Unable to connect to the server.</div>;
    }

    if (status === "unauthenticated") {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
}