"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FaUnlockKeyhole } from "react-icons/fa6";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result?.message || "লগইন ব্যর্থ হয়েছে");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="h-screen bg-base-200 px-4 md:px-6">
      <div className="mx-auto flex h-full w-full max-w-md items-center justify-center">
        <section className="w-full rounded-3xl border border-base-content/10 bg-base-100/60 p-6 shadow-xl backdrop-blur-xl md:p-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold md:text-3xl">অ্যাডমিন লগইন</h1>
            <p className="text-sm text-base-content/70">
              ড্যাশবোর্ডে যেতে আপনার পাসওয়ার্ড দিন
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-4">
            <label className="form-control w-full">
              <span className="label-text font-medium">পাসওয়ার্ড</span>
              <input
                type="password"
                className="input input-bordered w-full border-base-content/15 bg-base-100/70 focus:outline-none mt-2 mb-4"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="আপনার পাসওয়ার্ড"
                required
              />
            </label>

            {error ? (
              <div
                role="alert"
                className="rounded-xl border border-error/30 bg-error/10 px-3 py-2 text-sm text-error"
              >
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              className="btn btn-primary w-full rounded-xl transition-all duration-300"
              disabled={loading}
            >
              <FaUnlockKeyhole />
              {loading ? "অপেক্ষা করুন..." : "লগইন"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
