
export const inputClass =
  'w-full rounded-md border border-line bg-white px-3 py-2.5 text-[15px] text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:bg-paper';

export function Field({ label, error, hint, className = '', children }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>}
      {children}
      {hint && !error && <span className="mt-1 block text-sm text-muted">{hint}</span>}
      {error && <span className="mt-1 block text-sm text-danger" role="alert">{error}</span>}
    </label>
  );
}

export function Input({ label, error, hint, className = '', ...props }) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      <input className={inputClass} {...props} />
    </Field>
  );
}

export function Textarea({ label, error, hint, className = '', rows = 4, ...props }) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      <textarea rows={rows} className={inputClass} {...props} />
    </Field>
  );
}

// options: ['a','b'] or [{ value, label }]
export function Select({ label, error, hint, options = [], placeholder, className = '', ...props }) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      <select className={inputClass} {...props}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => {
          const { value, label: text } = typeof o === 'string' ? { value: o, label: o.replace(/-/g, ' ') } : o;
          return <option key={value} value={value}>{text}</option>;
        })}
      </select>
    </Field>
  );
}

export function Checkbox({ label, className = '', ...props }) {
  return (
    <label className={`flex cursor-pointer items-center gap-2 text-[15px] ${className}`}>
      <input type="checkbox" className="size-4 accent-brand" {...props} />
      {label}
    </label>
  );
}
