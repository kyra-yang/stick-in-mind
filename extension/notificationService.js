const SIMILARITY_THRESHOLD = 0.5;
const MAX_RESULTS = 3;

const NOTIFICATION_COOLDOWN = 5 * 60 * 1000;

// Serialise notification operations to avoid simultaneous
// requests reading and updating the same cooldown data.
let notificationQueue = Promise.resolve();


export function showReminders(results, userId, canDisplay) {

    const task = notificationQueue.then(() =>
        createReminder(results, userId, canDisplay)
    );

    // A failed notification must not block subsequent notifications.
    notificationQueue = task.catch(() => {});

    return task;
}


async function createReminder(results, userId, canDisplay) {

    const { notificationHistory } =
        await chrome.storage.session.get({
            notificationHistory: {}
        });

    const now = Date.now();

    // Remove expired cooldown records.
    for (const key of Object.keys(notificationHistory)) {

        if (now - notificationHistory[key] >= NOTIFICATION_COOLDOWN) {
            delete notificationHistory[key];
        }
    }

    // Select relevant notes that have not recently been displayed.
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

    const message = relevantNotes
        .map(note => `• ${note.content}`)
        .join("\n");

    // Recheck consent and page validity immediately before displaying.
    if (!await canDisplay()) {
        return;
    }

    await chrome.notifications.create({
        type: "basic",
        iconUrl: chrome.runtime.getURL("icons/icon128.png"),
        title: "Stick-in-Mind",
        message
    });

    // Record the notes only after notification creation succeeds.
    for (const note of relevantNotes) {

        const key = `${userId}:${note.noteId}`;

        notificationHistory[key] = Date.now();
    }

    await chrome.storage.session.set({
        notificationHistory
    });
}