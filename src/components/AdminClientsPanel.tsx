"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Pencil, Plus, Trash2, Users } from "lucide-react";
import { ClientDocument, ClientViewing, ClientViewingStatus, Property, PublicClientAccount } from "@/lib/types";

const STEP_NAMES = ["Instruction", "Viewings", "Offer Accepted", "Conveyancing", "Exchange", "Completion"];
const DEFAULT_NOTES = [
  "Instructed · photos, floorplan & marketing being prepared",
  "Viewings being arranged and buyer feedback recorded",
  "Offer accepted · buyer checks & memorandum of sale",
  "Conveyancing in progress · searches and enquiries",
  "Exchange of contracts · completion date agreed",
  "Completion · key handover",
];
const VIEWING_STATUSES: ClientViewingStatus[] = ["Confirmed", "Completed", "Cancelled"];

const inputCls = "w-full h-10 px-3 rounded-xl border border-slate-200 text-sm bg-white";
const labelCls = "block text-xs font-semibold text-slate-700 mb-1";

function uid(prefix: string) {
  return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
}

function priceLabel(p: Property) {
  return p.priceQualifier + " £" + p.price.toLocaleString("en-GB") + (p.category === "rent" ? " pcm" : "");
}

async function parseError(res: Response, fallback: string) {
  try {
    const d = (await res.json()) as { error?: string };
    if (d?.error) return d.error;
  } catch {
    // ignore
  }
  return fallback;
}

interface EditState {
  name: string;
  email: string;
  pin: string;
  propertySlug: string;
  propertyTitle: string;
  propertyPrice: string;
  onlineViews: string;
  viewsTrend: string;
  progressionStage: number;
  progressionNotes: string[];
  viewings: ClientViewing[];
  documents: ClientDocument[];
}

function toEditState(c: PublicClientAccount): EditState {
  const notes = DEFAULT_NOTES.slice();
  (c.progressionNotes || []).forEach((n, i) => {
    if (i < 6 && typeof n === "string") notes[i] = n;
  });
  return {
    name: c.name,
    email: c.email,
    pin: "",
    propertySlug: c.propertySlug || "",
    propertyTitle: c.propertyTitle,
    propertyPrice: c.propertyPrice,
    onlineViews: String(c.onlineViews ?? 0),
    viewsTrend: c.viewsTrend || "",
    progressionStage: c.progressionStage || 1,
    progressionNotes: notes,
    viewings: (c.viewings || []).map((v) => ({ ...v })),
    documents: (c.documents || []).map((d) => ({ ...d })),
  };
}

