export interface MortgageResult {
  loanAmount: number;
  depositAmount: number;
  monthlyPayment: number;
  totalRepayable: number;
  totalInterest: number;
}

export function calculateMortgage(
  price: number,
  depositPercent: number,
  annualRatePercent: number,
  termYears: number
): MortgageResult {
  const safePrice = Math.max(0, price);
  const depositAmount = Math.round((safePrice * Math.min(Math.max(depositPercent, 0), 95)) / 100);
  const loanAmount = Math.max(0, safePrice - depositAmount);
  const months = Math.max(1, Math.round(termYears * 12));
  const monthlyRate = Math.max(0, annualRatePercent) / 100 / 12;

  let monthlyPayment = 0;
  if (loanAmount > 0) {
    if (monthlyRate === 0) {
      monthlyPayment = loanAmount / months;
    } else {
      const factor = Math.pow(1 + monthlyRate, months);
      monthlyPayment = (loanAmount * (monthlyRate * factor)) / (factor - 1);
    }
  }

  const totalRepayable = monthlyPayment * months;
  const totalInterest = Math.max(0, totalRepayable - loanAmount);

  return {
    loanAmount,
    depositAmount,
    monthlyPayment: Math.round(monthlyPayment),
    totalRepayable: Math.round(totalRepayable),
    totalInterest: Math.round(totalInterest),
  };
}

export type BuyerType = "standard" | "first-time" | "additional";

export interface StampDutyResult {
  totalTax: number;
  effectiveRate: number;
  bands: { label: string; rate: number; tax: number }[];
}

// England & Northern Ireland SDLT rates (post-April 2025 thresholds)
export function calculateStampDuty(price: number, buyerType: BuyerType): StampDutyResult {
  const p = Math.max(0, Math.floor(price));
  const bands: { label: string; rate: number; tax: number }[] = [];

  const addBand = (from: number, to: number, rate: number, label: string) => {
    if (p <= from) return;
    const taxable = Math.min(p, to) - from;
    if (taxable > 0) {
      bands.push({ label, rate, tax: Math.round(taxable * rate) });
    }
  };

  if (buyerType === "first-time" && p <= 500000) {
    addBand(0, 300000, 0, "Up to £300,000");
    addBand(300000, 500000, 0.05, "£300,001 to £500,000");
  } else {
    const surcharge = buyerType === "additional" ? 0.05 : 0;
    addBand(0, 125000, 0 + surcharge, "Up to £125,000");
    addBand(125000, 250000, 0.02 + surcharge, "£125,001 to £250,000");
    addBand(250000, 925000, 0.05 + surcharge, "£250,001 to £925,000");
    addBand(925000, 1500000, 0.1 + surcharge, "£925,001 to £1,500,000");
    addBand(1500000, Infinity, 0.12 + surcharge, "Over £1,500,000");
  }

  const totalTax = bands.reduce((sum, b) => sum + b.tax, 0);
  const effectiveRate = p > 0 ? Number(((totalTax / p) * 100).toFixed(2)) : 0;

  return { totalTax, effectiveRate, bands };
}

export function formatGBP(amount: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(amount);
}
