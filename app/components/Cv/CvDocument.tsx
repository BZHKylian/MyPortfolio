import {
  CV_ACCENT_HEX,
  CvResolvedData,
  resolveCvPhotoUrl,
} from "@/lib/cv-config";

/**
 * Rendu visuel A4 (794×1123px / 210×297mm) du CV.
 * En-tête accordé au Hero de la page d'accueil (quadrillage sombre,
 * prénom/nom en dégradé et photo de la page d'accueil).
 */
export default function CvDocument({ data }: { data: CvResolvedData }) {
  const {
    config,
    accentColor,
    heroImageUrl,
    experiences,
    educations,
    projects,
    skills,
  } = data;
  const palette = CV_ACCENT_HEX[accentColor];
  const isSidebar = config.layout === "sidebar";
  const isDarkGrid = config.headerStyle !== "accent";
  const photoUrl = resolveCvPhotoUrl(config, heroImageUrl);
  const showPhoto = config.showHeroImage && Boolean(photoUrl);

  const visibleExp = config.autoIncludeExperience ? experiences : [];
  const visibleEdu = config.autoIncludeEducation ? educations : [];
  const visibleProjects = config.autoIncludeProjects
    ? projects.slice(0, config.maxProjects)
    : [];
  const visibleSkills = config.autoIncludeSkills
    ? skills.slice(0, config.maxSkills)
    : [];

  const contactItems = [
    config.email,
    config.phone,
    config.location,
    config.website,
  ].filter(Boolean);

  return (
    <article
      id="cv-printable-document"
      className="mx-auto flex min-h-[1123px] w-full max-w-[794px] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-900 shadow-2xl print:min-h-[297mm] print:w-[210mm] print:max-w-none print:rounded-none print:border-0 print:shadow-none"
    >
      {/* En-tête accordé au Hero : quadrillage sombre + nom en dégradé + photo */}
      <header
        className={`relative overflow-hidden px-6 py-7 text-white sm:px-9 sm:py-8 ${
          isDarkGrid ? "bg-[#09090b]" : ""
        }`}
        style={isDarkGrid ? undefined : { backgroundColor: palette.primary }}
      >
        {isDarkGrid && (
          <>
            <div
              className="pointer-events-none absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)",
                backgroundSize: "28px 28px",
              }}
            />
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-35 blur-3xl"
              style={{ backgroundColor: palette.primary }}
            />
            <div
              className="pointer-events-none absolute -bottom-20 left-1/4 h-44 w-44 rounded-full opacity-25 blur-3xl"
              style={{ backgroundColor: palette.gradEnd }}
            />
          </>
        )}

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-5">
          <div className="flex min-w-0 flex-1 items-center gap-5">
            {showPhoto && (
              <div
                className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-neutral-900 shadow-xl sm:h-24 sm:w-24"
                style={{
                  borderColor: isDarkGrid
                    ? `${palette.primary}88`
                    : "rgba(255,255,255,0.4)",
                }}
              >
                <img
                  src={photoUrl}
                  alt={config.fullName}
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="min-w-0">
              <h1
                className="text-2xl font-extrabold tracking-tight sm:text-3xl"
                style={
                  isDarkGrid
                    ? {
                        backgroundImage: `linear-gradient(90deg, ${palette.primary}, ${palette.gradEnd})`,
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }
                    : undefined
                }
              >
                {config.fullName}
              </h1>

              {config.headline && (
                <p className="mt-1 text-sm font-medium text-white/90 sm:text-[15px]">
                  {config.headline}
                </p>
              )}

              {contactItems.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-white/80">
                  {contactItems.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {config.availability && (
            <span
              className="shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold text-white"
              style={{
                borderColor: isDarkGrid
                  ? `${palette.primary}66`
                  : "rgba(255,255,255,0.3)",
                backgroundColor: isDarkGrid
                  ? `${palette.primary}26`
                  : "rgba(255,255,255,0.18)",
              }}
            >
              {config.availability}
            </span>
          )}
        </div>
      </header>

      {/* Corps du CV */}
      <div
        className={`flex-1 ${
          isSidebar
            ? "grid grid-cols-1 md:grid-cols-[224px_1fr] print:grid-cols-[224px_1fr]"
            : "flex flex-col"
        }`}
      >
        {isSidebar && (
          <aside className="space-y-6 border-b border-neutral-200 bg-neutral-50 p-6 md:border-b-0 md:border-r print:border-b-0 print:border-r">
            {visibleSkills.length > 0 && (
              <section>
                <h2
                  className="mb-2.5 text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: palette.primary }}
                >
                  Compétences
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {visibleSkills.map((skill) => (
                    <span
                      key={skill._id}
                      className="rounded-md px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: palette.soft,
                        color: palette.text,
                      }}
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {config.languages.length > 0 && (
              <section>
                <h2
                  className="mb-2.5 text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: palette.primary }}
                >
                  Langues
                </h2>
                <ul className="space-y-1.5 text-xs">
                  {config.languages.map((lang) => (
                    <li key={lang.id}>
                      <span className="font-semibold text-neutral-900">
                        {lang.name}
                      </span>
                      {lang.level && (
                        <span className="block text-[11px] text-neutral-500">
                          {lang.level}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {config.interests.length > 0 && (
              <section>
                <h2
                  className="mb-2.5 text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: palette.primary }}
                >
                  Centres d&apos;intérêt
                </h2>
                <ul className="space-y-1 text-xs text-neutral-700">
                  {config.interests.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        )}

        <div className="space-y-5 p-6 sm:p-7 print:p-7">
          {config.summary && (
            <p className="text-xs leading-relaxed text-neutral-700">
              {config.summary}
            </p>
          )}

          {visibleEdu.length > 0 && (
            <section>
              <h2
                className="mb-2.5 border-b-2 pb-1 text-[11px] font-bold uppercase tracking-wider"
                style={{ color: palette.primary, borderColor: palette.soft }}
              >
                Formations
              </h2>
              <div
                className="relative space-y-3.5 border-l-2 pl-4"
                style={{ borderColor: palette.soft }}
              >
                {visibleEdu.map((item) => (
                  <div key={item.id} className="relative break-inside-avoid">
                    <span
                      className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white"
                      style={{ backgroundColor: palette.primary }}
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-[13px] font-bold text-neutral-900">
                        {item.title}
                      </h3>
                      {item.period && (
                        <span
                          className="text-[10px] font-semibold"
                          style={{ color: palette.text }}
                        >
                          {item.period}
                        </span>
                      )}
                    </div>
                    {item.organization && (
                      <p
                        className="text-[11px] font-semibold"
                        style={{ color: palette.primary }}
                      >
                        {item.organization}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-1 text-[11px] leading-relaxed text-neutral-600">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {visibleExp.length > 0 && (
            <section>
              <h2
                className="mb-2.5 border-b-2 pb-1 text-[11px] font-bold uppercase tracking-wider"
                style={{ color: palette.primary, borderColor: palette.soft }}
              >
                Expériences professionnelles
              </h2>
              <div
                className="relative space-y-3.5 border-l-2 pl-4"
                style={{ borderColor: palette.soft }}
              >
                {visibleExp.map((item) => (
                  <div key={item.id} className="relative break-inside-avoid">
                    <span
                      className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white"
                      style={{ backgroundColor: palette.primary }}
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-[13px] font-bold text-neutral-900">
                        {item.title}
                      </h3>
                      {item.period && (
                        <span
                          className="text-[10px] font-semibold"
                          style={{ color: palette.text }}
                        >
                          {item.period}
                        </span>
                      )}
                    </div>
                    {item.organization && (
                      <p
                        className="text-[11px] font-semibold"
                        style={{ color: palette.primary }}
                      >
                        {item.organization}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-1 text-[11px] leading-relaxed text-neutral-600">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {visibleProjects.length > 0 && (
            <section>
              <h2
                className="mb-2.5 border-b-2 pb-1 text-[11px] font-bold uppercase tracking-wider"
                style={{ color: palette.primary, borderColor: palette.soft }}
              >
                Projets sélectionnés
              </h2>
              <div className="space-y-2">
                {visibleProjects.map((project) => (
                  <div
                    key={project.publicId}
                    className="break-inside-avoid rounded-xl border border-neutral-200 bg-neutral-50/70 p-3"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-xs font-bold text-neutral-900">
                        {project.title}
                      </h3>
                      {project.period && (
                        <span className="text-[10px] font-medium text-neutral-500">
                          {project.period}
                        </span>
                      )}
                    </div>
                    {project.summary && (
                      <p className="mt-1 text-[11px] leading-relaxed text-neutral-600">
                        {project.summary}
                      </p>
                    )}
                    {project.technologies.length > 0 && (
                      <p
                        className="mt-1 text-[10px] font-semibold"
                        style={{ color: palette.text }}
                      >
                        {project.technologies.slice(0, 6).join(" · ")}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Sections personnalisées ajoutées dans le générateur de CV */}
          {config.customSections.map((sec) => (
            <section key={sec.id}>
              <h2
                className="mb-2.5 border-b-2 pb-1 text-[11px] font-bold uppercase tracking-wider"
                style={{ color: palette.primary, borderColor: palette.soft }}
              >
                {sec.title}
              </h2>
              <div className="space-y-2.5">
                {sec.items.map((item) => (
                  <div key={item.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-xs font-bold text-neutral-900">
                        {item.title}
                      </h3>
                      {item.period && (
                        <span
                          className="text-[10px] font-semibold"
                          style={{ color: palette.text }}
                        >
                          {item.period}
                        </span>
                      )}
                    </div>
                    {item.subtitle && (
                      <p
                        className="text-[11px] font-semibold"
                        style={{ color: palette.primary }}
                      >
                        {item.subtitle}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-0.5 text-[11px] leading-relaxed text-neutral-600">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}

          {!isSidebar && (
            <>
              {visibleSkills.length > 0 && (
                <section>
                  <h2
                    className="mb-2 border-b-2 pb-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: palette.primary, borderColor: palette.soft }}
                  >
                    Compétences
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {visibleSkills.map((skill) => (
                      <span
                        key={skill._id}
                        className="rounded-md px-2 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: palette.soft,
                          color: palette.text,
                        }}
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {(config.languages.length > 0 || config.interests.length > 0) && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {config.languages.length > 0 && (
                    <section>
                      <h2
                        className="mb-1.5 border-b-2 pb-1 text-[11px] font-bold uppercase tracking-wider"
                        style={{
                          color: palette.primary,
                          borderColor: palette.soft,
                        }}
                      >
                        Langues
                      </h2>
                      <ul className="space-y-1 text-xs text-neutral-700">
                        {config.languages.map((lang) => (
                          <li key={lang.id}>
                            <strong>{lang.name}</strong>
                            {lang.level ? ` — ${lang.level}` : ""}
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {config.interests.length > 0 && (
                    <section>
                      <h2
                        className="mb-1.5 border-b-2 pb-1 text-[11px] font-bold uppercase tracking-wider"
                        style={{
                          color: palette.primary,
                          borderColor: palette.soft,
                        }}
                      >
                        Centres d&apos;intérêt
                      </h2>
                      <p className="text-xs text-neutral-700">
                        {config.interests.join(" · ")}
                      </p>
                    </section>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}
