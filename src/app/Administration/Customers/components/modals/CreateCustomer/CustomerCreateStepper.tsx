import React from "react";

const STEPS_META = [
    { step: 1, title: "Datos generales" },
    { step: 2, title: "Datos fiscales" },
    { step: 3, title: "Crédito" },
    { step: 4, title: "Lista de precios" },
    { step: 5, title: "Ubicaciones" },
    { step: 6, title: "Contactos" },
] as const;

interface CustomerStepperProps {
    currentStep: number;
}

export const CustomerStepper: React.FC<CustomerStepperProps> = ({
    currentStep,
}) => {
    return (
        <div className="px-6 py-3">
            <ol className="flex items-center justify-between text-sm">
                {STEPS_META.map(({ step, title }, index) => {
                    const isActive = step === currentStep;
                    const isCompleted = step < currentStep;
                    const isLast = index === STEPS_META.length - 1;

                    const baseCircleClasses =
                        "flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-semibold transition";

                    let indicatorClasses = baseCircleClasses;
                    if (isActive) {
                        indicatorClasses +=
                            " border-[var(--primary-an)] bg-[var(--primary-an)] text-white shadow-sm";
                    } else if (isCompleted) {
                        indicatorClasses +=
                            " border-[var(--primary-an)] bg-[var(--primary-an)] text-white opacity-80";
                    } else {
                        indicatorClasses +=
                            " border-slate-300 bg-slate-100 text-slate-400";
                    }

                    let titleClasses = "text-xs font-medium ml-2 ";
                    if (isActive) {
                        titleClasses += "text-slate-900";
                    } else if (isCompleted) {
                        titleClasses += "text-slate-700";
                    } else {
                        titleClasses += "text-slate-500";
                    }

                    return (
                        <li key={step} className="flex flex-1 items-center">
                            <div className="flex items-center">
                                <div className={indicatorClasses}>{isCompleted ? "✓" : ""}</div>
                                <p className={titleClasses}>{title}</p>
                            </div>

                            {!isLast && <div className="ml-2 h-px flex-1 bg-slate-200" />}
                        </li>
                    );
                })}
            </ol>
        </div>
    );
};
