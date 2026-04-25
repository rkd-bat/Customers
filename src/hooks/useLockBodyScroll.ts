import { useEffect } from "react";

export function useLockBodyScroll(isOpen: boolean) {
    useEffect(() => {
        if (isOpen) {
            const original = document.body.style.overflow;
            document.body.style.overflow = "hidden";

            return () => {
                document.body.style.overflow = original || "auto";
            };
        }

        document.body.style.overflow = "auto";
    }, [isOpen]);
}
