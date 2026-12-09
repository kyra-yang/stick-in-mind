// simple settings display on extension popup

// reminders are disabled by default.
export async function isRemindersEnabled() {
    const result = await chrome.storage.local.get({
        remindersEnabled: false
    });

    return result.remindersEnabled;
}


// persist the user's reminder preference.
export async function setRemindersEnabled(enabled) {
    await chrome.storage.local.set({
        remindersEnabled: enabled
    });
}