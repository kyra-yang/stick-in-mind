// Render a reminder on the current webpage.
export function renderReminder(
    notes,
    expectedUrl,
    expectedTitle,
    reminderId
) {
    // Prevent delayed reminders from appearing on a different page.
    if (window.location.href !== expectedUrl ||
        document.title !== expectedTitle ||
        document.visibilityState !== "visible") {
        return false;
    }

    const REMINDER_ID = "stick-in-mind-reminder";

    // Remove any existing reminder.
    document.getElementById(REMINDER_ID)?.remove();

    const host = document.createElement("div");
    host.id = REMINDER_ID;

    Object.assign(host.style, {
        position: "fixed",
        top: "24px",
        right: "24px",
        zIndex: "2147483647"
    });

    // Isolate reminder styles from the website's CSS.
    const shadow = host.attachShadow({ mode: "closed" });

    let processing = false;

    // Send the selected action to the background service worker.
    async function handleReminderAction(action) {
        if (processing) {
            return;
        }

        processing = true;

        try {
            const response = await chrome.runtime.sendMessage({
                type: "REMINDER_ACTION",
                reminderId,
                action
            });

            // Remove the reminder after the action is recorded.
            if (response?.success) {
                host.remove();
            } else {
                console.error("Reminder action was rejected.");
            }

        } catch (error) {
            console.error("Unable to process reminder action:", error);

        } finally {
            processing = false;
        }
    }

    const style = document.createElement("style");
    style.textContent = `
        * {
            box-sizing: border-box;
        }

        .reminder {
            width: 320px;
            max-width: calc(100vw - 48px);
            max-height: 80vh;
            overflow-y: auto;
            padding: 20px;
            background: #fff0aa;
            color: #292929;
            border-radius: 12px;
            font-family: Arial, sans-serif;
            box-shadow: 0 8px 28px rgba(0, 0, 0, 0.25);
        }

        .header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-bottom: 12px;
            border-bottom: 1px solid #d8c77f;
        }

        .title {
            font-size: 17px;
            font-weight: bold;
        }

        .close-button {
            border: none;
            background: transparent;
            color: #292929;
            font-size: 24px;
            cursor: pointer;
        }

        .description {
            font-size: 12px;
            color: #756b43;
            margin: 14px 0;
        }

        .note {
            padding: 14px;
            margin-top: 8px;
            background: #fff8d7;
            border-radius: 6px;
            font-size: 15px;
            line-height: 1.5;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
        }

        .dismiss-button {
            width: 100%;
            margin-top: 16px;
            padding: 10px;
            border: none;
            border-radius: 6px;
            background: #292929;
            color: white;
            font-size: 13px;
            cursor: pointer;
        }

        .dismiss-button:hover {
            background: #484848;
        }

        .next-time-button {
            width: 100%;
            margin-top: 8px;
            padding: 10px;
            border: 1px solid #292929;
            border-radius: 6px;
            background: transparent;
            color: #292929;
            font-size: 13px;
            cursor: pointer;
        }

        .next-time-button:hover {
            background: #ffe58a;
        }
    `;

    shadow.appendChild(style);

    const reminder = document.createElement("section");

    reminder.className = "reminder";
    reminder.setAttribute("role", "region");
    reminder.setAttribute("aria-label", "Stick-in-Mind reminders");

    // Create the reminder header.
    const header = document.createElement("div");
    header.className = "header";

    const title = document.createElement("span");
    title.className = "title";
    title.textContent = "Stick-in-Mind";

    const closeButton = document.createElement("button");

    closeButton.className = "close-button";
    closeButton.textContent = "×";
    closeButton.setAttribute("aria-label", "Close reminder");

    // Closing the reminder does not start a five-minute cooldown.
    closeButton.addEventListener("click", () => {
        handleReminderAction("NEXT_TIME");
    });

    header.append(title, closeButton);
    reminder.appendChild(header);

    // Create the reminder description.
    const description = document.createElement("p");

    description.className = "description";
    description.textContent = "You have relevant unfinished notes.";

    reminder.appendChild(description);

    // Display each relevant note as a separate card.
    for (const note of notes) {

        const noteCard = document.createElement("div");

        noteCard.className = "note";

        // Treat user-written notes as plain text, not executable HTML.
        noteCard.textContent = note.content;

        reminder.appendChild(noteCard);
    }

    // Dismiss all displayed notes for five minutes.
    const dismissButton = document.createElement("button");

    dismissButton.className = "dismiss-button";
    dismissButton.textContent = "Dismiss (5 min)";

    dismissButton.addEventListener("click", () => {
        handleReminderAction("DISMISS");
    });

    // Allow these notes to appear during the next relevant visit.
    const nextTimeButton = document.createElement("button");

    nextTimeButton.className = "next-time-button";
    nextTimeButton.textContent = "Remind me next time";

    nextTimeButton.addEventListener("click", () => {
        handleReminderAction("NEXT_TIME");
    });

    reminder.append(dismissButton, nextTimeButton);

    shadow.appendChild(reminder);

    document.documentElement.appendChild(host);

    return true;
}
