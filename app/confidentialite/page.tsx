import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { getHomeConfig } from "@/lib/home-server";
import { PublicSiteChrome } from "@/app/components/Projects/PublicProjectsCatalog";
import LoadingScreen from "@/app/components/Loading/LoadingScreen";

export const metadata: Metadata = {
  title: "Politique de confidentialité — Kylian Houedec",
  description:
    "Politique de confidentialité et journalisation de sécurité du portfolio de Kylian Houedec.",
};

async function ConfidentialiteContent() {
  await connection();
  const homeConfig = await getHomeConfig();

  return (
    <PublicSiteChrome theme={homeConfig.theme}>
      <article className="mx-auto max-w-3xl space-y-8">
        <header className="space-y-2 border-b border-neutral-200 pb-6 dark:border-neutral-800">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Protection des données
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
            Politique de confidentialité
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Dernière mise à jour : 27 décembre 2026
          </p>
        </header>

        <section className="space-y-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            1. Consultation du site public
          </h2>
          <p>
            La navigation sur les pages publiques du portfolio (accueil,
            projets, compétences, parcours, CV) ne nécessite aucune inscription
            et ne dépose aucun cookie publicitaire ou de suivi tiers.
          </p>
        </section>

        <section className="space-y-3 rounded-2xl border border-indigo-500/25 bg-indigo-500/5 p-5 text-sm leading-relaxed text-neutral-800 dark:border-indigo-500/25 dark:bg-indigo-500/10 dark:text-neutral-200">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            2. Formulaire de contact &amp; stockage des messages
          </h2>
          <p>
            Lorsque vous envoyez un message depuis la page{" "}
            <Link
              href="/contact"
              className="font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-500 dark:text-indigo-400"
            >
              Contact
            </Link>
            , les informations suivantes sont enregistrées de manière sécurisée
            dans ma base de données (<strong>MongoDB</strong>) et transmises par
            e-mail afin de pouvoir vous répondre :
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Nom complet</strong> et <strong>adresse e-mail</strong> ;
            </li>
            <li>
              <strong>Sujet</strong> et <strong>contenu du message</strong> ;
            </li>
            <li>
              <strong>Date d&apos;envoi</strong> et statut de lecture /
              notification.
            </li>
          </ul>
          <p>
            Le formulaire est protégé contre les robots par{" "}
            <strong>Cloudflare Turnstile</strong>. L&apos;acheminement des
            e-mails de notification et de confirmation passe par un prestataire
            SMTP externe (ex. Brevo / Resend). Ces données ne sont jamais
            vendues ni utilisées à des fins commerciales, et sont conservées au
            maximum <strong>24 mois</strong> (ou supprimées immédiatement sur
            simple demande).
          </p>
        </section>

        <section className="space-y-3 rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5 text-sm leading-relaxed text-neutral-800 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-neutral-200">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            3. Tentatives de connexion à l&apos;interface d&apos;administration
          </h2>
          <p>
            L&apos;espace d&apos;administration est strictement réservé à
            l&apos;éditeur du site et protégé par authentification{" "}
            <strong>Discord OAuth</strong>.
          </p>
          <p>
            En cas de tentative de connexion à l&apos;interface
            d&apos;administration (autorisée ou refusée), je me réserve le droit
            de conserver dans les journaux de sécurité :
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              le <strong>pseudo Discord</strong> utilisé ;
            </li>
            <li>
              l&apos;<strong>identifiant (ID) Discord</strong> associé au compte
              ;
            </li>
            <li>
              la date, l&apos;heure et le résultat (succès / refus) de la
              tentative.
            </li>
          </ul>
          <p>
            <strong>Prise de contact :</strong> afin de vérifier l&apos;origine
            de la tentative et d&apos;assurer la sécurité du site, je me réserve
            également le droit de venir contacter la personne concernée en{" "}
            <strong>message privé (DM) sur Discord</strong> pour savoir ce
            qu&apos;elle souhaite.
          </p>
        </section>

        <section className="space-y-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            4. Finalité et durée de conservation
          </h2>
          <p>
            Les informations liées aux tentatives d&apos;accès admin sont
            utilisées uniquement à des fins de sécurité, de prévention des abus
            et de contact direct si nécessaire. Elles ne sont ni vendues ni
            transmises à des tiers, et sont conservées pendant une durée
            raisonnable strictement limitée aux besoins de sécurité (au maximum
            12 mois), sauf obligation légale ou incident avéré.
          </p>
        </section>

        <section className="space-y-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            5. Cookies et stockage local
          </h2>
          <p>
            Ce site utilise uniquement des éléments techniques nécessaires à son
            bon fonctionnement :
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              préférence de thème clair / sombre (stockage local du navigateur)
              ;
            </li>
            <li>
              cookie de session sécurisé uniquement lors de la connexion à
              l&apos;espace d&apos;administration.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            6. Vos droits (RGPD)
          </h2>
          <p>
            Conformément au Règlement Général sur la Protection des Données
            (RGPD) et à la loi Informatique et Libertés, vous disposez d&apos;un
            droit d&apos;accès, de rectification et de suppression des données
            vous concernant. Pour exercer ces droits, vous pouvez envoyer un
            message à{" "}
            <a
              href="mailto:khouedec@proton.me"
              className="font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-500 dark:text-indigo-400"
            >
              khouedec@proton.me
            </a>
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
            href="/mentions-legales"
            className="rounded-xl border border-neutral-300 bg-white px-4 py-2 font-medium text-neutral-800 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            Mentions légales
          </Link>
        </div>
      </article>
    </PublicSiteChrome>
  );
}

export default function ConfidentialitePage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <ConfidentialiteContent />
    </Suspense>
  );
}
