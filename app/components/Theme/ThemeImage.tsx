const LOGO_LIGHT_PATH = "/assets/image/logo/logo_light.png";
const LOGO_DARK_PATH = "/assets/image/logo/logo_dark.png";

interface ThemeImageProps {
  src?: string;
  darkSrc?: string;
  alt: string;
  className?: string;
  logoClassName?: string;
  fallbackToLogo?: boolean;
  loading?: "lazy" | "eager";
  decoding?: "async" | "sync" | "auto";
  fetchPriority?: "high" | "low" | "auto";
}

/**
 * Résout l'URL d'image à utiliser pour un thème donné selon la chaîne de fallback :
 * 1. Image dédiée au thème actif (`light` ou `dark`)
 * 2. Autre variante renseignée (si une seule image est fournie)
 * 3. Logo du portfolio correspondant au thème actif (sans duplication de fichier)
 */
export function getThemedImageUrl(
  item: { imageUrl?: string; imageUrlDark?: string },
  theme: "light" | "dark",
  fallbackToLogo = false
): string {
  const light = item.imageUrl?.trim() || "";
  const dark = item.imageUrlDark?.trim() || "";

  if (theme === "dark") {
    if (dark) return dark;
    if (light) return light;
    return fallbackToLogo ? LOGO_DARK_PATH : "";
  }

  if (light) return light;
  if (dark) return dark;
  return fallbackToLogo ? LOGO_LIGHT_PATH : "";
}

/**
 * Affiche une variante claire et une variante sombre d'une même image.
 * Chaîne de fallback (CSS pur, aucun flash d'hydratation SSR) :
 * - les deux renseignées : light en mode clair, dark en mode sombre ;
 * - une seule renseignée : utilisée pour les deux thèmes ;
 * - aucune renseignée + `fallbackToLogo` : logo du portfolio adapté au thème.
 */
export default function ThemeImage({
  src = "",
  darkSrc = "",
  alt,
  className = "",
  logoClassName = "object-contain opacity-30 p-2",
  fallbackToLogo = false,
  loading = "lazy",
  decoding = "async",
  fetchPriority,
}: ThemeImageProps) {
  const lightUrl = src.trim();
  const darkUrl = darkSrc.trim();

  if (!lightUrl && !darkUrl) {
    if (!fallbackToLogo) return null;
    return (
      <>
        <img
          src={LOGO_LIGHT_PATH}
          alt={alt}
          loading={loading}
          decoding={decoding}
          fetchPriority={fetchPriority}
          className={`${className} ${logoClassName} dark:hidden`}
        />
        <img
          src={LOGO_DARK_PATH}
          alt=""
          aria-hidden="true"
          loading={loading}
          decoding={decoding}
          fetchPriority={fetchPriority}
          className={`hidden ${className} ${logoClassName} dark:block`}
        />
      </>
    );
  }

  if (lightUrl && darkUrl && lightUrl !== darkUrl) {
    return (
      <>
        <img
          src={lightUrl}
          alt={alt}
          loading={loading}
          decoding={decoding}
          fetchPriority={fetchPriority}
          className={`${className} dark:hidden`}
        />
        <img
          src={darkUrl}
          alt=""
          aria-hidden="true"
          loading={loading}
          decoding={decoding}
          fetchPriority={fetchPriority}
          className={`hidden ${className} dark:block`}
        />
      </>
    );
  }

  return (
    <img
      src={lightUrl || darkUrl}
      alt={alt}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      className={className}
    />
  );
}
