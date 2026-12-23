// handle authentication-related tasks for the extension.
import { APP_URL } from "./config.js";
const BACKEND_URL = APP_URL;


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
        url: `${APP_URL}/login`
    });
}