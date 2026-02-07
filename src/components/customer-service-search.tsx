"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CustomerServiceSearch() {
  const router = useRouter();
  const [slug, setSlug] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = slug.trim();
    if (!trimmed) return;
    router.push(`/${trimmed}/book`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Find services</h2>
        <p className="text-sm text-slate-500">
          Enter a business slug to view services and book.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-400 focus:outline-none"
          placeholder="e.g. luxe-clean"
          value={slug}
          onChange={(event) => setSlug(event.target.value)}
        />
        <button
          type="submit"
          className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
        >
          View services
        </button>
      </div>
    </form>
  );
}
