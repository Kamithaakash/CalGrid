"use client";

export interface PresetOption<T extends string = string> {
  id: T;
  label: string;
  description?: string;
}

export interface PresetButtonGroupProps<T extends string = string> {
  label: string;
  options: readonly PresetOption<T>[];
  selectedId?: T;
  onSelect: (id: T) => void;
}

export function PresetButtonGroup<T extends string = string>({
  label,
  options,
  selectedId,
  onSelect,
}: PresetButtonGroupProps<T>) {
  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-medium text-slate-600">{label}</span>
      <div
        role="group"
        aria-label={label}
        className="flex flex-wrap gap-2"
      >
        {options.map((option) => {
          const isSelected = option.id === selectedId;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              title={option.description}
              onClick={() => onSelect(option.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 ${
                isSelected
                  ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
