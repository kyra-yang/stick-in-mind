// match notes based on the title of the current webpage
import { getCsrfToken } from "./csrfService.js";
import { APP_URL } from "./config.js";
const BACKEND_URL = APP_URL;


export async function matchNotes(title) {
    if (!title || !title.trim()) {
        return [];
    }

    // fetch the CSRF token associated with the current session.
    const csrf = await getCsrfToken();

    // send match request to be
    const response = await fetch(
        `${BACKEND_URL}/api/match`,
        {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                [csrf.headerName]: csrf.token
            },
            body: JSON.stringify({ title })
        }
    );

    if (!response.ok) {
        throw new Error(`Matching request failed: ${response.status}`);
    }

    return await response.json();
}