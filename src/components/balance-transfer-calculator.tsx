import { CalcExpertButton } from "@/components/calc-expert-button";
import { useState, useMemo } from "react";
import { emi, formatCurrency, formatINR } from "@/lib/finance";
import { SliderField } from "@/components/slider-field";
import { TenureField } from "@/components/tenure-field";

export function BalanceTransferCalculator() {
  const [principal, setPrincipal] = useState(4000000);
  const [remainingMonths, setRemainingMonths] = useState(0);
  const [currentRate, setCurrentRate] = useState(10.5);
  const [newRate, setNewRate] = useState(8.5);
  const [processingFee, setProcessingFee] = useState(20000);

  const result = useMemo(() => {
    const n = remainingMonths;
    if (n <= 0) return { oldEmi: 0, newEmi: 0, monthlySavings: 0, grossInterestSaved: 0, netSavings: 0, breakevenMonths: Infinity };
    const oldEmi = emi(principal, currentRate, remainingMonths / 12);
    const newEmi = emi(principal, newRate, remainingMonths / 12);
    const monthlySavings = oldEmi - newEmi;
    const oldTotalInterest = oldEmi * n - principal;
    const newTotalInterest = newEmi * n - principal;
    const grossInterestSaved = oldTotalInterest - newTotalInterest;
    const netSavings = grossInterestSaved - processingFee;
    const breakevenMonths = monthlySavings > 0 ? processingFee / monthlySavings : Infinity;
    return { oldEmi, newEmi, monthlySavings, grossInterestSaved, netSavings, breakevenMonths };
  }, [principal, remainingMonths, currentRate, newRate, processingFee]);

  return (
    <div className="glass-card p-6 sm:p-8" id="balance-transfer">
      <div className="mb-6">
        <p className="eyebrow">Balance Transfer Calculator</p>
        <h3 className="mt-2 text-2xl font-extrabold sm:text-3xl">
          Is a <span className="gold-text-static">transfer worth it?</span>
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Compare your current loan against a lower-rate offer and see the real net savings after
          fees.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 lg:items-stretch">
        <div className="flex flex-col gap-7 lg:justify-evenly">
          <SliderField
            label="Outstanding Principal"
            value={principal}
            onChange={setPrincipal}
            min={100000}
            max={100000000}
            step={100000}
            format={formatCurrency}
            ariaLabel="Outstanding principal"
          />

          <TenureField
            label="Remaining Tenure"
            months={remainingMonths}
            onChange={setRemainingMonths}
            maxMonths={360}
            ariaLabel="Remaining tenure"
          />

          <div className="grid gap-6 sm:grid-cols-2">
            <SliderField
              label="Current Rate"
              headerAlign="start"
              value={currentRate}
              onChange={setCurrentRate}
              min={5}
              max={24}
              step={0.1}
              suffix="%"
              ariaLabel="Current interest rate"
            />
            <SliderField
              label="New Offer Rate"
              headerAlign="end"
              value={newRate}
              onChange={setNewRate}
              min={5}
              max={24}
              step={0.1}
              suffix="%"
              ariaLabel="New interest rate"
            />
          </div>

          <SliderField
            label="Processing Fee (New Lender)"
            value={processingFee}
            onChange={setProcessingFee}
            min={0}
            max={200000}
            step={5000}
            format={formatINR}
            ariaLabel="Processing fee"
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-gold/20 bg-gradient-to-b from-gold/5 to-transparent p-4 text-center">
              <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                Current EMI
              </p>
              <p className="mt-1 text-lg font-extrabold text-foreground sm:text-xl">
                {formatINR(result.oldEmi)}
              </p>
            </div>
            {/* The new EMI is the answer, so its tile breathes with a soft gold glow and its figure pops each time it changes. */}
            <div className="glow-pulse rounded-xl border border-gold/45 bg-gradient-to-b from-gold/15 to-transparent p-4 text-center">
              <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                New EMI
              </p>
              <p
                key={Math.round(result.newEmi)}
                className="num-pop mt-1 text-lg font-extrabold text-foreground sm:text-xl"
              >
                {formatINR(result.newEmi)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="relative flex w-full flex-1 flex-col justify-center overflow-hidden rounded-2xl border border-gold/20 panel-light p-8 text-center">
            <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-gold/10 blur-[50px]"></div>
            <p className="relative text-xs font-bold tracking-[0.2em] text-gold-dark uppercase">
              Net Savings
            </p>
            <p className="relative mt-3 text-4xl font-extrabold text-navy sm:text-5xl dark:text-white">
              {formatCurrency(Math.max(result.netSavings, 0))}
            </p>
            <div className="relative mt-5 h-px w-full bg-gold/20"></div>
            <div className="relative mt-5 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                  Monthly Savings
                </p>
                <p className="mt-1 text-lg font-extrabold text-gold">
                  {formatINR(Math.max(result.monthlySavings, 0))}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                  Fee Breakeven
                </p>
                <p className="mt-1 text-lg font-extrabold text-gold">
                  {isFinite(result.breakevenMonths)
                    ? `${Math.ceil(result.breakevenMonths)} ${Math.ceil(result.breakevenMonths) === 1 ? "month" : "months"}`
                    : "—"}
                </p>
              </div>
            </div>
            <p className="relative mt-5 text-[11px] text-muted-foreground">
              Excludes any foreclosure charges from your current lender — ask us to check before you
              switch.
            </p>
          </div>
          <CalcExpertButton />
        </div>
      </div>
    </div>
  );
}