export function AdminClientsPanel({ properties }: { properties: Property[] }) {
  const [clients, setClients] = useState<PublicClientAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  // Add form
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPin, setNewPin] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newPrice, setNewPrice] = useState("");

  // Edit
  const [editingId, setEditingId] = useState<string | null>(null);
  const [edit, setEdit] = useState<EditState | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/clients", { cache: "no-store" });
      if (!res.ok) throw new Error(await parseError(res, "Failed to load clients"));
      const data = (await res.json()) as { clients?: PublicClientAccount[] };
      setClients(Array.isArray(data.clients) ? data.clients : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load clients");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          email: newEmail,
          pin: newPin,
          propertySlug: newSlug || undefined,
          propertyTitle: newTitle || undefined,
          propertyPrice: newPrice || undefined,
        }),
      });
      if (!res.ok) throw new Error(await parseError(res, "Failed to create client"));
      const data = (await res.json()) as { clients?: PublicClientAccount[] };
      if (Array.isArray(data.clients)) setClients(data.clients);
      setNewName("");
      setNewEmail("");
      setNewPin("");
      setNewSlug("");
      setNewTitle("");
      setNewPrice("");
      setShowAdd(false);
      flash("Client account created.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create client");
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (c: PublicClientAccount) => {
    setEditingId(c.id);
    setEdit(toEditState(c));
    setError(null);
  };

  const handleSave = async () => {
    if (!editingId || !edit) return;
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/clients/" + encodeURIComponent(editingId), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: edit.name,
          email: edit.email,
          propertySlug: edit.propertySlug,
          propertyTitle: edit.propertyTitle,
          propertyPrice: edit.propertyPrice,
          onlineViews: Number(edit.onlineViews) || 0,
          viewsTrend: edit.viewsTrend,
          progressionStage: edit.progressionStage,
          progressionNotes: edit.progressionNotes,
          viewings: edit.viewings,
          documents: edit.documents,
          ...(edit.pin.trim() ? { pin: edit.pin.trim() } : {}),
        }),
      });
      if (!res.ok) throw new Error(await parseError(res, "Failed to save client"));
      const data = (await res.json()) as { clients?: PublicClientAccount[] };
      if (Array.isArray(data.clients)) setClients(data.clients);
      setEditingId(null);
      setEdit(null);
      flash("Client portal updated live.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save client");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (c: PublicClientAccount) => {
    if (!window.confirm("Delete the portal account for " + c.name + " (" + c.email + ")? They will no longer be able to sign in.")) return;
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/clients/" + encodeURIComponent(c.id), { method: "DELETE" });
      if (!res.ok) throw new Error(await parseError(res, "Failed to delete client"));
      const data = (await res.json()) as { clients?: PublicClientAccount[] };
      if (Array.isArray(data.clients)) setClients(data.clients);
      if (editingId === c.id) {
        setEditingId(null);
        setEdit(null);
      }
      flash("Client account deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete client");
    } finally {
      setBusy(false);
    }
  };

  const patchEdit = (patch: Partial<EditState>) => setEdit((prev) => (prev ? { ...prev, ...patch } : prev));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-800" /> Client Portal Accounts ({clients.length})
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Create logins for sellers and landlords, then update their views, viewings, buyer feedback,
            documents and sale progression. Clients sign in at{" "}
            <a href="/dashboard" target="_blank" rel="noopener noreferrer" className="underline font-semibold">
              /dashboard
            </a>{" "}
            with their email and access PIN.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((s) => !s)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {showAdd ? "Close" : "Add Client"}
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-700 font-medium flex justify-between gap-3">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="font-bold hover:underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}
      {notice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {notice}
        </div>
      )}

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <h3 className="text-base font-bold text-slate-950">New Client Account</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Client Name *</label>
              <input required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Mr & Mrs Smith" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Client Email *</label>
              <input required type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="client@example.com" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Access PIN * (min 4 characters)</label>
              <input required minLength={4} value={newPin} onChange={(e) => setNewPin(e.target.value)} placeholder="e.g. 482913" className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Link a Property</label>
              <select
                value={newSlug}
                onChange={(e) => {
                  const slug = e.target.value;
                  setNewSlug(slug);
                  const p = properties.find((x) => x.slug === slug);
                  if (p) {
                    setNewTitle([p.address, p.postcode].filter(Boolean).join(", "));
                    setNewPrice(priceLabel(p));
                  }
                }}
                className={inputCls}
              >
                <option value="">— Custom / none —</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.title} ({p.status})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Property Title / Address Shown</label>
              <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g. 54 Victoria Road, Selston, NG16 6AR" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Price Shown</label>
              <input value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="e.g. Offers in the Region of £225,000" className={inputCls} />
            </div>
          </div>
          <button type="submit" disabled={busy} className="px-5 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer">
            {busy ? "Creating…" : "Create Client Account"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading clients…</p>
      ) : clients.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
          No client portal accounts yet. Click &quot;Add Client&quot; to create the first one.
        </div>
      ) : (
        <div className="space-y-4">
          {clients.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-950">{c.name}</p>
                  <p className="text-xs text-slate-500">{c.email}</p>
                  <p className="text-xs text-slate-600 mt-1">
                    {c.propertyTitle}
                    {c.propertyPrice ? " · " + c.propertyPrice : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-900 font-semibold">
                    Stage {c.progressionStage}/6 · {STEP_NAMES[(c.progressionStage || 1) - 1]}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold">
                    {(c.onlineViews || 0).toLocaleString("en-GB")} views
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold">
                    {(c.viewings || []).length} viewings
                  </span>
                  <button
                    type="button"
                    onClick={() => (editingId === c.id ? (setEditingId(null), setEdit(null)) : startEdit(c))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 font-semibold hover:bg-slate-100 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    {editingId === c.id ? "Close" : "Edit"}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDelete(c)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 font-semibold hover:bg-rose-100 cursor-pointer disabled:opacity-60"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>

              {editingId === c.id && edit && (
                <div className="border-t border-slate-100 bg-slate-50/60 p-5 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>Client Name</label>
                      <input value={edit.name} onChange={(e) => patchEdit({ name: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Client Email</label>
                      <input type="email" value={edit.email} onChange={(e) => patchEdit({ email: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Reset Access PIN (leave blank to keep)</label>
                      <input value={edit.pin} onChange={(e) => patchEdit({ pin: e.target.value })} placeholder="New PIN" className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Linked Property</label>
                      <select value={edit.propertySlug} onChange={(e) => patchEdit({ propertySlug: e.target.value })} className={inputCls}>
                        <option value="">— Custom / none —</option>
                        {properties.map((p) => (
                          <option key={p.id} value={p.slug}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Property Title / Address Shown</label>
                      <input value={edit.propertyTitle} onChange={(e) => patchEdit({ propertyTitle: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Price Shown</label>
                      <input value={edit.propertyPrice} onChange={(e) => patchEdit({ propertyPrice: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Online Views</label>
                      <input type="number" min={0} value={edit.onlineViews} onChange={(e) => patchEdit({ onlineViews: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Views Trend</label>
                      <input value={edit.viewsTrend} onChange={(e) => patchEdit({ viewsTrend: e.target.value })} placeholder="e.g. +18% this week" className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Current Progression Stage</label>
                      <select value={edit.progressionStage} onChange={(e) => patchEdit({ progressionStage: Number(e.target.value) })} className={inputCls}>
                        {STEP_NAMES.map((n, i) => (
                          <option key={n} value={i + 1}>
                            {i + 1} · {n}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-slate-950 mb-2">Progression Step Notes</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {STEP_NAMES.map((n, i) => (
                        <div key={n}>
                          <label className={labelCls}>
                            Step {i + 1} · {n}
                          </label>
                          <input
                            value={edit.progressionNotes[i] || ""}
                            onChange={(e) => {
                              const notes = edit.progressionNotes.slice();
                              notes[i] = e.target.value;
                              patchEdit({ progressionNotes: notes });
                            }}
                            className={inputCls}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-bold text-slate-950">Viewings &amp; Buyer Feedback</h4>
                      <button
                        type="button"
                        onClick={() =>
                          patchEdit({
                            viewings: [
                              { id: uid("vw"), date: "", viewer: "", status: "Confirmed", feedback: "" },
                              ...edit.viewings,
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-900 text-white text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Viewing
                      </button>
                    </div>
                    {edit.viewings.length === 0 && <p className="text-xs text-slate-500">No viewings yet.</p>}
                    <div className="space-y-3">
                      {edit.viewings.map((v, i) => {
                        const upd = (patch: Partial<ClientViewing>) =>
                          patchEdit({ viewings: edit.viewings.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                        return (
                          <div key={v.id} className="bg-white rounded-xl border border-slate-200 p-3 grid grid-cols-1 sm:grid-cols-12 gap-2">
                            <input value={v.date} onChange={(e) => upd({ date: e.target.value })} placeholder="Date e.g. Sat 20 Dec · 11:00" className={inputCls + " sm:col-span-3"} />
                            <input value={v.viewer} onChange={(e) => upd({ viewer: e.target.value })} placeholder="Viewer e.g. Mr & Mrs Patel" className={inputCls + " sm:col-span-4"} />
                            <select value={v.status} onChange={(e) => upd({ status: e.target.value as ClientViewingStatus })} className={inputCls + " sm:col-span-3"}>
                              {VIEWING_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => patchEdit({ viewings: edit.viewings.filter((_, j) => j !== i) })}
                              className="sm:col-span-2 inline-flex items-center justify-center gap-1 h-10 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Remove
                            </button>
                            <textarea
                              value={v.feedback}
                              onChange={(e) => upd({ feedback: e.target.value })}
                              placeholder="Buyer feedback"
                              rows={2}
                              className="sm:col-span-12 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-bold text-slate-950">Documents</h4>
                      <button
                        type="button"
                        onClick={() =>
                          patchEdit({
                            documents: [...edit.documents, { id: uid("doc"), name: "", type: "", updated: "" }],
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-900 text-white text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Document
                      </button>
                    </div>
                    {edit.documents.length === 0 && <p className="text-xs text-slate-500">No documents yet.</p>}
                    <div className="space-y-2">
                      {edit.documents.map((d, i) => {
                        const upd = (patch: Partial<ClientDocument>) =>
                          patchEdit({ documents: edit.documents.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                        return (
                          <div key={d.id} className="bg-white rounded-xl border border-slate-200 p-3 grid grid-cols-1 sm:grid-cols-12 gap-2">
                            <input value={d.name} onChange={(e) => upd({ name: e.target.value })} placeholder="Document name" className={inputCls + " sm:col-span-4"} />
                            <input value={d.type} onChange={(e) => upd({ type: e.target.value })} placeholder="Type / status e.g. PDF · Signed" className={inputCls + " sm:col-span-2"} />
                            <input value={d.updated} onChange={(e) => upd({ updated: e.target.value })} placeholder="Date e.g. 12 Dec 2026" className={inputCls + " sm:col-span-2"} />
                            <input value={d.url || ""} onChange={(e) => upd({ url: e.target.value })} placeholder="Link (optional)" className={inputCls + " sm:col-span-3"} />
                            <button
                              type="button"
                              onClick={() => patchEdit({ documents: edit.documents.filter((_, j) => j !== i) })}
                              className="sm:col-span-1 inline-flex items-center justify-center h-10 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                              aria-label="Remove document"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button type="button" disabled={busy} onClick={handleSave} className="px-5 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer">
                      {busy ? "Saving…" : "Save Client Changes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setEdit(null);
                      }}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-100 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
