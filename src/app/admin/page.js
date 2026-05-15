import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import LogoutButton from "@/components/admin/LogoutButton";
import { getDb } from "@/lib/mongodb";

export default async function AdminDashboardPage() {
  const session = await getServerSession();

  if (!session) {
    redirect("/admin/login");
  }

  const db = await getDb();
  const now = new Date();

  const [totalMenuItems, totalOffers, activeOffers] = await Promise.all([
    db.collection("menu_items").countDocuments(),
    db.collection("offers").countDocuments(),
    db.collection("offers").countDocuments({
      is_enabled: true,
      start_at: { $lte: now },
      end_at: { $gte: now },
    }),
  ]);

  return (
    <main className="min-h-screen bg-base-200 px-4 py-8 md:px-6 md:py-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold md:text-3xl">অ্যাডমিন ড্যাশবোর্ড</h1>
              <p className="text-sm text-base-content/70">স্ট্যাটিসটিকস ও ম্যানেজমেন্ট লিংকস</p>
            </div>
            <LogoutButton />
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <article className="rounded-2xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl">
            <p className="text-sm text-base-content/70">মোট মেনু আইটেম</p>
            <p className="mt-2 text-3xl font-bold">{totalMenuItems}</p>
          </article>

          <article className="rounded-2xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl">
            <p className="text-sm text-base-content/70">সক্রিয় অফার</p>
            <p className="mt-2 text-3xl font-bold">{activeOffers}</p>
          </article>

          <article className="rounded-2xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl sm:col-span-2 lg:col-span-1">
            <p className="text-sm text-base-content/70">মোট অফার</p>
            <p className="mt-2 text-3xl font-bold">{totalOffers}</p>
          </article>
        </section>

        <section className="rounded-3xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl md:p-6">
          <h2 className="text-lg font-semibold">ম্যানেজমেন্ট</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Link href="/admin/menu" className="btn btn-outline w-full justify-start rounded-xl">
              মেনু ম্যানেজমেন্ট
            </Link>
            <Link href="/admin/offers" className="btn btn-outline w-full justify-start rounded-xl">
              অফার ম্যানেজমেন্ট
            </Link>
            <Link href="/admin/site" className="btn btn-outline w-full justify-start rounded-xl">
              সাইট তথ্য ম্যানেজমেন্ট
            </Link>
            <Link href="/admin/availability" className="btn btn-outline w-full justify-start rounded-xl">
              যেখানে পাওয়া যায় ম্যানেজমেন্ট
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
