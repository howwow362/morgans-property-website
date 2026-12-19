// Morgan's Property — branded admin PDF document library generator.
// Runs fully client-side with pdf-lib (no server round-trip needed).
import {
  PDFDocument,
  PDFFont,
  PDFPage,
  StandardFonts,
  rgb,
  RGB,
} from "pdf-lib";
import type { AgencySettings } from "@/lib/types";

export interface DocPrefill {
  clientName: string;
  clientEmail: string;
  propertyAddress: string;
  price: string;
  buyerDetails: string;
  staffName: string;
  date: string;
  extraNotes: string;
  /** Staff role / job title, used on Staff Onboarding documents. */
  staffRole?: string;
}

export type DocStageId =
  | "valuation"
  | "instruction"
  | "marketing"
  | "offers"
  | "lettings"
  | "general"
  | "client-onboarding"
  | "staff-onboarding";

export interface DocTemplate {
  id: string;
  stage: DocStageId;
  title: string;
  description: string;
}

export const DOC_STAGES: { id: DocStageId; label: string; blurb: string }[] = [
  { id: "valuation", label: "Valuation & Appraisal", blurb: "Market appraisal visits and written reports" },
  { id: "instruction", label: "Instruction & Compliance", blurb: "Terms of business, disclosures and ID checks" },
  { id: "marketing", label: "Marketing & Viewings", blurb: "Viewing feedback and key holding" },
  { id: "offers", label: "Offers & Sale Progression", blurb: "Offers, memorandum of sale and progression" },
  { id: "lettings", label: "Lettings", blurb: "Landlord instruction, tenancies, deposits, inventory and repairs" },
  { id: "general", label: "General & Referrals", blurb: "Referral and introducer agreements" },
  { id: "client-onboarding", label: "Client Onboarding", blurb: "Welcome pack, Client Portal guide, onboarding checklist and service timeline" },
  { id: "staff-onboarding", label: "Staff Onboarding", blurb: "Induction, agreements, commission, confidentiality, Right to Work, safety and conduct" },
];

export const DOC_TEMPLATES: DocTemplate[] = [
  {
    id: "valuation-appraisal-sheet",
    stage: "valuation",
    title: "Property Valuation Appraisal Sheet & Checklist",
    description: "Room-by-room notes, condition, parking, garden, EPC, tenure, comparables, recommended price and vendor motivation.",
  },
  {
    id: "market-appraisal-report",
    stage: "valuation",
    title: "Written Market Appraisal Report",
    description: "Client-facing report with recommended asking price, suggested price range, marketing plan, fees and next steps.",
  },
  {
    id: "seller-instruction-agreement",
    stage: "instruction",
    title: "Seller Instruction & Sole Agency Agreement",
    description: "Agency terms, asking price, fee structure, sole agency period, cancellation notice and signature blocks.",
  },
  {
    id: "property-info-fixtures",
    stage: "instruction",
    title: "Property Information & Fixtures Form",
    description: "Seller disclosures, utilities, boiler servicing, boundaries and included fixtures & fittings checklist.",
  },
  {
    id: "aml-id-checklist",
    stage: "instruction",
    title: "AML & ID Verification Checklist",
    description: "Photo ID, proof of address, Land Registry ownership, source of funds / PEP checks and staff sign-off.",
  },
  {
    id: "viewing-feedback-sheet",
    stage: "marketing",
    title: "Viewing Appointment & Buyer Feedback Form",
    description: "Viewing date/time, viewer details, buying position, impressions and follow-up action.",
  },
  {
    id: "key-holding-authorisation",
    stage: "marketing",
    title: "Key Holding & Access Authorisation Form",
    description: "Key sets held, alarm/access notes, unaccompanied viewing permission, vendor signature and key return log.",
  },
  {
    id: "offer-buyer-qualification",
    stage: "offers",
    title: "Offer Confirmation & Buyer Qualification Form",
    description: "Offer amount, buyer details, cash/mortgage/DIP, deposit and proof of funds, chain and conditions.",
  },
  {
    id: "memorandum-of-sale",
    stage: "offers",
    title: "Memorandum of Sale",
    description: "Property, agreed price, vendor and buyer solicitors, tenure, special conditions and target dates.",
  },
  {
    id: "sales-progression-tracker",
    stage: "offers",
    title: "Sales Progression Checklist (Instruction to Completion)",
    description: "Tick-box milestones from instruction through offer, searches, mortgage, exchange, completion and key handover.",
  },
  {
    id: "landlord-compliance-checklist",
    stage: "lettings",
    title: "Landlord Instruction & Compliance Checklist",
    description: "EPC, Gas Safety CP12, EICR, smoke/CO alarms, Right to Rent, How to Rent, deposit protection and inventory.",
  },
  {
    id: "sales-particulars-checklist",
    stage: "marketing",
    title: "Sales Particulars Checklist",
    description: "Room measurements, photography, floorplan, EPC, council tax band, tenure, key selling points and vendor approval sign-off.",
  },
  {
    id: "right-to-rent-checklist",
    stage: "lettings",
    title: "Right to Rent Verification Checklist",
    description: "Home Office share code, passport / visa check, copies retained, follow-up date and staff sign-off.",
  },
  {
    id: "ast-agreement-summary",
    stage: "lettings",
    title: "Assured Shorthold Tenancy (AST) Agreement Summary / Template",
    description: "Landlord and tenant details, rent and payment date, deposit, start date and term, key obligations and signature blocks.",
  },
  {
    id: "inventory-check-in-out",
    stage: "lettings",
    title: "Property Inventory & Check-In / Check-Out Schedule",
    description: "Room-by-room condition and contents, meter readings, keys handed over, and check-in / check-out signatures.",
  },
  {
    id: "tenant-maintenance-request",
    stage: "lettings",
    title: "Tenant Maintenance & Repair Request Form",
    description: "Tenant and property details, issue description, urgency, access permission, contractor assignment and resolution sign-off.",
  },
  {
    id: "guarantor-agreement",
    stage: "lettings",
    title: "Guarantor Agreement Form",
    description: "Guarantor, tenant and property details, rent liability confirmation, ID / referencing check, witness and guarantor signatures.",
  },
  {
    id: "deposit-protection-prescribed-info",
    stage: "lettings",
    title: "Deposit Protection & Prescribed Information Form",
    description: "Scheme (DPS / TDS / MyDeposits), deposit amount, parties, protection date, prescribed information checklist and signatures.",
  },
  {
    id: "referral-fee-agreement",
    stage: "general",
    title: "Referral Fee Agreement Form",
    description: "Introducer / partner details, referred client and property, fee amount or percentage, payment trigger on completion, disclosure and signatures.",
  },
];

const EMERALD: RGB = rgb(6 / 255, 78 / 255, 59 / 255);
const LIME: RGB = rgb(190 / 255, 242 / 255, 100 / 255);
const INK: RGB = rgb(0.1, 0.12, 0.15);
const MUTED: RGB = rgb(0.38, 0.42, 0.47);
const LINE: RGB = rgb(0.62, 0.66, 0.7);
const ROW_ALT: RGB = rgb(0.95, 0.97, 0.96);
const HEAD_BG: RGB = rgb(0.9, 0.95, 0.92);
const WHITE: RGB = rgb(1, 1, 1);

const A4_W = 595.28;
const A4_H = 841.89;
const MARGIN_X = 42;
const CONTENT_W = A4_W - MARGIN_X * 2;

const TOP_NEXT = A4_H - 62;
const BOTTOM = 58;

const REPLACEMENTS: Record<string, string> = {
  "\u2018": "'",
  "\u2019": "'",
  "\u201C": '"',
  "\u201D": '"',
  "\u2013": "-",
  "\u2014": "-",
  "\u2026": "...",
  "\u00A0": " ",
  "\u2022": "-",
  "\u2610": "[ ]",
  "\u2713": "x",
};

/** Make text safe for the built-in WinAnsi fonts. */
function safe(text: string | undefined | null): string {
  if (!text) return "";
  let out = "";
  for (const ch of String(text)) {
    const rep = REPLACEMENTS[ch];
    if (rep !== undefined) {
      out += rep;
      continue;
    }
    const code = ch.codePointAt(0) ?? 0;
    if (ch === "\n") out += " ";
    else if (code >= 32 && code <= 126) out += ch;
    else if (code >= 160 && code <= 255) out += ch;
    else out += "?";
  }
  return out;
}

function formatDateUK(value: string): string {
  const v = (value || "").trim();
  if (!v) return "";
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (m) return m[3] + "/" + m[2] + "/" + m[1];
  return v;
}

