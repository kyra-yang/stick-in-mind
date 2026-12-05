import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import "./SettingsCard.css";

interface SettingsCardProps {
    title: string;
    value: string;
    icon: ReactNode;
    onClick: () => void;
}

export default function SettingsCard({
    title,
    value,
    icon,
    onClick
}: SettingsCardProps) {
    return (
        <button className="settings-card" onClick={onClick}>
            {icon}

            <div className="settings-card-info">
                <p className="settings-card-title">
                    {title}
                </p>

                <span className="settings-card-value">
                    {value}
                </span>
            </div>

            <ChevronRight size={20} />
        </button>
    );
}