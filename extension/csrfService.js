// retrieve CSRF token from the backend server
const BACKEND_URL = "http://localhost:8080";


export async function getCsrfToken() {
    const response = await fetch(
        `${BACKEND_URL}/api/auth/csrf`,
        {
            credentials: "include"
        }
    );

    if (!response.ok) {
        throw new Error("Failed to retrieve CSRF token");
    }

    return await response.json();
}