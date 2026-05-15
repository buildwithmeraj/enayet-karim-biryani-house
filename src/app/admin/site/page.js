"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const initialForm = {
  hero_title_bn: "",
  hero_subtitle_bn: "",
  location_text_bn: "",
  opening_time: "",
  closing_time: "",
  maps_link: "",
  phone: "",
  whatsapp: "",
};

export default function SiteSettingsPage() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        const res = await fetch("/api/admin/site", { cache: "no-store" });
        const json = await res.json();

        if (!res.ok) {
          setError(json?.message || "সেটিংস লোড করা যায়নি");
          return;
        }

        setForm({
          hero_title_bn: json.data?.hero_title_bn || "",
          hero_subtitle_bn: json.data?.hero_subtitle_bn || "",
          location_text_bn: json.data?.location_text_bn || "",
          opening_time: json.data?.opening_time || "",
          closing_time: json.data?.closing_time || "",
          maps_link: json.data?.maps_link || "",
          phone: json.data?.phone || "",
          whatsapp: json.data?.whatsapp || "",
        });
      } catch {
        setError("নেটওয়ার্ক সমস্যা হয়েছে");
      } finally {
        setLoading(false);
      }
    }, 0);

    return () => clearTimeout(t);
  }, []);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/admin/site", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json?.message || "সেভ করা যায়নি");
        return;
      }

      setSuccess("সাইট তথ্য সেভ হয়েছে");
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
            <h1 className="text-2xl font-bold md:text-3xl">সাইট তথ্য ম্যানেজমেন্ট</h1>
            <Link href="/admin" className="btn btn-ghost rounded-xl">ড্যাশবোর্ড</Link>
          </div>
        </section>

        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          {loading ? <p className="text-sm text-base-content/70">লোড হচ্ছে...</p> : null}

          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <label className="form-control gap-2 md:col-span-2">
              <span className="label-text font-medium">হিরো শিরোনাম</span>
              <input className="input input-bordered border-base-content/15 bg-base-100/70" value={form.hero_title_bn} onChange={(e) => updateField("hero_title_bn", e.target.value)} />
            </label>

            <label className="form-control gap-2 md:col-span-2">
              <span className="label-text font-medium">হিরো সাবটাইটেল</span>
              <textarea className="textarea textarea-bordered min-h-20 border-base-content/15 bg-base-100/70" value={form.hero_subtitle_bn} onChange={(e) => updateField("hero_subtitle_bn", e.target.value)} />
            </label>

            <label className="form-control gap-2 md:col-span-2">
              <span className="label-text font-medium">লোকেশন টেক্সট</span>
              <textarea className="textarea textarea-bordered min-h-20 border-base-content/15 bg-base-100/70" value={form.location_text_bn} onChange={(e) => updateField("location_text_bn", e.target.value)} />
            </label>

            <label className="form-control gap-2">
              <span className="label-text font-medium">খোলার সময়</span>
              <input
                type="time"
                className="input input-bordered border-base-content/15 bg-base-100/70"
                value={form.opening_time}
                onChange={(e) => updateField("opening_time", e.target.value)}
              />
            </label>

            <label className="form-control gap-2">
              <span className="label-text font-medium">বন্ধের সময়</span>
              <input
                type="time"
                className="input input-bordered border-base-content/15 bg-base-100/70"
                value={form.closing_time}
                onChange={(e) => updateField("closing_time", e.target.value)}
              />
            </label>

            <label className="form-control gap-2">
              <span className="label-text font-medium">ফোন নম্বর</span>
              <input className="input input-bordered border-base-content/15 bg-base-100/70" value={form.phone} onChange={(e) => updateField("phone", e.target.value)} />
            </label>

            <label className="form-control gap-2">
              <span className="label-text font-medium">WhatsApp নম্বর</span>
              <input className="input input-bordered border-base-content/15 bg-base-100/70" value={form.whatsapp} onChange={(e) => updateField("whatsapp", e.target.value)} />
            </label>

            <label className="form-control gap-2 md:col-span-2">
              <span className="label-text font-medium">Google Maps Link</span>
              <input className="input input-bordered border-base-content/15 bg-base-100/70" value={form.maps_link} onChange={(e) => updateField("maps_link", e.target.value)} />
            </label>

            {error ? <div className="rounded-xl border border-error/30 bg-error/10 px-3 py-2 text-sm text-error md:col-span-2">{error}</div> : null}
            {success ? <div className="rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-sm text-success md:col-span-2">{success}</div> : null}

            <button type="submit" className="btn btn-primary rounded-xl md:col-span-2" disabled={saving}>
              {saving ? "সেভ হচ্ছে..." : "সেভ করুন"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
