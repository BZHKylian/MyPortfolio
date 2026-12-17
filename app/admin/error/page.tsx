import { Suspense } from "react";
import ErrorCard3D from "./ErrorCard3D";

type ErrorPageProps = {
  searchParams: Promise<{ error?: string }>;
};

function ErrorPageFallback() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070709] px-6 text-zinc-400">
      Chargement...
    </main>
  );
}

async function AdminAuthErrorContent({ searchParams }: ErrorPageProps) {
  const { error } = await searchParams;
  const isAccessDenied = error === "AccessDenied";
  const errorCode = error || "ACCESS_DENIED";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070709] px-6 text-zinc-100 selection:bg-rose-500/30">
      {/* Grille 3D en perspective en arrière-plan */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div
          className="h-[140%] w-[140%] opacity-[0.18]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            transform: "perspective(700px) rotateX(55deg) translateY(-10%)",
            maskImage:
              "radial-gradient(ellipse at center, black 35%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 35%, transparent 75%)",
          }}
        />
      </div>

      {/* Halo subtil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-72 w-72 rounded-full bg-rose-600/15 blur-[110px]"
      />

      <ErrorCard3D isAccessDenied={isAccessDenied} errorCode={errorCode} />
    </main>
  );
}

export default function AdminAuthErrorPage({ searchParams }: ErrorPageProps) {
  return (
    <Suspense fallback={<ErrorPageFallback />}>
      <AdminAuthErrorContent searchParams={searchParams} />
    </Suspense>
  );
}