function formatPrice(value: string): string {
  const v = (value || "").trim();
  if (!v) return "";
  if (/^[£\d,.\s]+$/.test(v)) {
    const n = Number(v.replace(/[£,\s]/g, ""));
    if (Number.isFinite(n) && n > 0) return "£" + n.toLocaleString("en-GB");
  }
  return v;
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = safe(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? current + " " + word : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // very long single word
      if (font.widthOfTextAtSize(word, size) > maxWidth) {
        let part = "";
        for (const ch of word) {
          if (font.widthOfTextAtSize(part + ch, size) > maxWidth) {
            lines.push(part);
            part = ch;
          } else part += ch;
        }
        current = part;
      } else current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

class Painter {
  doc: PDFDocument;
  font: PDFFont;
  bold: PDFFont;
  page!: PDFPage;
  y = 0;
  template: DocTemplate;
  settings: AgencySettings;
  data: DocPrefill;

  constructor(doc: PDFDocument, font: PDFFont, bold: PDFFont, template: DocTemplate, settings: AgencySettings, data: DocPrefill) {
    this.doc = doc;
    this.font = font;
    this.bold = bold;
    this.template = template;
    this.settings = settings;
    this.data = data;
    this.newPage(true);
  }

  newPage(first = false) {
    this.page = this.doc.addPage([A4_W, A4_H]);
    if (first) {
      this.page.drawRectangle({ x: 0, y: A4_H - 104, width: A4_W, height: 104, color: EMERALD });
      this.page.drawRectangle({ x: 0, y: A4_H - 109, width: A4_W, height: 5, color: LIME });
      this.page.drawText("Morgan's Property", { x: MARGIN_X, y: A4_H - 40, size: 22, font: this.bold, color: WHITE });
      this.page.drawText(safe(this.settings.tagline || "Independent Estate & Letting Agents"), {
        x: MARGIN_X, y: A4_H - 56, size: 8.5, font: this.font, color: LIME,
      });
      const contact = [
        "Tel: " + (this.settings.phone || "07523 402437"),
        "Email: " + (this.settings.email || "stevenmorgan2024@outlook.com"),
        "Web: " + (this.settings.domain || "morganssales.co.uk"),
      ];
      contact.forEach((line, i) => {
        const w = this.font.widthOfTextAtSize(safe(line), 8.5);
        this.page.drawText(safe(line), { x: A4_W - MARGIN_X - w, y: A4_H - 32 - i * 12, size: 8.5, font: this.font, color: WHITE });
      });
      const hours = "Office hours: " + (this.settings.officeHours || "Monday to Friday 9am – 5pm, Saturday 9am – 12pm");
      this.page.drawText(safe(hours), { x: MARGIN_X, y: A4_H - 76, size: 8, font: this.font, color: WHITE });
      this.page.drawText(safe("20-mile radius covering Nottinghamshire and Derbyshire"), {
        x: MARGIN_X, y: A4_H - 90, size: 8, font: this.font, color: WHITE,
      });

      // Title
      const titleLines = wrap(this.template.title, this.bold, 16, CONTENT_W);
      let ty = A4_H - 134;
      for (const line of titleLines) {
        this.page.drawText(line, { x: MARGIN_X, y: ty, size: 16, font: this.bold, color: EMERALD });
        ty -= 20;
      }
      this.y = ty - 4;
    } else {
      this.page.drawRectangle({ x: 0, y: A4_H - 40, width: A4_W, height: 40, color: EMERALD });
      this.page.drawRectangle({ x: 0, y: A4_H - 44, width: A4_W, height: 4, color: LIME });
      this.page.drawText("Morgan's Property", { x: MARGIN_X, y: A4_H - 26, size: 12, font: this.bold, color: WHITE });
      const t = safe(this.template.title);
      const w = this.font.widthOfTextAtSize(t, 9);
      this.page.drawText(t, { x: A4_W - MARGIN_X - w, y: A4_H - 25, size: 9, font: this.font, color: LIME });
      this.y = TOP_NEXT;
    }
  }

  ensure(height: number) {
    if (this.y - height < BOTTOM) this.newPage(false);
  }

  section(title: string) {
    this.ensure(46);
    this.y -= 8;
    this.page.drawRectangle({ x: MARGIN_X, y: this.y - 6, width: CONTENT_W, height: 20, color: HEAD_BG });
    this.page.drawRectangle({ x: MARGIN_X, y: this.y - 6, width: 4, height: 20, color: EMERALD });
    this.page.drawText(safe(title), { x: MARGIN_X + 12, y: this.y, size: 10.5, font: this.bold, color: EMERALD });
    this.y -= 22;
  }

  paragraph(text: string, opts: { size?: number; color?: RGB; bold?: boolean } = {}) {
    const size = opts.size ?? 9.5;
    const font = opts.bold ? this.bold : this.font;
    const lines = wrap(text, font, size, CONTENT_W);
    for (const line of lines) {
      this.ensure(size + 4);
      this.page.drawText(line, { x: MARGIN_X, y: this.y - size, size, font, color: opts.color ?? INK });
      this.y -= size + 3.5;
    }
    this.y -= 3;
  }

  /** Label/value rows. Empty values draw a blank line for handwriting. Long values wrap. */
  fields(rows: [string, string | undefined][], opts: { labelWidth?: number; columns?: 1 | 2 } = {}) {
    const cols = opts.columns ?? 1;
    const labelWidth = opts.labelWidth ?? 150;
    const colW = CONTENT_W / cols;
    const lineH = 12;
    for (let i = 0; i < rows.length; i += cols) {
      const group = rows.slice(i, i + cols);
      const prepared = group.map((row, c) => {
        const lw = cols === 2 ? Math.min(labelWidth, colW * 0.48) : labelWidth;
        const vw = colW - lw - 10;
        const value = (row[1] ?? "").trim();
        const vlines = value ? wrap(value, this.font, 9.5, vw) : [""];
        return { row, lw, vw, vlines };
      });
      const maxLines = Math.max(1, ...prepared.map((g) => g.vlines.length));
      const rowH = 20 + (maxLines - 1) * lineH;
      this.ensure(rowH);
      const baseY = this.y - 14;
      prepared.forEach((g, c) => {
        const x = MARGIN_X + c * colW;
        this.page.drawText(safe(g.row[0]), { x, y: baseY, size: 9, font: this.bold, color: MUTED });
        const vx = x + g.lw;
        g.vlines.forEach((line, k) => {
          const ly = baseY - k * lineH;
          if (line) this.page.drawText(line, { x: vx, y: ly, size: 9.5, font: this.font, color: INK });
          this.page.drawLine({ start: { x: vx, y: ly - 3 }, end: { x: x + colW - 8, y: ly - 3 }, thickness: 0.6, color: LINE });
        });
      });
      this.y -= rowH;
    }
  }

  checkboxes(items: string[], opts: { columns?: number; withLine?: boolean } = {}) {
    const cols = opts.columns ?? 2;
    const colW = CONTENT_W / cols;
    const rowH = 18;
    for (let i = 0; i < items.length; i += cols) {
      this.ensure(rowH);
      const baseY = this.y - 13;
      for (let c = 0; c < cols; c++) {
        const item = items[i + c];
        if (item === undefined) break;
        const x = MARGIN_X + 2 + c * colW;
        this.page.drawRectangle({ x, y: baseY - 1.5, width: 10, height: 10, borderColor: EMERALD, borderWidth: 0.9, color: WHITE });
        const text = safe(item);
        this.page.drawText(text, { x: x + 16, y: baseY, size: 9, font: this.font, color: INK });
        if (opts.withLine) {
          const tx = x + 20 + this.font.widthOfTextAtSize(text, 9);
          const end = x + colW - 12;
          if (end - tx > 20) {
            this.page.drawLine({ start: { x: tx, y: baseY - 2 }, end: { x: end, y: baseY - 2 }, thickness: 0.5, color: LINE });
          }
        }
      }
      this.y -= rowH;
    }
  }

  /** Lined area for handwritten notes. Pre-filled text is printed on the first lines. */
  lines(count: number, text?: string) {
    const prefilled = text ? wrap(text, this.font, 9.5, CONTENT_W - 6) : [];
    const total = Math.max(count, prefilled.length);
    for (let i = 0; i < total; i++) {
      this.ensure(18);
      const baseY = this.y - 12;
      if (prefilled[i]) this.page.drawText(prefilled[i], { x: MARGIN_X + 2, y: baseY, size: 9.5, font: this.font, color: INK });
      this.page.drawLine({ start: { x: MARGIN_X, y: baseY - 3 }, end: { x: MARGIN_X + CONTENT_W, y: baseY - 3 }, thickness: 0.5, color: LINE });
      this.y -= 18;
    }
  }

  table(headers: string[], widths: number[], rows: string[][], rowHeight = 20) {
    const total = widths.reduce((a, b) => a + b, 0);
    const scale = CONTENT_W / total;
    const ws = widths.map((w) => w * scale);
    const size = 8.5;
    const lineH = 10.5;
    const drawHeader = () => {
      this.ensure(rowHeight + 4);
      let x = MARGIN_X;
      this.page.drawRectangle({ x: MARGIN_X, y: this.y - rowHeight, width: CONTENT_W, height: rowHeight, color: EMERALD });
      headers.forEach((h, i) => {
        this.page.drawText(safe(h), { x: x + 5, y: this.y - rowHeight + 6, size, font: this.bold, color: WHITE });
        x += ws[i];
      });
      this.y -= rowHeight;
    };
    drawHeader();
    rows.forEach((row, r) => {
      // Wrap cell text onto multiple lines instead of cutting it off.
      const cellLines = ws.map((w, i) => {
        const text = safe(row[i] ?? "");
        return text ? wrap(text, this.font, size, w - 10) : [];
      });
      const maxLines = Math.max(1, ...cellLines.map((l) => l.length));
      const h = Math.max(rowHeight, 9 + maxLines * lineH);
      if (this.y - h < BOTTOM) {
        this.newPage(false);
        drawHeader();
      }
      if (r % 2 === 1) this.page.drawRectangle({ x: MARGIN_X, y: this.y - h, width: CONTENT_W, height: h, color: ROW_ALT });
      let x = MARGIN_X;
      ws.forEach((w, i) => {
        this.page.drawRectangle({ x, y: this.y - h, width: w, height: h, borderColor: LINE, borderWidth: 0.5 });
        cellLines[i].forEach((line, k) => {
          this.page.drawText(line, { x: x + 5, y: this.y - h + 6 + (maxLines - 1 - k) * lineH + ((h - (9 + maxLines * lineH)) / 2), size, font: this.font, color: INK });
        });
        x += w;
      });
      this.y -= h;
    });
    this.y -= 4;
  }

  signatures(parties: string[]) {
    const colW = CONTENT_W / 2;
    for (let i = 0; i < parties.length; i += 2) {
      this.ensure(92);
      this.y -= 6;
      for (let c = 0; c < 2; c++) {
        const party = parties[i + c];
        if (!party) break;
        const x = MARGIN_X + c * colW;
        this.page.drawText(safe(party), { x, y: this.y - 12, size: 9.5, font: this.bold, color: EMERALD });
        const labels = ["Signed", "Print name", "Date"];
        labels.forEach((label, k) => {
          const ly = this.y - 34 - k * 20;
          this.page.drawText(label, { x, y: ly, size: 8.5, font: this.font, color: MUTED });
          this.page.drawLine({ start: { x: x + 56, y: ly - 2 }, end: { x: x + colW - 16, y: ly - 2 }, thickness: 0.6, color: LINE });
        });
      }
      this.y -= 96;
    }
  }

  spacer(h = 6) {
    this.y -= h;
  }

  finishFooters() {
    const pages = this.doc.getPages();
    const dateText = formatDateUK(this.data.date) || new Date().toLocaleDateString("en-GB");
    pages.forEach((page, i) => {
      page.drawLine({ start: { x: MARGIN_X, y: 42 }, end: { x: A4_W - MARGIN_X, y: 42 }, thickness: 0.6, color: LIME });
      const left = "Morgan's Property  |  " + (this.settings.phone || "07523 402437") + "  |  " + (this.settings.domain || "morganssales.co.uk");
      page.drawText(safe(left), { x: MARGIN_X, y: 28, size: 7.5, font: this.font, color: MUTED });
      const right = "Date: " + dateText + "   |   Page " + (i + 1) + " of " + pages.length;
      const w = this.font.widthOfTextAtSize(safe(right), 7.5);
      page.drawText(safe(right), { x: A4_W - MARGIN_X - w, y: 28, size: 7.5, font: this.font, color: MUTED });
    });
  }
}

function headerDetails(p: Painter) {
  const d = p.data;
  if (p.template.stage === "staff-onboarding") {
    p.fields(
      [
        ["Staff Member", d.staffName],
        ["Staff Role", d.staffRole || ""],
        ["Date", formatDateUK(d.date)],
        ["Prepared by", "Morgan's Property"],
      ],
      { columns: 2, labelWidth: 92 }
    );
    return;
  }
  p.fields(
    [
      ["Client / Vendor", d.clientName],
      ["Client Email", d.clientEmail],
      ["Property Address", d.propertyAddress],
      ["Price / Valuation", formatPrice(d.price)],
      ["Staff Member", d.staffName],
      ["Date", formatDateUK(d.date)],
    ],
    { columns: 2, labelWidth: 92 }
  );
}

function notes(p: Painter, label = "Additional Notes") {
  p.section(label);
  p.lines(3, p.data.extraNotes);
}

type Builder = (p: Painter) => void;

const builders: Record<string, Builder> = {
  "valuation-appraisal-sheet": (p) => {
    const d = p.data;
    p.section("1. Appointment & Vendor Details");
    p.fields([
      ["Vendor name(s)", d.clientName],
      ["Vendor email", d.clientEmail],
      ["Vendor telephone", ""],
      ["Property address", d.propertyAddress],
      ["Appraisal date", formatDateUK(d.date)],
      ["Valuer / staff member", d.staffName],
    ], { columns: 2, labelWidth: 92 });

    p.section("2. Property Overview");
    p.fields([
      ["Property type", ""],
      ["Bedrooms", ""],
      ["Reception rooms", ""],
      ["Bathrooms / WC", ""],
      ["Tenure", ""],
      ["Council tax band", ""],
      ["EPC rating / expiry", ""],
      ["Approx. floor area", ""],
    ], { columns: 2, labelWidth: 92 });
    p.spacer(4);
    p.checkboxes(["Freehold", "Leasehold", "Share of freehold", "Commonhold"], { columns: 4 });

    p.section("3. Room-by-Room Notes");
    p.table(
      ["Room", "Approx. size", "Condition (1-5)", "Notes / observations"],
      [1.4, 1, 1, 3.2],
      ["Entrance / hallway", "Lounge", "Dining room", "Kitchen", "Utility", "Bedroom 1", "Bedroom 2", "Bedroom 3", "Bedroom 4", "Bathroom", "En-suite / WC", "Loft / other"].map((r) => [r, "", "", ""])
    );

    p.section("4. Outside, Parking & Garden");
    p.checkboxes(["Driveway", "Garage", "Allocated space", "On-street parking", "Front garden", "Rear garden", "Patio / decking", "Outbuilding / shed"], { columns: 4 });
    p.lines(2);

    p.section("5. Condition & Features");
    p.checkboxes(["Recently refurbished", "Good decorative order", "Needs modernisation", "Double glazing", "Central heating", "Boiler recently serviced", "Solar panels", "Extension / conservatory"], { columns: 2 });
    p.lines(2);

    p.section("6. Comparable Sales & Market Evidence");
    p.table(
      ["Address", "Sold / asking price", "Date", "Beds", "Notes"],
      [3, 1.4, 1, 0.6, 2],
      Array.from({ length: 5 }, () => ["", "", "", "", ""]),
      22
    );

    p.section("7. Valuation Recommendation");
    p.fields([
      ["Recommended marketing price", formatPrice(d.price)],
      ["Suggested price range (low - high)", ""],
      ["Recommended asking price qualifier", ""],
      ["Expected sale price", ""],
    ]);

    p.section("8. Vendor Motivation & Timescale");
    p.checkboxes(["Moving up the ladder", "Downsizing", "Relocating for work", "Probate / estate", "Investment / landlord sale", "Separation", "Buying already found", "No onward purchase"], { columns: 2 });
    p.fields([
      ["Reason for selling", ""],
      ["Timescale to sell / move", ""],
      ["Onward purchase position", ""],
      ["Other agents approached", ""],
    ]);
    notes(p);
    p.section("Sign-off");
    p.signatures(["Morgan's Property (valuer)", "Vendor"]);
  },

  "market-appraisal-report": (p) => {
    const d = p.data;
    const greeting = d.clientName ? "Dear " + d.clientName + "," : "Dear __________________________,";
    p.paragraph(greeting);
    p.paragraph(
      "Thank you for inviting Morgan's Property to appraise " +
        (d.propertyAddress ? d.propertyAddress : "your property") +
        ". This report sets out our professional opinion of the current market value, our recommended marketing strategy, and the next steps to achieve a successful sale."
    );
    p.fields([
      ["Prepared for", d.clientName],
      ["Property", d.propertyAddress],
      ["Date of appraisal", formatDateUK(d.date)],
      ["Prepared by", d.staffName],
    ]);

    p.section("1. Our Valuation");
    p.fields([
      ["Recommended asking price", formatPrice(d.price)],
      ["Suggested price range", ""],
      ["Price qualifier (e.g. Guide Price, Offers Over)", ""],
    ]);
    p.paragraph("Our recommendation is based on recent comparable sales and current listings in the local area, the condition and presentation of the property, and current buyer demand.", { color: MUTED });

    p.section("2. Local Market Summary & Comparables");
    p.lines(3);
    p.table(
      ["Comparable property", "Price", "Sold / on market", "Comments"],
      [3, 1.3, 1.3, 2.4],
      Array.from({ length: 4 }, () => ["", "", "", ""]),
      22
    );

    p.section("3. Our Marketing Plan");
    p.checkboxes([
      "Professional photography & floorplan",
      "Listing on our website",
      "Rightmove, Zoopla & OnTheMarket",
      "Social media promotion",
      "Matched buyer database alerts",
      "For Sale board (if requested)",
      "Accompanied viewings & feedback",
      "Regular vendor progress updates",
    ], { columns: 2 });
    p.lines(2);

    p.section("4. Fees");
    p.fields([
      ["Sole agency fee (% + VAT)", ""],
      ["Multi-agency fee (% + VAT)", ""],
      ["Fee payable", "On completion only, unless agreed otherwise"],
      ["Additional costs (e.g. EPC)", ""],
    ]);

    p.section("5. Next Steps");
    p.paragraph("1. Confirm your instruction with Morgan's Property and complete the instruction paperwork.");
    p.paragraph("2. We will arrange an Energy Performance Certificate if one is not already in place.");
    p.paragraph("3. Photography, floorplan and listing details are prepared and approved by you before launch.");
    p.paragraph("4. Your property goes live and viewings begin, with feedback reported back to you.");
    notes(p, "Our Notes & Recommendations");
    p.paragraph("We look forward to working with you.");
    p.paragraph("Kind regards,");
    p.fields([["Name", d.staffName], ["Morgan's Property", (p.settings.phone || "07523 402437") + "  |  " + (p.settings.email || "stevenmorgan2024@outlook.com")]]);
  },

  "seller-instruction-agreement": (p) => {
    const d = p.data;
    p.paragraph("This agreement sets out the terms on which the Vendor(s) instruct Morgan's Property to market and sell the property described below.");
    p.section("1. Vendor(s)");
    p.fields([
      ["Vendor 1 full name", d.clientName],
      ["Vendor 2 full name", ""],
      ["Correspondence address", ""],
      ["Email", d.clientEmail],
      ["Telephone", ""],
    ]);
    p.section("2. Property");
    p.fields([
      ["Property address", d.propertyAddress],
      ["Tenure", ""],
      ["Agreed asking price", formatPrice(d.price)],
      ["Price qualifier", ""],
    ]);
    p.section("3. Type of Agency");
    p.checkboxes(["Sole Agency", "Joint Sole Agency", "Multiple Agency"], { columns: 3 });
    p.fields([
      ["Sole agency period (weeks)", ""],
      ["Start date", formatDateUK(d.date)],
      ["Notice period after initial term", ""],
    ]);
    p.section("4. Fees");
    p.fields([
      ["Agency fee (% of sale price + VAT)", ""],
      ["Minimum fee (if any)", ""],
      ["When fee becomes payable", "On completion of the sale"],
      ["Additional charges (e.g. EPC, withdrawal)", ""],
    ]);
    p.section("5. Key Terms");
    p.paragraph("- The Vendor confirms they are the legal owner, or authorised to sell, and that the information provided is accurate.");
    p.paragraph("- A fee is payable if contracts are exchanged with a buyer introduced by Morgan's Property during the agency period, or in the circumstances set out in our full Terms of Business.");
    p.paragraph("- The Vendor should tell us in writing if another agent is instructed or if the property is withdrawn.");
    p.paragraph("- Cancellation: if this is a distance or off-premises contract, the Vendor may have a 14-day right to cancel. If the Vendor asks us to start marketing within that period, they may be asked to pay for services already provided.");
    p.paragraph("- The Vendor will be asked to provide ID and proof of ownership for anti-money laundering checks.");
    p.paragraph("- This summary should be read together with Morgan's Property Terms of Business, complaints procedure and redress scheme details.", { color: MUTED });
    p.section("6. Vendor's Solicitor / Conveyancer");
    p.fields([["Firm name", ""], ["Contact name", ""], ["Telephone / email", ""]]);
    notes(p, "Special Instructions");
    p.section("Signatures");
    p.paragraph("By signing, the Vendor(s) confirm they have read and agree to these terms and the Morgan's Property Terms of Business.", { color: MUTED });
    p.signatures(["Vendor 1", "Vendor 2", "For Morgan's Property"]);
  },

  "property-info-fixtures": (p) => {
    const d = p.data;
    p.section("1. Property & Seller");
    p.fields([
      ["Property address", d.propertyAddress],
      ["Seller name(s)", d.clientName],
      ["Seller email", d.clientEmail],
      ["Date completed", formatDateUK(d.date)],
    ], { columns: 2, labelWidth: 92 });

    p.section("2. Tenure & Key Information");
    p.checkboxes(["Freehold", "Leasehold", "Share of freehold"], { columns: 3 });
    p.fields([
      ["Lease years remaining / ground rent", ""],
      ["Council tax band", ""],
      ["EPC rating", ""],
      ["Planning permissions / building regs", ""],
    ]);

    p.section("3. Utilities & Services");
    p.fields([
      ["Electricity supplier / meter location", ""],
      ["Gas supplier / meter location", ""],
      ["Water supplier / stopcock location", ""],
      ["Drainage (mains / septic / treatment)", ""],
      ["Broadband provider", ""],
    ]);

    p.section("4. Heating & Boiler");
    p.fields([
      ["Heating type (gas / electric / oil / other)", ""],
      ["Boiler make / model / age", ""],
      ["Last boiler service date", ""],
      ["Boiler warranty / service records held?", ""],
    ]);

    p.section("5. Boundaries, Disputes & Issues");
    p.fields([
      ["Boundaries owned (left / right / rear)", ""],
      ["Any disputes with neighbours?", ""],
      ["Flooding, subsidence or structural issues?", ""],
      ["Japanese knotweed or similar?", ""],
      ["Guarantees (e.g. NHBC, damp, windows)", ""],
    ]);
    p.lines(2);

    p.section("6. Fixtures & Fittings Included in the Sale");
    p.table(
      ["Item", "Included", "Excluded", "Negotiable", "Notes"],
      [3, 1, 1, 1, 2.2],
      [
        "Boiler / heating system",
        "Fitted kitchen units & worktops",
        "Oven / hob",
        "Extractor hood",
        "Dishwasher",
        "Washing machine / dryer",
        "Fridge / freezer",
        "Light fittings",
        "Curtains / blinds",
        "Carpets / flooring",
        "Bathroom fittings",
        "Garden shed / greenhouse",
        "Burglar alarm",
        "TV aerial / satellite dish",
        "Other",
      ].map((i) => [i, "", "", "", ""]),
      19
    );
    notes(p);
    p.section("Seller Declaration");
    p.paragraph("I/we confirm that the information given above is true and accurate to the best of my/our knowledge.", { color: MUTED });
    p.signatures(["Seller", "Morgan's Property"]);
  },

  "aml-id-checklist": (p) => {
    const d = p.data;
    p.paragraph("Anti-money laundering (AML) checks must be completed for sellers and, where required, buyers before marketing or progressing a transaction. Tick each item once verified and record the document reference.", { color: MUTED });
    p.section("1. Client & Property");
    p.fields([
      ["Client name", d.clientName],
      ["Client email", d.clientEmail],
      ["Property address", d.propertyAddress],
      ["Client type", ""],
      ["Date checks started", formatDateUK(d.date)],
      ["Staff member", d.staffName],
    ], { columns: 2, labelWidth: 92 });
    p.checkboxes(["Seller", "Landlord", "Buyer", "Tenant", "Company / trust"], { columns: 3 });

    p.section("2. Photo Identification");
    p.table(
      ["Check", "Verified", "Document type", "Reference / number", "Expiry"],
      [2.4, 0.8, 1.6, 1.8, 1],
      [
        ["Passport", "", "", "", ""],
        ["Photocard driving licence", "", "", "", ""],
        ["Other photo ID", "", "", "", ""],
      ],
      22
    );

    p.section("3. Proof of Address (dated within 3 months)");
    p.table(
      ["Check", "Verified", "Document type", "Date of document", "Notes"],
      [2.4, 0.8, 1.6, 1.4, 1.4],
      [
        ["Utility bill", "", "", "", ""],
        ["Bank / building society statement", "", "", "", ""],
        ["Council tax bill", "", "", "", ""],
      ],
      22
    );

    p.section("4. Ownership / Land Registry");
    p.checkboxes(["Official copy of register checked", "Client name matches register", "Title number recorded", "Authority to sell confirmed (e.g. probate, POA)"], { columns: 1, withLine: true });
    p.fields([["Title number", ""]]);

    p.section("5. Source of Funds, PEPs & Sanctions");
    p.checkboxes(["Source of funds / wealth noted", "PEP (politically exposed person) check", "Sanctions list check", "Electronic ID check completed", "Enhanced due diligence required"], { columns: 1, withLine: true });
    p.lines(2);

    p.section("6. Risk Assessment");
    p.checkboxes(["Low risk", "Medium risk", "High risk"], { columns: 3 });
    p.lines(2);
    notes(p);
    p.section("7. Staff Sign-off");
    p.fields([["Checked by (name)", d.staffName], ["Date completed", ""], ["Copies retained (location / reference)", ""]]);
    p.signatures(["Staff member"]);
  },

  "viewing-feedback-sheet": (p) => {
    const d = p.data;
    p.section("1. Viewing Appointment");
    p.fields([
      ["Property address", d.propertyAddress],
      ["Asking price", formatPrice(d.price)],
      ["Viewing date", formatDateUK(d.date)],
      ["Viewing time", ""],
      ["Accompanied by (staff)", d.staffName],
      ["Vendor", d.clientName],
    ], { columns: 2, labelWidth: 92 });

    p.section("2. Viewer Details");
    p.fields([
      ["Viewer name(s)", ""],
      ["Telephone", ""],
      ["Email", ""],
      ["Current address", ""],
    ], { columns: 2, labelWidth: 92 });

    p.section("3. Buying Position");
    p.checkboxes(["First-time buyer", "Cash buyer", "Mortgage required", "DIP in place", "Property to sell", "On the market", "Sold STC", "Nothing to sell", "Investor / buy-to-let"], { columns: 3 });
    p.fields([["Estate agent selling viewer's property", ""], ["Mortgage broker / lender", ""]]);

    p.section("4. Viewer's Impressions");
    p.table(
      ["Aspect", "Excellent", "Good", "Average", "Poor", "Comments"],
      [1.8, 0.9, 0.7, 0.8, 0.7, 2.4],
      ["Location", "Kerb appeal", "Condition", "Layout / space", "Kitchen", "Bathrooms", "Garden / parking", "Value for money"].map((a) => [a, "", "", "", "", ""]),
      19
    );
    p.fields([["Overall interest level (1-10)", ""], ["Would they like a second viewing?", ""]]);
    p.lines(2);

    p.section("5. Follow-up Action");
    p.checkboxes(["Feedback passed to vendor", "Second viewing booked", "Offer expected", "Not interested", "Send similar properties"], { columns: 2 });
    p.fields([["Follow-up date", ""]]);
    notes(p);
    p.signatures(["Viewer", "Morgan's Property"]);
  },

  "key-holding-authorisation": (p) => {
    const d = p.data;
    p.section("1. Vendor & Property");
    p.fields([
      ["Vendor name(s)", d.clientName],
      ["Vendor email", d.clientEmail],
      ["Vendor telephone", ""],
      ["Property address", d.propertyAddress],
      ["Date keys received", formatDateUK(d.date)],
      ["Received by (staff)", d.staffName],
    ], { columns: 2, labelWidth: 92 });

    p.section("2. Keys Received");
    p.table(
      ["Key / fob / remote", "Number received", "Key tag / reference", "Notes"],
      [2.6, 1.3, 1.6, 2],
      ["Front door", "Back / side door", "Garage", "UPVC / patio door", "Alarm fob", "Gate / communal door", "Window keys", "Other"].map((k) => [k, "", "", ""]),
      19
    );
    p.fields([["Total number of key sets held", ""]]);

    p.section("3. Access, Alarm & Security");
    p.paragraph("Alarm and access codes should be recorded securely in the office key log, not written on key tags.", { color: MUTED });
    p.checkboxes(["Alarm fitted", "Alarm code held securely", "Key safe fitted", "Pets at property", "CCTV at property"], { columns: 2 });
    p.lines(2);

    p.section("4. Viewing & Access Permissions");
    p.checkboxes(["Accompanied viewings only", "Unaccompanied viewings permitted", "Vendor to be present", "24 hours' notice required", "Contractors / photographers may access"], { columns: 1 });
    p.fields([["Preferred viewing times", ""], ["Notice required", ""]]);
    notes(p, "Special Instructions");

    p.section("5. Authorisation");
    p.paragraph("I/we authorise Morgan's Property to hold the keys listed above and to access the property in line with the permissions given.", { color: MUTED });
    p.signatures(["Vendor", "Morgan's Property"]);

    p.section("6. Key Return Log");
    p.table(
      ["Date", "Keys returned (description / number)", "Returned by", "Received by (signature)"],
      [1.2, 3, 1.8, 2],
      Array.from({ length: 4 }, () => ["", "", "", ""]),
      22
    );
  },

  "offer-buyer-qualification": (p) => {
    const d = p.data;
    p.section("1. Property");
    p.fields([
      ["Property address", d.propertyAddress],
      ["Asking price", formatPrice(d.price)],
      ["Vendor name(s)", d.clientName],
      ["Date of offer", formatDateUK(d.date)],
      ["Negotiator", d.staffName],
    ], { columns: 2, labelWidth: 92 });

    p.section("2. The Offer");
    p.fields([
      ["Offer amount", ""],
      ["Offer received by (phone / email / in person)", ""],
      ["Offer conveyed to vendor on", ""],
      ["Vendor response (accepted / rejected / counter)", ""],
      ["Counter offer amount", ""],
    ]);

    p.section("3. Buyer Details");
    p.fields([
      ["Buyer name(s)", d.buyerDetails],
      ["Telephone", ""],
      ["Email", ""],
      ["Current address", ""],
    ]);

    p.section("4. Funding");
    p.checkboxes(["Cash buyer", "Mortgage", "DIP (Decision in Principle) seen", "Mortgage agreed in principle", "Help to Buy / shared ownership"], { columns: 2 });
    p.fields([
      ["Deposit amount", ""],
      ["Proof of funds / deposit seen", ""],
      ["Lender / broker", ""],
      ["Mortgage amount / LTV", ""],
    ]);

    p.section("5. Chain Details");
    p.checkboxes(["No chain (first-time buyer / cash)", "Buyer has property to sell", "On market", "Sold STC", "Tenant in situ"], { columns: 2 });
    p.lines(2);

    p.section("6. Conditions of Offer");
    p.checkboxes(["Subject to survey", "Subject to mortgage offer", "Subject to sale of buyer's property", "Fixtures & fittings agreed", "Proposed completion date agreed"], { columns: 1 });
    p.lines(2);
    notes(p);
    p.section("Confirmation");
    p.signatures(["Buyer", "Vendor", "Morgan's Property"]);
  },

  "memorandum-of-sale": (p) => {
    const d = p.data;
    p.paragraph("This memorandum records the agreed terms of sale for the property below and is issued for the information of the parties and their solicitors. It is not a legally binding contract; the sale becomes legally binding on exchange of contracts.");
    p.section("1. Property");
    p.fields([
      ["Property address", d.propertyAddress],
      ["Agreed sale price", formatPrice(d.price)],
      ["Tenure", ""],
      ["Date sale agreed", formatDateUK(d.date)],
    ], { columns: 2, labelWidth: 92 });

    p.section("2. Vendor");
    p.fields([
      ["Vendor name(s)", d.clientName],
      ["Vendor email", d.clientEmail],
      ["Vendor telephone", ""],
      ["Vendor address (if different)", ""],
    ]);
    p.section("3. Vendor's Solicitor / Conveyancer");
    p.fields([["Firm", ""], ["Contact name", ""], ["Address", ""], ["Telephone", ""], ["Email", ""], ["Reference", ""]]);

    p.section("4. Buyer");
    p.fields([
      ["Buyer name(s)", d.buyerDetails],
      ["Buyer telephone", ""],
      ["Buyer email", ""],
      ["Buyer address", ""],
    ]);
    p.section("5. Buyer's Solicitor / Conveyancer");
    p.fields([["Firm", ""], ["Contact name", ""], ["Address", ""], ["Telephone", ""], ["Email", ""], ["Reference", ""]]);

    p.section("6. Finance & Chain");
    p.checkboxes(["Cash purchase", "Mortgage", "DIP seen", "Proof of funds seen", "No chain", "Buyer in chain"], { columns: 3 });
    p.fields([["Deposit", ""], ["Lender", ""]]);

    p.section("7. Fixtures, Fittings & Special Conditions");
    p.lines(3);

    p.section("8. Target Dates");
    p.fields([["Target exchange date", ""], ["Target completion date", ""]], { columns: 2, labelWidth: 110 });
    notes(p);
    p.fields([["Prepared by", d.staffName], ["Morgan's Property", (p.settings.phone || "07523 402437") + "  |  " + (p.settings.email || "stevenmorgan2024@outlook.com")]]);
  },

  "sales-progression-tracker": (p) => {
    const d = p.data;
    p.section("Sale Details");
    p.fields([
      ["Property address", d.propertyAddress],
      ["Agreed price", formatPrice(d.price)],
      ["Vendor", d.clientName],
      ["Buyer", d.buyerDetails],
      ["Progressor", d.staffName],
      ["Start date", formatDateUK(d.date)],
    ], { columns: 2, labelWidth: 92 });

    const groups: [string, string[]][] = [
      ["Instruction & Marketing", ["Instruction signed & terms agreed", "AML / ID checks completed", "EPC obtained", "Photos, floorplan & listing approved", "Property launched on portals"]],
      ["Offer & Memorandum", ["Offer accepted by vendor", "Buyer qualification checked (DIP / funds)", "Memorandum of sale issued", "Vendor solicitor instructed", "Buyer solicitor instructed"]],
      ["Conveyancing & Mortgage", ["Draft contract issued", "Buyer mortgage application submitted", "Survey booked / completed", "Local authority & other searches ordered", "Searches received", "Enquiries raised", "Enquiries answered", "Mortgage offer received"]],
      ["Exchange & Completion", ["Report on title & contracts signed", "Deposit confirmed", "Exchange of contracts", "Completion date agreed", "Completion funds received", "Completion confirmed to all parties", "Keys handed over"]],
      ["After Completion", ["Sale board changed to Sold", "Portals updated to Sold STC / Sold", "Invoice issued / fee received", "Client file archived"]],
    ];
    let n = 1;
    for (const [title, items] of groups) {
      p.section(n + ". " + title);
      p.table(
        ["Done", "Milestone", "Date", "Notes"],
        [0.6, 3.6, 1.2, 2.4],
        items.map((i) => ["[  ]", i, "", ""]),
        19
      );
      n++;
    }
    notes(p, "Progression Notes");
  },

  "landlord-compliance-checklist": (p) => {
    const d = p.data;
    p.section("1. Landlord & Property");
    p.fields([
      ["Landlord name(s)", d.clientName],
      ["Landlord email", d.clientEmail],
      ["Landlord telephone", ""],
      ["Property address", d.propertyAddress],
      ["Rent (pcm)", formatPrice(d.price)],
      ["Service level (let only / rent collection / fully managed)", ""],
      ["Instruction date", formatDateUK(d.date)],
      ["Staff member", d.staffName],
    ], { columns: 2, labelWidth: 92 });

    p.section("2. Compliance Checklist");
    p.table(
      ["Done", "Requirement", "Date / expiry", "Reference / notes"],
      [0.6, 3.6, 1.3, 2.3],
      [
        "Landlord ID & AML checks completed",
        "Proof of ownership (Land Registry) checked",
        "Mortgage lender consent to let (if applicable)",
        "EPC - minimum rating E (copy to tenant)",
        "Gas Safety Certificate (CP12) - annual",
        "EICR electrical safety report - every 5 years",
        "Smoke alarm on every storey",
        "Carbon monoxide alarm in rooms with fixed combustion appliance",
        "Right to Rent checks completed for all adult occupiers",
        "How to Rent guide provided to tenant",
        "Deposit protected in a government scheme (within 30 days)",
        "Prescribed information served on tenant",
        "Inventory & schedule of condition completed",
        "Legionella risk assessment",
        "PAT testing (furnished lets, if applicable)",
        "Buildings / landlord insurance in place",
        "Tenancy agreement signed",
      ].map((r) => ["[  ]", r, "", ""]),
      19
    );
    notes(p);
    p.section("Sign-off");
    p.signatures(["Landlord", "Morgan's Property"]);
  },

  "sales-particulars-checklist": (p) => {
    const d = p.data;
    p.section("1. Property & Vendor");
    p.fields([
      ["Property address", d.propertyAddress],
      ["Asking price", formatPrice(d.price)],
      ["Vendor name(s)", d.clientName],
      ["Vendor email", d.clientEmail],
      ["Prepared by", d.staffName],
      ["Date", formatDateUK(d.date)],
    ], { columns: 2, labelWidth: 92 });

    p.section("2. Key Details");
    p.fields([
      ["Property type", ""],
      ["Bedrooms", ""],
      ["Bathrooms", ""],
      ["Reception rooms", ""],
      ["Tenure", ""],
      ["Council tax band", ""],
      ["EPC rating / expiry", ""],
      ["Lease years left / service charge", ""],
    ], { columns: 2, labelWidth: 92 });
    p.spacer(4);
    p.checkboxes(["Freehold", "Leasehold", "Share of freehold", "Chain free"], { columns: 4 });

    p.section("3. Room Measurements");
    p.table(
      ["Room", "Metric (m)", "Imperial (ft/in)", "Flooring", "Features / notes"],
      [1.8, 1.2, 1.2, 1.2, 2.4],
      ["Entrance hall", "Lounge", "Dining room", "Kitchen", "Utility", "Bedroom 1", "Bedroom 2", "Bedroom 3", "Bedroom 4", "Bathroom", "En-suite / WC", "Garden / outside", "Garage / parking"].map((r) => [r, "", "", "", ""]),
      19
    );

    p.section("4. Media & Listing Checklist");
    p.checkboxes([
      "External photographs taken",
      "Internal photographs taken",
      "Garden / outside photos taken",
      "Floorplan drawn / received",
      "EPC obtained",
      "Council tax band confirmed",
      "Tenure confirmed",
      "Room measurements recorded",
      "Listing description drafted",
      "Particulars proof sent to vendor",
    ], { columns: 2 });

    p.section("5. Key Selling Points");
    p.lines(5);

    p.section("6. Vendor Approval");
    p.checkboxes(["Description approved", "Photographs approved", "Floorplan approved", "Asking price approved", "Approved with amendments"], { columns: 2 });
    notes(p, "Vendor Amendments / Notes");
    p.signatures(["Vendor", "Morgan's Property"]);
  },

  "right-to-rent-checklist": (p) => {
    const d = p.data;
    p.paragraph("Right to Rent checks must be carried out on all adult occupiers (aged 18 and over) before a tenancy starts, regardless of nationality. Record the outcome below and keep copies for the tenancy plus one year.", { color: MUTED });
    p.section("1. Property & Tenancy");
    p.fields([
      ["Property address", d.propertyAddress],
      ["Landlord", d.clientName],
      ["Tenancy start date", ""],
      ["Date of check", formatDateUK(d.date)],
      ["Checked by (staff)", d.staffName],
    ], { columns: 2, labelWidth: 92 });

    p.section("2. Occupier Details");
    p.table(
      ["Occupier full name", "Date of birth", "Adult (18+)", "Email / phone"],
      [3, 1.3, 1, 2.2],
      Array.from({ length: 4 }, () => ["", "", "", ""]),
      22
    );

    p.section("3. Type of Check");
    p.checkboxes(["Manual document check (originals seen)", "Home Office online check (share code)", "Home Office Landlord Checking Service", "Identity verification via IDSP (digital)"], { columns: 1 });

    p.section("4. Documents Checked");
    p.table(
      ["Document", "Seen (original)", "Copy retained", "Expiry date", "Notes"],
      [3, 1.1, 1.1, 1.2, 1.8],
      ["UK / Irish passport", "EU / EEA passport or ID card", "Biometric residence permit / eVisa", "Visa / entry clearance", "Birth / adoption certificate + NI evidence", "Other acceptable document"].map((r) => [r, "", "", "", ""]),
      20
    );
    p.fields([
      ["Share code (starts with W)", ""],
      ["Home Office check reference", ""],
      ["Online check result (unlimited / time-limited)", ""],
    ]);

    p.section("5. Outcome & Follow-up");
    p.checkboxes(["Unlimited right to rent", "Time-limited right to rent", "No right to rent - do not let", "Follow-up check required"], { columns: 2 });
    p.fields([
      ["Permission expires on", ""],
      ["Follow-up check due date", ""],
      ["Copies retained (location / reference)", ""],
    ]);
    notes(p);
    p.section("Staff Sign-off");
    p.fields([["Staff name", d.staffName], ["Date", formatDateUK(d.date)]]);
    p.signatures(["Staff member"]);
  },

  "ast-agreement-summary": (p) => {
    const d = p.data;
    p.paragraph("This summary records the main terms of the Assured Shorthold Tenancy. It should be read together with the full tenancy agreement signed by the landlord and tenant(s).", { color: MUTED });
    p.section("1. Landlord");
    p.fields([
      ["Landlord name(s)", d.clientName],
      ["Landlord email", d.clientEmail],
      ["Landlord address for notices", ""],
      ["Landlord telephone", ""],
    ]);
    p.section("2. Tenant(s)");
    p.fields([
      ["Tenant 1 full name", ""],
      ["Tenant 2 full name", ""],
      ["Tenant 3 full name", ""],
      ["Tenant contact email / phone", ""],
    ]);
    p.section("3. Property & Term");
    p.fields([
      ["Property address", d.propertyAddress],
      ["Tenancy start date", ""],
      ["Fixed term (months)", ""],
      ["Tenancy end date", ""],
      ["Furnished / unfurnished", ""],
      ["Permitted occupiers", ""],
    ], { columns: 2, labelWidth: 100 });
    p.section("4. Rent & Deposit");
    p.fields([
      ["Monthly rent", formatPrice(d.price)],
      ["Rent payment date (e.g. 1st of month)", ""],
      ["Payment method", ""],
      ["Deposit amount", ""],
      ["Deposit scheme (DPS / TDS / MyDeposits)", ""],
      ["Holding deposit paid", ""],
    ], { columns: 2, labelWidth: 100 });
    p.section("5. Key Obligations");
    p.paragraph("- Tenant: pay rent on time, keep the property clean and in good condition, report repairs promptly, not sublet, and allow access for inspections and repairs with reasonable notice.");
    p.paragraph("- Landlord: keep the structure, exterior, heating and installations in repair, keep gas and electrical installations safe, protect the deposit, and give proper notice before visits.");
    p.paragraph("- Ending the tenancy: notice must be given in line with the tenancy agreement and current legislation.");
    p.section("6. Documents Provided to Tenant");
    p.checkboxes(["How to Rent guide", "EPC", "Gas Safety Certificate", "EICR", "Deposit prescribed information", "Inventory & schedule of condition"], { columns: 2 });
    notes(p, "Special Terms");
    p.section("Signatures");
    p.signatures(["Landlord", "Tenant 1", "Tenant 2", "Morgan's Property (agent)"]);
  },

  "inventory-check-in-out": (p) => {
    const d = p.data;
    p.fields([
      ["Property address", d.propertyAddress],
      ["Landlord", d.clientName],
      ["Tenant(s)", d.buyerDetails],
      ["Inventory clerk / staff", d.staffName],
    ], { columns: 2, labelWidth: 92 });
    p.spacer(3);
    p.checkboxes(["Check-in", "Check-out", "Interim inspection"], { columns: 3 });
    p.fields([["Check-in date", formatDateUK(d.date)], ["Check-out date", ""]], { columns: 2, labelWidth: 92 });

    p.section("1. Room-by-Room Condition & Contents");
    p.table(
      ["Room / item", "Condition at check-in", "Condition at check-out", "Comments"],
      [2.2, 1.8, 1.8, 2.2],
      [
        "Entrance / hallway", "Lounge - walls / ceiling", "Lounge - flooring", "Lounge - contents",
        "Kitchen - units / worktops", "Kitchen - oven / hob", "Kitchen - appliances", "Kitchen - flooring",
        "Dining room", "Bedroom 1", "Bedroom 2", "Bedroom 3",
        "Bathroom / WC", "En-suite", "Windows, doors & locks", "Smoke / CO alarms tested",
        "Garden / outside", "Garage / shed",
      ].map((r) => [r, "", "", ""]),
      19
    );

    p.section("2. Meter Readings");
    p.table(
      ["Meter", "Location", "Reading (check-in)", "Reading (check-out)", "Supplier"],
      [1.4, 1.8, 1.5, 1.5, 1.6],
      ["Electricity", "Gas", "Water"].map((r) => [r, "", "", "", ""]),
      21
    );

    p.section("3. Keys Handed Over");
    p.table(
      ["Key / fob", "Number (check-in)", "Number (check-out)", "Notes"],
      [2.6, 1.5, 1.6, 2.3],
      ["Front door", "Back door", "Windows", "Garage / shed", "Alarm fob", "Other"].map((r) => [r, "", "", ""]),
      19
    );
    notes(p);
    p.section("4. Signatures");
    p.paragraph("Check-in: I/we confirm the inventory is accurate at the start of the tenancy.", { color: MUTED });
    p.signatures(["Tenant (check-in)", "Landlord / Agent (check-in)"]);
    p.paragraph("Check-out: I/we confirm the condition recorded at the end of the tenancy.", { color: MUTED });
    p.signatures(["Tenant (check-out)", "Landlord / Agent (check-out)"]);
  },

  "tenant-maintenance-request": (p) => {
    const d = p.data;
    p.section("1. Tenant & Property");
    p.fields([
      ["Tenant name(s)", d.buyerDetails],
      ["Tenant telephone", ""],
      ["Tenant email", ""],
      ["Property address", d.propertyAddress],
      ["Landlord", d.clientName],
      ["Date reported", formatDateUK(d.date)],
    ], { columns: 2, labelWidth: 92 });

    p.section("2. The Issue");
    p.checkboxes(["Plumbing / leak", "Heating / boiler", "Electrical", "Doors / windows / locks", "Damp / mould", "Roof / gutters", "Appliances", "Pests", "Other"], { columns: 3 });
    p.fields([["Location in property", ""]]);
    p.lines(4);

    p.section("3. Urgency");
    p.checkboxes(["Emergency (same day)", "Urgent (within 3 days)", "Routine (within 14 days)", "Planned / non-urgent"], { columns: 2 });

    p.section("4. Access Permission");
    p.checkboxes(["Tenant will be present", "Permission to use keys if tenant absent", "Contact tenant before attending", "Pets at property"], { columns: 2 });
    p.fields([["Preferred days / times", ""], ["Access contact", ""]]);

    p.section("5. Office Use: Contractor & Resolution");
    p.fields([
      ["Reported to landlord on", ""],
      ["Landlord approval received", ""],
      ["Contractor assigned", ""],
      ["Contractor telephone", ""],
      ["Appointment date / time", ""],
      ["Date completed", ""],
      ["Cost", ""],
      ["Invoice reference", ""],
    ], { columns: 2, labelWidth: 110 });
    p.lines(2);
    notes(p);
    p.section("6. Sign-off");
    p.signatures(["Tenant (issue resolved)", "Contractor / Morgan's Property"]);
  },

  "guarantor-agreement": (p) => {
    const d = p.data;
    p.paragraph("This agreement records that the Guarantor agrees to guarantee the Tenant's obligations under the tenancy described below, including payment of rent.", { color: MUTED });
    p.section("1. Guarantor Details");
    p.fields([
      ["Guarantor full name", ""],
      ["Date of birth", ""],
      ["Home address", ""],
      ["Telephone", ""],
      ["Email", ""],
      ["Relationship to tenant", ""],
      ["Employment / income", ""],
      ["Homeowner? (yes / no)", ""],
    ], { columns: 2, labelWidth: 100 });

    p.section("2. Tenant & Property");
    p.fields([
      ["Tenant full name(s)", d.buyerDetails],
      ["Property address", d.propertyAddress],
      ["Landlord", d.clientName],
      ["Monthly rent", formatPrice(d.price)],
      ["Tenancy start date", ""],
      ["Fixed term (months)", ""],
    ], { columns: 2, labelWidth: 100 });

    p.section("3. Guarantee");
    p.paragraph("- The Guarantor agrees to pay any rent or other sums due under the tenancy that the Tenant fails to pay, on written demand from the Landlord or Agent.");
    p.paragraph("- The Guarantor agrees to cover reasonable costs arising from damage to the property caused by the Tenant, beyond fair wear and tear.");
    p.paragraph("- The guarantee continues for the duration of the tenancy, including any continuation or renewal, unless agreed otherwise in writing.");
    p.paragraph("- The Guarantor confirms they have read and understood this agreement and have had the opportunity to seek independent advice.", { color: MUTED });

    p.section("4. ID & Referencing Check");
    p.checkboxes(["Photo ID seen", "Proof of address seen", "Income / employment verified", "Credit / referencing check completed", "Guarantor approved"], { columns: 2 });
    p.fields([["Checked by", d.staffName], ["Date of check", formatDateUK(d.date)]]);
    notes(p);
    p.section("5. Signatures");
    p.signatures(["Guarantor", "Witness"]);
    p.fields([["Witness name", ""], ["Witness address", ""]]);
    p.signatures(["Tenant (acknowledgement)", "Landlord / Morgan's Property"]);
  },

  "deposit-protection-prescribed-info": (p) => {
    const d = p.data;
    p.paragraph("The tenancy deposit must be protected in a government-authorised scheme within 30 days of receipt, and the prescribed information given to the tenant within the same period.", { color: MUTED });
    p.section("1. Deposit");
    p.fields([
      ["Deposit amount", ""],
      ["Date deposit received", ""],
      ["Date deposit protected", ""],
      ["Deposit protection certificate / ID", ""],
    ], { columns: 2, labelWidth: 110 });
    p.checkboxes(["DPS (Deposit Protection Service)", "TDS (Tenancy Deposit Scheme)", "MyDeposits"], { columns: 3 });
    p.checkboxes(["Custodial scheme", "Insured scheme"], { columns: 2 });

    p.section("2. Property");
    p.fields([["Property address", d.propertyAddress], ["Monthly rent", formatPrice(d.price)], ["Tenancy start date", ""]], { columns: 2, labelWidth: 92 });

    p.section("3. Landlord");
    p.fields([
      ["Landlord name(s)", d.clientName],
      ["Landlord email", d.clientEmail],
      ["Landlord address", ""],
      ["Landlord telephone", ""],
    ]);
    p.section("4. Tenant(s)");
    p.fields([
      ["Tenant name(s)", d.buyerDetails],
      ["Tenant email", ""],
      ["Tenant telephone", ""],
      ["Tenant forwarding address (if known)", ""],
    ]);
    p.section("5. Agent (if deposit held by agent)");
    p.fields([["Agent", "Morgan's Property"], ["Contact", (p.settings.phone || "07523 402437") + "  |  " + (p.settings.email || "stevenmorgan2024@outlook.com")]]);

    p.section("6. Prescribed Information Checklist");
    p.checkboxes([
      "Scheme name and contact details provided",
      "Deposit amount and property address stated",
      "Landlord and tenant details provided",
      "How to apply for release of deposit explained",
      "What happens if there is a dispute explained",
      "Scheme leaflet / rules provided",
      "Deposit protection certificate provided",
      "Tenant given opportunity to check and sign",
    ], { columns: 1 });
    p.fields([["Date prescribed information served", ""], ["Method (email / post / in person)", ""]]);
    notes(p);
    p.section("7. Signatures");
    p.paragraph("I/we confirm that the prescribed information above is accurate to the best of my/our knowledge.", { color: MUTED });
    p.signatures(["Landlord / Agent", "Tenant"]);
  },

  "referral-fee-agreement": (p) => {
    const d = p.data;
    p.paragraph("This agreement sets out the terms on which Morgan's Property will pay a referral fee to the Introducer for referring a client.", { color: MUTED });
    p.section("1. Introducer / Referral Partner");
    p.fields([
      ["Introducer name / company", ""],
      ["Contact name", ""],
      ["Address", ""],
      ["Telephone", ""],
      ["Email", ""],
      ["Company / registration no. (if any)", ""],
    ], { columns: 2, labelWidth: 110 });

    p.section("2. Referred Client & Property");
    p.fields([
      ["Referred client name", d.clientName],
      ["Client email", d.clientEmail],
      ["Property address", d.propertyAddress],
      ["Estimated value / price", formatPrice(d.price)],
      ["Date of referral", formatDateUK(d.date)],
      ["Morgan's Property contact", d.staffName],
    ], { columns: 2, labelWidth: 110 });
    p.checkboxes(["Sales referral", "Lettings referral", "Landlord referral", "Mortgage / conveyancing referral", "Other"], { columns: 3 });

    p.section("3. Referral Fee");
    p.fields([
      ["Fee amount (fixed)", ""],
      ["Fee percentage", ""],
      ["Calculated on (e.g. agency fee excl. VAT)", ""],
      ["Payment trigger", "On completion of the sale / start of the tenancy"],
      ["Payment terms (e.g. within 14 days)", ""],
    ]);

    p.section("4. Transparency & Disclosure");
    p.paragraph("- The referred client will be told that a referral arrangement exists and, where required, the amount or nature of the referral fee, before they are committed.");
    p.paragraph("- The Introducer confirms they have disclosed the referral arrangement to the client where they are required to do so.");
    p.paragraph("- No fee is payable if the referral does not result in a completed sale or tenancy, unless agreed otherwise in writing.");
    p.paragraph("- Both parties will comply with applicable data protection law when sharing client details.", { color: MUTED });
    p.checkboxes(["Referral disclosed to client", "Client consent to share details obtained"], { columns: 2 });
    notes(p);
    p.section("5. Signatures");
    p.signatures(["Introducer", "For Morgan's Property"]);
  },
};

export function documentFileName(template: DocTemplate, data: DocPrefill): string {
  const addr = (data.propertyAddress || "").split(",")[0].trim();
  const base = "Morgans-Property-" + template.title.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const suffix = addr ? "-" + addr.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") : "";
  return base + suffix + ".pdf";
}

export async function generateDocumentPdf(
  templateId: string,
  data: DocPrefill,
  settings: AgencySettings
): Promise<Uint8Array> {
  const template = DOC_TEMPLATES.find((t) => t.id === templateId);
  if (!template) throw new Error("Unknown document template: " + templateId);
  const builder = builders[templateId];
  if (!builder) throw new Error("No layout for template: " + templateId);

  const doc = await PDFDocument.create();
  doc.setTitle("Morgan's Property - " + template.title);
  doc.setAuthor("Morgan's Property");
  doc.setCreator("Morgan's Property Admin");
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  const p = new Painter(doc, font, bold, template, settings, data);
  headerDetails(p);
  builder(p);
  p.finishFooters();
  return doc.save();
}

// ============================================================================
// Onboarding packs + documents brought across from the desktop pack (docs 11,
// 12, 17, 19, 20, 22, 26, 27, 28-38). Appended to the builder map at the end.
// ============================================================================

const DRAFT_SOLICITOR = "DRAFT FOR SOLICITOR REVIEW BEFORE USE";
const DRAFT_SOLICITOR_HR = "DRAFT FOR SOLICITOR / HR REVIEW BEFORE USE";
const AMBER_BG: RGB = rgb(254 / 255, 243 / 255, 199 / 255);
const AMBER_LINE: RGB = rgb(217 / 255, 119 / 255, 6 / 255);
const AMBER_INK: RGB = rgb(146 / 255, 64 / 255, 14 / 255);
const HOURS_TEXT = "Monday to Friday 9am - 5pm, Saturday 9am - 12pm";
const COVERAGE_TEXT = "20-mile radius covering Nottinghamshire and Derbyshire";

function draftBanner(p: Painter, text: string) {
  p.ensure(30);
  p.page.drawRectangle({ x: MARGIN_X, y: p.y - 22, width: CONTENT_W, height: 22, color: AMBER_BG, borderColor: AMBER_LINE, borderWidth: 1 });
  const w = p.bold.widthOfTextAtSize(text, 10.5);
  p.page.drawText(text, { x: MARGIN_X + (CONTENT_W - w) / 2, y: p.y - 15, size: 10.5, font: p.bold, color: AMBER_INK });
  p.y -= 30;
}

function bullets(p: Painter, items: string[]) {
  for (const item of items) p.paragraph("-  " + item);
}

function blankRows(n: number, cols: number): string[][] {
  return Array.from({ length: n }, () => Array.from({ length: cols }, () => ""));
}

function checklist(p: Painter, title: string, items: string[]) {
  p.section(title);
  p.table(["Item", "Done", "Date", "Staff initials", "Notes"], [4.6, 0.6, 1, 1, 2], items.map((i) => [i, "[ ]", "", "", ""]), 20);
}

const extraTemplates: DocTemplate[] = [
  { id: "gdpr-privacy-consent", stage: "instruction", title: "GDPR Privacy Notice & Consent Form", description: "Privacy notice (data collected, lawful basis, sharing, retention, rights) plus client marketing consent and preferences. Desktop doc 11." },
  { id: "complaints-redress", stage: "instruction", title: "Complaints & Redress Procedure", description: "How to complain, response timescales, independent redress scheme details and internal complaint record. Desktop doc 12." },
  { id: "landlord-terms-of-business", stage: "lettings", title: "Landlord Terms of Business (Draft for Solicitor Review)", description: "Let Only / Rent Collection / Full Management service levels, fees, landlord obligations, client money and termination. Desktop doc 17." },
  { id: "tenant-application-referencing", stage: "lettings", title: "Tenant Application & Referencing Form", description: "Applicant details, employment and income, occupiers, guarantor, documents provided, declaration and office referencing outcome. Desktop doc 19." },
  { id: "holding-deposit-agreement", stage: "lettings", title: "Holding Deposit Agreement", description: "Tenant Fees Act 2019 compliant holding deposit record: one week's rent cap, 15-day deadline, refund and retention rules. Desktop doc 20." },
  { id: "mid-term-inspection-report", stage: "lettings", title: "Mid-Term Property Inspection Report", description: "Room-by-room condition ratings, tenancy compliance checks, maintenance issues and meter readings. Desktop doc 22." },
  { id: "rent-arrears-escalation-log", stage: "lettings", title: "Rent Arrears & Notice Escalation Log", description: "Six-stage arrears escalation, arrears ledger, contact log and notices served. Desktop doc 26." },
  { id: "end-of-tenancy-checkout", stage: "lettings", title: "End of Tenancy Check-Out & Deposit Deduction Schedule", description: "Key return, meter readings, check-out condition, proposed deposit deductions and dispute / release record. Desktop doc 27." },
  { id: "client-welcome-onboarding-pack", stage: "client-onboarding", title: "Client Welcome Letter & Onboarding Pack", description: "Welcome letter with key contacts, opening hours, coverage, next steps for sellers, landlords and tenants, and our service standards." },
  { id: "client-portal-login-guide", stage: "client-onboarding", title: "Client Portal Login & Dashboard Guide", description: "Step-by-step guide to logging in at morganssales.co.uk/dashboard with email + PIN, and using progress, documents, viewings and offers." },
  { id: "client-onboarding-master-checklist", stage: "client-onboarding", title: "Client Onboarding Master Checklist", description: "Staff and client sign-off checklist: ID/AML, proof of ownership / Right to Rent, GDPR consent, terms signed, keys, EPC/safety certs, portal and launch." },
  { id: "client-communication-timeline", stage: "client-onboarding", title: "Client Communication & Service Timeline", description: "Stage-by-stage timeline from valuation through onboarding, marketing, viewings/offers, conveyancing or move-in, to completion." },
  { id: "staff-welcome-induction-checklist", stage: "staff-onboarding", title: "Staff Welcome & Induction Checklist", description: "Day 1, Week 1 and Month 1 induction: systems access, /admin security and auto-logout, keys, viewing protocols, dress code and compliance training." },
  { id: "staff-employment-agreement", stage: "staff-onboarding", title: "Employment & Self-Employed Negotiator Agreement (Draft for Solicitor / HR Review)", description: "DRAFT FOR SOLICITOR / HR REVIEW BEFORE USE. Role, hours, probation, duties, pay, expenses, notice, with employed vs self-employed options." },
  { id: "staff-commission-schedule", stage: "staff-onboarding", title: "Staff Commission & Fee Split Schedule (Draft for Solicitor / HR Review)", description: "DRAFT FOR SOLICITOR / HR REVIEW BEFORE USE. Listing, sales and lettings commission tiers, payment triggers, clawback and payment dates." },
  { id: "staff-confidentiality-nda-gdpr", stage: "staff-onboarding", title: "Staff Confidentiality, NDA & GDPR Data Protection Policy (Draft for Solicitor / HR Review)", description: "DRAFT FOR SOLICITOR / HR REVIEW BEFORE USE. Client data protection, CRM//admin password security, no personal-device storage, post-engagement confidentiality." },
  { id: "staff-right-to-work-dbs-starter", stage: "staff-onboarding", title: "Right to Work, DBS & Staff Starter Form", description: "UK Right to Work check log, DBS record, emergency contacts, bank/payroll details, driving licence and business car insurance checks." },
  { id: "staff-lone-working-viewing-safety", stage: "staff-onboarding", title: "Lone Working & Property Viewing Safety Policy", description: "Mandatory viewing safety protocol: pre-qualifying viewers, check-in/check-out buddy system, emergency code word, key-holding and incident reporting." },
  { id: "staff-code-of-conduct-handbook", stage: "staff-onboarding", title: "Staff Code of Conduct & Office Handbook Summary", description: "Professional standards, redress compliance, AML red-flag reporting, social media and branding rules, disciplinary and grievance overview." },
];

for (const t of extraTemplates) DOC_TEMPLATES.push(t);

const extraBuilders: Record<string, Builder> = {
  "gdpr-privacy-consent": (p) => {
    const d = p.data;
    p.section("1. Who We Are");
    p.paragraph("Morgan's Property, Independent Estate & Letting Agents in Selston & Nottinghamshire, is the controller of the personal data described in this notice. Contact: 07523 402437 - stevenmorgan2024@outlook.com - morganssales.co.uk.");
    p.section("2. What Data We Collect");
    bullets(p, [
      "Contact details: name, address, telephone number and email address.",
      "Property details, viewing records, offers, and sales or lettings progression information.",
      "Identity and anti-money-laundering documents, and Right to Rent documents where applicable.",
      "Financial information relevant to buying, selling or renting, such as mortgage status or referencing results.",
      "Records of correspondence, calls and enquiries.",
    ]);
    p.section("3. Why We Use It and Our Lawful Basis");
    p.table(["Purpose", "Lawful basis"], [3, 2], [
      ["Providing estate agency or letting services you request", "Contract / steps before a contract"],
      ["Identity, AML and Right to Rent checks", "Legal obligation"],
      ["Keeping records for tax, accounting and compliance", "Legal obligation"],
      ["Sending property alerts and marketing", "Consent (you can withdraw at any time)"],
      ["Preventing fraud and protecting our business", "Legitimate interests"],
    ]);
    p.section("4. Who We Share It With");
    p.paragraph("We may share data, only where necessary, with: the other party to a transaction (e.g. buyer, seller, landlord or tenant), solicitors and conveyancers, mortgage brokers, referencing providers, deposit protection schemes, contractors, property portals and IT service providers, and regulators or law enforcement where required by law. We do not sell your personal data.");
    p.section("5. How Long We Keep It");
    p.paragraph("We keep personal data only as long as needed for the purpose collected, and as long as required by law. Anti-money-laundering records are normally kept for five years after the relationship ends.");
    p.section("6. Your Rights");
    p.paragraph("You have the right to access your data, have it corrected or erased, restrict or object to processing, and data portability. You can complain to the Information Commissioner's Office (ICO) at ico.org.uk.");
    p.section("7. Consent & Preferences");
    p.fields([["Full name", d.clientName], ["Email", d.clientEmail], ["Telephone", ""], ["Property address", d.propertyAddress]], { columns: 2, labelWidth: 92 });
    p.checkboxes([
      "I have read and understood this privacy notice.",
      "I agree to receive property alerts matching my requirements by email.",
      "I agree to receive property alerts and updates by SMS / WhatsApp.",
      "I agree to receive news and marketing from Morgan's Property.",
      "I agree to my details being shared with selected partners (e.g. mortgage broker or conveyancer) where I request their services.",
    ], { columns: 1 });
    p.paragraph("You can change your preferences or withdraw consent at any time by contacting us.", { color: MUTED });
    p.section("Signatures");
    p.signatures(["Client", "Morgan's Property"]);
  },

  "complaints-redress": (p) => {
    const d = p.data;
    p.section("1. Our Commitment");
    p.paragraph("Morgan's Property aims to provide a professional, honest and helpful service. If something goes wrong, we want to know so we can put it right. This procedure explains how to complain and what will happen next.");
    p.section("2. How to Make a Complaint");
    p.paragraph("Please put your complaint in writing, including your name, contact details, the property concerned, what happened and what you would like us to do to resolve it. Send it to:");
    bullets(p, ["Email: " + (p.settings.email || "stevenmorgan2024@outlook.com"), "Telephone: " + (p.settings.phone || "07523 402437") + " (" + (p.settings.officeHours || HOURS_TEXT) + ")", "Website: " + (p.settings.domain || "morganssales.co.uk")]);
    p.section("3. What Happens Next");
    p.table(["Step", "What we will do", "Timescale"], [0.5, 4.5, 2.5], [
      ["1", "Acknowledge your complaint in writing", "Within 3 working days"],
      ["2", "Investigate, review records and contact you if we need more information", "As soon as possible"],
      ["3", "Send our written final response, including our decision and any offer to put things right", "Within 15 working days (we will tell you if more time is needed)"],
      ["4", "If you remain unhappy, explain how to refer the complaint to independent redress", "With our final response"],
    ], 24);
    p.section("4. Independent Redress");
    p.paragraph("Estate and letting agents in England must belong to a government-approved redress scheme. If you are not satisfied with our final response, or we have not resolved your complaint within 8 weeks, you may refer it to the redress scheme of which Morgan's Property is a member. Membership details are available on request.");
    p.fields([["Redress scheme", ""], ["Membership number", ""]]);
    p.section("5. Complaint Record");
    p.fields([["Complainant name", d.clientName], ["Date received", formatDateUK(d.date)], ["Complainant email / phone", d.clientEmail], ["Received by", d.staffName], ["Property address", d.propertyAddress], ["Complaint reference", ""]], { columns: 2, labelWidth: 100 });
    p.paragraph("Summary of complaint:", { bold: true }); p.lines(3);
    p.paragraph("Investigation notes:", { bold: true }); p.lines(3);
    p.paragraph("Outcome and action taken:", { bold: true }); p.lines(3, d.extraNotes);
    p.fields([["Date acknowledged", ""], ["Date of final response", ""], ["Referred to redress? (Y/N)", ""], ["Date closed", ""]], { columns: 2, labelWidth: 110 });
    p.section("Signatures");
    p.signatures(["Complaints handler (Morgan's Property)", "Complainant (optional)"]);
  },

  "landlord-terms-of-business": (p) => {
    const d = p.data;
    draftBanner(p, DRAFT_SOLICITOR);
    p.paragraph("These terms set out the services Morgan's Property will provide to the Landlord and the fees payable. Please tick the service level required. Fees are shown exclusive of VAT unless stated; VAT will be added where applicable.");
    p.section("1. Parties");
    p.fields([["Landlord name(s)", d.clientName], ["Landlord telephone", ""], ["Landlord address", ""], ["Landlord email", d.clientEmail], ["Property to be let", d.propertyAddress], ["Date", formatDateUK(d.date)]], { columns: 2, labelWidth: 92 });
    p.section("2. Service Level");
    p.checkboxes([
      "Let Only - marketing, referencing, Right to Rent checks, tenancy agreement preparation and check-in. Landlord manages the tenancy thereafter.",
      "Rent Collection - Let Only services plus rent collection, arrears chasing, statements and deposit registration.",
      "Full Management - Rent Collection plus day-to-day management, inspections, maintenance coordination, renewals and check-out.",
    ], { columns: 1 });
    p.section("3. Fees");
    p.table(["Service", "Fee", "VAT", "When payable"], [2.6, 1.6, 0.8, 2.4], [
      ["Let Only", "£ / %", "", "On tenancy start"],
      ["Rent Collection", "% of rent", "", "Monthly from rent collected"],
      ["Full Management", "% of rent", "", "Monthly from rent collected"],
      ["Tenancy renewal / continuation", "£", "", "On renewal"],
      ["Inventory / check-in / check-out", "£", "", "As incurred"],
      ["Additional services (state)", "£", "", ""],
    ]);
    p.paragraph("Only fees permitted by law will be charged to tenants. No fees prohibited by the Tenant Fees Act 2019 will be charged to tenants.", { color: MUTED });
    p.section("4. Let Only - Agent's Services");
    bullets(p, ["Rental valuation and marketing advice; photography and advertising on property portals.", "Conducting viewings, referencing applicants and carrying out Right to Rent checks.", "Preparing the tenancy agreement, arranging signing, registering the deposit and completing the inventory / check-in."]);
    p.section("5. Rent Collection - Additional Services");
    bullets(p, ["Collecting rent and paying it to the Landlord (less fees) with a statement.", "Chasing arrears in line with the arrears escalation procedure and keeping the Landlord informed."]);
    p.section("6. Full Management - Additional Services");
    bullets(p, ["Arranging repairs and maintenance with approved contractors, within an agreed spending limit.", "Periodic property inspections and reports.", "Dealing with tenant queries, renewals, check-out and deposit release proposals."]);
    p.fields([["Maintenance spend limit without approval (£)", ""], ["Preferred contractor(s)", ""]]);
    p.section("7. Landlord's Obligations");
    bullets(p, [
      "To confirm ownership or authority to let, including any mortgage lender or freeholder consent and buildings insurance that permits letting.",
      "To comply with all legal requirements, including gas safety, electrical safety (EICR), EPC, smoke and carbon monoxide alarms, deposit protection, Right to Rent, and licensing where required.",
      "To provide identity documents for anti-money-laundering checks and to declare whether they are a non-resident landlord for tax purposes.",
      "To indemnify the Agent against claims arising from the Landlord's failure to meet their obligations, except where caused by the Agent's negligence.",
    ]);
    p.section("8. Client Money");
    p.paragraph("Any client money held by the Agent will be held in a designated client account and handled in line with applicable client money protection requirements. The Agent's client money protection membership details are available on request.");
    p.section("9. Termination");
    p.fields([["Minimum term", ""], ["Notice period (Landlord)", ""], ["Notice period (Agent)", ""], ["Termination fees (if any)", ""]], { columns: 2, labelWidth: 110 });
    p.section("10. Complaints & Governing Law");
    p.paragraph("Complaints should be made in writing under the Morgan's Property Complaints & Redress Procedure. These terms are governed by the law of England and Wales.");
    notes(p);
    p.section("Signatures");
    p.signatures(["Landlord", "Landlord 2 (if applicable)", "Morgan's Property"]);
  },

  "tenant-application-referencing": (p) => {
    const d = p.data;
    p.paragraph("Please complete all sections. Information will be used for referencing and Right to Rent checks only, in line with our privacy notice.");
    p.section("1. Property Applied For");
    p.fields([["Property address", d.propertyAddress], ["Monthly rent (£)", formatPrice(d.price)], ["Proposed start date", ""], ["Term (months)", ""]], { columns: 2, labelWidth: 92 });
    p.section("2. Applicant Details");
    p.fields([["Full name", d.clientName], ["Date of birth", ""], ["Telephone", ""], ["Email", d.clientEmail], ["Nationality", ""], ["National Insurance number", ""], ["Current address", ""], ["Time at current address", ""], ["Current landlord / agent", ""], ["Landlord telephone", ""], ["Reason for moving", ""], ["Smoker? (Y/N)", ""], ["Previous address (if less than 3 years)", ""], ["Pets? (Y/N - details)", ""], ["Number of occupants (adults / children)", ""], ["Adverse credit history? (Y/N)", ""]], { columns: 2, labelWidth: 100 });
    p.section("3. Employment & Income");
    p.fields([["Employment status", ""], ["Employer name", ""], ["Job title", ""], ["Start date", ""], ["Gross annual income (£)", ""], ["Employer contact", ""], ["Other income (benefits / pension)", ""], ["Student? (university / course)", ""]], { columns: 2, labelWidth: 100 });
    p.section("4. Other Occupiers (18+)");
    p.table(["Full name", "Date of birth", "Relationship", "Employment", "Income (£)"], [2.4, 1.2, 1.4, 1.6, 1.2], blankRows(3, 5));
    p.section("5. Guarantor (if required)");
    p.fields([["Guarantor full name", ""], ["Relationship to applicant", ""], ["Guarantor address", ""], ["Guarantor telephone / email", ""], ["Guarantor employment", ""], ["Guarantor annual income (£)", ""]], { columns: 2, labelWidth: 100 });
    p.section("6. Documents Provided");
    p.checkboxes(["Photo ID", "Proof of address", "Right to Rent document / share code", "Last 3 months' payslips", "Employment contract", "Bank statements", "Previous landlord reference", "Guarantor documents"], { columns: 2 });
    p.section("7. Declaration & Consent");
    p.paragraph("I confirm that the information given is true and complete. I consent to Morgan's Property and its referencing providers contacting my employer, landlord, bank and other referees, and carrying out credit and identity checks. I understand that providing false information may result in the application being declined or the tenancy being ended where the law allows.");
    p.signatures(["Applicant 1", "Applicant 2", "Guarantor"]);
    p.section("8. Office Use - Referencing Outcome");
    p.fields([["Referencing provider", ""], ["Reference result", ""], ["Affordability check", ""], ["Right to Rent checked", ""], ["Holding deposit received", ""], ["Decision", ""]], { columns: 2, labelWidth: 100 });
  },

  "holding-deposit-agreement": (p) => {
    const d = p.data;
    p.paragraph("This agreement records the holding deposit paid to reserve the property while referencing is carried out. It is intended to comply with the Tenant Fees Act 2019.");
    p.section("1. Parties & Property");
    p.fields([["Applicant / tenant name(s)", d.clientName], ["Applicant telephone / email", d.clientEmail], ["Landlord name(s)", ""], ["Property address", d.propertyAddress], ["Proposed tenancy start", ""], ["Proposed term", ""]], { columns: 2, labelWidth: 100 });
    p.section("2. Holding Deposit & Rent");
    p.fields([["Monthly rent (£)", formatPrice(d.price)], ["Weekly rent (monthly x 12 / 52) (£)", ""], ["Holding deposit paid (£)", ""], ["Maximum permitted (1 week's rent) (£)", ""], ["Date holding deposit received", formatDateUK(d.date)], ["Payment method", ""], ["Deadline for agreement (15 days unless agreed otherwise)", ""], ["Agreed extended deadline (if any)", ""]], { columns: 2, labelWidth: 110 });
    p.paragraph("Cap: The holding deposit must not exceed one week's rent. Deadline: The deadline for agreement is 15 days from receipt of the holding deposit, unless a different deadline is agreed in writing.", { color: MUTED });
    p.section("3. What Happens to the Holding Deposit");
    bullets(p, ["If the tenancy goes ahead, the holding deposit will be refunded or applied towards the first rent payment or the tenancy deposit, as agreed.", "The holding deposit must be refunded within 7 days if the Landlord decides not to enter into the tenancy, or if the parties fail to enter into the tenancy by the deadline for agreement (unless an exception below applies)."]);
    p.section("4. When the Holding Deposit May Be Retained");
    p.paragraph("The holding deposit may be retained only where the law permits, including where:");
    bullets(p, ["the applicant provides false or misleading information that reasonably affects the decision to grant the tenancy;", "the applicant fails a Right to Rent check (and the Landlord or Agent did not know, and could not reasonably have known, this beforehand);", "the applicant withdraws from the proposed tenancy; or", "the applicant fails to take all reasonable steps to enter into the tenancy by the deadline."]);
    p.paragraph("If the holding deposit is retained, the applicant will be given written reasons within 7 days of the decision.");
    p.section("5. Conditions of the Offer");
    p.checkboxes(["Satisfactory references", "Right to Rent checks passed", "Guarantor (if required) approved", "Tenancy agreement signed by all parties", "First month's rent paid", "Tenancy deposit paid"], { columns: 2 });
    notes(p);
    p.section("Signatures");
    p.signatures(["Applicant / Tenant", "Morgan's Property (for the Landlord)", "Landlord (if applicable)"]);
  },

  "mid-term-inspection-report": (p) => {
    const d = p.data;
    p.fields([["Property address", d.propertyAddress], ["Inspection date & time", formatDateUK(d.date)], ["Tenant(s)", d.buyerDetails], ["Inspected by", d.staffName], ["Landlord", d.clientName], ["Notice given to tenant (date)", ""]], { columns: 2, labelWidth: 100 });
    p.checkboxes(["Routine inspection", "Follow-up inspection", "Tenant present", "Tenant absent - keys used with consent"], { columns: 2 });
    p.section("1. Room-by-Room Condition");
    p.table(["Item", "Excellent", "Good", "Fair", "Poor", "Comments / issues"], [2.2, 0.9, 0.7, 0.6, 0.6, 3], ["Exterior / front", "Entrance / hallway", "Lounge", "Kitchen", "Utility", "Bathroom / WC", "Bedroom 1", "Bedroom 2", "Bedroom 3", "Garden / rear", "Garage / parking"].map((r) => [r, "[ ]", "[ ]", "[ ]", "[ ]", ""]), 19);
    p.section("2. Tenancy Compliance Checks");
    p.table(["Check", "Yes", "No", "N/A", "Notes"], [4.2, 0.5, 0.5, 0.5, 2.5], ["Property clean and tidy", "No signs of damp, condensation or mould", "Ventilation / extractor fans used", "Smoke alarms working (tested)", "CO alarm working (tested)", "No unauthorised occupants or subletting", "No evidence of smoking / vaping indoors", "No unauthorised pets", "No unauthorised alterations", "Garden maintained", "Rubbish / bins managed", "Rent account up to date"].map((r) => [r, "[ ]", "[ ]", "[ ]", ""]), 19);
    p.section("3. Maintenance Issues Identified");
    p.table(["Issue", "Location", "Priority (urgent / routine)", "Action / contractor", "Reported to landlord"], [2, 1.4, 1.6, 2, 1.5], blankRows(4, 5), 22);
    p.section("4. Meter Readings");
    p.fields([["Electricity", ""], ["Gas", ""], ["Water", ""], ["Date read", ""]], { columns: 2, labelWidth: 80 });
    p.paragraph("General comments and recommendations:", { bold: true });
    p.lines(3, d.extraNotes);
    p.fields([["Next inspection due", ""], ["Report sent to landlord (date)", ""]], { columns: 2, labelWidth: 120 });
    p.section("Signatures");
    p.signatures(["Inspector (Morgan's Property)", "Tenant (optional)"]);
  },

  "rent-arrears-escalation-log": (p) => {
    const d = p.data;
    p.fields([["Property address", d.propertyAddress], ["Tenant(s)", d.buyerDetails], ["Landlord", d.clientName], ["Monthly rent (£)", formatPrice(d.price)], ["Rent due day", ""], ["Managed by", d.staffName]], { columns: 2, labelWidth: 92 });
    p.section("1. Escalation Procedure");
    p.table(["Stage", "Trigger", "Action", "Done", "Date"], [0.5, 1.8, 4.2, 0.5, 1], [
      ["1", "Rent 1-3 days late", "Friendly reminder by phone / SMS / email", "[ ]", ""],
      ["2", "Rent 7 days late", "Written reminder; check for payment issues; notify landlord", "[ ]", ""],
      ["3", "Rent 14 days late", "Formal arrears letter; late payment interest may apply (3% above base rate, as permitted)", "[ ]", ""],
      ["4", "One month's rent overdue", "Contact guarantor (if any); discuss repayment plan; landlord decision", "[ ]", ""],
      ["5", "Two months' rent overdue", "Final warning letter; seek legal advice on possession grounds", "[ ]", ""],
      ["6", "Continued arrears", "Serve statutory notice / start possession process on solicitor's advice", "[ ]", ""],
    ], 24);
    p.section("2. Arrears Ledger");
    p.table(["Date due", "Rent due (£)", "Amount paid (£)", "Date paid", "Balance outstanding (£)", "Notes"], [1, 1, 1.2, 1, 1.6, 2], blankRows(6, 6));
    p.section("3. Contact & Action Log");
    p.table(["Date", "Method", "Contacted (tenant / guarantor / landlord)", "Summary / outcome", "Next step"], [1, 1, 2.4, 2.4, 1.6], blankRows(5, 5), 22);
    p.section("4. Notices Served");
    p.table(["Notice type", "Date served", "Method of service", "Expiry date", "Served by"], [2, 1.2, 1.8, 1.2, 1.4], blankRows(3, 5));
    p.paragraph("Possession notices and proceedings must follow the law in force at the time. Seek advice from a solicitor before serving any notice.", { color: MUTED });
    notes(p);
    p.section("Signatures");
    p.signatures(["Morgan's Property", "Landlord (acknowledged)"]);
  },

  "end-of-tenancy-checkout": (p) => {
    const d = p.data;
    p.fields([["Property address", d.propertyAddress], ["Check-out date", formatDateUK(d.date)], ["Tenant(s)", d.buyerDetails], ["Landlord", d.clientName], ["Tenancy end date", ""], ["Inspected by", d.staffName], ["Deposit held (£)", ""], ["Deposit scheme / ID", ""]], { columns: 2, labelWidth: 92 });
    p.section("1. Return of Keys & Meter Readings");
    p.fields([["Keys returned (list / number)", ""], ["All keys returned? (Y/N)", ""], ["Electricity reading", ""], ["Gas reading", ""], ["Water reading", ""], ["Forwarding address received? (Y/N)", ""]], { columns: 2, labelWidth: 110 });
    p.section("2. Check-Out Condition");
    p.table(["Area", "Condition at check-in", "Condition at check-out", "Action required", "Estimated cost (£)"], [1.8, 1.8, 1.8, 1.8, 1.3], ["Entrance / hallway", "Lounge", "Kitchen", "Bathroom / WC", "Bedroom 1", "Bedroom 2", "Bedroom 3", "Garden / exterior", "Cleanliness (overall)", "Rubbish clearance"].map((r) => [r, "", "", "", ""]), 20);
    p.section("3. Proposed Deposit Deductions");
    p.table(["Item / reason", "Check-in reference", "Evidence (photos / invoice)", "Amount (£)"], [2.2, 2, 2.6, 1.2], ["Rent arrears", "Cleaning", "Damage / dilapidations", "Missing items", "Gardening", "Rubbish removal", "Replacement keys / locks", "Other"].map((r) => [r, "", "", ""]), 20);
    p.fields([["Total proposed deductions (£)", ""], ["Deposit to be returned to tenant (£)", ""], ["Tenant agrees? (Y/N)", ""], ["Date proposed to tenant", ""]], { columns: 2, labelWidth: 120 });
    p.section("4. Dispute & Release");
    p.checkboxes(["Tenant agrees deductions", "Tenant disputes - negotiation", "Referred to scheme dispute resolution (ADR)", "Deposit released"], { columns: 2 });
    p.fields([["Date deposit released", ""], ["Amount released to tenant (£)", ""], ["Amount paid to landlord (£)", ""], ["Closed by", ""]], { columns: 2, labelWidth: 120 });
    notes(p);
    p.section("Signatures");
    p.signatures(["Morgan's Property", "Tenant", "Landlord"]);
  },

  "client-welcome-onboarding-pack": (p) => {
    const d = p.data;
    p.fields([["Client name(s)", d.clientName], ["Date", formatDateUK(d.date)], ["Property address", d.propertyAddress], ["Your contact at Morgan's Property", d.staffName]], { columns: 2, labelWidth: 100 });
    p.paragraph(d.clientName ? "Dear " + d.clientName + "," : "Dear __________________________,");
    p.paragraph("Welcome to Morgan's Property, and thank you for choosing us. Whether you are selling, letting or renting, our aim is to make the whole process clear, straightforward and as stress-free as possible. This pack explains who to contact, what happens next, and the service standards you can expect from us.");
    p.section("1. How to Contact Us");
    p.fields([["Telephone", p.settings.phone || "07523 402437"], ["Email", p.settings.email || "stevenmorgan2024@outlook.com"], ["Website", p.settings.domain || "morganssales.co.uk"], ["Client Portal", "morganssales.co.uk/dashboard"], ["Opening hours", p.settings.officeHours || HOURS_TEXT], ["Coverage", COVERAGE_TEXT]]);
    p.paragraph("We are an independent estate and letting agency serving " + COVERAGE_TEXT + ".");
    p.section("2. What Happens Next - Sellers");
    bullets(p, ["Instruction: we confirm your agreed terms in our Seller Instruction & Sole Agency Agreement and carry out the required identity and anti-money-laundering checks.", "Marketing pack: we arrange professional photos, a floorplan and sales particulars, and ask you to approve them before launch.", "Launch: your property goes live on the major property portals and our website, and matched buyers are contacted.", "Viewings & offers: we accompany viewings, gather feedback and present every offer to you in writing.", "Sale agreed to completion: we issue the Memorandum of Sale, chase solicitors and the chain, and keep you updated until completion and key handover."]);
    p.section("3. What Happens Next - Landlords");
    bullets(p, ["Instruction: we confirm the service level (Let Only, Rent Collection or Full Management) in our Landlord Terms of Business and complete identity checks.", "Compliance: we check the EPC, gas safety record, EICR, smoke and carbon monoxide alarms and any licensing requirements before marketing.", "Marketing & applicants: we advertise, conduct viewings, reference applicants and complete Right to Rent checks.", "Tenancy start: holding deposit, tenancy agreement, deposit protection, inventory and check-in.", "During the tenancy: rent collection, inspections and maintenance coordination (depending on service level)."]);
    p.section("4. What Happens Next - Tenants");
    bullets(p, ["Application: complete the Tenant Application & Referencing Form and provide ID and Right to Rent documents.", "Holding deposit: a holding deposit of no more than one week's rent reserves the property while referencing is completed.", "Referencing: employment, income, credit and landlord references are checked.", "Move-in: sign the tenancy agreement, pay the first month's rent and tenancy deposit, receive the inventory, How to Rent guide, EPC, gas safety record and deposit protection prescribed information."]);
    p.section("5. Our Service Standards");
    p.table(["Our promise", "What it means for you"], [1.6, 4], [
      ["Fast responses", "We aim to respond to calls, emails and messages the same working day."],
      ["Regular updates", "Proactive progress updates at each stage, even when there is no news."],
      ["Honest advice", "Clear, realistic advice on price, marketing and offers."],
      ["Every offer presented", "All offers are passed to you promptly and in writing."],
      ["Your data protected", "Personal data is handled in line with UK GDPR and our privacy notice."],
      ["Complaints handled fairly", "Any concern is dealt with under our Complaints & Redress Procedure."],
    ], 22);
    p.section("6. Documents in Your Onboarding Pack");
    p.checkboxes(["Client Welcome Letter & Onboarding Pack (this document)", "Client Portal Login & Dashboard Guide", "Client Onboarding Master Checklist", "Client Communication & Service Timeline", "GDPR Privacy Notice & Consent Form", "Complaints & Redress Procedure"], { columns: 2 });
    if (d.extraNotes) p.lines(2, d.extraNotes);
    p.paragraph("If you have any questions at any time, please call us on 07523 402437 or email stevenmorgan2024@outlook.com. We look forward to working with you.");
    p.paragraph("Kind regards,");
    p.paragraph("Morgan's Property", { bold: true });
  },

  "client-portal-login-guide": (p) => {
    const d = p.data;
    p.fields([["Client name", d.clientName], ["Login email", d.clientEmail], ["Portal address", "morganssales.co.uk/dashboard"], ["Date issued", formatDateUK(d.date)]], { columns: 2, labelWidth: 80 });
    p.paragraph("Your PIN is sent to you separately and privately. Never share your PIN with anyone.", { bold: true, color: EMERALD });
    p.section("1. Before You Start");
    bullets(p, ["You will need the email address you gave Morgan's Property and your personal Access PIN.", "If you do not have your login details yet, contact us on 07523 402437 or stevenmorgan2024@outlook.com and we will set up your portal access.", "The portal works on a computer, tablet or phone using any modern web browser."]);
    p.section("2. Logging In - Step by Step");
    p.table(["Step", "What to do"], [0.5, 7], [
      ["1", "Open your web browser and go to https://morganssales.co.uk/dashboard"],
      ["2", "On the Client Portal Login screen, enter your Client Email."],
      ["3", "Enter your Access PIN in the PIN box."],
      ["4", "Select Sign in. Your personal dashboard will open."],
      ["5", "If you see an error, check the email and PIN carefully and try again, or contact us to reset it."],
    ], 22);
    p.section("3. What You Can See on Your Dashboard");
    p.table(["Area", "What it shows"], [1.6, 4], [
      ["Your property", "Your listing details, price and a link to view the live listing on our website."],
      ["Marketing stats", "Live interest in your property, such as listing views and enquiries."],
      ["Sale Progression Tracker", "Where your sale or letting is up to, with completed and upcoming stages."],
      ["Viewings & feedback", "Upcoming and past viewings, and feedback from buyers or applicants."],
      ["Offers", "Offers received and their current status."],
      ["Documents", "Documents we have placed on file for you, which you can view online."],
    ], 22);
    p.section("4. Contacting the Team");
    p.paragraph("For anything you see on the portal, or if something looks out of date, contact your Morgan's Property contact:");
    p.fields([["Telephone", p.settings.phone || "07523 402437"], ["Email", p.settings.email || "stevenmorgan2024@outlook.com"], ["Opening hours", p.settings.officeHours || HOURS_TEXT], ["Your contact", d.staffName]], { columns: 2, labelWidth: 80 });
    p.section("5. Keeping Your Account Secure");
    p.checkboxes(["Keep your PIN private and do not write it where others can see it", "Do not share your login with buyers, tenants or third parties", "Log out when using a shared or public computer", "Tell us straight away if you think someone else has accessed your account", "Check that the web address starts with https://morganssales.co.uk"], { columns: 1 });
    p.section("6. Signing Out");
    p.paragraph("When you have finished, use the Sign out option on the dashboard. Your session will also end when you close the browser.");
    p.paragraph("Sample / demo portal data shown on the website is for illustration only and is not real client information.", { color: MUTED });
  },

  "client-onboarding-master-checklist": (p) => {
    const d = p.data;
    p.fields([["Client name(s)", d.clientName], ["Client type (Seller / Landlord / Tenant)", ""], ["Property address", d.propertyAddress], ["Staff member", d.staffName], ["Instruction / application date", formatDateUK(d.date)], ["Target marketing launch", ""]], { columns: 2, labelWidth: 105 });
    checklist(p, "1. Identity, AML & Compliance", ["Photo ID received and copy certified / dated", "Proof of address (dated within 3 months)", "AML check completed and risk assessed", "Proof of ownership (seller / landlord) - Land Registry or title", "Right to Rent check completed (tenants / occupiers)", "Source of funds noted (where applicable)", "PEP / sanctions check (where applicable)"]);
    checklist(p, "2. Agreements & Consent", ["GDPR Privacy Notice & Consent Form signed", "Seller Instruction & Sole Agency Agreement signed", "Landlord Terms of Business signed", "Tenant Application & Referencing Form completed", "Fees, agency basis and notice period explained", "Complaints & Redress Procedure provided", "Material information / Property Information & Fixtures Form"]);
    checklist(p, "3. Property, Keys & Certificates", ["Key Holding & Access Authorisation signed", "Keys received, labelled and logged", "Alarm / access codes recorded securely", "EPC obtained and rating shown in marketing", "Gas safety record (lettings)", "EICR - electrical safety report (lettings)", "Smoke / CO alarms checked (lettings)", "Inventory arranged (lettings)"]);
    checklist(p, "4. Client Portal & Marketing Launch", ["Welcome Letter & Onboarding Pack sent", "Client Portal account created", "Portal Login & Dashboard Guide sent", "PIN sent separately and securely", "Photos, floorplan and particulars approved by client", "For sale / to let board ordered or agreed", "Listed on portals and morganssales.co.uk", "Matched buyers / applicants contacted"]);
    p.paragraph("Outstanding items / notes:", { bold: true });
    p.lines(3, d.extraNotes);
    p.section("Sign-off");
    p.signatures(["Morgan's Property (staff)", "Client"]);
  },

  "client-communication-timeline": (p) => {
    const d = p.data;
    p.fields([["Client name(s)", d.clientName], ["Property address", d.propertyAddress], ["Client type", ""], ["Staff member", d.staffName]], { columns: 2, labelWidth: 80 });
    p.paragraph("This timeline shows what typically happens at each stage and how we will keep you informed. Timescales vary depending on the property, buyers, tenants, solicitors and lenders.");
    p.section("1. Sales Timeline");
    p.table(["Stage", "Typical timing", "What we do", "How we keep you updated"], [1.4, 1.3, 3, 2.6], [
      ["Valuation", "Week 0", "Visit, assess the property and local comparables, recommend a price and marketing plan.", "Written Market Appraisal Report after the visit."],
      ["Onboarding", "Week 1", "Instruction signed, ID / AML checks, GDPR consent, keys and access agreed.", "Welcome Pack and Client Portal login issued."],
      ["Marketing preparation", "Weeks 1-2", "Photos, floorplan, particulars and portal listing prepared for your approval.", "Draft particulars sent for approval."],
      ["Launch & viewings", "Weeks 2-6", "Live on portals and our website; accompanied viewings and feedback.", "Viewing feedback after each viewing; portal updated."],
      ["Offers", "When received", "Every offer presented in writing with the buyer's position checked.", "Phone call followed by written confirmation."],
      ["Conveyancing", "Sale agreed + 8-16 weeks", "Memorandum of Sale issued; solicitors, searches, mortgage and chain chased.", "Regular progression updates until exchange."],
      ["Completion", "Agreed date", "Completion confirmed, keys released to the buyer.", "Completion call and follow-up."],
    ], 34);
    p.section("2. Lettings Timeline (Landlords & Tenants)");
    p.table(["Stage", "Typical timing", "What we do", "How we keep you updated"], [1.4, 1.3, 3, 2.6], [
      ["Valuation / rental appraisal", "Week 0", "Recommend a rental figure and service level.", "Written rental appraisal."],
      ["Onboarding & compliance", "Week 1", "Landlord terms signed, ID checks, EPC and safety certificates checked.", "Welcome Pack and compliance checklist."],
      ["Marketing", "Weeks 1-3", "Listing live, viewings conducted with applicants.", "Viewing feedback and applicant updates."],
      ["Application & referencing", "1-2 weeks", "Holding deposit, referencing and Right to Rent checks.", "Reference results reported to landlord."],
      ["Move-in", "Agreed start date", "Tenancy signed, deposit protected, inventory and check-in.", "Signed documents and inventory issued."],
      ["During tenancy", "Ongoing", "Rent collection, inspections and maintenance (by service level).", "Statements and inspection reports."],
      ["End of tenancy", "At tenancy end", "Check-out, deposit return proposals.", "Check-out report and deduction schedule."],
    ], 34);
    p.section("3. What We Ask of You");
    bullets(p, ["Return signed documents and ID promptly so marketing is not delayed.", "Tell us about any change in your circumstances, price expectations or availability for viewings.", "Instruct your solicitor early (sellers and buyers) to help the transaction progress smoothly.", "Contact us on 07523 402437 or stevenmorgan2024@outlook.com (" + (p.settings.officeHours || HOURS_TEXT) + ") with any questions."]);
    if (d.extraNotes) p.lines(2, d.extraNotes);
  },

  "staff-welcome-induction-checklist": (p) => {
    const d = p.data;
    p.fields([["Staff member", d.staffName], ["Role", d.staffRole || ""], ["Start date", formatDateUK(d.date)], ["Line manager / mentor", ""], ["Engagement type (Employed / Self-employed)", ""], ["Induction completed by", ""]], { columns: 2, labelWidth: 105 });
    p.paragraph("Welcome to Morgan's Property! This checklist helps you settle in during your first day, first week and first month. Tick each item when complete and initial it.");
    const ind = (title: string, items: string[]) => { p.section(title); p.table(["Item", "Done", "Initials"], [7, 0.7, 0.9], items.map((i) => [i, "[ ]", ""]), 20); };
    ind("1. Day 1", ["Welcome, introductions and tour of the office", "Opening hours explained: " + HOURS_TEXT, "Coverage explained: " + COVERAGE_TEXT, "Right to Work documents checked and copied", "Starter form, emergency contacts and payroll details completed", "Agreement, confidentiality / NDA and policies issued and signed", "Email, phone and system logins set up", "/admin access issued with a personal login (never shared)", "/admin security rules explained: log out when leaving, refreshing or after 15 minutes idle", "Keys / fobs issued and logged (if applicable)", "Dress code explained: smart, professional, branded where provided"]);
    ind("2. Week 1", ["Website, property listings and Client Portal walkthrough", "/admin Documents tab: generating, downloading, printing and emailing documents", "Viewing protocol and Lone Working & Property Viewing Safety Policy read", "Buddy / check-in system and emergency code word agreed", "Key-holding rules and key log demonstrated", "AML, ID and Right to Rent procedures trained", "GDPR and data protection training completed", "Complaints & Redress Procedure and redress scheme obligations explained", "Shadowed a valuation / viewing with an experienced colleague"]);
    ind("3. Month 1", ["Conducted viewings independently following the safety policy", "Completed onboarding checklists for new clients", "Commission / fee arrangements explained and schedule signed", "Code of Conduct & Office Handbook Summary reviewed", "Social media and branding rules understood", "DBS check outcome recorded (where required for the role)", "Driving licence and business car insurance verified (if driving for work)", "One-month review meeting held with line manager"]);
    p.paragraph("Notes / agreed actions:", { bold: true });
    p.lines(3, d.extraNotes);
    p.section("Signatures");
    p.signatures(["Staff member", "Morgan's Property (manager)"]);
  },

  "staff-employment-agreement": (p) => {
    const d = p.data;
    draftBanner(p, DRAFT_SOLICITOR_HR);
    p.section("1. Parties");
    p.fields([["Agency", "Morgan's Property"], ["Agency contact", "Steven Morgan"], ["Individual's full name", d.staffName], ["Address", ""], ["Telephone", ""], ["Email", ""], ["Start date", formatDateUK(d.date)], ["Agreement date", ""]], { columns: 2, labelWidth: 92 });
    p.section("2. Type of Engagement (tick one)");
    p.checkboxes(["Employed - employee of Morgan's Property under a contract of employment", "Self-Employed Consultant / Negotiator - engaged as an independent contractor"], { columns: 1 });
    p.paragraph("The options below apply only to the engagement type ticked. Employment status is determined by the reality of the working relationship and the law, not only by the label used; this must be checked by a solicitor / HR adviser and, for tax, against HMRC guidance.", { color: MUTED });
    const cl = (n: string, items: string[]) => { p.section(n); items.forEach((t, i) => p.paragraph(n.split(".")[0] + "." + (i + 1) + "  " + t)); };
    cl("3. Role & Duties", ["The Individual is engaged as: " + (d.staffRole || "________________________________") + " (e.g. Sales Negotiator, Lettings Negotiator, Property Consultant).", "Duties include valuations, marketing, viewings, offers and progression, client care, compliance checks and accurate record keeping, as reasonably directed.", "The Individual will follow all Morgan's Property policies, including the Lone Working & Property Viewing Safety Policy, Code of Conduct, and Confidentiality & GDPR Policy."]);
    cl("4. Hours & Place of Work", ["Normal office hours are " + HOURS_TEXT + ", with some evening or weekend viewings as agreed.", "Employed option: contracted hours per week: ________. Self-employed option: the Individual controls their own hours, subject to agreed appointments and client commitments.", "The work covers properties within " + COVERAGE_TEXT + "."]);
    cl("5. Probation / Trial Period", ["The first ________ weeks / months form a probation (employed) or trial (self-employed) period, during which performance will be reviewed.", "During probation, either party may end the engagement on ________ notice."]);
    cl("6. Pay, Fees & Commission", ["Employed option: salary of £____________ per year / £____________ per hour, paid ______________ (e.g. monthly), subject to tax and National Insurance.", "Self-employed option: fees / commission as set out in the Staff Commission & Fee Split Schedule; the Individual is responsible for their own tax and National Insurance.", "Holiday entitlement (employed only): ________ days including bank holidays, or statutory minimum if higher."]);
    cl("7. Expenses", ["Reasonable business expenses incurred with prior approval will be reimbursed on production of receipts.", "Mileage for business journeys in the Individual's own vehicle: ________ pence per mile. Travel between home and the normal workplace is not claimable unless agreed."]);
    cl("8. Equipment, Keys & Property", ["Keys, devices, documents and any branded materials remain the property of Morgan's Property and must be returned on request or when the engagement ends."]);
    cl("9. Confidentiality & Data Protection", ["The Individual will sign and comply with the Staff Confidentiality, NDA & GDPR Data Protection Policy, which continues after the engagement ends."]);
    cl("10. Notice & Termination", ["After probation, either party may end the engagement by giving ________ written notice.", "The engagement may be ended without notice in cases of serious misconduct, such as fraud, theft, serious breach of confidentiality or data protection, or conduct that puts clients or colleagues at risk."]);
    cl("11. Other Terms", ["Self-employed option: the Individual may provide a suitably qualified substitute only with prior written agreement, and may work for others provided there is no conflict of interest and confidentiality is maintained. [Review carefully - substitution and control affect employment status.]", "This agreement is governed by the law of England and Wales."]);
    if (d.extraNotes) p.lines(2, d.extraNotes);
    p.section("Signatures");
    p.signatures(["Individual", "For Morgan's Property"]);
  },

  "staff-commission-schedule": (p) => {
    const d = p.data;
    draftBanner(p, DRAFT_SOLICITOR_HR);
    p.fields([["Staff member", d.staffName], ["Role", d.staffRole || ""], ["Engagement type", ""], ["Schedule start date", formatDateUK(d.date)], ["Review date", ""], ["Approved by", ""]], { columns: 2, labelWidth: 92 });
    p.section("1. Commission Tiers");
    p.table(["Activity", "Trigger", "Tier / threshold", "Staff share (% or £)", "Notes"], [2.4, 1.6, 1.4, 1.5, 1.4], [
      ["Listing / instruction won (sales)", "Instruction signed", "", "", ""],
      ["Sale agreed", "Offer accepted", "", "", ""],
      ["Sale completed", "Completion", "", "", ""],
      ["Let Only - new tenancy", "Tenancy start", "", "", ""],
      ["Rent Collection / Full Management", "Tenancy start / monthly", "", "", ""],
      ["Renewals / continuation", "Renewal", "", "", ""],
      ["Referral introduced", "Referral fee received", "", "", ""],
    ], 22);
    p.section("2. Payment Triggers");
    bullets(p, ["Commission is earned only when the trigger event occurs and the agency fee has been received by Morgan's Property, unless agreed otherwise in writing.", "Where a sale or tenancy falls through before completion / start, no completion-based commission is payable.", "Where more than one staff member is involved (e.g. lister and negotiator), commission is split: ________________________________"]);
    p.section("3. Clawback");
    bullets(p, ["If a fee is refunded, reduced or not received (e.g. cancelled instruction, withdrawn deal, client dispute), commission already paid on that fee may be reclaimed or deducted from future payments.", "Clawback period: ________ months from payment. Any deduction will be explained in writing beforehand."]);
    p.section("4. Payment Dates");
    p.fields([["Commission statement issued", ""], ["Payment date (e.g. last working day)", ""], ["Payment method", ""], ["Invoice required? (self-employed)", ""]], { columns: 2, labelWidth: 120 });
    p.section("5. Leavers");
    p.paragraph("Commission on deals completed after the engagement ends: ____________________________________________ [to be agreed and reviewed].");
    p.paragraph("Employed staff: commission forms part of pay and is subject to tax and National Insurance, and deductions must comply with the Employment Rights Act 1996. Self-employed staff invoice for commission due.", { color: MUTED });
    if (d.extraNotes) p.lines(2, d.extraNotes);
    p.section("Signatures");
    p.signatures(["Staff member", "For Morgan's Property"]);
  },

  "staff-confidentiality-nda-gdpr": (p) => {
    const d = p.data;
    draftBanner(p, DRAFT_SOLICITOR_HR);
    p.fields([["Staff member", d.staffName], ["Role", d.staffRole || ""], ["Start date", formatDateUK(d.date)], ["Line manager", ""]], { columns: 2, labelWidth: 80 });
    const cl = (n: string, items: string[]) => { p.section(n); items.forEach((t) => p.paragraph("-  " + t)); };
    cl("1. Purpose", ["This policy sets out how staff and contractors must protect confidential information and personal data belonging to Morgan's Property and its clients, in line with UK GDPR and the Data Protection Act 2018."]);
    cl("2. Confidential Information", ["Confidential information includes client names and contact details, identity documents, financial information, offers, valuations, fees, business plans, supplier terms, login details and anything marked confidential.", "Confidential information may only be used for Morgan's Property business and shared only with people who need it for that purpose."]);
    cl("3. Client Data Protection", ["Collect only the personal data needed, keep it accurate, and use it only for the purpose it was collected.", "Identity, AML and Right to Rent documents must be stored only in the approved secure systems.", "Personal data must not be sent to personal email accounts or messaging apps.", "Any suspected data breach (lost documents, misdirected email, lost device) must be reported to Steven Morgan immediately so it can be assessed and, where required, reported to the ICO within 72 hours."]);
    cl("4. CRM, Website & /admin Security", ["Each staff member uses their own login. Passwords and PINs must never be shared, written down openly or reused from personal accounts.", "Use strong, unique passwords and lock screens when away from the desk.", "The /admin area logs out automatically when leaving, refreshing, or after 15 minutes of inactivity; staff must still log out when finished.", "Client Portal PINs are issued privately to clients and must never be disclosed to anyone else."]);
    cl("5. No Personal-Device Storage of Client Data", ["Client data must not be stored on personal phones, laptops, USB drives, personal cloud storage or printed and taken home, unless expressly authorised with appropriate security.", "Photos of client documents taken on personal phones must be deleted once uploaded to the approved system."]);
    cl("6. Post-Engagement Confidentiality", ["The duties in this policy continue after employment or engagement ends.", "On leaving, all documents, keys, devices, copies and data must be returned or securely deleted, and access will be removed."]);
    cl("7. Breaches", ["Breaching this policy may lead to disciplinary action (employed staff) or termination of engagement (contractors), and may have legal consequences."]);
    if (d.extraNotes) p.lines(2, d.extraNotes);
    p.paragraph("I have read, understood and agree to comply with this policy.", { bold: true });
    p.section("Signatures");
    p.signatures(["Staff member", "For Morgan's Property"]);
  },

  "staff-right-to-work-dbs-starter": (p) => {
    const d = p.data;
    p.paragraph("CONFIDENTIAL - FOR HR FILING ONLY. Store securely and restrict access.", { bold: true, color: EMERALD });
    p.section("1. Personal Details");
    p.fields([["Full name", d.staffName], ["Previous / other names", ""], ["Date of birth", ""], ["National Insurance number", ""], ["Address", ""], ["Telephone", ""], ["Personal email", ""], ["Role", d.staffRole || ""], ["Start date", formatDateUK(d.date)], ["Engagement type", ""]], { columns: 2, labelWidth: 100 });
    p.section("2. Right to Work Check (UK)");
    p.fields([["Check type (manual / online share code / IDSP)", ""], ["Date of check", ""], ["Checked by", ""], ["Share code (if online)", ""], ["Document(s) seen", ""], ["Document expiry date", ""], ["Follow-up check due (if time-limited)", ""], ["Outcome", ""]], { columns: 2, labelWidth: 120 });
    p.checkboxes(["Original documents seen in the presence of the holder (manual check)", "Online check completed on the Home Office service and profile page saved", "Copies taken, dated 'copy taken on [date]' and stored securely", "Likeness, date of birth and expiry dates checked", "Right to work confirmed"], { columns: 1 });
    p.section("3. DBS Check Record (where required for the role)");
    p.fields([["DBS level (Basic / Standard / Enhanced)", ""], ["Certificate number", ""], ["Date of issue", ""], ["Date checked", ""], ["Checked by", ""], ["Update Service checked? (Y/N)", ""], ["Outcome / notes", ""]], { columns: 2, labelWidth: 110 });
    p.section("4. Emergency Contacts");
    p.table(["Name", "Relationship", "Telephone", "Alternative telephone"], [1.4, 1, 1.2, 1.2], blankRows(2, 4), 24);
    p.section("5. Bank / Payroll Details");
    p.fields([["Bank / building society", ""], ["Account holder name", ""], ["Sort code", ""], ["Account number", ""], ["P45 / starter checklist received", ""], ["Student loan? (Y/N)", ""]], { columns: 2, labelWidth: 110 });
    p.section("6. Driving & Vehicle (if driving for work)");
    p.fields([["Driving licence number", ""], ["Licence expiry", ""], ["DVLA check code / date", ""], ["Vehicle registration", ""], ["Insurance provider", ""], ["Business use cover confirmed? (Y/N)", ""], ["Insurance expiry", ""], ["MOT expiry", ""]], { columns: 2, labelWidth: 110 });
    p.checkboxes(["Driving licence checked (photocard and DVLA online check)", "Business use on car insurance certificate verified", "Staff member agrees to report any change, endorsements or disqualification"], { columns: 1 });
    p.section("7. Declaration");
    p.paragraph("I confirm the information given is true and complete, and I consent to Morgan's Property processing it for recruitment, employment / engagement, payroll and legal compliance purposes, in line with its privacy notice.");
    p.section("Signatures");
    p.signatures(["Staff member", "Checked by (Morgan's Property)"]);
  },

  "staff-lone-working-viewing-safety": (p) => {
    const d = p.data;
    p.paragraph("The safety of our staff comes first. This policy is mandatory for everyone who conducts viewings, valuations or visits properties alone on behalf of Morgan's Property.", { bold: true });
    p.fields([["Staff member", d.staffName], ["Role", d.staffRole || ""], ["Date issued", formatDateUK(d.date)], ["Issued by", ""]], { columns: 2, labelWidth: 80 });
    p.section("1. Before the Appointment - Pre-Qualifying");
    bullets(p, ["Record the viewer's / client's full name, telephone number and email, and verify the telephone number by calling back.", "Ask about their buying or renting position; be cautious of requests for out-of-hours, last-minute or unaccompanied viewings from unknown contacts.", "Arrange first meetings with new contacts at the office where possible, or in daylight.", "Never give out keys or alarm codes to viewers."]);
    p.section("2. Diary, Check-In & Check-Out Buddy System");
    p.table(["Stage", "Action", "Done"], [1.3, 6, 0.5], [
      ["Before leaving", "Enter appointment address, client name, contact number and expected finish time in the shared diary.", "[ ]"],
      ["Before leaving", "Tell your buddy (named colleague or manager) where you are going and when you expect to finish.", "[ ]"],
      ["On arrival", "Send a check-in message to your buddy.", "[ ]"],
      ["On finishing", "Send a check-out / 'safe' message to your buddy.", "[ ]"],
      ["If no check-out", "Buddy calls the staff member; if no answer, calls again, then contacts the manager and, if concerned, the police on 999.", "[ ]"],
    ], 26);
    p.section("3. Emergency Code Word");
    p.fields([["Agreed code word / phrase", ""], ["Agreed by", ""], ["Date agreed", ""], ["Reviewed on", ""]], { columns: 2, labelWidth: 110 });
    p.paragraph("If you feel unsafe, call the office or your buddy and use the code word naturally in conversation. The person receiving it will raise the alarm immediately, contact you, and call 999 if needed, without alerting the other person present.");
    p.section("4. During the Viewing");
    bullets(p, ["Keep your mobile phone charged, switched on and with you at all times.", "Let the visitor enter rooms first and keep yourself between the visitor and the exit; avoid being cornered in lofts, cellars or small rooms.", "Park where you can leave easily and keep car keys with you.", "Trust your instincts: if you feel uncomfortable, end the viewing politely and leave.", "Avoid wearing or displaying valuables."]);
    p.section("5. Key-Holding Rules");
    bullets(p, ["Keys are labelled with a code only, never the property address.", "All keys signed in and out in the key log; keys stored in a locked key cabinet.", "Lost or stolen keys reported immediately to the manager and the owner.", "Keys never left in vehicles overnight or handed to third parties without written authority."]);
    p.section("6. Incident Reporting");
    p.table(["Date / time", "Property / location", "Staff member", "What happened", "Action taken", "Reported to"], [1, 1.4, 1.1, 1.8, 1.3, 1], blankRows(3, 6), 26);
    p.paragraph("Report all incidents, near misses and concerns to Steven Morgan as soon as possible. In an emergency call 999.", { color: MUTED });
    if (d.extraNotes) p.lines(2, d.extraNotes);
    p.paragraph("I have read and understood this policy and agree to follow it.", { bold: true });
    p.section("Signatures");
    p.signatures(["Staff member", "For Morgan's Property"]);
  },

  "staff-code-of-conduct-handbook": (p) => {
    const d = p.data;
    p.fields([["Staff member", d.staffName], ["Role", d.staffRole || ""], ["Date issued", formatDateUK(d.date)], ["Issued by", ""]], { columns: 2, labelWidth: 80 });
    p.section("1. Professional Standards");
    bullets(p, ["Treat clients, colleagues, buyers, tenants and contractors with courtesy, honesty and respect.", "Give clear, accurate information about properties; never mislead about price, condition, offers or interest.", "Pass on all offers to the seller or landlord promptly and in writing.", "Declare any personal interest in a property or transaction.", "Dress smartly and professionally, and arrive on time for appointments.", "Office opening hours: " + (p.settings.officeHours || HOURS_TEXT) + ". Coverage: " + COVERAGE_TEXT + "."]);
    p.section("2. Redress & Regulatory Compliance");
    bullets(p, ["Estate and letting agents must belong to a government-approved redress scheme (e.g. The Property Ombudsman or the Property Redress Scheme).", "Follow the Morgan's Property Complaints & Redress Procedure and escalate complaints to the manager.", "Lettings staff must follow the Tenant Fees Act 2019, deposit protection rules and client money protection requirements."]);
    p.section("3. Anti-Money-Laundering Red Flags - Report Immediately");
    p.checkboxes(["Buyer unwilling to provide ID or proof of funds", "Cash payments or payments from unrelated third parties", "Price well above or below market value without reason", "Reluctance to meet or use intermediaries unusually", "Requests to change names or parties late in the transaction", "Overpayment followed by a request for a refund", "Complex or unusual ownership structures", "Any suspicion of criminal property"], { columns: 2 });
    p.paragraph("Report concerns confidentially to the agency's nominated officer (Steven Morgan). Do not tell the client you have concerns ('tipping off').", { color: MUTED });
    p.section("4. Social Media & Branding");
    bullets(p, ["Only post about Morgan's Property, its clients or properties with prior approval.", "Never share client details, documents or photos that identify clients without consent.", "Use the Morgan's Property logo, colours and wording correctly; always write '" + COVERAGE_TEXT + "'.", "Do not make negative comments about clients, competitors or colleagues online."]);
    p.section("5. Equality & Respect");
    p.paragraph("Morgan's Property does not tolerate discrimination, harassment or bullying on any protected ground under the Equality Act 2010, including in dealings with clients and applicants.");
    p.section("6. Disciplinary & Grievance Overview");
    bullets(p, ["Disciplinary: concerns are investigated, the staff member is told of the concerns and can respond at a meeting, accompanied where entitled; outcomes may range from no action to warnings or dismissal. Serious misconduct may lead to dismissal without notice.", "Grievance: raise concerns informally with the manager first; if unresolved, put them in writing for a formal meeting and written outcome, with a right of appeal.", "Procedures follow the ACAS Code of Practice. [Full procedures to be confirmed in the staff handbook.]"]);
    if (d.extraNotes) p.lines(2, d.extraNotes);
    p.paragraph("I have read and understood this summary and agree to follow it.", { bold: true });
    p.section("Signatures");
    p.signatures(["Staff member", "For Morgan's Property"]);
  },
};

Object.assign(builders, extraBuilders);
