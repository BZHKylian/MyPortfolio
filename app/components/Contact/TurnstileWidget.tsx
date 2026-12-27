"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme: "light" | "dark" | "auto";
          callback: (token: string) => void;
          "expired-callback": () => void;
          "error-callback": (errorCode?: string) => void;
        }
      ) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

const SCRIPT_ID = "cf-turnstile-script";

/**
 * Widget Cloudflare Turnstile robuste :
 * - Chargement unique du script officiel avec détection fiable (onload + polling court).
 * - Compatible React Strict Mode (remonte proprement le widget sans double rendu).
 * - Affiche un message clair en cas de blocage (bloqueur de pub, domaine non autorisé, etc.)
 *   et un bouton de rechargement.
 */
export default function TurnstileWidget({
  siteKey,
  resetKey,
  onTokenChange,
}: {
  siteKey: string;
  resetKey: number;
  onTokenChange: (token: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorCode, setErrorCode] = useState<string>("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    onTokenChangeRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    if (!siteKey) return;

    let cancelled = false;
    let pollId: number | null = null;
    let timeoutId: number | null = null;

    function getTheme(): "light" | "dark" {
      return document.documentElement.classList.contains("dark")
        ? "dark"
        : "light";
    }

    function cleanupWidget() {
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
    }

    function mountWidget() {
      if (cancelled) return false;
      const container = containerRef.current;
      if (!container || !window.turnstile?.render) return false;

      cleanupWidget();
      container.innerHTML = "";

      try {
        widgetIdRef.current = window.turnstile.render(container, {
          sitekey: siteKey,
          theme: getTheme(),
          callback: (token) => {
            setStatus("ready");
            onTokenChangeRef.current(token);
          },
          "expired-callback": () => {
            onTokenChangeRef.current("");
          },
          "error-callback": (code?: string) => {
            onTokenChangeRef.current("");
            setErrorCode(code || "");
            setStatus("error");
          },
        });
        queueMicrotask(() => {
          if (!cancelled) setStatus("ready");
        });
        return true;
      } catch (err) {
        console.error("Turnstile render error:", err);
        queueMicrotask(() => {
          if (!cancelled) setStatus("error");
        });
        return false;
      }
    }

    // 1. Si déjà chargé, montage immédiat
    if (!mountWidget()) {
      // 2. Injection unique du script officiel (sans paramètre render=explicit bloquant)
      let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement("script");
        script.id = SCRIPT_ID;
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }

      const handleLoad = () => {
        mountWidget();
      };
      const handleError = () => {
        if (!cancelled) setStatus("error");
      };

      script.addEventListener("load", handleLoad);
      script.addEventListener("error", handleError);

      // 3. Polling de secours (150ms) au cas où le script était déjà en cache
      pollId = window.setInterval(() => {
        if (mountWidget() && pollId !== null) {
          window.clearInterval(pollId);
          pollId = null;
        }
      }, 150);

      // 4. Timeout de sécurité après 8s
      timeoutId = window.setTimeout(() => {
        if (pollId !== null) {
          window.clearInterval(pollId);
          pollId = null;
        }
        if (!cancelled && !widgetIdRef.current) {
          setStatus("error");
        }
      }, 8000);

      return () => {
        cancelled = true;
        script?.removeEventListener("load", handleLoad);
        script?.removeEventListener("error", handleError);
        if (pollId !== null) window.clearInterval(pollId);
        if (timeoutId !== null) window.clearTimeout(timeoutId);
        cleanupWidget();
      };
    }

    return () => {
      cancelled = true;
      cleanupWidget();
    };
  }, [siteKey, attempt]);

  useEffect(() => {
    if (resetKey > 0 && widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        // ignore
      }
    }
  }, [resetKey]);

  if (!siteKey) {
    return null;
  }

  return (
    <div className="space-y-2">
      <div ref={containerRef} className="min-h-[65px]" />
      {status === "loading" && (
        <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
          Chargement de la vérification anti-robot Cloudflare...
        </p>
      )}
      {status === "error" && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-300">
          <span>
            {errorCode === "110200"
              ? "Domaine non autorisé dans Cloudflare Turnstile (code 110200). Ajoute ce domaine (ex. localhost ou kylianhouedec.fr) dans les Hostnames de ton widget."
              : errorCode === "110100" || errorCode === "110110"
                ? `Clé publique Turnstile invalide ou désactivée (code ${errorCode}).`
                : `Le widget anti-robot n'a pas pu se charger${errorCode ? ` (code ${errorCode})` : " (bloqueur de pub ou domaine non autorisé dans Cloudflare)"}.`}
          </span>
          <button
            type="button"
            onClick={() => {
              setErrorCode("");
              setStatus("loading");
              setAttempt((a) => a + 1);
            }}
            className="shrink-0 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 font-semibold transition hover:bg-amber-500/25"
          >
            Réessayer
          </button>
        </div>
      )}
    </div>
  );
}
