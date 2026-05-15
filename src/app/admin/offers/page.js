"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function OffersAdminPage() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadOffers() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/offers", { cache: "no-store" });
      const result = await response.json();

      if (!response.ok) {
        setError(result?.message || "অফার লোড করা যায়নি");
        return;
      }

      setOffers(result?.data || []);
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(() => {
      loadOffers();
    }, 0);

    return () => clearTimeout(t);
  }, []);

  async function handleDelete(id) {
    if (!window.confirm("এই অফারটি মুছে ফেলতে চান?")) return;

    try {
      const response = await fetch(`/api/admin/offers/${id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) {
        setError(result?.message || "মুছা যায়নি");
        return;
      }
      await loadOffers();
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে");
    }
  }

  return (
    <main className="min-h-screen bg-base-200 px-4 py-8 md:px-6 md:py-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold md:text-3xl">অফার ম্যানেজমেন্ট</h1>
              <p className="text-sm text-base-content/70">তালিকা ও ম্যানেজমেন্ট</p>
            </div>
            <div className="flex gap-2">
              <Link href="/admin/offers/add" className="btn btn-primary rounded-xl">নতুন অফার যোগ করুন</Link>
              <Link href="/admin" className="btn btn-ghost rounded-xl">ড্যাশবোর্ড</Link>
            </div>
          </div>
        </section>

        {error ? <div className="rounded-xl border border-error/30 bg-error/10 px-3 py-2 text-sm text-error">{error}</div> : null}

        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          <h2 className="text-lg font-semibold">অফারের তালিকা</h2>

          {loading ? <p className="mt-4 text-sm text-base-content/70">লোড হচ্ছে...</p> : null}
          {!loading && offers.length === 0 ? <p className="mt-4 text-sm text-base-content/70">এখনও কোন অফার নেই</p> : null}

          <div className="mt-4 grid gap-3">
            {offers.map((offer) => (
              <article key={offer._id} className="rounded-2xl border border-base-content/10 bg-base-100/70 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{offer.title_bn}</h3>
                    {offer.details_bn ? <p className="text-sm text-base-content/70">{offer.details_bn}</p> : null}
                  </div>
                  <span className={`badge ${offer.is_enabled ? "badge-success" : "badge-ghost"}`}>
                    {offer.is_enabled ? "সক্রিয়" : "নিষ্ক্রিয়"}
                  </span>
                </div>
                <div className="mt-2 text-xs text-base-content/60">
                  {new Date(offer.start_at).toLocaleString()} - {new Date(offer.end_at).toLocaleString()}
                </div>
                <div className="mt-3 flex gap-2">
                  <Link href={`/admin/offers//edit`} className="btn btn-sm btn-outline rounded-lg">এডিট</Link>
                  <button className="btn btn-sm btn-outline rounded-lg" onClick={() => handleDelete(offer._id)}>ডিলিট</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
