import { useNavigate, useLocation } from "react-router-dom";
import { LogOut, CircleUserRound, StickyNote, Settings } from "lucide-react";
import { IconButton } from "./IconButton";
import { useAuth } from "../services/AuthContext";

export function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout } = useAuth();

    // whether the user is currently on the dashboard
    const isDashboard = location.pathname === "/";

    // helper: logout
    const handleLogout = async () => {
        try {
            await logout();
            navigate("/login", { replace: true });
        } catch (error) {
            alert("Unable to log out. Please try again.");
        }
    };

    return (
        <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            padding: "16px 24px",
            boxSizing: "border-box",
            backgroundColor: "color-mix(in srgb, var(--bg) 90%, white 10%)",
            borderBottom: "2px solid var(--border)",
            flexShrink: 0,
        }}>
            {/* Settings */}
            <IconButton
                tooltip="Settings"
                onClick={() => navigate("/settings")}
            >
                <Settings size={28} />
            </IconButton>

            {/* Switch between dashboard and profile */}
            <IconButton
                tooltip={isDashboard ? "View your profile" : "Write a note"}
                onClick={() => navigate(isDashboard ? "/profile" : "/")}
            >
                {isDashboard ? (
                    <CircleUserRound size={28} />
                ) : (
                    <StickyNote size={28} />
                )}
            </IconButton>

            {/* Logout */}
            <IconButton tooltip="Log out" onClick={handleLogout}>
                <LogOut size={28} />
            </IconButton>
        </div>
    );
}