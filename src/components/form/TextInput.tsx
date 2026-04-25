// src/components/form/TextInput.tsx
import React, { forwardRef, useMemo, useState } from "react";
import clsx from "clsx";
import { Eye, EyeOff, AlertTriangle } from "lucide-react";
import { useField } from "formik";
import type { TextInputProps, FormikTextInputProps } from "@/@types/components";

/**
 * TextInput con manejo visual de errores y control de tamaño:
 * - El input, label e icono mantienen el color azul.
 * - Cuando hay error, el borde se vuelve rojo + ícono parpadea.
 * - Tamaños: "sm" (18rem), "md" (20rem), "lg" (24rem), "full" (100%)
 */
export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      label,
      name,
      icon,
      error,
      className,
      inputClassName,
      id,
      readOnly,
      disabled,
      required,
      type = "text",
      canTogglePassword = true,
      placeholder,
      size = "md",
      ...rest
    },
    ref
  ) => {
    const inputId = id ?? name;
    const inputName = id ?? name;

    const isPassword = type === "password";
    const [showPass, setShowPass] = useState(false);

    const actualType = useMemo(
      () =>
        isPassword && canTogglePassword
          ? showPass
            ? "text"
            : "password"
          : type,
      [isPassword, canTogglePassword, showPass, type]
    );

    const errorId = error ? `${inputId}-error` : undefined;

    const sizeClasses =
      {
        sm: "w-full md:w-72",
        md: "w-full md:w-80",
        lg: "w-full md:w-96",
        full: "w-full",
      }[size] || "w-full md:w-80";

    return (
      <div className={clsx(sizeClasses, "relative font-sans", className)}>
        <div
          className={clsx(
            "relative flex items-center rounded-xl border-2 bg-white px-3 py-1 transition-all duration-300",
            error ? "border-red-500" : "border-[#143364]",
            disabled && "opacity-60 cursor-not-allowed"
          )}
        >
          {icon && (
            <div className="flex items-center justify-center w-9 h-9 mr-2 pr-2 border-r-2 text-[#143364] border-[#143364]">
              {icon}
            </div>
          )}

          <label
            htmlFor={inputId}
            className="absolute -top-3 left-4 px-2 text-sm font-medium rounded-md font-sans bg-[#143364] text-white"
          >
            {label}
            {required && <span className="ml-0.5 opacity-90">*</span>}
          </label>

          <input
            id={inputId}
            name={inputName}
            ref={ref}
            placeholder={placeholder || ""}
            type={actualType}
            readOnly={readOnly}
            disabled={disabled}
            required={required}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={errorId}
            className={clsx(
              "block w-full bg-transparent py-2 text-sm outline-none font-sans",
              "text-slate-800 placeholder-slate-400",
              disabled && "cursor-not-allowed bg-slate-100 text-slate-400",
              readOnly && "bg-slate-50 text-slate-600",
              inputClassName
            )}
            {...rest}
          />

          {isPassword && canTogglePassword && (
            <button
              type="button"
              aria-label={showPass ? "Ocultar contraseña" : "Mostrar contraseña"}
              onClick={() => setShowPass((v) => !v)}
              className="absolute right-10 top-1/2 -translate-y-1/2 text-[#143364]"
              tabIndex={-1}
            >
              {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}

          {error && (
            <div
              className="absolute right-2 top-1/2 -translate-y-1/2 text-red-500 animate-blink"
              aria-hidden
            >
              <AlertTriangle size={22} strokeWidth={2.5} />
            </div>
          )}
        </div>

        {error && (
          <p
            id={errorId}
            aria-live="polite"
            className="mt-1 text-sm text-red-500 font-sans tracking-wide animate-blink-slow"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);
TextInput.displayName = "TextInput";

/* ======== Formik wrapper ======== */
export const FormikTextInput: React.FC<FormikTextInputProps> = (props) => {
  const [field, meta, helpers] = useField(props.name);
  const { onBlur, onChange, ...rest } = props;
  const error = meta.touched && meta.error ? meta.error : undefined;

  const handleChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    field.onChange(e);

    if (meta.error) {
      helpers.setError(undefined);
    }

    if (onChange) {
      onChange(e);
    }
  };

  const handleBlur: React.FocusEventHandler<HTMLInputElement> = (e) => {
    field.onBlur(e);
    if (onBlur) {
      onBlur(e);
    }
  };

  return (
    <TextInput
      {...field}
      {...rest}
      value={field.value ?? ""}
      onChange={handleChange}
      onBlur={handleBlur}
      error={error}
    />
  );
};