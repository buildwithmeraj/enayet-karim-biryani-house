"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

const initialForm = {
  title_bn: "",
  details_bn: "",
  start_at: "",
  end_at: "",
  is_enabled: true,
};

export default function AddOfferPage() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/admin/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();
      if (!response.ok) {
        setError(result?.message || "সেভ করা যায়নি");
        return;
      }

      router.replace("/admin/offers");
      router.refresh();
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-base-200 px-4 py-8 md:px-6 md:py-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold md:text-3xl">নতুন অফার যোগ করুন</h1>
            <Link href="/admin/offers" className="btn btn-ghost rounded-xl">অফার তালিকা</Link>
          </div>
        </section>

        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <label className="form-control gap-2 md:col-span-2">
              <span className="label-text font-medium">অফারের শিরোনাম</span>
              <input className="input input-bordered border-base-content/15 bg-base-100/70" value={form.title_bn} onChange={(e) => updateField("title_bn", e.target.value)} required />
            </label>

            <label className="form-control gap-2">
              <span className="label-text font-medium">শুরুর সময়</span>
              <input type="datetime-local" className="input input-bordered border-base-content/15 bg-base-100/70" value={form.start_at} onChange={(e) => updateField("start_at", e.target.value)} required />
            </label>

            <label className="form-control gap-2">
              <span className="label-text font-medium">শেষের সময়</span>
              <input type="datetime-local" className="input input-bordered border-base-content/15 bg-base-100/70" value={form.end_at} onChange={(e) => updateField("end_at", e.target.value)} required />
            </label>

            <label className="form-control gap-2 md:col-span-2">
              <span className="label-text font-medium">বিস্তারিত</span>
              <textarea className="textarea textarea-bordered min-h-24 border-base-content/15 bg-base-100/70" value={form.details_bn} onChange={(e) => updateField("details_bn", e.target.value)} />
            </label>

            <label className="label cursor-pointer justify-start gap-3 md:col-span-2">
              <input type="checkbox" className="toggle toggle-primary" checked={form.is_enabled} onChange={(e) => updateField("is_enabled", e.target.checked)} />
              <span className="label-text">অফার সক্রিয়</span>
            </label>

            {error ? <div className="rounded-xl border border-error/30 bg-error/10 px-3 py-2 text-sm text-error md:col-span-2">{error}</div> : null}

            <button type="submit" className="btn btn-primary rounded-xl md:col-span-2" disabled={saving}>
              {saving ? "সেভ হচ্ছে..." : "অফার যোগ করুন"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
