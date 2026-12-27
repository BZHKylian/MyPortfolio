import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white px-4 text-neutral-900 dark:bg-[#09090b] dark:text-neutral-100">
      <div className="bg-site-grid site-pattern-overlay pointer-events-none absolute inset-0" />
      <div className="relative z-10 mx-auto max-w-md space-y-5 rounded-2xl border border-neutral-200 bg-white/90 p-8 text-center shadow-xl backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/70">
        <p className="font-mono text-5xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400">
          404
        </p>
        <h1 className="text-xl font-bold text-neutral-900 dark:text-white">
          Page introuvable
        </h1>
        <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          Cette page n&apos;existe pas ou a été déplacée.
        </p>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <Link
            href="/"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
          >
            Retour à l&apos;accueil
          </Link>
          <Link
            href="/projets"
            className="rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            Voir les projets
          </Link>
          <Link
            href="/contact"
            className="rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            Contact
          </Link>
        </div>
      </div>
    </main>
  );
}
