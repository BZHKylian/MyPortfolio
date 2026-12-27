import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { getHomeConfig } from "@/lib/home-server";
import { PublicSiteChrome } from "@/app/components/Projects/PublicProjectsCatalog";
import LoadingScreen from "@/app/components/Loading/LoadingScreen";

export const metadata: Metadata = {
  title: "Mentions légales — Kylian Houedec",
  description: "Mentions légales du portfolio de Kylian Houedec.",
};

async function MentionsLegalesContent() {
  await connection();
  const homeConfig = await getHomeConfig();

  return (
    <PublicSiteChrome theme={homeConfig.theme}>
      <article className="mx-auto max-w-3xl space-y-8">
        <header className="space-y-2 border-b border-neutral-200 pb-6 dark:border-neutral-800">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Informations légales
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
            Mentions légales
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Dernière mise à jour : 26 décembre 2026
          </p>
        </header>

        <section className="space-y-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            1. Éditeur du site
          </h2>
          <p>
            Le présent site (<strong>kylianhouedec.fr</strong>) est un portfolio
            personnel édité à titre non professionnel par{" "}
            <strong>Kylian Houedec</strong>, domicilié en Bretagne, France.
          </p>
          <p>
            Contact :{" "}
            <a
              href="mailto:khouedec@proton.me"
              className="font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-500 dark:text-indigo-400"
            >
              khouedec@proton.me
            </a>
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Conformément à l&apos;article 6-III-2 de la loi n° 2004-575 du 21
            juin 2004 pour la confiance dans l&apos;économie numérique (LCEN),
            l&apos;adresse postale et le numéro de téléphone de l&apos;éditeur
            non professionnel peuvent être communiqués sur demande légitime par
            email.
          </p>
        </section>

        <section className="space-y-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            2. Hébergement
          </h2>
          <p>
            Le site est auto-hébergé sur un serveur privé virtuel (VPS) géré par
            l&apos;éditeur, avec un reverse proxy sécurisé (HTTPS). Les données
            applicatives sont stockées dans une base MongoDB dédiée.
          </p>
        </section>

        <section className="space-y-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            3. Propriété intellectuelle
          </h2>
          <p>
            L&apos;ensemble des contenus présents sur ce site (textes, études de
            cas, code présenté, visuels, logo, mise en page) est la propriété
            exclusive de Kylian Houedec, sauf mention contraire. Toute
            reproduction ou réutilisation sans autorisation préalable est
            interdite.
          </p>
        </section>

        <section className="space-y-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            4. Responsabilité &amp; liens externes
          </h2>
          <p>
            L&apos;éditeur s&apos;efforce de fournir des informations exactes et
            à jour, sans toutefois pouvoir garantir l&apos;absence d&apos;erreur
            ou d&apos;indisponibilité temporaire. Les liens vers des sites tiers
            (GitHub, LinkedIn, démos de projets) n&apos;engagent pas la
            responsabilité de l&apos;éditeur quant à leur contenu.
          </p>
        </section>

        <section className="space-y-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            5. Données personnelles &amp; sécurité
          </h2>
          <p>
            Les modalités de traitement des données personnelles, notamment la
            journalisation des tentatives de connexion à l&apos;espace
            d&apos;administration via Discord, sont détaillées dans la{" "}
            <Link
              href="/confidentialite"
              className="font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-500 dark:text-indigo-400"
            >
              politique de confidentialité
            </Link>
            .
          </p>
        </section>

        <div className="flex flex-wrap gap-3 border-t border-neutral-200 pt-6 text-xs dark:border-neutral-800">
          <Link
            href="/"
            className="rounded-xl border border-neutral-300 bg-white px-4 py-2 font-medium text-neutral-800 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            ← Retour à l&apos;accueil
          </Link>
          <Link
            href="/confidentialite"
            className="rounded-xl bg-indigo-600 px-4 py-2 font-medium text-white transition hover:bg-indigo-500"
          >
            Politique de confidentialité
          </Link>
        </div>
      </article>
    </PublicSiteChrome>
  );
}

export default function MentionsLegalesPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <MentionsLegalesContent />
    </Suspense>
  );
}
