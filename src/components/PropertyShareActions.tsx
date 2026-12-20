"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  Check,
  Copy,
  Facebook,
  Mail,
  MessageCircle,
  MoreHorizontal,
  Printer,
  Share2,
} from "lucide-react";

interface PropertyShareActionsProps {
  title: string;
  /** Formatted price / rent text, e.g. "£225,000" or "£850 pcm" */
  priceText: string;
  /** Price qualifier, e.g. "Offers in the Region of" */
  priceQualifier?: string;
}

const BTN =
  "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer bg-white border-slate-200 text-slate-700 hover:border-emerald-800 hover:text-emerald-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-1";

const ITEM =
  "w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-900 focus:bg-emerald-50 focus:text-emerald-900 focus:outline-none text-left cursor-pointer";

/** Exact page URL without query string or hash (e.g. strips #calculators). */
function getShareUrl(): string {
  if (typeof window === "undefined") return "";
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
  // Prefer the canonical link only when it points at this same property path.
  if (canonical) {
    try {
      const c = new URL(canonical, window.location.href);
      if (c.pathname === window.location.pathname) return c.origin + c.pathname;
    } catch {
      /* fall through */
    }
  }
  return window.location.origin + window.location.pathname;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall back below */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function PropertyShareActions({ title, priceText, priceQualifier }: PropertyShareActionsProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [url, setUrl] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuId = useId();

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (open) {
      setUrl(getShareUrl());
      // Focus the first menu item for keyboard users.
      requestAnimationFrame(() => {
        menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
      });
    }
  }, [open]);

  const close = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close(true);
        return;
      }
      if (!menuRef.current) return;
      const items = Array.from(menuRef.current.querySelectorAll<HTMLElement>('[role="menuitem"]'));
      const idx = items.indexOf(document.activeElement as HTMLElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        items[(idx + 1) % items.length]?.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        items[(idx - 1 + items.length) % items.length]?.focus();
      } else if (e.key === "Tab") {
        close();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  useEffect(() => () => {
    if (copyTimer.current) clearTimeout(copyTimer.current);
  }, []);

  const priceLine = priceQualifier ? `${priceQualifier} ${priceText}` : priceText;
  const shareText = `${title} – ${priceLine}`;

  const handleCopy = async () => {
    const link = url || getShareUrl();
    const ok = await copyToClipboard(link);
    setCopied(ok);
    setCopyFailed(!ok);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => {
      setCopied(false);
      setCopyFailed(false);
    }, 2000);
  };

  const handleNativeShare = async () => {
    const link = url || getShareUrl();
    try {
      await navigator.share({ title, text: shareText, url: link });
      close();
    } catch {
      /* user cancelled or share failed */
    }
  };

  const [preparing, setPreparing] = useState(false);

  /**
   * Loads and decodes every image in the print brochure (logo, cover photo, ALL gallery
   * photos and the floorplan) before the print dialog opens, so no photo is missing from
   * the printout. Each image has its own timeout, so one bad URL can never hang printing.
   */
  const preloadBrochureImages = async (timeoutMs = 12000) => {
    const els = Array.from(document.querySelectorAll<HTMLImageElement>(".print-brochure img"));
    const urls = new Set<string>();
    els.forEach((img) => {
      img.loading = "eager";
      const src = img.getAttribute("src");
      if (src) urls.add(img.src || src);
    });

    const withTimeout = <T,>(p: Promise<T>, ms: number) =>
      Promise.race([p, new Promise<void>((res) => setTimeout(res, ms))]);

    const loadUrl = (src: string) =>
      new Promise<void>((resolve) => {
        const im = new Image();
        im.decoding = "sync";
        let done = false;
        const finish = () => {
          if (!done) {
            done = true;
            resolve();
          }
        };
        const timer = setTimeout(finish, timeoutMs);
        im.onload = () => {
          const dec = typeof im.decode === "function" ? im.decode().catch(() => undefined) : Promise.resolve();
          dec.then(() => {
            clearTimeout(timer);
            finish();
          });
        };
        im.onerror = () => {
          clearTimeout(timer);
          finish();
        };
        im.src = src;
        if (im.complete && im.naturalWidth > 0) im.onload(new Event("load"));
      });

    const decodeEl = async (img: HTMLImageElement) => {
      try {
        if (!img.complete) {
          await withTimeout(
            new Promise<void>((res) => {
              img.addEventListener("load", () => res(), { once: true });
              img.addEventListener("error", () => res(), { once: true });
            }),
            timeoutMs
          );
        }
        if (typeof img.decode === "function") await withTimeout(img.decode().catch(() => undefined), timeoutMs);
      } catch {
        /* never block printing */
      }
    };

    await Promise.all([...Array.from(urls).map(loadUrl), ...els.map(decodeEl)]);
    // Give the browser a frame to paint the decoded images.
    await new Promise<void>((res) => requestAnimationFrame(() => requestAnimationFrame(() => res())));
  };

  const handlePrint = async () => {
    if (preparing) return;
    setPreparing(true);
    try {
      await preloadBrochureImages();
    } catch {
      /* print anyway */
    } finally {
      setPreparing(false);
    }
    window.print();
  };

  const link = url;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${link}`)}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`;
  const emailHref = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${shareText}\n\n${link}`)}`;

  return (
    <>
      <button
        type="button"
        onClick={handlePrint}
        disabled={preparing}
        aria-busy={preparing}
        className={`${BTN} no-print ${preparing ? "opacity-70 cursor-wait" : ""}`}
        aria-label="Print this property"
      >
        <Printer className="w-4 h-4" aria-hidden="true" />
        {preparing ? "Preparing brochure..." : "Print"}
      </button>

      <div ref={rootRef} className="relative no-print">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={`${BTN} ${open ? "border-emerald-800 text-emerald-900" : ""}`}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          aria-label="Share this property"
        >
          <Share2 className="w-4 h-4" aria-hidden="true" />
          Share
        </button>

        {open && (
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label="Share this property"
            className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-60 max-w-[calc(100vw-2rem)] z-40 rounded-xl border border-slate-200 bg-white shadow-lg py-1.5 overflow-hidden"
          >
            <button type="button" role="menuitem" onClick={handleCopy} className={ITEM}>
              {copied ? (
                <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4 text-emerald-800" aria-hidden="true" />
              )}
              <span>{copied ? "Copied!" : copyFailed ? "Copy failed" : "Copy link"}</span>
            </button>
            <a
              role="menuitem"
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => close()}
              className={ITEM}
            >
              <MessageCircle className="w-4 h-4 text-emerald-800" aria-hidden="true" />
              WhatsApp
            </a>
            <a
              role="menuitem"
              href={facebookHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => close()}
              className={ITEM}
            >
              <Facebook className="w-4 h-4 text-emerald-800" aria-hidden="true" />
              Facebook
            </a>
            <a role="menuitem" href={emailHref} onClick={() => close()} className={ITEM}>
              <Mail className="w-4 h-4 text-emerald-800" aria-hidden="true" />
              Email
            </a>
            {canNativeShare && (
              <>
                <div className="my-1.5 border-t border-slate-100" role="separator" />
                <button type="button" role="menuitem" onClick={handleNativeShare} className={ITEM}>
                  <MoreHorizontal className="w-4 h-4 text-emerald-800" aria-hidden="true" />
                  More options…
                </button>
              </>
            )}
          </div>
        )}
        <span role="status" aria-live="polite" className="sr-only">
          {copied ? "Link copied" : copyFailed ? "Could not copy link" : ""}
        </span>
      </div>
    </>
  );
}
