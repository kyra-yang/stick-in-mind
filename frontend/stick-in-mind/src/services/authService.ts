export interface User {
    id: number;
    userName: string;
    email: string;
}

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