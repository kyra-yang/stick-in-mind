// manage the display of reminders for relevant unfinished notes on visited webpages
import { renderReminder } from "./reminder.js";

const SIMILARITY_THRESHOLD = 0.2;
const MAX_RESULTS = 3;

const NOTIFICATION_COOLDOWN = 5 * 60 * 1000;

// Serialise reminder operations to avoid simultaneous updates to cooldown data and webpage visit state.
let notificationQueue = Promise.resolve();

// execute reminder operations sequentially
function enqueue(task) {
    const result = notificationQueue.then(task);
    // A failed operation must not block subsequent operations.
    notificationQueue = result.catch(() => {});

    return result;
}


// Schedule a reminder for the current webpage.
export function showReminders(results, userId, tab, canDisplay) {
    return enqueue(() =>
        createReminder(results, userId, tab, canDisplay)
    );
}


async function createReminder(results, userId, tab, canDisplay) {
    // fetch existing reminders
    const { notificationHistory, visitReminders } =
        await chrome.storage.session.get({
            notificationHistory: {},
            visitReminders: {}
        });

    const now = Date.now();

    // Remove expired five-minute cooldown records.
    for (const key of Object.keys(notificationHistory)) {
        if (now - notificationHistory[key] >= NOTIFICATION_COOLDOWN) {
            delete notificationHistory[key];
        }
    }

    // Prevent repeated reminders during the same webpage visit.
    const previousReminder = visitReminders[tab.id];
    if (previousReminder?.userId === userId &&
        previousReminder?.url === tab.url) {
        return;
    }

    // Select relevant notes that are not currently dismissed.
    const relevantNotes = results
        .filter(note => {
            const key = `${userId}:${note.noteId}`;

            return note.score >= SIMILARITY_THRESHOLD &&
                notificationHistory[key] === undefined;
        })
        .slice(0, MAX_RESULTS);

    if (relevantNotes.length === 0) {
        return;
    }

    // Recheck consent, account and webpage validity.
    if (!await canDisplay()) {
        return;
    }

    // Assign a unique identifier to this reminder.
    const reminderId = crypto.randomUUID();

    // Inject the reminder UI into the target webpage.
    const injectionResults = await chrome.scripting.executeScript({
        target: {
            tabId: tab.id
        },
        func: renderReminder,
        args: [
            relevantNotes.map(note => ({
                content: note.content
            })),
            tab.url,
            tab.title,
            reminderId
        ]
    });

    // Do not record reminders that were not successfully rendered.
    if (injectionResults[0]?.result !== true) {
        return;
    }

    // Record which notes have been displayed during this visit.
    visitReminders[tab.id] = {
        reminderId,
        userId,
        url: tab.url,
        noteIds: relevantNotes.map(note => note.noteId),
        actionHandled: false
    };

    await chrome.storage.session.set({
        notificationHistory,
        visitReminders
    });
}


// Process the action selected by the user.
export function handleReminderAction(message, sender) {
    return enqueue(async () => {
        const tabId = sender.tab?.id;

        // Only accept actions from our own extension's
        // injected top-level webpage reminder.
        if (sender.id !== chrome.runtime.id ||
            sender.frameId !== 0 ||
            tabId === undefined) {
            return false;
        }

        const { notificationHistory, visitReminders } =
            await chrome.storage.session.get({
                notificationHistory: {},
                visitReminders: {}
            });

        const reminder = visitReminders[tabId];

        // Reject outdated, unknown or previously handled reminders.
        if (!reminder ||
            reminder.reminderId !== message.reminderId ||
            reminder.url !== sender.url ||
            reminder.actionHandled) {
            return false;
        }

        if (message.action === "DISMISS") {
            // Start the cooldown when the user explicitly dismisses,
            // rather than when the reminder is initially displayed.
            const now = Date.now();

            for (const noteId of reminder.noteIds) {
                const key = `${reminder.userId}:${noteId}`;
                notificationHistory[key] = now;
            }

        } else if (message.action === "NEXT_TIME") {
            // No five-minute cooldown is created.
            // The visit record prevents immediate repetition.

        } else {
            return false;
        }

        reminder.actionHandled = true;

        await chrome.storage.session.set({
            notificationHistory,
            visitReminders
        });

        return true;
    });
}


// Clear visit-specific reminder state when a new visit begins.
export function resetVisitReminder(tabId) {
    return enqueue(async () => {
        const { visitReminders } =
            await chrome.storage.session.get({
                visitReminders: {}
            });

        delete visitReminders[tabId];

        await chrome.storage.session.set({
            visitReminders
        });
    });
}
