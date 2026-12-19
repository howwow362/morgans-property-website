"use client";

import { useEffect, useRef, useState } from "react";
import { Download, ExternalLink, Mail, Printer, X } from "lucide-react";

export interface DocumentPreviewState {
  title: string;
  url: string;
  filename: string;
  emailLabel: string;
}

/**
 * Full-screen document preview shown on /admin. Each page of the generated PDF is
 * drawn onto a canvas with pdf.js, so it looks identical to the printed PDF and
 * scrolls on iPhone Safari as well as desktop (iOS does not scroll PDFs in iframes).
 */
export function DocumentPreviewModal({
  preview,
  onClose,
  onDownload,
  onEmail,
}: {
  preview: DocumentPreviewState;
  onClose: () => void;
  onDownload: () => void;
  onEmail: () => void;
}) {
  const pagesRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [pageCount, setPageCount] = useState(0);

  // Escape closes; lock background scrolling while open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  // Render the PDF pages.
  useEffect(() => {
    let cancelled = false;
    let loadingTask: { destroy: () => Promise<void> } | null = null;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/build/pdf.worker.min.mjs",
          import.meta.url
        ).toString();
        const task = pdfjs.getDocument({ url: preview.url });
        loadingTask = task;
        const pdf = await task.promise;
        if (cancelled) return;
        setPageCount(pdf.numPages);
        const container = pagesRef.current;
        if (!container) return;
        container.innerHTML = "";
        const dpr = Math.min(window.devicePixelRatio || 1, 3);
        for (let n = 1; n <= pdf.numPages; n++) {
          const page = await pdf.getPage(n);
          if (cancelled) return;
          const base = page.getViewport({ scale: 1 });
          const avail = Math.max(240, container.clientWidth - (container.clientWidth < 640 ? 12 : 32));
          const cssWidth = Math.min(avail, 900);
          const viewport = page.getViewport({ scale: (cssWidth / base.width) * dpr });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          canvas.style.width = Math.floor(cssWidth) + "px";
          canvas.style.height = Math.floor((cssWidth * base.height) / base.width) + "px";
          canvas.className = "block mx-auto bg-white shadow-lg rounded-sm";
          canvas.setAttribute("role", "img");
          canvas.setAttribute("aria-label", preview.title + " — page " + n + " of " + pdf.numPages);
          canvas.dataset.page = String(n);
          container.appendChild(canvas);
          await page.render({ canvas, viewport }).promise;
          if (n === 1 && !cancelled) setStatus("ready");
        }
        if (!cancelled) setStatus("ready");
      } catch (err) {
        if (!cancelled) {
          console.error(err);
          setStatus("error");
        }
      }
    })();
    return () => {
      cancelled = true;
      loadingTask?.destroy().catch(() => {});
    };
  }, [preview.url]);

  const openInNewTab = () => {
    // Plain view of the PDF in a new tab: no print dialog is triggered.
    // Note: window.open returns null when "noopener" is passed, so open normally and
    // detach the opener afterwards instead of falling back (which navigated /admin away).
    const w = window.open(preview.url, "_blank");
    if (w) {
      try {
        w.opener = null;
      } catch {
        /* ignore */
      }
    } else {
      const a = document.createElement("a");
      a.href = preview.url;
      a.target = "_blank";
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  };

  const printPdf = () => {
    // Same behaviour as the existing Print button on each document card: the PDF
    // opens in a new tab, ready to print or save, and /admin stays open behind it.
    openInNewTab();
  };

  const btn =
    "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-stretch sm:items-center justify-center bg-slate-950/70 sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={preview.title + " preview"}
      data-testid="document-preview-modal"
    >
      <div className="flex flex-col w-full h-[100dvh] sm:h-[92vh] sm:max-w-5xl bg-slate-100 sm:rounded-2xl overflow-hidden shadow-2xl">
        <div className="flex flex-wrap items-center gap-2 px-3 sm:px-5 py-2.5 bg-emerald-900 text-white shrink-0">
          <div className="min-w-0 flex-1 basis-40">
            <p className="text-[10px] uppercase tracking-wider text-lime-300 font-semibold">Document Preview</p>
            <h3 className="text-sm font-bold truncate" title={preview.title}>
              {preview.title}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" onClick={openInNewTab} className={btn + " bg-white/10 hover:bg-white/20 text-white"}>
              <ExternalLink className="w-3.5 h-3.5" />
              Open in New Tab
            </button>
            <button type="button" onClick={printPdf} className={btn + " bg-white/10 hover:bg-white/20 text-white"}>
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button type="button" onClick={onDownload} className={btn + " bg-white/10 hover:bg-white/20 text-white hidden sm:inline-flex"}>
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
            <button type="button" onClick={onEmail} className={btn + " bg-white/10 hover:bg-white/20 text-white hidden sm:inline-flex"}>
              <Mail className="w-3.5 h-3.5" />
              {preview.emailLabel}
            </button>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className={btn + " bg-lime-400 hover:bg-lime-300 text-emerald-950"}
            >
              <X className="w-3.5 h-3.5" />
              Close
            </button>
          </div>
        </div>
        <div
          className="flex-1 overflow-auto overscroll-contain px-1.5 sm:px-4 py-3 space-y-3"
          style={{ WebkitOverflowScrolling: "touch" }}
          data-testid="document-preview-pages"
        >
          {status === "loading" && (
            <p className="text-center text-sm text-slate-600 py-10">Loading preview…</p>
          )}
          {status === "error" && (
            <div className="text-center text-sm text-slate-700 py-10 space-y-3">
              <p>The preview could not be drawn on this device.</p>
              <button type="button" onClick={openInNewTab} className={btn + " bg-emerald-900 text-white"}>
                <ExternalLink className="w-3.5 h-3.5" />
                Open in New Tab instead
              </button>
            </div>
          )}
          <div ref={pagesRef} className="space-y-3" />
          {status === "ready" && pageCount > 0 && (
            <p className="text-center text-[11px] text-slate-500 pb-2">
              {pageCount} {pageCount === 1 ? "page" : "pages"} — scroll to read the whole document
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
