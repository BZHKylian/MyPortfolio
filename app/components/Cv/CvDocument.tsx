import {
  CV_ACCENT_HEX,
  CvResolvedData,
  resolveCvFooterLinks,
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
    socials,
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
  const { linkedinUrl, githubUrl } = resolveCvFooterLinks(config, socials);
  const siteUrl = config.website?.trim() || data.websiteFallback || "";
  const hasFooter =
    config.showFooterLinks &&
    Boolean(config.footerText || siteUrl || linkedinUrl || githubUrl);
  const formatDisplayUrl = (url: string) =>
    url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");

  const visibleExp = config.autoIncludeExperience ? experiences : [];
  const visibleEdu = config.autoIncludeEducation ? educations : [];
  const visibleProjects = config.autoIncludeProjects
    ? projects.slice(0, config.maxProjects)
    : [];
  const visibleSkills = config.autoIncludeSkills
    ? skills.slice(0, config.maxSkills)
    : [];

  // Regroupement des compétences par catégorie (première catégorie renseignée)
  const groupedSkills = new Map<string, typeof visibleSkills>();
  for (const skill of visibleSkills) {
    const cat = skill.categories[0]?.trim() || "Autres";
    const list = groupedSkills.get(cat) ?? [];
    list.push(skill);
    groupedSkills.set(cat, list);
  }

  const quickInfoItems = config.showQuickInfo
    ? [
        config.phone ? { label: "Tél.", value: config.phone } : null,
        config.age ? { label: "Âge", value: config.age } : null,
        config.location ? { label: "Zone", value: config.location } : null,
        config.mobility ? { label: "Mobilité", value: config.mobility } : null,
      ].filter((item): item is { label: string; value: string } => item !== null)
    : [];

  const visibleSoftSkills = config.showSoftSkills ? config.softSkills : [];
  const visiblePractice = config.showPractice ? config.practiceItems : [];
  const visibleOtherExp = config.showOtherExperiences
    ? config.otherExperiences.filter(
        (item) =>
          item.visible &&
          (item.title || item.organization || item.description)
      )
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
          <aside className="space-y-4 border-b border-neutral-200 bg-neutral-50 p-5 md:border-b-0 md:border-r print:space-y-3.5 print:border-b-0 print:border-r print:p-5">
            {quickInfoItems.length > 0 && (
              <section>
                <h2
                  className="mb-2 text-[10.5px] font-bold uppercase tracking-wider"
                  style={{ color: palette.primary }}
                >
                  Informations
                </h2>
                <dl className="space-y-1 text-[11px]">
                  {quickInfoItems.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-baseline gap-1.5"
                    >
                      <dt className="shrink-0 font-semibold text-neutral-500">
                        {item.label}
                      </dt>
                      <dd className="min-w-0 text-neutral-800">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {visibleSkills.length > 0 && (
              <section>
                <h2
                  className="mb-2 text-[10.5px] font-bold uppercase tracking-wider"
                  style={{ color: palette.primary }}
                >
                  Compétences
                </h2>
                {config.groupSkillsByCategory && groupedSkills.size > 1 ? (
                  <div className="space-y-2.5">
                    {[...groupedSkills.entries()].map(([category, list]) => (
                      <div key={category}>
                        <p className="mb-1 text-[9.5px] font-semibold uppercase tracking-wide text-neutral-500">
                          {category}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {list.map((skill) => (
                            <span
                              key={skill._id}
                              className="rounded px-1.5 py-0.5 text-[9.5px] font-semibold"
                              style={{
                                backgroundColor: palette.soft,
                                color: palette.text,
                              }}
                            >
                              {skill.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {visibleSkills.map((skill) => (
                      <span
                        key={skill._id}
                        className="rounded-md px-2 py-0.5 text-[9.5px] font-semibold"
                        style={{
                          backgroundColor: palette.soft,
                          color: palette.text,
                        }}
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                )}
              </section>
            )}

            {visibleSoftSkills.length > 0 && (
              <section>
                <h2
                  className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wider"
                  style={{ color: palette.primary }}
                >
                  Soft Skills
                </h2>
                <div className="flex flex-wrap gap-1">
                  {visibleSoftSkills.map((item, i) => (
                    <span
                      key={i}
                      className="rounded border border-neutral-200 bg-white px-2 py-0.5 text-[9.5px] font-medium text-neutral-700"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {visiblePractice.length > 0 && (
              <section>
                <h2
                  className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wider"
                  style={{ color: palette.primary }}
                >
                  {config.practiceTitle || "Pratique & Veille"}
                </h2>
                <ul className="space-y-1 text-[10.5px] leading-snug text-neutral-700">
                  {visiblePractice.map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span
                        className="mt-1.5 h-1 w-1 shrink-0 rounded-full"
                        style={{ backgroundColor: palette.primary }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {config.languages.length > 0 && (
              <section>
                <h2
                  className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wider"
                  style={{ color: palette.primary }}
                >
                  Langues
                </h2>
                <ul className="space-y-1 text-[11px]">
                  {config.languages.map((lang) => (
                    <li key={lang.id}>
                      <span className="font-semibold text-neutral-900">
                        {lang.name}
                      </span>
                      {lang.level && (
                        <span className="block text-[10px] text-neutral-500">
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
                  className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wider"
                  style={{ color: palette.primary }}
                >
                  Centres d&apos;intérêt
                </h2>
                <ul className="space-y-0.5 text-[10.5px] text-neutral-700">
                  {config.interests.map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span
                        className="mt-1.5 h-1 w-1 shrink-0 rounded-full"
                        style={{ backgroundColor: palette.primary }}
                      />
                      <span>{item}</span>
                    </li>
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
                    {(item.cvDescription?.trim() || item.description) && (
                      <p className="mt-1 text-[11px] leading-relaxed text-neutral-600">
                        {item.cvDescription?.trim() || item.description}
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
                    {(item.cvDescription?.trim() || item.description) && (
                      <p className="mt-1 text-[11px] leading-relaxed text-neutral-600">
                        {item.cvDescription?.trim() || item.description}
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

          {/* Autres expériences (hors informatique, version compacte) */}
          {visibleOtherExp.length > 0 && (
            <section className="break-inside-avoid">
              <h2
                className="mb-2 border-b pb-0.5 text-[10px] font-bold uppercase tracking-wider"
                style={{ color: palette.primary, borderColor: palette.soft }}
              >
                Autres expériences
              </h2>
              <div className="space-y-2">
                {visibleOtherExp.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-neutral-200/80 bg-neutral-50/50 px-3 py-2"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold text-neutral-900">
                          {item.title}
                        </span>
                        {item.organization && (
                          <span
                            className="ml-1.5 text-[10px] font-semibold"
                            style={{ color: palette.primary }}
                          >
                            · {item.organization}
                          </span>
                        )}
                      </div>
                      {item.period && (
                        <span
                          className="shrink-0 text-[9.5px] font-semibold"
                          style={{ color: palette.text }}
                        >
                          {item.period}
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="mt-0.5 text-[10px] leading-snug text-neutral-600">
                        {item.description}
                      </p>
                    )}
                    {item.skills && (
                      <p className="mt-0.5 text-[9.5px] text-neutral-500">
                        <span className="font-semibold text-neutral-700">
                          Acquis :
                        </span>{" "}
                        {item.skills}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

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

      {/* Pied de page discret (liens site, LinkedIn et GitHub cliquables en PDF et lisibles à l'impression) */}
      {hasFooter && (
        <footer className="mt-auto break-inside-avoid border-t border-neutral-200 bg-neutral-50/70 px-6 py-3 sm:px-9 print:bg-white print:py-2.5">
          <div className="space-y-1.5 text-[10px] text-neutral-600">
            {config.footerText && (
              <p className="leading-snug text-neutral-500">
                {config.footerText}
              </p>
            )}

            {(siteUrl || linkedinUrl || githubUrl) && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                {siteUrl && (
                  <a
                    href={siteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 font-medium text-neutral-700 transition hover:text-neutral-950"
                  >
                    <svg
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: palette.primary }}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M2 12h20" />
                      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                    </svg>
                    <span className="underline-offset-2 group-hover:underline">
                      {formatDisplayUrl(siteUrl)}
                    </span>
                  </a>
                )}

                {linkedinUrl && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 font-medium text-neutral-700 transition hover:text-neutral-950"
                  >
                    <svg
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: palette.primary }}
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M8.34 17V10.67H6.22V17H8.34M7.28 9.75A1.24 1.24 0 1 0 7.28 7.27A1.24 1.24 0 0 0 7.28 9.75M17.78 17V13.38C17.78 11.45 16.75 10.54 15.38 10.54C14.27 10.54 13.78 11.15 13.5 11.58V10.67H11.38C11.41 11.27 11.38 17 11.38 17H13.5V13.47C13.5 13.28 13.51 13.09 13.57 12.95C13.73 12.57 14.08 12.18 14.68 12.18C15.46 12.18 15.78 12.78 15.78 13.66V17H17.78Z" />
                    </svg>
                    <span className="underline-offset-2 group-hover:underline">
                      {formatDisplayUrl(linkedinUrl)}
                    </span>
                  </a>
                )}

                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 font-medium text-neutral-700 transition hover:text-neutral-950"
                  >
                    <svg
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: palette.primary }}
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M12 2A10 10 0 0 0 2 12C2 16.42 4.87 20.17 8.84 21.5C9.34 21.58 9.5 21.27 9.5 21V19.31C6.73 19.91 6.14 17.97 6.14 17.97C5.68 16.81 5.03 16.5 5.03 16.5C4.12 15.88 5.1 15.9 5.1 15.9C6.1 15.97 6.63 16.93 6.63 16.93C7.5 18.45 8.97 18 9.54 17.76C9.63 17.11 9.89 16.67 10.17 16.42C7.95 16.17 5.62 15.31 5.62 11.5C5.62 10.39 6 9.5 6.65 8.79C6.55 8.54 6.2 7.5 6.75 6.15C6.75 6.15 7.59 5.88 9.5 7.17C10.29 6.95 11.15 6.84 12 6.84C12.85 6.84 13.71 6.95 14.5 7.17C16.41 5.88 17.25 6.15 17.25 6.15C17.8 7.5 17.45 8.54 17.35 8.79C18 9.5 18.38 10.39 18.38 11.5C18.38 15.32 16.04 16.16 13.81 16.41C14.17 16.72 14.5 17.33 14.5 18.26V21C14.5 21.27 14.66 21.59 15.17 21.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
                    </svg>
                    <span className="underline-offset-2 group-hover:underline">
                      {formatDisplayUrl(githubUrl)}
                    </span>
                  </a>
                )}
              </div>
            )}
          </div>
        </footer>
      )}
    </article>
  );
}
