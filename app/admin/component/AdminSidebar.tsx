"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeLogo from "@/app/components/Theme/ThemeLogo";

type AdminSidebarProps = {
  userName?: string | null;
  userImage?: string | null;
  onSignOut: () => Promise<void>;
};

const NAV_ITEMS = [
  { href: "/", label: "Vue d'ensemble", icon: "📊" },
  { href: "/home", label: "Page d'accueil", icon: "🎨" },
  { href: "/projects", label: "Projets", icon: "📁" },
  { href: "/cv", label: "CV & Signature", icon: "📄" },
  { href: "/messages", label: "Messages", icon: "💬", badge: "New" },
  { href: "/skills", label: "Compétences", icon: "🛠️" },
];

export default function AdminSidebar({
  userName,
  userImage,
  onSignOut,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const publicUrl =
    process.env.NODE_ENV === "production"
      ? "https://kylianhouedec.fr"
      : "http://localhost:3000";

  const sidebarContent = (
    <>
      {/* Haut : Logo + Navigation */}
      <div className="overflow-y-auto">
        <div className="mb-8 flex items-center justify-between gap-3 px-2 lg:mb-10">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center overflow-hidden rounded-xl lg:h-16 lg:w-16">
              <ThemeLogo className="h-full w-full object-contain" />
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-wide text-white">
                Panel Admin
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Fermer le menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-xs text-zinc-300 lg:hidden"
          >
            ✕
          </button>
        </div>

        <nav className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const cleanSubPath = item.href.replace("/admin", "") || "/";
            const isActive =
              pathname === item.href || pathname === cleanSubPath;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "border border-zinc-700/50 bg-zinc-800/60 text-white shadow-sm"
                    : "text-zinc-400 hover:bg-zinc-900/80 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span className="rounded-full border border-indigo-500/30 bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-400">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bas : Profil + Déconnexion */}
      <div className="space-y-3 border-t border-zinc-800/80 pt-6">
        <div className="flex items-center gap-3 px-2">
          {userImage ? (
            <img
              src={userImage}
              alt={userName || "Avatar Discord"}
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="h-8 w-8 shrink-0 rounded-full border border-indigo-500/30 object-cover"
            />
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-indigo-500/30 bg-indigo-600/30 text-xs font-bold text-indigo-300">
              {userName?.[0]?.toUpperCase() || "A"}
            </div>
          )}

          <div className="overflow-hidden">
            <p className="truncate text-xs font-medium text-white">
              {userName || "Admin"}
            </p>
            <p className="truncate text-[11px] text-emerald-400">Connecté</p>
          </div>
        </div>

        <form action={onSignOut}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-400 transition hover:bg-red-500/20"
          >
            Se déconnecter
          </button>
        </form>

        <a
          href={publicUrl}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-400 transition hover:bg-zinc-800"
        >
          ← Voir le site public
        </a>
      </div>
    </>
  );

  return (
    <>
      {/* Barre supérieure mobile (< lg) */}
      <div className="admin-shell fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-zinc-800/80 bg-[#0c0c0e]/95 px-4 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center overflow-hidden rounded-lg">
            <ThemeLogo className="h-full w-full object-contain" />
          </div>
          <span className="text-sm font-semibold tracking-wide text-white">
            Panel Admin
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Ouvrir la navigation"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-200 transition hover:bg-zinc-800"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
      </div>

      {/* Overlay + Drawer mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="admin-shell flex h-full w-72 max-w-[85vw] flex-col justify-between border-r border-zinc-800/80 bg-[#0c0c0e] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Sidebar fixe bureau (>= lg) */}
      <aside className="admin-shell fixed inset-y-0 left-0 z-40 hidden h-screen w-72 flex-col justify-between border-r border-zinc-800/80 bg-[#0c0c0e] p-6 lg:flex">
        {sidebarContent}
      </aside>
    </>
  );
}
