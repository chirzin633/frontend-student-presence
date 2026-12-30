import { forwardRef } from "react";

const BASE_INPUT_CLASS =
  "w-full px-3 py-2 text-sm bg-dash-bg border border-dash-border rounded text-text-primary placeholder-text-secondary focus:outline-none focus:border-brand-blue transition";

export function TextInput(props) {
  const { ref, error, className = "", ...rest } = props;

  return (
    <div className={className}>
      <input ref={ref} className={BASE_INPUT_CLASS} {...rest} />
      {error && <p className="text-xs text-brand-danger mt-1">{error}</p>}
    </div>
  );
}

export function SelectInput(props) {
  const { ref, error, children, className = "", ...rest } = props;

  return (
    <div className={className}>
      <select ref={ref} className={BASE_INPUT_CLASS} {...rest}>
        {children}
      </select>
      {error && <p className="text-xs text-brand-danger mt-1">{error}</p>}
    </div>
  );
}

export function Field(props) {
  const { htmlFor, label, isRequired = false, error, hint, children } = props;
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block text-xs font-medium text-text-secondary mb-1.5"
      >
        {label}
        {isRequired && <span className="text-brand-danger ml-1">*</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="text-xs text-text-secondary mt-1">{hint}</p>
      )}
      {error && <p className="text-xs text-brand-danger mt-1">{error}</p>}
    </div>
  );
}
