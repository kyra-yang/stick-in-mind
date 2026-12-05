import { useState } from "react";
import { X } from "lucide-react";
import { useAuth } from "../services/AuthContext";
import "./SettingsModal.css";

interface SettingsModalProps {
    setting: "username" | "email";
    onClose: () => void;
}

export default function SettingsModal({
    setting,
    onClose
}: SettingsModalProps) {
    const { user } = useAuth();

    const isUsername = setting === "username";

    const [value, setValue] = useState(
        isUsername ? user?.userName ?? "" : user?.email ?? ""
    );

    return (
        <div className="settings-modal-overlay" onClick={onClose}>
            <div
                className="settings-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="settings-modal-title"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="settings-modal-header">
                    <h2 id="settings-modal-title">
                        {isUsername ? "Edit Username" : "Email Address"}
                    </h2>

                    <button
                        className="settings-modal-close"
                        aria-label="Close settings"
                        onClick={onClose}
                    >
                        <X size={24} />
                    </button>
                </div>

                <label className="settings-modal-field">
                    {isUsername ? "Username" : "Email"}

                    <input
                        type={isUsername ? "text" : "email"}
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        readOnly={!isUsername}
                    />
                </label>

                {!isUsername && (
                    <p className="settings-modal-description">
                        Your email is associated with your Google account.
                    </p>
                )}

                <div className="settings-modal-actions">
                    <button onClick={onClose}>
                        {isUsername ? "Cancel" : "Close"}
                    </button>

                    {isUsername && (
                        <button disabled>
                            Save
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}