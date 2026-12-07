import { getCurrentUser } from "./authService.js";
import { matchNotes } from "./matchService.js";
import { isRemindersEnabled } from "./settingsService.js";
import { showReminders } from "./notificationService.js";

const DEBOUNCE_DELAY = 500;
const REQUEST_COOLDOWN = 30 * 1000;

// Track pending timers separately for each tab.
const timers = new Map();

// Track the latest matching request for each tab.
const activeRequests = new Map();

// Track recently checked pages.
const recentPages = new Map();


// Schedule matching after the webpage title has stabilised.
function scheduleMatching(tabId) {

    // Cancel the previous scheduled request for this tab.
    clearTimeout(timers.get(tabId));

    const timer = setTimeout(async () => {

        timers.delete(tabId);

        try {
            const tab = await chrome.tabs.get(tabId);

            if (tab.active && tab.status === "complete") {
                await handlePage(tab);
            }
        } catch (error) {
            console.error("Unable to process tab:", error);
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
        return false;
    }
}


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

        if (url.protocol !== "http:" &&
            url.protocol !== "https:") {
            return;
        }

        if (url.hostname === "localhost" ||
            url.hostname === "127.0.0.1" ||
            url.hostname === "accounts.google.com") {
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

        const results = await matchNotes(tab.title);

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

        await showReminders(results, user.id, async () =>
            activeRequests.get(tab.id)?.requestId === requestId &&
            await isRemindersEnabled() &&
            await isCurrentPage(tab)
        );

    } catch (error) {
        console.error("Automatic matching failed:", error);

    } finally {

        // Only remove this request, not a newer request.
        if (requestId !== undefined &&
            activeRequests.get(tab.id)?.requestId === requestId) {
            activeRequests.delete(tab.id);
        }
    }
}


// Detect webpage loading and title changes.
chrome.tabs.onUpdated.addListener(
    (tabId, changeInfo, tab) => {

        // Invalidate previous requests when navigation starts.
        if (changeInfo.status === "loading" ||
            changeInfo.url !== undefined) {

            activeRequests.delete(tabId);
            clearTimeout(timers.get(tabId));
            timers.delete(tabId);
        }

        if (tab.active &&
            tab.status === "complete" &&
            (changeInfo.status === "complete" ||
             changeInfo.title !== undefined)) {

            scheduleMatching(tabId);
        }
    }
);


// Detect switching to another tab.
chrome.tabs.onActivated.addListener(({ tabId }) => {
    scheduleMatching(tabId);
});


// Remove unnecessary state when a tab is closed.
chrome.tabs.onRemoved.addListener(tabId => {

    clearTimeout(timers.get(tabId));

    timers.delete(tabId);
    activeRequests.delete(tabId);
    recentPages.delete(tabId);
});