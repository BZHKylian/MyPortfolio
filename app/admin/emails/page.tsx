import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/app/api/auth/[...nextauth]/route";
import {
  getAdminRecipientEmail,
  getCvEmailSignatureHtml,
  getEmailDesign,
  getEmailPairs,
  getMailConfigStatus,
} from "@/lib/mail";
import AdminSidebar from "../component/AdminSidebar";
import EmailsManager from "../component/EmailsManager";

async function AdminEmailsContent() {
  const session = await auth();
  if (!session) {
    redirect("/");
  }

  const [pairs, design, cvSignatureHtml] = await Promise.all([
    getEmailPairs(),
    getEmailDesign(),
    getCvEmailSignatureHtml(),
  ]);
  const mailStatus = getMailConfigStatus();

  const handleSignOut = async () => {
    "use server";
    await signOut({ redirectTo: "/" });
  };

  return (
    <div className="admin-shell relative min-h-screen w-full overflow-x-clip bg-[#09090b] font-sans text-zinc-100">
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-70"
        style={{
          backgroundImage: "var(--admin-grid)",
          backgroundSize: "48px 48px",
        }}
      />
      <div className="relative z-10 flex min-h-screen">
        <AdminSidebar
          userName={session.user?.name}
          userImage={session.user?.image}
          onSignOut={handleSignOut}
        />

        <main className="w-full min-w-0 flex-1 space-y-6 px-4 pb-10 pt-24 sm:px-6 lg:ml-72 lg:px-10 lg:py-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                E-mails &amp; Modèles SMTP
              </h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                Personnalise les e-mails de notification et de confirmation
                envoyés via Nodemailer.
              </p>
            </div>
            <Link
              href="/"
              className="w-fit rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              ← Tableau de bord
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-xs dark:border-zinc-800/80 dark:bg-zinc-900/50">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-zinc-900 dark:text-white">
                  Serveur SMTP
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                    mailStatus.smtpConfigured
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                  }`}
                >
                  {mailStatus.smtpConfigured ? "Configuré" : "À configurer"}
                </span>
              </div>
              <p className="mt-1 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                {mailStatus.smtpConfigured
                  ? `${mailStatus.host}:${mailStatus.port} (${mailStatus.secure ? "SSL/TLS" : "STARTTLS"}) → ${mailStatus.adminTo}`
                  : "Renseigne SMTP_HOST, SMTP_PORT, SMTP_USER et SMTP_PASS dans .env."}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-xs dark:border-zinc-800/80 dark:bg-zinc-900/50">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-zinc-900 dark:text-white">
                  Cloudflare Turnstile
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                    mailStatus.turnstileConfigured
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                  }`}
                >
                  {mailStatus.turnstileConfigured ? "Actif" : "Clés manquantes"}
                </span>
              </div>
              <p className="mt-1 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                {mailStatus.turnstileConfigured
                  ? "Protection anti-bot activée sur /contact et POST /api/contact."
                  : "Renseigne NEXT_PUBLIC_TURNSTILE_SITE_KEY et TURNSTILE_SECRET_KEY dans .env."}
              </p>
            </div>
          </div>

          <EmailsManager
            initialPairs={pairs}
            initialDesign={design}
            cvSignatureHtml={cvSignatureHtml}
            adminEmail={getAdminRecipientEmail()}
          />
        </main>
      </div>
    </div>
  );
}

export default function AdminEmailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#09090b] text-sm text-zinc-400">
          Chargement de la gestion des e-mails...
        </div>
      }
    >
      <AdminEmailsContent />
    </Suspense>
  );
}
