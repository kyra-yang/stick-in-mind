// render the popup whihc appeared when u click on the icon on the extension bar
import { getCurrentUser, login } from "./authService.js";

import {
    isRemindersEnabled,
    setRemindersEnabled
} from "./settingsService.js";

import { APP_URL } from "./config.js";


const status = document.getElementById("status");
const loginButton = document.getElementById("loginButton");

const authenticatedSection = document.getElementById("authenticatedSection");

const username = document.getElementById("username");
const email = document.getElementById("email");

const reminderToggle = document.getElementById("reminderToggle");

const reminderDescription = document.getElementById("reminderDescription");

const reminderStatus = document.getElementById("reminderStatus");

const dashboardButton = document.getElementById("dashboardButton");


// update the appearance according to the reminder preference.
function updateReminderUI(enabled) {
    reminderToggle.checked = enabled;

    reminderDescription.textContent = enabled
        ? "Relevant notes will appear while you browse any websites."
        : "Automatic reminders are paused.";

    reminderStatus.textContent = enabled
        ? "Reminders active"
        : "Reminders paused";

    reminderStatus.className = enabled
        ? "enabled"
        : "disabled";
}


// fetch account information and saved preferences.
async function initialise() {
    try {
        const user = await getCurrentUser();
        if (user === null) {
            status.textContent = "You are not signed in.";
            loginButton.hidden = false;
            authenticatedSection.hidden = true;
            return;
        }

        // display the authenticated user's information.
        username.textContent = user.userName;
        email.textContent = user.email;

        // restore the previously saved reminder preference.
        const enabled = await isRemindersEnabled();

        updateReminderUI(enabled);

        status.hidden = true;
        loginButton.hidden = true;
        authenticatedSection.hidden = false;

    } catch (error) {
        status.hidden = false;
        status.textContent = "Unable to connect to the server.";
    }
}


// open the existing Google login page.
loginButton.addEventListener("click", login);


// save changes to the reminder preference.
reminderToggle.addEventListener("change", async () => {
    const enabled = reminderToggle.checked;
    reminderToggle.disabled = true;

    try {
        await setRemindersEnabled(enabled);
        updateReminderUI(enabled);
    } catch (error) {
        // restore the previous state if saving fails.
        updateReminderUI(!enabled);
        reminderStatus.textContent = "Failed to save reminder preference.";
    } finally {
        reminderToggle.disabled = false;
    }
});


// open the existing React profile page.
dashboardButton.addEventListener("click", () => {
    chrome.tabs.create({
        url: `${APP_URL}/login`
    });
});


initialise();