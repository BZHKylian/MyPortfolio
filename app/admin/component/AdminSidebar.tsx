"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type AdminSidebarProps = {
  userName?: string | null;
  userImage?: string | null;
  onSignOut: () => Promise<void>;
};

const NAV_ITEMS = [
  { href: "/admin", label: "Vue d'ensemble", icon: "📊" },
  { href: "/admin/projects", label: "Projets", icon: "📁" },
  { href: "/admin/messages", label: "Messages", icon: "💬", badge: "New" },
  { href: "/admin/skills", label: "Compétences", icon: "🛠️" },
];

export default function AdminSidebar({
  userName,
  userImage,
  onSignOut,
}: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex h-screen w-72 flex-col justify-between border-r border-zinc-800/80 bg-[#0c0c0e] p-6">
      {/* Haut : Logo + Navigation */}
      <div className="overflow-y-auto">
        <div className="mb-10 flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/20">
            <span className="text-lg font-bold text-white">⚡</span>
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-wide text-white">
              Portfolio Admin
            </h1>
            <p className="text-xs text-zinc-500">Sécurisé par Discord</p>
          </div>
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
          href={
            process.env.NODE_ENV === "production"
              ? "https://kylianhouedec.fr"
              : "http://localhost:3000"
          }
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-400 transition hover:bg-zinc-800"
        >
          ← Voir le site public
        </a>
      </div>
    </aside>
  );
}