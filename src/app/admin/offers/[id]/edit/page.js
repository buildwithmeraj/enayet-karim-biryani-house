"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function toLocalInputValue(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

export default function EditOfferPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;

  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/admin/offers/${id}`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) {
          setError(json?.message || "ডেটা লোড করা যায়নি");
          return;
        }

        const data = json.data;
        setForm({
          title_bn: data.title_bn || "",
          details_bn: data.details_bn || "",
          start_at: toLocalInputValue(data.start_at),
          end_at: toLocalInputValue(data.end_at),
          is_enabled: Boolean(data.is_enabled),
        });
      } catch {
        setError("নেটওয়ার্ক সমস্যা হয়েছে");
      } finally {
        setLoading(false);
      }
    }, 0);

    return () => clearTimeout(t);
  }, [id]);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form) return;

    setSaving(true);
    setError("");

    try {
      const res = await fetch(`/api/admin/offers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json?.message || "আপডেট করা যায়নি");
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
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-2xl font-bold md:text-3xl">অফার এডিট</h1>
            <Link href="/admin/offers" className="btn btn-ghost rounded-xl">অফার তালিকা</Link>
          </div>
        </section>

        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          {loading ? <p className="text-sm text-base-content/70">লোড হচ্ছে...</p> : null}

          {form ? (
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
                {saving ? "আপডেট হচ্ছে..." : "আপডেট করুন"}
              </button>
            </form>
          ) : null}
        </section>
      </div>
    </main>
  );
}
