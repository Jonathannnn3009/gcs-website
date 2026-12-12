import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useBankRates } from "@/lib/site-content";
import { SliderField } from "@/components/slider-field";
import { TenureField } from "@/components/tenure-field";

function formatCurrency(n: number): string {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  return `₹${n.toLocaleString("en-IN")}`;
}

const LOAN_PRESETS = [
  { label: "₹30 L", value: 3000000 },
  { label: "₹50 L", value: 5000000 },
  { label: "₹75 L", value: 7500000 },
  { label: "₹1 Cr", value: 10000000 },
  { label: "₹2 Cr", value: 20000000 },
];

function formatINR(n: number): string {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export function EmiCalculator() {
  const { defaultEmiRate } = useBankRates();
  const [principal, setPrincipal] = useState(5000000);
  const [rate, setRateValue] = useState(defaultEmiRate);
  const rateTouched = useRef(false);
  const setRate = (v: number) => {
    rateTouched.current = true;
    setRateValue(v);
  };
  useEffect(() => {
    if (!rateTouched.current) setRateValue(defaultEmiRate);
  }, [defaultEmiRate]);
  const [months, setMonths] = useState(0);

  const result = useMemo(() => {
    const r = rate / 12 / 100;
    const n = months;
    if (n <= 0) return { emi: 0, totalInterest: 0, totalAmount: 0 };
    if (r === 0) {
      const emi = principal / n;
      return { emi, totalInterest: 0, totalAmount: principal };
    }
    const emi = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalAmount = emi * n;
    const totalInterest = totalAmount - principal;
    return { emi, totalInterest, totalAmount };
  }, [principal, rate, months]);

  const principalPercent = result.totalAmount > 0 ? (principal / result.totalAmount) * 100 : 0;
  const interestPercent = result.totalAmount > 0 ? (result.totalInterest / result.totalAmount) * 100 : 0;

  // SVG donut chart
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const principalArc = (principalPercent / 100) * circumference;
  // The ring's centre is small, so a big EMI is shown short (₹1.25 L, ₹1.02 Cr) and the type shrinks to fit what is shown.
  const centreAmount =
    result.emi >= 10_000_000
      ? `₹${(result.emi / 10_000_000).toFixed(2)} Cr`
      : result.emi >= 100_000
        ? `₹${(result.emi / 100_000).toFixed(2)} L`
        : formatINR(result.emi);
  const centreSize =
    centreAmount.length <= 7 ? "text-base" : centreAmount.length <= 8 ? "text-sm" : "text-xs";
  const interestArc = (interestPercent / 100) * circumference;

  return (
    <div className="glass-card p-4 sm:p-5" id="emi-calculator">
      <div className="mb-4">
        <p className="eyebrow">EMI Calculator</p>
        <h3 className="mt-2 text-2xl font-extrabold sm:text-3xl">
          Plan your loan <span className="gold-text-static">payments</span>
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Adjust the sliders to estimate your monthly EMI, total interest and total repayment.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2 lg:items-stretch">
        {/* Sliders */}
        <div className="flex flex-col gap-4 lg:justify-evenly">
          <SliderField
            label="Loan Amount"
            value={principal}
            onChange={setPrincipal}
            min={100000}
            max={100000000}
            step={100000}
            format={formatCurrency}
            minLabel="₹1 L"
            maxLabel="₹10 Cr"
            ariaLabel="Loan amount"
            presets={LOAN_PRESETS}
          />

          <SliderField
            label="Interest Rate (p.a.)"
            value={rate}
            onChange={setRate}
            min={1}
            max={24}
            step={0.1}
            suffix="%"
            minLabel="1%"
            maxLabel="24%"
            ariaLabel="Interest rate"
          />

          <TenureField
            label="Loan Tenure"
            months={months}
            onChange={setMonths}
            maxMonths={360}
            ariaLabel="Loan tenure"
            showEnds
          />
        </div>

        {/* Results: the figures lead, then the split, then the call to action */}
        <div className="flex flex-col rounded-2xl border border-gold/25 bg-gold-pale/25 p-3.5 sm:p-4">
          <dl className="space-y-2 border-b border-gold/25 pb-3">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-sm text-muted-foreground">Monthly EMI</dt>
              <dd className="text-2xl font-extrabold text-navy sm:text-3xl dark:text-white">
                {formatINR(result.emi)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-sm text-muted-foreground">Total interest</dt>
              <dd className="text-base font-bold text-navy dark:text-white">
                {formatINR(result.totalInterest)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-sm text-muted-foreground">Total payable amount</dt>
              <dd className="text-base font-bold text-navy dark:text-white">
                {formatINR(result.totalAmount)}
              </dd>
            </div>
          </dl>

          <div className="flex flex-1 flex-col items-center justify-center py-1">
            <div className="relative">
              <svg width="136" height="136" viewBox="0 0 200 200" className="drop-shadow-lg">
                {/* Background circle */}
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="oklch(0.91 0.012 255)"
                  strokeWidth="20"
                />
                {/* Interest arc */}
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="oklch(0.15 0.04 264)"
                  strokeWidth="20"
                  strokeDasharray={`${interestArc} ${circumference - interestArc}`}
                  strokeDashoffset={0}
                  transform="rotate(-90 100 100)"
                  className="transition-all duration-700 ease-out"
                  strokeLinecap="round"
                />
                {/* Principal arc */}
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="url(#goldGradient)"
                  strokeWidth="20"
                  strokeDasharray={`${principalArc} ${circumference - principalArc}`}
                  strokeDashoffset={-interestArc}
                  transform="rotate(-90 100 100)"
                  className="transition-all duration-700 ease-out"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="color-mix(in srgb, var(--gold) 86%, white)" />
                    <stop
                      offset="50%"
                      stopColor="color-mix(in srgb, var(--gold-light) 86%, white)"
                    />
                    <stop offset="100%" stopColor="color-mix(in srgb, var(--gold) 86%, white)" />
                  </linearGradient>
                </defs>
              </svg>
              {/* Center text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xs font-bold text-muted-foreground uppercase">EMI</span>
                <span
                  title={formatINR(result.emi)}
                  className={`${centreSize} max-w-[5.2rem] text-center leading-tight font-extrabold whitespace-nowrap text-foreground`}
                >
                  {centreAmount}
                </span>
                <span className="text-[10px] text-muted-foreground">per month</span>
              </div>
            </div>

            {/* Legend */}
            <div className="mt-3 flex gap-6">
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ background: "color-mix(in srgb, var(--gold) 86%, white)" }}
                ></span>
                <span className="text-xs font-semibold">
                  Principal ({principalPercent.toFixed(0)}%)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-navy"></span>
                <span className="text-xs font-semibold">
                  Interest ({interestPercent.toFixed(0)}%)
                </span>
              </div>
            </div>
          </div>

          {/* the button closes the results, below the chart */}
          <Link to="/contact" className="gold-btn group w-full justify-center py-3">
            Talk to an Expert
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}
