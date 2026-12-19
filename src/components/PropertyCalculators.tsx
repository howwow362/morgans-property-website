"use client";

import { useState } from "react";
import { Calculator, Landmark } from "lucide-react";
import {
  BuyerType,
  calculateMortgage,
  calculateStampDuty,
  formatGBP,
} from "@/lib/calculators";

export function PropertyCalculators({ defaultPrice }: { defaultPrice: number }) {
  const [price, setPrice] = useState(defaultPrice);
  const [depositPct, setDepositPct] = useState(15);
  const [rate, setRate] = useState(4.65);
  const [term, setTerm] = useState(25);
  const [buyerType, setBuyerType] = useState<BuyerType>("standard");

  const mortgage = calculateMortgage(price, depositPct, rate, term);
  const sdlt = calculateStampDuty(price, buyerType);

  return (
    <div id="calculators" className="grid grid-cols-1 lg:grid-cols-2 gap-6 scroll-mt-24">
      {/* UK Mortgage Calculator */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <span className="w-9 h-9 rounded-xl bg-emerald-900/10 text-emerald-900 flex items-center justify-center">
            <Calculator className="w-5 h-5" />
          </span>
          <div>
            <h3 className="font-bold text-slate-950 text-lg">UK Mortgage Calculator</h3>
            <p className="text-xs text-slate-500">Indicative monthly repayment estimate</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Property Price (£)
            </label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm font-semibold"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Deposit ({depositPct}%)
              </label>
              <input
                type="number"
                min={5}
                max={90}
                value={depositPct}
                onChange={(e) => setDepositPct(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Rate (%)
              </label>
              <input
                type="number"
                step="0.05"
                min={0.5}
                max={15}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Term (yrs)
              </label>
              <input
                type="number"
                min={5}
                max={40}
                value={term}
                onChange={(e) => setTerm(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="rounded-xl bg-emerald-950 text-white p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-emerald-200">Estimated Monthly Payment</p>
              <p className="text-2xl font-bold text-lime-300 mt-0.5">
                {formatGBP(mortgage.monthlyPayment)} / mo
              </p>
            </div>
            <div className="text-right text-xs text-slate-300 space-y-0.5">
              <p>Deposit: {formatGBP(mortgage.depositAmount)}</p>
              <p>Loan: {formatGBP(mortgage.loanAmount)}</p>
            </div>
          </div>
          <p className="text-[11px] text-slate-400">
            Illustration only — speak to an FCA-regulated mortgage adviser for personalised rates.
          </p>
        </div>
      </div>

      {/* UK Stamp Duty (SDLT) Calculator */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <span className="w-9 h-9 rounded-xl bg-emerald-900/10 text-emerald-900 flex items-center justify-center">
            <Landmark className="w-5 h-5" />
          </span>
          <div>
            <h3 className="font-bold text-slate-950 text-lg">UK Stamp Duty (SDLT)</h3>
            <p className="text-xs text-slate-500">England &amp; Northern Ireland residential rates</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "standard", label: "Home Mover" },
                { id: "first-time", label: "First-Time" },
                { id: "additional", label: "Additional" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setBuyerType(opt.id)}
                className={`py-2 px-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  buyerType === opt.id
                    ? "bg-emerald-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-slate-950 text-white p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-300">Estimated Stamp Duty</p>
              <p className="text-2xl font-bold text-lime-300 mt-0.5">{formatGBP(sdlt.totalTax)}</p>
            </div>
            <div className="text-right text-xs text-slate-300">
              <p>Effective rate</p>
              <p className="font-bold text-white text-sm">{sdlt.effectiveRate}%</p>
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            {sdlt.bands.map((b) => (
              <div key={b.label} className="flex items-center justify-between text-slate-600">
                <span>
                  {b.label} ({Math.round(b.rate * 100)}%)
                </span>
                <span className="font-semibold text-slate-900">{formatGBP(b.tax)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
