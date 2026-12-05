import { useState } from "react";
import { UserRound, Mail } from "lucide-react";
import { Navbar } from "../components/NavBar";
import { useAuth } from "../services/AuthContext";
import SettingsCard from "../components/SettingsCard";
import SettingsModal from "../components/SettingsModal";
import "./SettingsPage.css";

export default function SettingsPage() {
    const { user } = useAuth();

    const [selectedSetting, setSelectedSetting] =
        useState<"username" | "email" | null>(null);

    return (
        <div className="settings-container">
            <Navbar />

            <main className="settings-content">
                <section className="settings-header">
                    <h2>Settings</h2>
                    <p>Manage your account</p>
                </section>

                {/* Account information */}
                <section className="settings-section">
                    <h2>Account Information</h2>

                    <div className="settings-list">
                        <SettingsCard
                            title="Username"
                            value={user?.userName ?? ""}
                            icon={<UserRound size={24} />}
                            onClick={() => setSelectedSetting("username")}
                        />

                        <SettingsCard
                            title="Email"
                            value={user?.email ?? ""}
                            icon={<Mail size={24} />}
                            onClick={() => setSelectedSetting("email")}
                        />
                    </div>
                </section>
            </main>

            {selectedSetting !== null && (
                <SettingsModal
                    key={selectedSetting}
                    setting={selectedSetting}
                    onClose={() => setSelectedSetting(null)}
                />
            )}
        </div>
    );
}