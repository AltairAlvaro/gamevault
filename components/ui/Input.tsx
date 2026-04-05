"use client";

import { forwardRef, type InputHTMLAttributes, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  success?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, helperText, error, success, id, type, className = "", ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === "password";
    const inputType = isPassword ? (showPassword ? "text" : "password") : type;

    const borderClass = error
      ? "border-rose-500 focus:ring-rose-500/50"
      : success
      ? "border-emerald-500 focus:ring-emerald-500/50"
      : "border-zinc-700 focus:ring-blue-500/50";

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-sm font-medium text-zinc-300">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={id}
            type={inputType}
            className={`w-full rounded-lg border bg-zinc-900 px-3 py-2.5 text-sm text-zinc-50 placeholder:text-zinc-500 outline-none focus:ring-2 transition-all duration-200 ${borderClass} ${isPassword ? "pr-10" : ""} ${className}`}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors"
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          )}
        </div>
        {helperText && !error && !success && (
          <p className="text-xs text-zinc-500">{helperText}</p>
        )}
        {error && (
          <p className="text-xs text-rose-400" role="alert">
            {error}
          </p>
        )}
        {success && !error && (
          <p className="text-xs text-emerald-400">{success}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
