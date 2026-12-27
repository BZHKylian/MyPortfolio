import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { getHomeConfig } from "@/lib/home-server";
import { getHomeAccent } from "@/lib/home-config";
import MaintenanceScreen from "@/app/components/Home/MaintenanceScreen";
import LoadingScreen from "@/app/components/Loading/LoadingScreen";
import { PublicSiteChrome } from "@/app/components/Projects/PublicProjectsCatalog";
import ContactForm from "@/app/components/Contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact — Kylian Houedec",
  description:
    "Contacte Kylian Houedec pour une opportunité d'alternance, un projet web ou une question.",
};

async function ContactContent() {
  await connection();
  const [homeConfig, session] = await Promise.all([getHomeConfig(), auth()]);

  if (homeConfig.theme.maintenance.enabled && !session) {
    return (
      <MaintenanceScreen
        maintenance={homeConfig.theme.maintenance}
        accentColor={homeConfig.theme.accentColor}
      />
    );
  }

  const accent = getHomeAccent(homeConfig.theme.accentColor);
  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";

  return (
    <PublicSiteChrome theme={homeConfig.theme}>
      <div className="mx-auto max-w-3xl space-y-8 animate-page-in">
        <header className="space-y-3">
          <span
            className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold ${accent.badge}`}
          >
            Contact
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
            Discutons de ton{" "}
            <span className={`${accent.gradientText} animate-gradient-x`}>
              projet
            </span>
          </h1>
          <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            Une proposition d&apos;alternance, une question technique ou envie
            d&apos;échanger ? Remplis le formulaire ci-dessous, je te répondrai
            rapidement.
          </p>
        </header>

        <ContactForm
          accentColor={homeConfig.theme.accentColor}
          turnstileSiteKey={turnstileSiteKey}
        />
      </div>
    </PublicSiteChrome>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <ContactContent />
    </Suspense>
  );
}
