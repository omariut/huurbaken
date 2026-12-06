import type { UseFormRegisterReturn } from "react-hook-form";
import { cn } from "@/lib/utils";

type ChoiceGroupProps = {
  /** Unique prefix (useId) so ids never collide between mounted copies. */
  idPrefix: string;
  name: string;
  legend: string;
  options: readonly { value: string; label: string; description?: string }[];
  register: UseFormRegisterReturn;
  error?: string;
  columns?: 1 | 2 | 3;
};

// Native radio buttons styled as cards. A fieldset/legend gives the group
// its accessible name; arrow keys move between options natively. The error
// is linked on the fieldset (aria-invalid isn't valid on radio inputs).
export function ChoiceGroup({ idPrefix, name, legend, options, register, error, columns = 2 }: ChoiceGroupProps) {
  const errorId = error ? `${idPrefix}-${name}-error` : undefined;

  return (
    <fieldset aria-describedby={errorId} className="space-y-2">
      <legend className="mb-2 text-sm font-semibold text-ink">{legend}</legend>
      <div
        className={cn(
          "grid gap-2",
          columns === 2 && "sm:grid-cols-2",
          columns === 3 && "sm:grid-cols-3",
        )}
      >
        {options.map((o) => {
          const id = `${idPrefix}-${name}-${o.value}`;
          return (
            <label
              key={o.value}
              htmlFor={id}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border bg-white p-3.5 transition-colors",
                "hover:border-navy/40 has-checked:border-navy has-checked:bg-stone has-checked:ring-1 has-checked:ring-navy",
                "has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                error ? "border-error" : "border-stone-200",
              )}
            >
              <input
                id={id}
                type="radio"
                value={o.value}
                className="mt-0.5 size-4 shrink-0 accent-navy"
                {...register}
              />
              <span className="space-y-0.5">
                <span className="block font-medium text-ink">{o.label}</span>
                {o.description && <span className="block text-sm">{o.description}</span>}
              </span>
            </label>
          );
        })}
      </div>
      {error && (
        <p id={errorId} className="text-sm font-medium text-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
