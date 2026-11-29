import { useState } from "react";
import type { ReactNode, ButtonHTMLAttributes } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    tooltip: string;
}

export function IconButton({
    children,
    tooltip,
    ...props
}: IconButtonProps) {
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);

    const active = hovered || focused;

    return (
        <button
            type="button"
            aria-label={tooltip}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: active ? "var(--border)" : "transparent",
                border: "none",
                borderRadius: "8px",
                padding: "8px",
                cursor: "pointer",
                color: "inherit",
                transition: "background 0.2s ease"
            }}
            {...props}
        >
            {children}

            {active && (
                <span style={{
                    position: "absolute",
                    top: "calc(100% + 8px)",
                    left: "50%",
                    transform: "translateX(-50%)",
                    backgroundColor: "#333",
                    color: "#fff",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    fontSize: "12px",
                    whiteSpace: "nowrap",
                    pointerEvents: "none",
                    zIndex: 100
                }}>
                    {tooltip}
                </span>
            )}
        </button>
    );
}