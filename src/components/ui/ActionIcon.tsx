import React from "react";
import clsx from "clsx";

interface ActionIconProps {
    icon: React.ReactNode;
    onClick?: () => void;
    color?: "default" | "danger" | "primary" | "emerald" | "stone";
    size?: "sm" | "md";
    title?: string;
    disabled?: boolean;
}

export const ActionIcon: React.FC<ActionIconProps> = ({
    icon,
    onClick,
    color = "default",
    size = "md",
    title,
    disabled = false,
}) => {
    const base = "flex items-center justify-center rounded-full transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

    const sizes = { 
        sm: "w-8 h-8 text-[15px]",
        md: "w-9 h-9 text-[17px]",
    }[size];

    const colors = {
        default: "hover:bg-gray-300 text-gray-700",
        primary: "hover:bg-blue-200 text-blue-600",
        danger: "hover:bg-red-200 text-red-500",
        emerald: "hover:bg-emerald-200 text-emerald-500",
        stone: "hover:bg-stone-300 text-stone-800",
    }[color];

    return (
        <button
            type="button"
            title={title}
            onClick={onClick}
            disabled={disabled}
            className={clsx(base, sizes, colors)}
        >
            {icon}
        </button>
    );
};
