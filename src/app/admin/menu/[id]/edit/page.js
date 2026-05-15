"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function EditMenuItemPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;

  const [form, setForm] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/admin/menu/${id}`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) {
          setError(json?.message || "ডেটা লোড করা যায়নি");
          return;
        }

        const data = json.data;
        setForm({
          name_bn: data.name_bn || "",
          details_bn: data.details_bn || "",
          price: data.price ?? "",
          total_quantity: data.total_quantity ?? "",
          image_url: data.image_url || "",
          image_public_id: data.image_public_id || "",
          image_width: data.image_width ?? null,
          image_height: data.image_height ?? null,
          image_format: data.image_format || "",
          image_bytes: data.image_bytes ?? null,
          featured: Boolean(data.featured),
          is_published: Boolean(data.is_published),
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
      let payload = {
        ...form,
        price: Number(form.price),
        total_quantity: form.total_quantity === "" ? null : Number(form.total_quantity),
      };

      if (file) {
        const dataUrl = await fileToDataURL(file);
        payload = {
          ...payload,
          image_url: dataUrl,
          image_public_id: "",
          image_width: null,
          image_height: null,
          image_format: "",
          image_bytes: file.size,
        };
      }

      const res = await fetch(`/api/admin/menu/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json?.message || "আপডেট করা যায়নি");
        return;
      }

      router.replace("/admin/menu");
      router.refresh();
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-base-200 px-4 py-8 md:px-6 md:py-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-2xl font-bold md:text-3xl">মেনু আইটেম এডিট</h1>
            <Link href="/admin/menu" className="btn btn-ghost rounded-xl">মেনু তালিকা</Link>
          </div>
        </section>

        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          {loading ? <p className="text-sm text-base-content/70">লোড হচ্ছে...</p> : null}

          {form ? (
            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
              <label className="form-control gap-2">
                <span className="label-text font-medium">নাম</span>
                <input className="input input-bordered border-base-content/15 bg-base-100/70" value={form.name_bn} onChange={(e) => updateField("name_bn", e.target.value)} required />
              </label>

              <label className="form-control gap-2">
                <span className="label-text font-medium">দাম</span>
                <input type="number" min="0" className="input input-bordered border-base-content/15 bg-base-100/70" value={form.price} onChange={(e) => updateField("price", e.target.value)} required />
              </label>

              <label className="form-control gap-2">
                <span className="label-text font-medium">মোট পরিমাণ (ঐচ্ছিক)</span>
                <input type="number" min="0" className="input input-bordered border-base-content/15 bg-base-100/70" value={form.total_quantity ?? ""} onChange={(e) => updateField("total_quantity", e.target.value)} />
              </label>

              <div className="hidden md:block" />

              <label className="form-control gap-2 md:col-span-2">
                <span className="label-text font-medium">বিস্তারিত বর্ণনা</span>
                <textarea className="textarea textarea-bordered min-h-24 border-base-content/15 bg-base-100/70" value={form.details_bn} onChange={(e) => updateField("details_bn", e.target.value)} />
              </label>

              <label className="form-control gap-2 md:col-span-2">
                <span className="label-text font-medium">নতুন ছবি (ঐচ্ছিক)</span>
                <input type="file" accept="image/*" className="file-input file-input-bordered w-full border-base-content/15 bg-base-100/70" onChange={(e) => setFile(e.target.files?.[0] || null)} />
              </label>

              <div className="flex items-center gap-6 md:col-span-2">
                <label className="label cursor-pointer justify-start gap-3">
                  <input type="checkbox" className="toggle toggle-primary" checked={form.featured} onChange={(e) => updateField("featured", e.target.checked)} />
                  <span className="label-text">ফিচার্ড</span>
                </label>
                <label className="label cursor-pointer justify-start gap-3">
                  <input type="checkbox" className="toggle toggle-primary" checked={form.is_published} onChange={(e) => updateField("is_published", e.target.checked)} />
                  <span className="label-text">পাবলিশড</span>
                </label>
              </div>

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
