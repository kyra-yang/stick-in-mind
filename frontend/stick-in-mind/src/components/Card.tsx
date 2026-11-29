import type { ReactNode, HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    variant?: "default" | "elevated";
    padding?: "sm" | "md" | "lg" | "none";
    popup?: boolean;
    children: ReactNode;
}

const paddings = {
    sm: "p-3",
    md: "p-4",
    lg: "p-6",
    none: ""
};

export function Card({
    variant = "default",
    padding = "md",
    popup = false,
    children,
    className = "",
    ...props
}: CardProps) {
    return (
        <div
            className={`
                rounded-xl bg-[var(--bg)] border border-[var(--border)]
                ${paddings[padding]}
                ${variant === "elevated" ? "shadow-lg" : ""}
                ${className}
            `}
            style={popup ? {
                position: "fixed",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: "40vw",
                height: "80vh",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "25px",
                boxSizing: "border-box",
                backgroundColor: "#c2bb76",
                color: "#000",
                border: "1px solid var(--border)",
                borderRadius: "16px",
                overflow: "auto",
                zIndex: 50
            } : undefined}
            {...props}
        >
            {children}
        </div>
    );
}