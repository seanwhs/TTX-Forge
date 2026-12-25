// Small accessible segmented control used for rigor modes and other exclusive toggles.
export interface ToggleOption<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

export function ToggleGroup<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: Array<ToggleOption<T>>;
  label?: string;
}) {
  return (
    <div role="group" aria-label={label ?? "mode"} className="flex items-end">
      <div className="flex overflow-hidden rounded-xl border border-slate-300">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            title={o.hint}
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={
              value === o.value
                ? "bg-brand-500 px-4 py-2 text-sm font-bold text-white"
                : "bg-white px-4 py-2 text-sm font-semibold text-ink-soft hover:bg-brand-50"
            }
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
