import { useNavigate } from "react-router-dom";
import { LogOut, CircleUserRound, Menu } from "lucide-react";
import { IconButton } from "./IconButton";

export function Navbar() {
    const navigate = useNavigate();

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
            <IconButton tooltip="View all your notes">
                <Menu size={28} />
            </IconButton>

            {/* Logout */}
            <IconButton tooltip="Log out">
                <LogOut size={28} />
            </IconButton>
        </div>
    );
}