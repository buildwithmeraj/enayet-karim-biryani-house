"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const initialForm = {
  name_bn: "",
  details_bn: "",
  price: "",
  total_quantity: "",
  featured: false,
  is_published: true,
};

export default function AddMenuItemPage() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function uploadToCloudinary(imageFile) {
    const signRes = await fetch("/api/admin/cloudinary/signature", { method: "POST" });
    const signJson = await signRes.json();

    if (!signRes.ok || !signJson?.success) {
      throw new Error(signJson?.message || "Cloudinary signature পাওয়া যায়নি");
    }

    const { cloudName, apiKey, folder, timestamp, signature } = signJson.data;

    const cloudinaryForm = new FormData();
    cloudinaryForm.append("file", imageFile);
    cloudinaryForm.append("api_key", apiKey);
    cloudinaryForm.append("timestamp", String(timestamp));
    cloudinaryForm.append("signature", signature);
    cloudinaryForm.append("folder", folder);

    const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: cloudinaryForm,
    });

    const uploadJson = await uploadRes.json();

    if (!uploadRes.ok) {
      throw new Error(uploadJson?.error?.message || "Cloudinary upload ব্যর্থ হয়েছে");
    }

    return {
      image_url: uploadJson.secure_url,
      image_public_id: uploadJson.public_id,
      image_width: uploadJson.width,
      image_height: uploadJson.height,
      image_format: uploadJson.format,
      image_bytes: uploadJson.bytes,
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      let imageData = {
        image_url: "",
        image_public_id: "",
        image_width: null,
        image_height: null,
        image_format: "",
        image_bytes: null,
      };

      if (file) {
        imageData = await uploadToCloudinary(file);
      }

      const payload = {
        ...form,
        ...imageData,
        price: Number(form.price),
        total_quantity: form.total_quantity === "" ? null : Number(form.total_quantity),
      };

      const response = await fetch("/api/admin/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok) {
        setError(result?.message || "সেভ করা যায়নি");
        return;
      }

      router.replace("/admin/menu");
      router.refresh();
    } catch (e) {
      setError(e?.message || "নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-base-200 px-4 py-8 md:px-6 md:py-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold md:text-3xl">নতুন মেনু আইটেম যোগ করুন</h1>
            <Link href="/admin/menu" className="btn btn-ghost rounded-xl">মেনু তালিকা</Link>
          </div>
        </section>

        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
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
              <input type="number" min="0" className="input input-bordered border-base-content/15 bg-base-100/70" value={form.total_quantity} onChange={(e) => updateField("total_quantity", e.target.value)} />
            </label>

            <div className="hidden md:block" />

            <label className="form-control gap-2 md:col-span-2">
              <span className="label-text font-medium">বিস্তারিত বর্ণনা</span>
              <textarea className="textarea textarea-bordered min-h-24 border-base-content/15 bg-base-100/70" value={form.details_bn} onChange={(e) => updateField("details_bn", e.target.value)} />
            </label>

            <label className="form-control gap-2 md:col-span-2">
              <span className="label-text font-medium">ছবি (ফাইল)</span>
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
              {saving ? "সেভ হচ্ছে..." : "আইটেম যোগ করুন"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
