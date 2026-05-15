"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const initialForm = {
  name: "",
  link: "",
};

export default function AvailabilityAdminPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadItems() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/availability", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.message || "ডেটা লোড করা যায়নি");
        return;
      }
      setItems(json?.data || []);
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(() => {
      loadItems();
    }, 0);
    return () => clearTimeout(t);
  }, []);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function uploadIcon(imageFile) {
    const signRes = await fetch("/api/admin/cloudinary/signature", { method: "POST" });
    const signJson = await signRes.json();
    if (!signRes.ok || !signJson?.success) {
      throw new Error(signJson?.message || "Cloudinary signature পাওয়া যায়নি");
    }

    const { cloudName, apiKey, folder, timestamp, signature } = signJson.data;

    const fd = new FormData();
    fd.append("file", imageFile);
    fd.append("api_key", apiKey);
    fd.append("timestamp", String(timestamp));
    fd.append("signature", signature);
    fd.append("folder", folder);

    const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: fd,
    });

    const uploadJson = await uploadRes.json();

    if (!uploadRes.ok) {
      throw new Error(uploadJson?.error?.message || "আইকন আপলোড ব্যর্থ হয়েছে");
    }

    return {
      icon_url: uploadJson.secure_url,
      icon_public_id: uploadJson.public_id,
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      let iconData = { icon_url: "", icon_public_id: "" };
      if (file) {
        iconData = await uploadIcon(file);
      }

      const res = await fetch("/api/admin/availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, ...iconData }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json?.message || "সেভ করা যায়নি");
        return;
      }

      setForm(initialForm);
      setFile(null);
      await loadItems();
    } catch (e) {
      setError(e?.message || "নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("এই প্ল্যাটফর্মটি মুছে ফেলতে চান?")) return;

    try {
      const res = await fetch(`/api/admin/availability/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.message || "মুছা যায়নি");
        return;
      }

      await loadItems();
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে");
    }
  }

  return (
    <main className="min-h-screen bg-base-200 px-4 py-8 md:px-6 md:py-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-2xl font-bold md:text-3xl">যেখানে পাওয়া যায়</h1>
            <Link href="/admin" className="btn btn-ghost rounded-xl">ড্যাশবোর্ড</Link>
          </div>
        </section>

        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          <h2 className="text-lg font-semibold">নতুন প্ল্যাটফর্ম যোগ করুন</h2>

          <form onSubmit={handleSubmit} className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="form-control gap-2">
              <span className="label-text font-medium">নাম</span>
              <input className="input input-bordered border-base-content/15 bg-base-100/70" value={form.name} onChange={(e) => updateField("name", e.target.value)} required />
            </label>

            <label className="form-control gap-2">
              <span className="label-text font-medium">লিংক</span>
              <input className="input input-bordered border-base-content/15 bg-base-100/70" value={form.link} onChange={(e) => updateField("link", e.target.value)} placeholder="https://..." required />
            </label>

            <label className="form-control gap-2 md:col-span-2">
              <span className="label-text font-medium">আইকন (ফাইল)</span>
              <input type="file" accept="image/*" className="file-input file-input-bordered w-full border-base-content/15 bg-base-100/70" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </label>

            {error ? <div className="rounded-xl border border-error/30 bg-error/10 px-3 py-2 text-sm text-error md:col-span-2">{error}</div> : null}

            <button type="submit" className="btn btn-primary rounded-xl md:col-span-2" disabled={saving}>
              {saving ? "সেভ হচ্ছে..." : "প্ল্যাটফর্ম যোগ করুন"}
            </button>
          </form>
        </section>

        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          <h2 className="text-lg font-semibold">প্ল্যাটফর্ম তালিকা</h2>

          {loading ? <p className="mt-4 text-sm text-base-content/70">লোড হচ্ছে...</p> : null}
          {!loading && items.length === 0 ? <p className="mt-4 text-sm text-base-content/70">এখনো কিছু যোগ করা হয়নি</p> : null}

          <div className="mt-4 grid gap-3">
            {items.map((item) => (
              <article key={String(item._id)} className="flex items-center justify-between gap-3 rounded-2xl border border-base-content/10 bg-base-100/70 p-4">
                <div className="flex items-center gap-3">
                  {item.icon_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.icon_url} alt={item.name} className="h-9 w-9 rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-base-content/15 text-xs">{String(item.name || "?").slice(0, 1)}</div>
                  )}
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <a href={item.link} target="_blank" rel="noreferrer" className="text-xs text-base-content/70 underline">{item.link}</a>
                  </div>
                </div>

                <button className="btn btn-sm btn-outline rounded-lg" onClick={() => handleDelete(item._id)}>ডিলিট</button>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
