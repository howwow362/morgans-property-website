"use client";

import Link from "next/link";
import { useState } from "react";
import { HUB_ARTICLES } from "@/data/seed";

export default function HubPage() {
  const [cat, setCat] = useState<string>("All");
  const categories = ["All", "Sellers", "Buyers", "Landlords", "Local Market"];
  const visible = cat === "All" ? HUB_ARTICLES : HUB_ARTICLES.filter((a) => a.category === cat);

  return (
    <div className="bg-slate-50 min-h-screen py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
            Morgan&apos;s Property Hub
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 mt-1">
            Guides, News &amp; Local Market Advice
          </h1>
          <div className="flex flex-wrap gap-2 mt-5">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  cat === c
                    ? "bg-emerald-900 text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          {visible.map((article) => (
            <article
              key={article.slug}
              id={article.slug}
              className="scroll-mt-24 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
            >
              <div className="aspect-[21/8] bg-slate-100 overflow-hidden">
                <img
                  src={article.image}
                  alt={article.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-900">
                    {article.category}
                  </span>
                  <span className="text-slate-400">
                    {article.date} · {article.readTime}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-950">{article.title}</h2>
                <p className="text-slate-600 leading-relaxed">{article.excerpt}</p>
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  {article.sections.map((s) => (
                    <div key={s.heading}>
                      <h3 className="font-bold text-slate-900 text-base">{s.heading}</h3>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">{s.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 bg-emerald-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold">Have a question about moving in NG16?</h3>
            <p className="text-sm text-slate-300 mt-1">
              Get honest, no-obligation advice from Morgan&apos;s Property.
            </p>
          </div>
          <Link
            href="/contact"
            className="px-5 py-3 rounded-xl bg-lime-300 text-slate-950 font-bold text-sm hover:bg-lime-200 shrink-0 text-center"
          >
            Contact our team
          </Link>
        </div>
      </div>
    </div>
  );
}
