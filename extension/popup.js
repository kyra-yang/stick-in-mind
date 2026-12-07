import { getCurrentUser, login } from "./authService.js";

import {
    isRemindersEnabled,
    setRemindersEnabled
} from "./settingsService.js";


const status = document.getElementById("status");
const loginButton = document.getElementById("loginButton");

const authenticatedSection =
    document.getElementById("authenticatedSection");

const username = document.getElementById("username");
const email = document.getElementById("email");

const reminderToggle =
    document.getElementById("reminderToggle");

const reminderDescription =
    document.getElementById("reminderDescription");

const reminderStatus =
    document.getElementById("reminderStatus");

const dashboardButton =
    document.getElementById("dashboardButton");


// Update the appearance according to the reminder preference.
function updateReminderUI(enabled) {

    reminderToggle.checked = enabled;

    reminderDescription.textContent = enabled
        ? "Relevant notes will appear while you browse."
        : "Automatic reminders are paused.";

    reminderStatus.textContent = enabled
        ? "● Reminders active"
        : "● Reminders paused";

    reminderStatus.className = enabled
        ? "enabled"
        : "disabled";
}


// Retrieve account information and saved preferences.
async function initialise() {

    try {
        const user = await getCurrentUser();

        if (user === null) {

            status.textContent = "You are not signed in.";

            loginButton.hidden = false;
            authenticatedSection.hidden = true;

            return;
        }

        // Display the authenticated user's information.
        username.textContent = user.userName;
        email.textContent = user.email;

        // Restore the previously saved reminder preference.
        const enabled = await isRemindersEnabled();

        updateReminderUI(enabled);

        status.hidden = true;
        loginButton.hidden = true;
        authenticatedSection.hidden = false;

    } catch (error) {

        status.hidden = false;
        status.textContent = "Unable to connect to the server.";

        console.error(error);
    }
}


// Open the existing Google login page.
loginButton.addEventListener("click", login);


// Save changes to the reminder preference.
reminderToggle.addEventListener("change", async () => {

    const enabled = reminderToggle.checked;

    reminderToggle.disabled = true;

    try {
        await setRemindersEnabled(enabled);

        updateReminderUI(enabled);

    } catch (error) {

        // Restore the previous state if saving fails.
        updateReminderUI(!enabled);

        reminderStatus.textContent =
            "Failed to save reminder preference.";

        console.error(error);

    } finally {
        reminderToggle.disabled = false;
    }
});


// Open the existing React profile page.
dashboardButton.addEventListener("click", () => {

    chrome.tabs.create({
        url: "http://localhost:5173/profile"
    });
});


initialise();