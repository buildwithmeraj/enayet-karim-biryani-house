"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function MenuAdminPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadItems() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/menu", { cache: "no-store" });
      const result = await response.json();

      if (!response.ok) {
        setError(result?.message || "মেনু লোড করা যায়নি");
        return;
      }

      setItems(result?.data || []);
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

  async function handleDelete(id) {
    if (!window.confirm("এই আইটেমটি মুছে ফেলতে চান?")) return;

    try {
      const response = await fetch(`/api/admin/menu/${id}`, { method: "DELETE" });
      const result = await response.json();

      if (!response.ok) {
        setError(result?.message || "মুছা যায়নি");
        return;
      }

      await loadItems();
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে");
    }
  }

  return (
    <main className="min-h-screen bg-base-200 px-4 py-8 md:px-6 md:py-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold md:text-3xl">মেনু ম্যানেজমেন্ট</h1>
              <p className="text-sm text-base-content/70">তালিকা ও ম্যানেজমেন্ট</p>
            </div>
            <div className="flex gap-2">
              <Link href="/admin/menu/add" className="btn btn-primary rounded-xl">নতুন আইটেম যোগ করুন</Link>
              <Link href="/admin" className="btn btn-ghost rounded-xl">ড্যাশবোর্ড</Link>
            </div>
          </div>
        </section>

        {error ? <div className="rounded-xl border border-error/30 bg-error/10 px-3 py-2 text-sm text-error">{error}</div> : null}

        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          <h2 className="text-lg font-semibold">মেনু তালিকা</h2>

          {loading ? <p className="mt-4 text-sm text-base-content/70">লোড হচ্ছে...</p> : null}
          {!loading && items.length === 0 ? <p className="mt-4 text-sm text-base-content/70">এখনও কোন মেনু আইটেম নেই</p> : null}

          <div className="mt-4 grid gap-3">
            {items.map((item) => (
              <article key={item._id} className="rounded-2xl border border-base-content/10 bg-base-100/70 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{item.name_bn}</h3>
                    {item.details_bn ? <p className="text-sm text-base-content/80">{item.details_bn}</p> : null}
                    <p className="text-sm">৳{item.price ?? 0} | Qty: {item.total_quantity ?? "-"}</p>
                  </div>
                  <div className="flex gap-2">
                    <span className={`badge ${item.is_published ? "badge-success" : "badge-ghost"}`}>{item.is_published ? "পাবলিশড" : "ড্রাফট"}</span>
                    {item.featured ? <span className="badge badge-secondary">ফিচার্ড</span> : null}
                  </div>
                </div>

                <div className="mt-3 flex gap-2">
                  <Link href={`/admin/menu//edit`} className="btn btn-sm btn-outline rounded-lg">এডিট</Link>
                  <button className="btn btn-sm btn-outline rounded-lg" onClick={() => handleDelete(item._id)}>ডিলিট</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
