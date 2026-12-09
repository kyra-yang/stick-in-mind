// handle authentication-related tasks for the extension.
const BACKEND_URL = "http://localhost:8080";


// fetch the currently authenticated user
export async function getCurrentUser() {
    const response = await fetch(
        `${BACKEND_URL}/api/users/me`,
        {
            credentials: "include"
        }
    );

    // user does not have a valid session.
    if (response.status === 401) {
        return null;
    }

    if (!response.ok) {
        throw new Error("Failed to retrieve current user");
    }

    return await response.json();
}


// open the existing web application for login.
export function login() {
    chrome.tabs.create({
        url: "http://localhost:5173/login"
    });
}