import { LIMITS } from "@/lib/lead-validation";

/** Labeled input, select or textarea with an optional hint and error message. */
export function Field({ as: Control = "input", id, label, hint, error, children, ...props }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");

  return (
    <div>
      <label htmlFor={id} className="block font-bold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-base text-slate">
          {hint}
        </p>
      )}
      <Control
        id={id}
        className="field mt-1.5"
        maxLength={Control === "select" ? undefined : LIMITS[props.name]}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...props}
      >
        {children}
      </Control>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-base font-semibold text-rust">
          {error}
        </p>
      )}
    </div>
  );
}

export function OptionList({ options }) {
  return options.map((option) => (
    <option key={option.id} value={option.id}>
      {option.label}
    </option>
  ));
}

/** Radio buttons styled as selectable cards. */
export function RadioCards({ legend, name, options, value, onChange, className }) {
  return (
    <fieldset>
      <legend className="font-bold">{legend}</legend>
      <div className={`mt-2 grid gap-2 ${className}`}>
        {options.map((option) => (
          <label
            key={option.id}
            className="flex cursor-pointer items-start gap-3 rounded-md border border-slate bg-white px-3 py-2.5 not-has-checked:hover:border-navy not-has-checked:hover:bg-sand not-has-checked:active:bg-line has-checked:border-navy has-checked:bg-navy has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal"
          >
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={value === option.id}
              onChange={() => onChange(option.id)}
              className="mt-1.5 size-4 shrink-0 accent-amber outline-none"
            />
            <span className="leading-snug">
              <span className="font-semibold">{option.label}</span>
              {option.hint && <span className="block text-base">{option.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
