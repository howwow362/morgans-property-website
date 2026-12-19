"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Download,
  Eye,
  FileText,
  Mail,
  Printer,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import type { AgencySettings, Property, PublicClientAccount } from "@/lib/types";
import {
  DOC_STAGES,
  DOC_TEMPLATES,
  DocPrefill,
  DocStageId,
  DocTemplate,
  documentFileName,
  generateDocumentPdf,
} from "@/lib/agencyDocuments";
import { DocumentPreviewModal, DocumentPreviewState } from "@/components/DocumentPreviewModal";

const EMPTY: DocPrefill = {
  clientName: "",
  clientEmail: "",
  propertyAddress: "",
  price: "",
  buyerDetails: "",
  staffName: "",
  date: "",
  extraNotes: "",
  staffRole: "",
};

function todayISO(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

function fullAddress(p: Property): string {
  const parts = [p.address || p.title];
  if (p.town && !parts[0].toLowerCase().includes(p.town.toLowerCase())) parts.push(p.town);
  if (p.postcode && !parts.join(" ").toUpperCase().includes(p.postcode.toUpperCase())) parts.push(p.postcode);
  return parts.filter(Boolean).join(", ");
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function AdminDocumentsPanel({
  properties,
  settings,
}: {
  properties: Property[];
  settings: AgencySettings;
}) {
  const [data, setData] = useState<DocPrefill>({ ...EMPTY, date: todayISO() });
  const [clients, setClients] = useState<PublicClientAccount[]>([]);
  const [clientsLoaded, setClientsLoaded] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState("");
  const [selectedClient, setSelectedClient] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [stageFilter, setStageFilter] = useState<DocStageId | "all">("all");
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState<(DocumentPreviewState & { template: DocTemplate }) | null>(null);

  const closePreview = useCallback(() => {
    setPreview((prev) => {
      if (prev) {
        const url = prev.url;
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      }
      return null;
    });
  }, []);

  const openPreview = async (template: DocTemplate) => {
    setBusyId(template.id + ":view");
    setMessage(null);
    try {
      const blob = await buildBlob(template);
      const url = URL.createObjectURL(blob);
      setPreview({
        template,
        title: template.title,
        url,
        filename: documentFileName(template, data),
        emailLabel: template.stage === "staff-onboarding" ? "Email to Staff" : "Email to Client",
      });
    } catch (err) {
      setMessage({ kind: "error", text: err instanceof Error ? err.message : "Could not generate the preview." });
    } finally {
      setBusyId(null);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/clients", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { clients: [] }))
      .then((d: { clients?: PublicClientAccount[] }) => {
        if (!active) return;
        setClients(Array.isArray(d.clients) ? d.clients : []);
        setClientsLoaded(true);
      })
      .catch(() => {
        if (active) setClientsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const set = (key: keyof DocPrefill, value: string) => setData((prev) => ({ ...prev, [key]: value }));

  const onPickProperty = (id: string) => {
    setSelectedProperty(id);
    const p = properties.find((x) => x.id === id);
    if (!p) return;
    setData((prev) => ({
      ...prev,
      propertyAddress: fullAddress(p),
      price: p.price ? String(p.price) : prev.price,
    }));
  };

  const onPickClient = (id: string) => {
    setSelectedClient(id);
    const c = clients.find((x) => x.id === id);
    if (!c) return;
    const linked = c.propertySlug ? properties.find((p) => p.slug === c.propertySlug) : undefined;
    setData((prev) => ({
      ...prev,
      clientName: c.name || prev.clientName,
      clientEmail: c.email || prev.clientEmail,
      propertyAddress: linked ? fullAddress(linked) : c.propertyTitle || prev.propertyAddress,
      price: linked
        ? String(linked.price)
        : c.propertyPrice
          ? c.propertyPrice.replace(/[^\d.]/g, "") || prev.price
          : prev.price,
    }));
    if (linked) setSelectedProperty(linked.id);
  };

  const clearAll = () => {
    setData({ ...EMPTY });
    setSelectedProperty("");
    setSelectedClient("");
    setMessage(null);
  };

  const buildBlob = async (template: DocTemplate) => {
    const bytes = await generateDocumentPdf(template.id, data, settings);
    const copy = new Uint8Array(bytes.length);
    copy.set(bytes);
    return new Blob([copy], { type: "application/pdf" });
  };

  const run = async (template: DocTemplate, action: "download" | "print" | "email") => {
    setBusyId(template.id + ":" + action);
    setMessage(null);
    let printWindow: Window | null = null;
    if (action === "print") {
      printWindow = window.open("", "_blank");
    }
    try {
      const blob = await buildBlob(template);
      const filename = documentFileName(template, data);
      if (action === "print") {
        const url = URL.createObjectURL(blob);
        if (printWindow) {
          printWindow.location.href = url;
        } else {
          window.open(url, "_blank");
        }
        setMessage({ kind: "ok", text: template.title + " opened in a new tab, ready to print." });
      } else {
        downloadBlob(blob, filename);
        if (action === "email") {
          const subject =
            "Morgan's Property — " +
            template.title +
            (data.propertyAddress ? " (" + data.propertyAddress.split(",")[0].trim() + ")" : "");
          const isStaff = template.stage === "staff-onboarding";
          const body = isStaff
            ? (data.staffName ? "Dear " + data.staffName + ",\n\n" : "Hello,\n\n") +
              "Please find attached the " +
              template.title +
              " from Morgan's Property.\n\nIf you have any questions, please call us on " +
              (settings.phone || "07523 402437") +
              ".\n\nKind regards,\nMorgan's Property\n" +
              (settings.phone || "07523 402437") +
              "\n" +
              (settings.domain || "morganssales.co.uk") +
              "\n\n[Staff: please attach the downloaded PDF \"" +
              filename +
              "\" from your Downloads folder before sending.]"
            : (data.clientName ? "Dear " + data.clientName + ",\n\n" : "Hello,\n\n") +
            "Please find attached your " +
            template.title +
            " from Morgan's Property" +
            (data.propertyAddress ? " for " + data.propertyAddress : "") +
            ".\n\nIf you have any questions, please call us on " +
            (settings.phone || "07523 402437") +
            ".\n\nKind regards,\n" +
            (data.staffName ? data.staffName + "\n" : "") +
            "Morgan's Property\n" +
            (settings.phone || "07523 402437") +
            "\n" +
            (settings.domain || "morganssales.co.uk") +
            "\n\n[Staff: please attach the downloaded PDF \"" +
            filename +
            "\" from your Downloads folder before sending.]";
          const mailto =
            "mailto:" +
            (isStaff ? "" : encodeURIComponent(data.clientEmail.trim())) +
            "?subject=" +
            encodeURIComponent(subject) +
            "&body=" +
            encodeURIComponent(body);
          window.location.href = mailto;
          setMessage({
            kind: "ok",
            text: filename + " downloaded. Your email app should open — attach the PDF from Downloads before sending.",
          });
        } else {
          setMessage({ kind: "ok", text: filename + " downloaded." });
        }
      }
    } catch (err) {
      if (printWindow) printWindow.close();
      setMessage({ kind: "error", text: err instanceof Error ? err.message : "Could not generate the PDF." });
    } finally {
      setBusyId(null);
    }
  };

  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DOC_STAGES.filter((s) => stageFilter === "all" || s.id === stageFilter).map((s) => ({
      ...s,
      docs: DOC_TEMPLATES.filter(
        (t) => t.stage === s.id && (!q || t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q))
      ),
    }));
  }, [stageFilter, search]);
  const visibleCount = grouped.reduce((n, g) => n + g.docs.length, 0);

  const inputCls =
    "w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800/20 focus:border-emerald-800 bg-white";

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-800" />
              Pre-fill Details (Optional)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Pick a property or client to fill these in automatically, or type them yourself. Leave
              everything blank to print clean blank copies to fill in by hand.
            </p>
          </div>
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear all
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Pick a Property</label>
            <select value={selectedProperty} onChange={(e) => onPickProperty(e.target.value)} className={inputCls}>
              <option value="">— Select a property —</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {fullAddress(p)} ({p.status})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Pick a Client</label>
            <select value={selectedClient} onChange={(e) => onPickClient(e.target.value)} className={inputCls}>
              <option value="">
                {!clientsLoaded ? "Loading clients…" : clients.length === 0 ? "— No client accounts yet —" : "— Select a client —"}
              </option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.propertyTitle}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Client Name</label>
            <input value={data.clientName} onChange={(e) => set("clientName", e.target.value)} className={inputCls} placeholder="e.g. Mr &amp; Mrs Smith" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Client Email</label>
            <input type="email" value={data.clientEmail} onChange={(e) => set("clientEmail", e.target.value)} className={inputCls} placeholder="client@example.com" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Property Address</label>
            <input value={data.propertyAddress} onChange={(e) => set("propertyAddress", e.target.value)} className={inputCls} placeholder="e.g. 54 Victoria Road, Selston" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Price / Valuation (£)</label>
            <input value={data.price} onChange={(e) => set("price", e.target.value)} className={inputCls} placeholder="e.g. 250000" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Buyer / Tenant / Solicitor Details</label>
            <input value={data.buyerDetails} onChange={(e) => set("buyerDetails", e.target.value)} className={inputCls} placeholder="For offer &amp; memo of sale docs" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Staff Member Name</label>
            <input value={data.staffName} onChange={(e) => set("staffName", e.target.value)} className={inputCls} placeholder="e.g. Steven Morgan" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Staff Role (for staff onboarding docs)</label>
            <input value={data.staffRole || ""} onChange={(e) => set("staffRole", e.target.value)} className={inputCls} placeholder="e.g. Sales Negotiator" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
            <input type="date" value={data.date} onChange={(e) => set("date", e.target.value)} className={inputCls} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Extra Notes</label>
            <input value={data.extraNotes} onChange={(e) => set("extraNotes", e.target.value)} className={inputCls} placeholder="Printed in the notes section of each document" />
          </div>
        </div>

        {message && (
          <div
            className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs font-medium border ${
              message.kind === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-rose-50 border-rose-200 text-rose-700"
            }`}
          >
            {message.kind === "ok" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{message.text}</span>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-950">
            Document Library{" "}
            <span className="font-medium text-slate-500">
              ({visibleCount} of {DOC_TEMPLATES.length} templates)
            </span>
          </h3>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search documents…"
            className="w-full sm:w-64 h-9 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800/20 focus:border-emerald-800 bg-white"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[{ id: "all" as const, label: "All Documents" }, ...DOC_STAGES.map((s) => ({ id: s.id, label: s.label }))].map((f) => {
            const active = stageFilter === f.id;
            const count = f.id === "all" ? DOC_TEMPLATES.length : DOC_TEMPLATES.filter((t) => t.stage === f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setStageFilter(f.id)}
                className={
                  "px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition " +
                  (active
                    ? "bg-emerald-900 border-emerald-900 text-white"
                    : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100")
                }
              >
                {f.label} <span className={active ? "text-lime-300" : "text-slate-400"}>({count})</span>
              </button>
            );
          })}
        </div>
        {visibleCount === 0 && <p className="text-xs text-slate-500">No documents match your search.</p>}
      </div>

      {grouped.filter((stage) => stage.docs.length > 0).map((stage) => (
        <div key={stage.id} className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-emerald-900 text-lime-300 flex items-center justify-center text-sm font-bold">
              {DOC_STAGES.findIndex((x) => x.id === stage.id) + 1}
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-950">{stage.label}</h3>
              <p className="text-xs text-slate-500">{stage.blurb}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {stage.docs.map((doc) => (
              <div key={doc.id} data-doc-id={doc.id} className="rounded-xl border border-slate-200 p-4 flex flex-col gap-3 bg-slate-50/60">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-emerald-800 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-950">{doc.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{doc.description}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-auto">
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => openPreview(doc)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-lime-400 hover:bg-lime-300 disabled:opacity-60 text-emerald-950 text-xs font-semibold cursor-pointer"
                    data-testid="doc-open-button"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {busyId === doc.id + ":view" ? "Opening…" : "Open"}
                  </button>
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => run(doc, "download")}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {busyId === doc.id + ":download" ? "Preparing…" : "Download PDF"}
                  </button>
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => run(doc, "print")}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-60 text-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print
                  </button>
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => run(doc, "email")}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-60 text-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    {doc.stage === "staff-onboarding" ? "Email to Staff" : "Email to Client"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {preview && (
        <DocumentPreviewModal
          preview={preview}
          onClose={closePreview}
          onDownload={() => run(preview.template, "download")}
          onEmail={() => run(preview.template, "email")}
        />
      )}
    </div>
  );
}
