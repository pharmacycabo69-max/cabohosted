'use client';

export function Options({ name, legend, value, onChange, options }: { name: string; legend: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <fieldset>
      <legend className="font-semibold">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map(([v, label]) => (
          <label key={v} className="cursor-pointer rounded-full border border-navy/40 px-5 py-2.5 text-sm hover:border-navy has-[:checked]:border-navy has-[:checked]:bg-navy has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-terracotta">
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} required className="sr-only" />{label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
