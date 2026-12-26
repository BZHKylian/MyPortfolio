import ThemeLogo from "@/app/components/Theme/ThemeLogo";
import {
  HomeAccentId,
  HomeMaintenanceConfig,
  getHomeAccent,
} from "@/lib/home-config";

/**
 * Écran affiché aux visiteurs publics lorsque le mode maintenance est activé
 * depuis le panel admin. L'admin connecté continue d'accéder normalement au site.
 */
export default function MaintenanceScreen({
  maintenance,
  accentColor,
}: {
  maintenance: HomeMaintenanceConfig;
  accentColor: HomeAccentId;
}) {
  const accent = getHomeAccent(accentColor);
  const contactHref = maintenance.contactUrl || "";
  const isExternal =
    contactHref.startsWith("http://") || contactHref.startsWith("https://");

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white px-6 py-16 text-center text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      {/* Halo ambiant accordé à la couleur principale du portfolio */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className={`absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl ${accent.glow}`}
        />
      </div>

      <div className="relative z-10 w-full max-w-lg space-y-6 rounded-3xl border border-neutral-200 bg-white/85 p-8 shadow-2xl backdrop-blur-xl sm:p-10 dark:border-neutral-800 dark:bg-neutral-900/75">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-neutral-200 bg-white p-3.5 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
          <ThemeLogo className="h-full w-full object-contain" />
        </div>

        {maintenance.badge && (
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
              {maintenance.badge}
            </span>
          </div>
        )}

        <div className="space-y-3">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-neutral-50">
            {maintenance.title || "Site en maintenance"}
          </h1>
          {maintenance.message && (
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-neutral-600 dark:text-neutral-300">
              {maintenance.message}
            </p>
          )}
        </div>

        {maintenance.estimatedReturn && (
          <p className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-xs font-medium text-neutral-600 dark:border-neutral-800 dark:bg-neutral-950/70 dark:text-neutral-400">
            {maintenance.estimatedReturn}
          </p>
        )}

        {maintenance.contactLabel && contactHref && (
          <div className="pt-2">
            <a
              href={contactHref}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition active:scale-[0.98] ${accent.button}`}
            >
              <span>{maintenance.contactLabel}</span>
              <span aria-hidden="true">{isExternal ? "↗" : "→"}</span>
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
