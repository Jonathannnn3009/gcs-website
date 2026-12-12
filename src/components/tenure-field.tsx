// Tenure entered as years and months, so 6 months or 7 years 6 months can both be given. The value is kept in months.
import { useState } from "react";

/** "6 months", "1 year", "7 years 6 months". */
export function tenureText(months: number): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const part = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
  return [y ? part(y, "year") : "", m || !y ? part(m, "month") : ""].filter(Boolean).join(" ");
}

export function TenureField({
  label,
  months,
  maxMonths,
  onChange,
  ariaLabel,
  showEnds,
}: {
  label: string;
  months: number;
  /** Where the slider ends. A longer tenure can still be typed. */
  maxMonths: number;
  onChange: (months: number) => void;
  ariaLabel: string;
  showEnds?: boolean;
}) {
  // What is being typed (null = show the current value), so a box can be cleared and keyed in again.
  const [draft, setDraft] = useState<{ part: "y" | "m"; text: string } | null>(null);
  const years = Math.floor(months / 12);
  const rest = months % 12;

  const type = (part: "y" | "m", text: string) => {
    // Whole numbers only: a part of a year goes in the months box.
    const clean = text.replace(/\D/g, "").slice(0, 3);
    setDraft({ part, text: clean });
    const n = Number(clean || 0);
    const total = part === "y" ? n * 12 + rest : years * 12 + n;
    // More than 11 months carries into years when the box is left.
    // An empty box is zero: the default is 0 years 0 months, and a person can leave it, clear it or change it.
    if (part === "y" || n <= 11) onChange(Math.max(total, 0));
  };
  const leave = () => {
    if (draft?.part === "m" && Number(draft.text) > 11) onChange(years * 12 + Number(draft.text));
    setDraft(null);
  };

  const box = (part: "y" | "m", value: number, unit: string, name: string) => (
    <div className="flex min-w-[5.25rem] items-center gap-1 rounded-lg bg-secondary px-2.5 py-1">
      <input
        type="text"
        inputMode="numeric"
        value={draft?.part === part ? draft.text : String(value)}
        onChange={(e) => type(part, e.target.value)}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={leave}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className="w-9 min-w-0 flex-1 bg-transparent text-right text-[15px] font-bold text-gold-dark outline-none"
        aria-label={`${ariaLabel}: ${name}`}
      />
      <span className="text-[13px] font-bold text-gold-dark">{unit}</span>
    </div>
  );

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-semibold text-foreground">{label}</label>
        <div className="flex shrink-0 items-center gap-2">
          {box("y", years, "Yrs", "years")}
          {box("m", rest, rest === 1 ? "Month" : "Months", "months")}
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={maxMonths}
        step={1}
        value={Math.min(months, maxMonths)}
        onChange={(e) => {
          setDraft(null);
          onChange(Number(e.target.value));
        }}
        className="w-full"
        aria-label={ariaLabel}
        aria-valuetext={tenureText(months)}
      />
      {months === 0 ? <p className="mt-1 text-xs text-muted-foreground">Enter the tenure in years and months to see the result.</p> : null}
      {showEnds ? (
        <div className="mt-1 flex justify-between text-xs text-muted-foreground">
          <span>0</span>
          <span>{maxMonths / 12} Years</span>
        </div>
      ) : null}
    </div>
  );
}
