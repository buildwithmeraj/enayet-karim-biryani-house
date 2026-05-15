"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { TbMenu2, TbMoon, TbSun } from "react-icons/tb";

const PUBLIC_NAV_LINKS = [
  { href: "#home", label: "হোম", hash: true },
  { href: "#offers", label: "অফার", hash: true },
  { href: "#menu", label: "মেনু", hash: true },
  { href: "#available", label: "যেখানে পাওয়া যায়", hash: true },
  { href: "#location", label: "লোকেশন", hash: true },
  { href: "#contact", label: "যোগাযোগ", hash: true },
];

const ADMIN_NAV_LINKS = [
  { href: "/admin", label: "ড্যাশবোর্ড" },
  { href: "/admin/menu", label: "মেনু" },
  { href: "/admin/offers", label: "অফার" },
  { href: "/admin/site", label: "সাইট তথ্য" },
  { href: "/admin/availability", label: "যেখানে পাওয়া যায়" },
];

function ThemeToggle({ compact = false }) {
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "light";
    const saved = window.localStorage.getItem("theme");
    if (saved) return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    window.localStorage.setItem("theme", next);
    setTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`btn btn-ghost ${compact ? "btn-sm" : ""} rounded-xl`}
      aria-label="Toggle theme"
    >
      {theme === "light" ? <TbMoon size={18} /> : <TbSun size={18} />}
    </button>
  );
}

function LogoutAction({ mobile = false, onDone }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      if (onDone) onDone();
      router.replace("/admin/login");
      router.refresh();
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className={`btn ${mobile ? "btn-outline justify-start" : "btn-outline"} rounded-xl`}
    >
      {loading ? "অপেক্ষা করুন..." : "লগআউট"}
    </button>
  );
}

function Navbar({ admin = false }) {
  const [open, setOpen] = useState(false);
  const brandHref = admin ? "/admin" : "/";
  const brandText = admin ? "অ্যাডমিন প্যানেল" : "এনায়েত করিম বিরিয়ানি হাউস";
  const links = admin ? ADMIN_NAV_LINKS : PUBLIC_NAV_LINKS;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-base-content/10 bg-base-100/60 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 md:px-6">
          <Link href={brandHref} className="text-lg font-bold tracking-tight">
            {brandText}
          </Link>

          <div className="hidden items-center gap-2 lg:flex">
            {links.map((link) =>
              link.hash ? (
                <a key={link.href} href={link.href} className="btn btn-ghost btn-sm rounded-xl">
                  {link.label}
                </a>
              ) : (
                <Link key={link.href} href={link.href} className="btn btn-ghost btn-sm rounded-xl">
                  {link.label}
                </Link>
              ),
            )}
            <ThemeToggle />
            {admin ? <LogoutAction /> : null}
          </div>

          <button
            type="button"
            className="btn btn-ghost rounded-xl lg:hidden"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
          >
            <TbMenu2 size={20} />
          </button>
        </div>
      </header>

      <div className={`fixed inset-0 z-50 transition ${open ? "pointer-events-auto" : "pointer-events-none"}`}>
        <button
          type="button"
          className={`absolute inset-0 bg-base-content/30 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
          onClick={() => setOpen(false)}
          aria-label="Close menu overlay"
        />

        <aside
          className={`absolute right-0 top-0 flex h-full w-72 max-w-[85vw] flex-col border-l border-base-content/10 bg-base-100/90 p-5 backdrop-blur-xl transition-transform ${open ? "translate-x-0" : "translate-x-full"}`}
        >
          <div className="mb-5 flex items-center justify-between">
            <p className="font-semibold">মেনু</p>
            <button type="button" className="btn btn-ghost btn-sm rounded-xl" onClick={() => setOpen(false)}>
              বন্ধ
            </button>
          </div>

          <nav className="flex flex-col gap-2">
            {links.map((link) =>
              link.hash ? (
                <a
                  key={link.href}
                  href={link.href}
                  className="btn btn-ghost justify-start rounded-xl"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className="btn btn-ghost justify-start rounded-xl"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              ),
            )}
            {admin ? <LogoutAction mobile onDone={() => setOpen(false)} /> : null}
          </nav>

          <div className="mt-auto border-t border-base-content/10 pt-4 md:hidden">
            <p className="mb-2 text-sm text-base-content/70">থিম</p>
            <ThemeToggle compact />
          </div>
        </aside>
      </div>
    </>
  );
}

function Footer({ admin = false }) {
  return (
    <footer className="border-t border-base-content/10 bg-base-100/50 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 md:px-6">
        <p className="text-base font-semibold">{admin ? "অ্যাডমিন প্যানেল" : "এনায়েত করিম বিরিয়ানি হাউস"}</p>
        <p className="text-sm text-base-content/70">
          {admin ? "মেনু, অফার ও সাইট তথ্য ব্যবস্থাপনা" : "ঘরোয়া স্বাদ, সাশ্রয়ী দাম, সীমিত দৈনিক পরিমাণ"}
        </p>
        <p className="text-xs text-base-content/60">© {new Date().getFullYear()} সর্বস্বত্ব সংরক্ষিত</p>
      </div>
    </footer>
  );
}

export default function PublicShell({ children }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  return (
    <>
      <Navbar admin={isAdminRoute} />
      <div className="pt-16">{children}</div>
      <Footer admin={isAdminRoute} />
    </>
  );
}
