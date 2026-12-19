"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { usePropertyStore } from "@/lib/store";

export default function ContactPage() {
  const { settings, addEnquiry } = usePropertyStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendError(null);
    setSending(true);
    const saved = await addEnquiry({
      type: "contact",
      name,
      email,
      phone,
      message,
    });
    setSending(false);
    if (saved) {
      setSent(true);
    } else {
      setSendError("Could not send your message just now. Please try again, or call us on " + settings.phone + ".");
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
              Get In Touch
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 mt-1">
              Contact Morgan&apos;s Property
            </h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Whether you are selling, letting, buying, or just looking for local advice anywhere
              within 20-mile radius covering Nottinghamshire and Derbyshire, we&apos;d love to hear from you.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-950">Area Covered</p>
                <p className="text-slate-600">20-mile radius · Nottinghamshire &amp; Derbyshire</p>
                <p className="text-slate-500 text-xs mt-0.5">Based at {settings.location}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-950">Telephone</p>
                <p className="text-slate-600">
                  {settings.phone || "Add your office phone number in /admin"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-950">Email</p>
                <p className="text-slate-600">
                  {settings.email || "Add your business email in /admin"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-950">Opening Hours</p>
                <p className="text-slate-600">{settings.officeHours}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-bold text-slate-950">Send us a message</h2>
            {sent ? (
              <div className="mt-5 p-6 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                <p className="font-bold text-emerald-950 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  Message received!
                </p>
                <p className="text-sm text-emerald-900">
                  Thank you, {name}. Your enquiry has been saved and can be reviewed in the{" "}
                  <Link href="/admin" className="underline font-semibold">
                    Admin Panel
                  </Link>
                  .
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {sendError && (
                  <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
                    {sendError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Telephone *
                    </label>
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    How can we help? *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full p-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full h-12 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-semibold text-sm cursor-pointer"
                >
                  {sending ? "Sending…" : "Send Message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
