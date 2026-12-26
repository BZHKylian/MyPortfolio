import { CV_ACCENT_HEX, CvResolvedData } from "@/lib/cv-config";

/**
 * Rendu visuel A4 du CV, partagé entre l'aperçu admin et la page publique `/cv`.
 * Synchronisé automatiquement avec la couleur d'accent du portfolio.
 */
export default function CvDocument({ data }: { data: CvResolvedData }) {
  const { config, accentColor, experiences, educations, projects, skills } = data;
  const palette = CV_ACCENT_HEX[accentColor];
  const isSidebar = config.layout === "sidebar";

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
      className="mx-auto w-full max-w-[794px] overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-900 shadow-2xl print:max-w-none print:rounded-none print:border-0 print:shadow-none"
    >
      {/* En-tête accordé à la couleur principale du portfolio */}
      <header
        className="px-6 py-7 text-white sm:px-9 sm:py-8"
        style={{ backgroundColor: palette.primary }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {config.fullName}
            </h1>
            {config.headline && (
              <p className="mt-1 text-sm font-medium text-white/90 sm:text-base">
                {config.headline}
              </p>
            )}
          </div>

          {config.availability && (
            <span className="shrink-0 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold text-white">
              {config.availability}
            </span>
          )}
        </div>

        {contactItems.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/90">
            {contactItems.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        )}
      </header>

      {/* Corps du CV */}
      <div
        className={
          isSidebar
            ? "grid grid-cols-1 md:grid-cols-[228px_1fr]"
            : "flex flex-col"
        }
      >
        {/* Colonne latérale (mode Moderne) */}
        {isSidebar && (
          <aside className="space-y-6 border-b border-neutral-200 bg-neutral-50 p-6 md:border-b-0 md:border-r">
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

        {/* Colonne principale */}
        <div className="space-y-6 p-6 sm:p-8">
          {config.summary && (
            <p className="text-xs leading-relaxed text-neutral-700 sm:text-[13px]">
              {config.summary}
            </p>
          )}

          {visibleExp.length > 0 && (
            <section>
              <h2
                className="mb-3 border-b-2 pb-1 text-xs font-bold uppercase tracking-wider"
                style={{
                  color: palette.primary,
                  borderColor: palette.soft,
                }}
              >
                Expériences professionnelles
              </h2>
              <div className="space-y-3.5">
                {visibleExp.map((item) => (
                  <div key={item.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-bold text-neutral-900">
                        {item.title}
                      </h3>
                      {item.period && (
                        <span
                          className="text-[11px] font-semibold"
                          style={{ color: palette.text }}
                        >
                          {item.period}
                        </span>
                      )}
                    </div>
                    {item.organization && (
                      <p
                        className="text-xs font-semibold"
                        style={{ color: palette.primary }}
                      >
                        {item.organization}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {visibleEdu.length > 0 && (
            <section>
              <h2
                className="mb-3 border-b-2 pb-1 text-xs font-bold uppercase tracking-wider"
                style={{
                  color: palette.primary,
                  borderColor: palette.soft,
                }}
              >
                Formations
              </h2>
              <div className="space-y-3">
                {visibleEdu.map((item) => (
                  <div key={item.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-bold text-neutral-900">
                        {item.title}
                      </h3>
                      {item.period && (
                        <span
                          className="text-[11px] font-semibold"
                          style={{ color: palette.text }}
                        >
                          {item.period}
                        </span>
                      )}
                    </div>
                    {item.organization && (
                      <p
                        className="text-xs font-semibold"
                        style={{ color: palette.primary }}
                      >
                        {item.organization}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-1 text-xs leading-relaxed text-neutral-600">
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
                className="mb-3 border-b-2 pb-1 text-xs font-bold uppercase tracking-wider"
                style={{
                  color: palette.primary,
                  borderColor: palette.soft,
                }}
              >
                Projets sélectionnés
              </h2>
              <div className="space-y-2.5">
                {visibleProjects.map((project) => (
                  <div
                    key={project.publicId}
                    className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-xs font-bold text-neutral-900 sm:text-sm">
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
                        className="mt-1.5 text-[10px] font-semibold"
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

          {/* Compétences / Langues / Intérêts en mode Classique */}
          {!isSidebar && (
            <>
              {visibleSkills.length > 0 && (
                <section>
                  <h2
                    className="mb-2.5 border-b-2 pb-1 text-xs font-bold uppercase tracking-wider"
                    style={{
                      color: palette.primary,
                      borderColor: palette.soft,
                    }}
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
                        className="mb-2 border-b-2 pb-1 text-xs font-bold uppercase tracking-wider"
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
                        className="mb-2 border-b-2 pb-1 text-xs font-bold uppercase tracking-wider"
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
