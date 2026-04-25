import React from "react";
import clsx from "clsx";

type ModalSize = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full";

interface ModalProps {
    isOpen: boolean;
    title?: string;
    children: React.ReactNode;
    className?: string;
    size?: ModalSize;
}

const sizeClasses: Record<ModalSize, string> = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
    "2xl": "max-w-5xl",
    "3xl": "max-w-6xl",
    full: "max-w-[90rem]",
};

export const Modal: React.FC<ModalProps> = ({
    isOpen,
    title,
    children,
    className,
    size = "md",
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div
                className={clsx(
                    "w-full rounded-2xl bg-white p-5 shadow-xl",
                    sizeClasses[size],
                    className
                )}
                onClick={(e) => e.stopPropagation()}
            >
                {title && (
                    <h2>
                        {title}
                    </h2>
                )}
                {children}
            </div>
        </div>
    );
};

export default Modal;