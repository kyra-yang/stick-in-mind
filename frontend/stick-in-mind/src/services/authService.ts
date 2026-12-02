import { getCsrfToken } from "./csrfService";

export interface User {
    id: number;
    userName: string;
    email: string;
}

// validate current user session and return user data if valid
export async function getCurrentUser(): Promise<User | null> {
    const response = await fetch("/api/users/me");
    if (response.status === 401) {
        return null;
    }

    if (!response.ok) {
        throw new Error("Failed to retrieve current user");
    }

    return response.json();
}

// logout
export async function logout(): Promise<void> {
    // Get CSRF token before making the logout request
    const csrf = await getCsrfToken();

    const response = await fetch("/api/auth/logout", {
        method: "POST",
        headers: {
            [csrf.headerName]: csrf.token
        }
    });

    if (!response.ok) {
        throw new Error("Failed to log out");
    }
}