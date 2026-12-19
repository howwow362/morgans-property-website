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
}

export type DocStageId =
  | "valuation"
  | "instruction"
  | "marketing"
  | "offers"
  | "lettings"
  | "general";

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
    const drawHeader = () => {
      this.ensure(rowHeight + 4);
      let x = MARGIN_X;
      this.page.drawRectangle({ x: MARGIN_X, y: this.y - rowHeight, width: CONTENT_W, height: rowHeight, color: EMERALD });
      headers.forEach((h, i) => {
        this.page.drawText(safe(h), { x: x + 5, y: this.y - rowHeight + 6, size: 8.5, font: this.bold, color: WHITE });
        x += ws[i];
      });
      this.y -= rowHeight;
    };
    drawHeader();
    rows.forEach((row, r) => {
      if (this.y - rowHeight < BOTTOM) {
        this.newPage(false);
        drawHeader();
      }
      if (r % 2 === 1) this.page.drawRectangle({ x: MARGIN_X, y: this.y - rowHeight, width: CONTENT_W, height: rowHeight, color: ROW_ALT });
      let x = MARGIN_X;
      row.forEach((cell, i) => {
        const w = ws[i] ?? 0;
        this.page.drawRectangle({ x, y: this.y - rowHeight, width: w, height: rowHeight, borderColor: LINE, borderWidth: 0.5 });
        let text = safe(cell);
        while (text.length > 1 && this.font.widthOfTextAtSize(text, 8.5) > w - 10) text = text.slice(0, -1);
        if (text) this.page.drawText(text, { x: x + 5, y: this.y - rowHeight + 6, size: 8.5, font: this.font, color: INK });
        x += w;
      });
      this.y -= rowHeight;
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
