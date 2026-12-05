import { useNavigate } from "react-router-dom";
import { LogOut, CircleUserRound, StickyNote } from "lucide-react";
import { IconButton } from "./IconButton";
import { useAuth } from "../services/AuthContext";

export function Navbar() {
    const navigate = useNavigate();
    const { logout } = useAuth();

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
        }}>
            {/* Profile */}
            <IconButton
                tooltip="View your profile"
                onClick={() => navigate("/profile")}
            >
                <CircleUserRound size={28} />
            </IconButton>

            {/* Display all notes */}
            <IconButton tooltip="Go to dashboard and write a note" onClick={() => navigate("/")}>
                <StickyNote size={28} />
            </IconButton>

            {/* Logout */}
            <IconButton tooltip="Log out" onClick={handleLogout}>
                <LogOut size={28} />
            </IconButton>
        </div>
    );
}