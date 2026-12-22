import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export const inputClass =
  "w-full rounded-md border border-line bg-white px-3 py-2.5 text-[15px] text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:bg-paper";

export function Field({ label, error, hint, className = "", children }) {
  return (
    <label className={`block ${className}`}>
      {label && (
        <span className="mb-1 block text-sm font-semibold text-ink">
          {label}
        </span>
      )}
      {children}
      {hint && !error && (
        <span className="mt-1 block text-sm text-muted">{hint}</span>
      )}
      {error && (
        <span
          className="mt-1 block text-sm font-medium text-red-600"
          role="alert"
        >
          {error}
        </span>
      )}
    </label>
  );
}

export function Input({ label, error, hint, className = "", ...props }) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      <input className={inputClass} {...props} />
    </Field>
  );
}

export function Textarea({
  label,
  error,
  hint,
  className = "",
  rows = 4,
  ...props
}) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      <textarea rows={rows} className={inputClass} {...props} />
    </Field>
  );
}

// options: ['a','b'] or [{ value, label }]
export function Select({
  label,
  error,
  hint,
  options = [],
  placeholder,
  className = "",
  ...props
}) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      <select className={inputClass} {...props}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => {
          const { value, label: text } =
            typeof o === "string"
              ? { value: o, label: o.replace(/-/g, " ") }
              : o;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
    </Field>
  );
}

export function Checkbox({ label, className = "", ...props }) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-2 text-[15px] ${className}`}
    >
      <input type="checkbox" className="size-4 accent-brand" {...props} />
      {label}
    </label>
  );
}

// Password box with a show/hide eye button
export function PasswordInput({
  label,
  error,
  hint,
  className = "",
  ...props
}) {
  const [show, setShow] = useState(false);
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          className={`${inputClass} pr-11`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted hover:text-ink"
        >
          {show ? (
            <EyeOff className="size-5" aria-hidden />
          ) : (
            <Eye className="size-5" aria-hidden />
          )}
        </button>
      </div>
    </Field>
  );
}

// Red message shown BELOW the fields (wrong password, wrong code, attempts left...)
export function FormError({ message }) {
  if (!message) return null;
  return (
    <p className="text-sm font-semibold text-red-600" role="alert">
      {message}
    </p>
  );
}
