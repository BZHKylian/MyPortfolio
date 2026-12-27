interface ThemeImageProps {
  src?: string;
  darkSrc?: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
  decoding?: "async" | "sync" | "auto";
  fetchPriority?: "high" | "low" | "auto";
}

/**
 * Affiche une variante claire et une variante sombre d'une même image.
 * Si une seule des deux variantes est renseignée, elle est utilisée pour
 * les deux thèmes (aucun flash d'hydratation grâce aux classes CSS dark:).
 */
export default function ThemeImage({
  src = "",
  darkSrc = "",
  alt,
  className = "",
  loading = "lazy",
  decoding = "async",
  fetchPriority,
}: ThemeImageProps) {
  const lightUrl = src.trim();
  const darkUrl = darkSrc.trim();

  if (!lightUrl && !darkUrl) return null;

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
