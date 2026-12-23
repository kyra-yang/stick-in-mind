// Background script for the Stick-in-Mind browser extension: running in the background, it monitors webpage visits and triggers reminders for relevant unfinished notes
import { getCurrentUser } from "./authService.js";
import { matchNotes } from "./matchService.js";
import { isRemindersEnabled } from "./settingsService.js";

import {
    showReminders,
    handleReminderAction,
    resetVisitReminder
} from "./notificationService.js";

const DEBOUNCE_DELAY = 500;
const REQUEST_COOLDOWN = 30 * 1000;

// Track pending timers separately for each tab.
const timers = new Map();

// Track the latest matching request for each tab.
const activeRequests = new Map();

// Track recently checked pages.
const recentPages = new Map();


// delay a matching request until the webpage has finished loading and its title has stabilised
function scheduleMatching(tabId) {
    // Cancel the previous scheduled request for this tab.
    clearTimeout(timers.get(tabId));

    const timer = setTimeout(async () => {
        // remove previous timer record
        timers.delete(tabId);

        try {
            const tab = await chrome.tabs.get(tabId);
            if (tab.active && tab.status === "complete") {
                await handlePage(tab);
            }
        } catch (error) {
            console.error("Unable to process tab:", error, "; for stick-in-mind remider");
        }
    }, DEBOUNCE_DELAY);

    timers.set(tabId, timer);
}


// Check whether matching results still belong to the current page.
async function isCurrentPage(tab) {
    try {
        const currentTab = await chrome.tabs.get(tab.id);

        return currentTab.active &&
            currentTab.status === "complete" &&
            currentTab.url === tab.url &&
            currentTab.title === tab.title;

    } catch {
        // The tab may have been closed during matching.
        console.log("Tab no longer exists:", tab.id, "; for stick-in-mind remider");
        return false;
    }
}


// Retrieve relevant unfinished notes for the current webpage.
async function handlePage(tab) {
    let requestId;

    try {
        if (!await isRemindersEnabled()) {
            return;
        }
        if (!tab.url || tab.incognito) {
            return;
        }

        const url = new URL(tab.url);

        // Only process ordinary HTTP and HTTPS webpages.
        if (url.protocol !== "http:" &&
            url.protocol !== "https:") {
            return;
        }
        // Exclude our own application and Google authentication pages.
        if (url.hostname === "localhost" ||
            url.hostname === "127.0.0.1" ||
            url.hostname === "accounts.google.com" ||
            url.hostname === "stick-in-mind-fe-orcin.vercel.app") {
            return;
        }

        if (!tab.title || !tab.title.trim()) {
            return;
        }

        const user = await getCurrentUser();
        if (user === null) {
            return;
        }

        // The user may have navigated away during authentication.
        if (!await isCurrentPage(tab) ||
            !await isRemindersEnabled()) {
            return;
        }

        // Identify the page locally without transmitting its URL.
        const pageKey = JSON.stringify([
            user.id,
            tab.url,
            tab.title
        ]);

        const activeRequest = activeRequests.get(tab.id);

        // Avoid starting another request for the same page.
        if (activeRequest?.pageKey === pageKey) {
            return;
        }

        const recentPage = recentPages.get(tab.id);

        // Avoid repeatedly matching a recently checked page.
        if (recentPage?.pageKey === pageKey &&
            Date.now() - recentPage.timestamp < REQUEST_COOLDOWN) {
            return;
        }

        // Assign a unique identifier to this matching request.
        requestId = Symbol();

        activeRequests.set(tab.id, {
            pageKey,
            requestId
        });

        // Send only the webpage title to the matching endpoint.
        const results = await matchNotes(tab.title);

        // Temporary debugging logs.
        console.log("Website title:", tab.title);
        console.table(results);

        // A newer request may have replaced this request.
        if (activeRequests.get(tab.id)?.requestId !== requestId) {
            return;
        }

        if (!await isCurrentPage(tab) ||
            !await isRemindersEnabled()) {
            return;
        }

        // Ensure the authenticated account has not changed.
        const currentUser = await getCurrentUser();

        if (currentUser?.id !== user.id) {
            return;
        }

        // Record successful matching requests.
        recentPages.set(tab.id, {
            pageKey,
            timestamp: Date.now()
        });

        // Display relevant notes only if the request, account,
        // consent and webpage are still valid.
        await showReminders(results, user.id, tab, async () =>
            activeRequests.get(tab.id)?.requestId === requestId &&
                await isRemindersEnabled() &&
                await isCurrentPage(tab) &&
                (await getCurrentUser())?.id === user.id
        );

    } catch (error) {
        console.error("Automatic matching failed:", error);
    
    } finally {
        // Only remove this request, not a newer request.
        if (requestId !== undefined && activeRequests.get(tab.id)?.requestId === requestId) {
            activeRequests.delete(tab.id);
        }
    }
}


// Detect webpage loading and title changes.
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    // Invalidate previous requests when navigation starts.
    if (changeInfo.status === "loading" || changeInfo.url !== undefined) {
        activeRequests.delete(tabId);
        clearTimeout(timers.get(tabId));
        timers.delete(tabId);

        // A new webpage visit must not inherit the previous
        // visit's request cooldown or reminder state.
        recentPages.delete(tabId);

        resetVisitReminder(tabId).catch(error => {
            console.error("Unable to reset visit:", error);
        });
    }

    if (tab.active &&
        tab.status === "complete" &&
        (changeInfo.status === "complete" ||
        changeInfo.title !== undefined)) {

        scheduleMatching(tabId);
    }
});


// Detect switching to another tab.
// Returning to an existing tab counts as a new visit.
chrome.tabs.onActivated.addListener(({ tabId }) => {
    activeRequests.delete(tabId);
    recentPages.delete(tabId);

    clearTimeout(timers.get(tabId));
    timers.delete(tabId);

    resetVisitReminder(tabId)
        .then(() => {
            scheduleMatching(tabId);
        })
        .catch(error => {
            console.error("Unable to process tab activation:", error);
        });
});


// Remove unnecessary state when a tab is closed.
chrome.tabs.onRemoved.addListener(tabId => {
    clearTimeout(timers.get(tabId));

    timers.delete(tabId);
    activeRequests.delete(tabId);
    recentPages.delete(tabId);

    resetVisitReminder(tabId).catch(error => {
        console.error("Unable to remove visit state:", error);
    });
});


// Receive actions from injected in-page reminders.
chrome.runtime.onMessage.addListener(
    (message, sender, sendResponse) => {

        if (message?.type !== "REMINDER_ACTION") {
            return;
        }

        handleReminderAction(message, sender)
            .then(success => {
                sendResponse({ success });
            })
            .catch(error => {

                console.error("Reminder action failed:", error);

                sendResponse({
                    success: false
                });
            });

        // Keep the message channel open while the asynchronous
        // operation is being processed.
        return true;
    }
);
