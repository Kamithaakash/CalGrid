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
        className="no-scrollbar -mx-1 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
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
              className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 sm:min-h-0 sm:px-3 sm:py-1.5 ${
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
