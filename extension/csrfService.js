// retrieve CSRF token from the backend server
import { APP_URL } from "./config.js";
const BACKEND_URL = APP_URL;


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