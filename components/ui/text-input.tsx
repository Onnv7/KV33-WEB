import { InputHTMLAttributes, ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
}

export default function Input({
  label,
  error,
  helperText,
  leftIcon,
  rightElement,
  className = "",
  id,
  ...props
}: InputProps) {
  return (
    <div className="w-full">
      {/* Label */}
      {label && (
        <label
          htmlFor={id}
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          {label}
          {props.required && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      {/* Input wrapper */}
      <div className="relative">
        {/* Left icon */}
        {leftIcon && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
            {leftIcon}
          </div>
        )}

        <input
          id={id}
          className={`
            w-full rounded-xl border bg-white
            py-3 px-4
            text-sm text-gray-900
            shadow-sm
            outline-none
            transition-all duration-200

            placeholder:text-gray-400

            hover:border-gray-300

            focus:border-blue-500
            focus:ring-4
            focus:ring-blue-500/10

            disabled:cursor-not-allowed
            disabled:bg-gray-50
            disabled:text-gray-400

            ${leftIcon ? "pl-11" : ""}
            ${rightElement ? "pr-11" : ""}

            ${
              error
                ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                : "border-gray-200"
            }

            ${className}
          `}
          {...props}
        />

        {/* Right element */}
        {rightElement && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {rightElement}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-500">{error}</p>
      )}

      {/* Helper text */}
      {!error && helperText && (
        <p className="mt-1.5 text-xs text-gray-500">{helperText}</p>
      )}
    </div>
  );
}
