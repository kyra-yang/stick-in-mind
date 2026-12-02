interface CsrfToken {
    headerName: string;
    token: string;
}

// fetch CSRF token from backend
export async function getCsrfToken(): Promise<CsrfToken> {
    const response = await fetch("/api/auth/csrf");
    if (!response.ok) {
        throw new Error("Failed to retrieve CSRF token");
    }

    return response.json();
}