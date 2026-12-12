import { CalcExpertButton } from "@/components/calc-expert-button";
import { useState, useMemo } from "react";
import { formatCurrency } from "@/lib/finance";
import { useStampDutyRates } from "@/lib/page-lists";
import { SliderField } from "@/components/slider-field";

export function StampDutyCalculator() {
  const STAMP_DUTY_RATES = useStampDutyRates();
  const STATES = Object.keys(STAMP_DUTY_RATES);
  const [propertyValue, setPropertyValue] = useState(6000000);
  const [state, setState] = useState("Maharashtra");
  const [buyer, setBuyer] = useState<"male" | "female">("male");

  const result = useMemo(() => {
    const rates = STAMP_DUTY_RATES[state] ?? Object.values(STAMP_DUTY_RATES)[0]!;
    const hasFemaleRate = rates.stampDutyFemale !== undefined;
    const stampDutyPercent =
      buyer === "female" && hasFemaleRate ? rates.stampDutyFemale! : rates.stampDuty;
    const stampDuty = (propertyValue * stampDutyPercent) / 100;
    const registration = (propertyValue * rates.registration) / 100;
    return {
      stampDuty,
      registration,
      total: stampDuty + registration,
      rates,
      stampDutyPercent,
      hasFemaleRate,
    };
  }, [propertyValue, state, buyer, STAMP_DUTY_RATES]);

  return (
    <div className="glass-card p-6 sm:p-8" id="stamp-duty">
      <div className="mb-6">
        <p className="eyebrow">Stamp Duty Calculator</p>
        <h3 className="mt-2 text-2xl font-extrabold sm:text-3xl">
          Know your <span className="gold-text-static">registration costs</span>
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Estimate stamp duty and registration charges on a property purchase, state-wise.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 lg:items-stretch">
        <div className="flex flex-col gap-7 lg:justify-evenly">
          <div className="grid grid-cols-2 items-end gap-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-foreground">State / UT</label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm font-semibold text-navy focus:border-gold/50 focus:outline-none dark:text-white dark:bg-card"
                aria-label="State"
              >
                {STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-foreground">
                Property Registered In Name Of
              </label>
              <select
                value={buyer}
                onChange={(e) => setBuyer(e.target.value as "male" | "female")}
                className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm font-semibold text-navy focus:border-gold/50 focus:outline-none dark:text-white dark:bg-card"
                aria-label="Buyer"
              >
                <option value="male">Male / Joint</option>
                <option value="female">Female (sole owner)</option>
              </select>
            </div>
          </div>

          <SliderField
            label="Property Value"
            value={propertyValue}
            onChange={setPropertyValue}
            min={100000}
            max={100000000}
            step={100000}
            format={formatCurrency}
            minLabel="₹1 L"
            maxLabel="₹10 Cr"
            ariaLabel="Property value"
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-gold/20 bg-gradient-to-b from-gold/5 to-transparent p-4 text-center">
              <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                Stamp Duty Rate
              </p>
              <p className="mt-1 text-lg font-extrabold text-foreground sm:text-xl">
                {result.stampDutyPercent}%
              </p>
            </div>
            <div className="rounded-xl border border-gold/20 bg-gradient-to-b from-gold/5 to-transparent p-4 text-center">
              <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                Registration Rate
              </p>
              <p className="mt-1 text-lg font-extrabold text-foreground sm:text-xl">
                {result.rates.registration}%
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">
            {result.hasFemaleRate
              ? "This state charges a lower stamp duty rate when the property is registered solely in a woman's name."
              : `${state} doesn't publish a separate female-buyer stamp duty rate — the standard rate applies regardless of the owner's gender.`}
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="relative flex w-full flex-1 flex-col justify-center overflow-hidden rounded-2xl border border-gold/20 panel-light p-8 text-center">
            <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-gold/10 blur-[50px]"></div>
            <p className="relative text-xs font-bold tracking-[0.2em] text-gold-dark uppercase">
              Total Payable
            </p>
            <p className="relative mt-3 text-4xl font-extrabold text-navy sm:text-5xl dark:text-white">
              {formatCurrency(result.total)}
            </p>
            <div className="relative mt-5 h-px w-full bg-gold/20"></div>
            <div className="relative mt-5 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                  Stamp Duty
                </p>
                <p className="mt-1 text-lg font-extrabold text-gold">
                  {formatCurrency(result.stampDuty)}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                  Registration
                </p>
                <p className="mt-1 text-lg font-extrabold text-gold">
                  {formatCurrency(result.registration)}
                </p>
              </div>
            </div>
            <p className="relative mt-5 text-[11px] text-muted-foreground">
              Indicative rates — actual duty varies by locality, gender concessions and property
              type. Confirm with your sub-registrar.
            </p>
          </div>
          <CalcExpertButton />
        </div>
      </div>
    </div>
  );
}
