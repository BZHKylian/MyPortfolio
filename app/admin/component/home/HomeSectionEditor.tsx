"use client";

import { ChangeEvent, ReactNode, useState } from "react";
import {
  HomeSection,
  HomeSectionStyle,
  generateHomeId,
} from "@/lib/home-config";
import { StringListEditor } from "../projects/ProjectFormControls";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-[11px] font-medium text-zinc-300">
        {label}
      </label>
      {children}
    </div>
  );
}

const INPUT_CLS =
  "w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none";

function SectionAppearanceEditor({
  style,
  onChange,
}: {
  style: HomeSectionStyle;
  onChange: (next: HomeSectionStyle) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-zinc-800/70 bg-zinc-950/50">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex w-full items-center justify-between px-3 py-2 text-[11px] font-medium text-zinc-400 transition hover:text-zinc-200"
      >
        <span>Apparence de cette section</span>
        <span>{open ? "−" : "+"}</span>
      </button>

      {open && (
        <div className="space-y-3 border-t border-zinc-800/70 p-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Ancre URL (#id pour le menu)">
              <input
                type="text"
                value={style.anchorId}
                onChange={(e) =>
                  onChange({
                    ...style,
                    anchorId: e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-_]/g, ""),
                  })
                }
                placeholder="ex. projets, contact..."
                className={INPUT_CLS}
              />
            </Field>
            <Field label="Alignement du contenu">
              <div className="flex gap-1">
                {(
                  [
                    { id: "inherit", label: "Auto" },
                    { id: "left", label: "Gauche" },
                    { id: "center", label: "Centré" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChange({ ...style, alignment: opt.id })}
                    className={`flex-1 rounded-lg border py-1.5 text-[11px] font-medium transition ${
                      style.alignment === opt.id
                        ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                        : "border-zinc-800 bg-zinc-900 text-zinc-400"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Arrière-plan de bande">
              <div className="grid grid-cols-2 gap-1">
                {(
                  [
                    { id: "none", label: "Aucun" },
                    { id: "subtle", label: "Subtil" },
                    { id: "tinted", label: "Teinté" },
                    { id: "bordered", label: "Bordé" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChange({ ...style, background: opt.id })}
                    className={`rounded-lg border py-1.5 text-[11px] font-medium transition ${
                      style.background === opt.id
                        ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                        : "border-zinc-800 bg-zinc-900 text-zinc-400"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Espacement vertical">
              <div className="grid grid-cols-2 gap-1">
                {(
                  [
                    { id: "inherit", label: "Global" },
                    { id: "compact", label: "Compact" },
                    { id: "normal", label: "Normal" },
                    { id: "spacious", label: "Aéré" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChange({ ...style, padding: opt.id })}
                    className={`rounded-lg border py-1.5 text-[11px] font-medium transition ${
                      style.padding === opt.id
                        ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                        : "border-zinc-800 bg-zinc-900 text-zinc-400"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </Field>
          </div>
        </div>
      )}
    </div>
  );
}

export default function HomeSectionEditor({
  section,
  onChange,
  imagePreviewUrl,
  imagePreviewDarkUrl,
  onSelectImage,
  onClearImage,
}: {
  section: HomeSection;
  onChange: (next: HomeSection) => void;
  imagePreviewUrl?: string;
  imagePreviewDarkUrl?: string;
  onSelectImage: (sectionId: string, file: File | null) => void;
  onClearImage: (sectionId: string) => void;
}) {
  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    onSelectImage(section.id, e.target.files?.[0] ?? null);
  }

  function handleDarkFileChange(e: ChangeEvent<HTMLInputElement>) {
    onSelectImage(`${section.id}_dark`, e.target.files?.[0] ?? null);
  }

  const currentStyle: HomeSectionStyle = section.style ?? {
    anchorId: "",
    padding: "inherit",
    background: "none",
    alignment: "inherit",
  };

  function renderFields(): ReactNode {
    switch (section.type) {
      case "hero":
        return (
          <>
            <Field label="Badge d'accroche (optionnel)">
              <input
                type="text"
                value={section.badge}
                onChange={(e) =>
                  onChange({ ...section, badge: e.target.value })
                }
                placeholder="Ex. Disponible pour un stage / alternance"
                className={INPUT_CLS}
              />
            </Field>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Début du titre">
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) =>
                    onChange({ ...section, title: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Mot / nom en couleur">
                <input
                  type="text"
                  value={section.highlightedWord}
                  onChange={(e) =>
                    onChange({ ...section, highlightedWord: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>

            <Field label="Sous-titre">
              <input
                type="text"
                value={section.subtitle}
                onChange={(e) =>
                  onChange({ ...section, subtitle: e.target.value })
                }
                className={INPUT_CLS}
              />
            </Field>

            <Field label="Description">
              <textarea
                rows={3}
                value={section.description}
                onChange={(e) =>
                  onChange({ ...section, description: e.target.value })
                }
                className={INPUT_CLS}
              />
            </Field>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Bouton principal (libellé)">
                <input
                  type="text"
                  value={section.primaryCta.label}
                  onChange={(e) =>
                    onChange({
                      ...section,
                      primaryCta: {
                        ...section.primaryCta,
                        label: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Bouton principal (URL)">
                <input
                  type="text"
                  value={section.primaryCta.url}
                  onChange={(e) =>
                    onChange({
                      ...section,
                      primaryCta: {
                        ...section.primaryCta,
                        url: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Bouton secondaire (libellé)">
                <input
                  type="text"
                  value={section.secondaryCta.label}
                  onChange={(e) =>
                    onChange({
                      ...section,
                      secondaryCta: {
                        ...section.secondaryCta,
                        label: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Bouton secondaire (URL)">
                <input
                  type="text"
                  value={section.secondaryCta.url}
                  onChange={(e) =>
                    onChange({
                      ...section,
                      secondaryCta: {
                        ...section.secondaryCta,
                        url: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>

            <div className="space-y-2.5 rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3">
              <label className="flex cursor-pointer items-center justify-between gap-2 text-xs text-zinc-200">
                <span>Afficher les liens sociaux</span>
                <input
                  type="checkbox"
                  checked={section.showSocials}
                  onChange={(e) =>
                    onChange({ ...section, showSocials: e.target.checked })
                  }
                  className="h-4 w-4 accent-indigo-600"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-2 text-xs text-zinc-200">
                <span>Afficher le logo (si aucune photo)</span>
                <input
                  type="checkbox"
                  checked={section.showLogo}
                  onChange={(e) =>
                    onChange({ ...section, showLogo: e.target.checked })
                  }
                  className="h-4 w-4 accent-indigo-600"
                />
              </label>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-zinc-400">
                  Forme du visuel :
                </span>
                <div className="flex gap-1.5">
                  {(
                    [
                      { id: "rounded", label: "Carré arrondi" },
                      { id: "circle", label: "Cercle" },
                    ] as const
                  ).map((shape) => (
                    <button
                      key={shape.id}
                      type="button"
                      onClick={() =>
                        onChange({ ...section, imageShape: shape.id })
                      }
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                        section.imageShape === shape.id
                          ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                          : "border-zinc-800 bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      {shape.label}
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
                onChange={handleFileChange}
                className="block w-full cursor-pointer rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-[11px] text-zinc-400 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-500/15 file:px-2.5 file:py-1 file:text-[11px] file:font-medium file:text-indigo-300"
              />

              {(imagePreviewUrl || section.imageUrl) && (
                <div className="flex items-center justify-between gap-3 pt-1">
                  <img
                    src={imagePreviewUrl || section.imageUrl}
                    alt="Aperçu hero clair"
                    loading="lazy"
                    decoding="async"
                    className="h-14 w-14 rounded-xl border border-zinc-800 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => onClearImage(section.id)}
                    className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-400 hover:bg-rose-500/20"
                  >
                    Retirer
                  </button>
                </div>
              )}

              <div className="space-y-1.5 border-t border-zinc-800/70 pt-2">
                <label className="block text-[11px] font-medium text-zinc-400">
                  Variante thème sombre (optionnel — si vide, l&apos;image
                  ci-dessus est utilisée)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
                  onChange={handleDarkFileChange}
                  className="block w-full cursor-pointer rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-[11px] text-zinc-400 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-500/15 file:px-2.5 file:py-1 file:text-[11px] file:font-medium file:text-indigo-300"
                />
                {(imagePreviewDarkUrl || section.imageUrlDark) && (
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <img
                      src={imagePreviewDarkUrl || section.imageUrlDark}
                      alt="Aperçu hero sombre"
                      loading="lazy"
                      decoding="async"
                      className="h-14 w-14 rounded-xl border border-zinc-800 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => onClearImage(`${section.id}_dark`)}
                      className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-400 hover:bg-rose-500/20"
                    >
                      Retirer
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        );

      case "about":
        return (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Titre">
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) =>
                    onChange({ ...section, title: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Sous-titre">
                <input
                  type="text"
                  value={section.subtitle}
                  onChange={(e) =>
                    onChange({ ...section, subtitle: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>

            <Field label="Texte de présentation">
              <textarea
                rows={4}
                value={section.content}
                onChange={(e) =>
                  onChange({ ...section, content: e.target.value })
                }
                className={INPUT_CLS}
              />
            </Field>

            <StringListEditor
              label="Points forts / valeurs"
              items={section.highlights}
              onChange={(highlights) => onChange({ ...section, highlights })}
              placeholder="Ex. Code propre et maintenable..."
              bulletPrefix="check"
            />

            <div className="space-y-2 rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3">
              <label className="block text-[11px] font-medium text-zinc-300">
                Photo / illustration (optionnel)
              </label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
                onChange={handleFileChange}
                className="block w-full cursor-pointer rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-[11px] text-zinc-400 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-500/15 file:px-2.5 file:py-1 file:text-[11px] file:font-medium file:text-indigo-300"
              />
              {(imagePreviewUrl || section.imageUrl) && (
                <div className="flex items-center justify-between gap-3 pt-1">
                  <img
                    src={imagePreviewUrl || section.imageUrl}
                    alt="Aperçu à propos clair"
                    loading="lazy"
                    decoding="async"
                    className="h-14 w-20 rounded-xl border border-zinc-800 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => onClearImage(section.id)}
                    className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-400 hover:bg-rose-500/20"
                  >
                    Retirer
                  </button>
                </div>
              )}

              <div className="space-y-1.5 border-t border-zinc-800/70 pt-2">
                <label className="block text-[11px] font-medium text-zinc-400">
                  Variante thème sombre (optionnel)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
                  onChange={handleDarkFileChange}
                  className="block w-full cursor-pointer rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-[11px] text-zinc-400 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-500/15 file:px-2.5 file:py-1 file:text-[11px] file:font-medium file:text-indigo-300"
                />
                {(imagePreviewDarkUrl || section.imageUrlDark) && (
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <img
                      src={imagePreviewDarkUrl || section.imageUrlDark}
                      alt="Aperçu à propos sombre"
                      loading="lazy"
                      decoding="async"
                      className="h-14 w-20 rounded-xl border border-zinc-800 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => onClearImage(`${section.id}_dark`)}
                      className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-400 hover:bg-rose-500/20"
                    >
                      Retirer
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        );

      case "stats":
        return (
          <>
            <Field label="Titre de section (optionnel)">
              <input
                type="text"
                value={section.title}
                onChange={(e) =>
                  onChange({ ...section, title: e.target.value })
                }
                placeholder="Ex. En quelques chiffres"
                className={INPUT_CLS}
              />
            </Field>
            <div className="space-y-2">
              {section.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[1fr_1.5fr_auto] gap-2"
                >
                  <input
                    type="text"
                    value={item.value}
                    onChange={(e) => {
                      const next = [...section.items];
                      next[idx] = { ...item, value: e.target.value };
                      onChange({ ...section, items: next });
                    }}
                    placeholder="Ex. 12+"
                    className={INPUT_CLS}
                  />
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => {
                      const next = [...section.items];
                      next[idx] = { ...item, label: e.target.value };
                      onChange({ ...section, items: next });
                    }}
                    placeholder="Ex. Projets livrés"
                    className={INPUT_CLS}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...section,
                        items: section.items.filter((s) => s.id !== item.id),
                      })
                    }
                    className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-2.5 text-xs text-rose-400"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...section,
                    items: [
                      ...section.items,
                      { id: generateHomeId(), value: "", label: "" },
                    ],
                  })
                }
                className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-[11px] font-medium text-zinc-200 hover:border-indigo-500/40"
              >
                + Ajouter un chiffre
              </button>
            </div>
          </>
        );

      case "featured_projects":
        return (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Titre">
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) =>
                    onChange({ ...section, title: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Sous-titre">
                <input
                  type="text"
                  value={section.subtitle}
                  onChange={(e) =>
                    onChange({ ...section, subtitle: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Nombre max">
                <input
                  type="number"
                  min={1}
                  max={9}
                  value={section.maxItems}
                  onChange={(e) =>
                    onChange({
                      ...section,
                      maxItems: Math.min(
                        9,
                        Math.max(1, Number(e.target.value) || 1)
                      ),
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Colonnes (bureau)">
                <div className="flex gap-1.5">
                  {([2, 3] as const).map((cols) => (
                    <button
                      key={cols}
                      type="button"
                      onClick={() => onChange({ ...section, columns: cols })}
                      className={`flex-1 rounded-xl border py-2 text-xs font-medium ${
                        section.columns === cols
                          ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                          : "border-zinc-800 bg-zinc-950 text-zinc-400"
                      }`}
                    >
                      {cols}
                    </button>
                  ))}
                </div>
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-[11px] text-zinc-200">
                <span>Vedettes seules</span>
                <input
                  type="checkbox"
                  checked={section.onlyFeatured}
                  onChange={(e) =>
                    onChange({ ...section, onlyFeatured: e.target.checked })
                  }
                  className="h-3.5 w-3.5 accent-indigo-600"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-[11px] text-zinc-200">
                <span>Couverture</span>
                <input
                  type="checkbox"
                  checked={section.showImage}
                  onChange={(e) =>
                    onChange({ ...section, showImage: e.target.checked })
                  }
                  className="h-3.5 w-3.5 accent-indigo-600"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-[11px] text-zinc-200">
                <span>Technos</span>
                <input
                  type="checkbox"
                  checked={section.showTech}
                  onChange={(e) =>
                    onChange({ ...section, showTech: e.target.checked })
                  }
                  className="h-3.5 w-3.5 accent-indigo-600"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Bouton d'en-tête (libellé)">
                <input
                  type="text"
                  value={section.ctaLabel}
                  onChange={(e) =>
                    onChange({ ...section, ctaLabel: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Bouton d'en-tête (URL)">
                <input
                  type="text"
                  value={section.ctaUrl}
                  onChange={(e) =>
                    onChange({ ...section, ctaUrl: e.target.value })
                  }
                  placeholder="/projets"
                  className={INPUT_CLS}
                />
              </Field>
            </div>
          </>
        );

      case "skills_showcase":
        return (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Titre">
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) =>
                    onChange({ ...section, title: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Sous-titre">
                <input
                  type="text"
                  value={section.subtitle}
                  onChange={(e) =>
                    onChange({ ...section, subtitle: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>

            <Field label="Style d'affichage">
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "grid", label: "Grille" },
                    { id: "chips", label: "Badges" },
                    { id: "list", label: "Liste" },
                  ] as const
                ).map((layout) => (
                  <button
                    key={layout.id}
                    type="button"
                    onClick={() => onChange({ ...section, layout: layout.id })}
                    className={`rounded-xl border py-2 text-xs font-medium transition ${
                      section.layout === layout.id
                        ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                        : "border-zinc-800 bg-zinc-950 text-zinc-400"
                    }`}
                  >
                    {layout.label}
                  </button>
                ))}
              </div>
            </Field>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Field label="Max">
                <input
                  type="number"
                  min={4}
                  max={40}
                  value={section.maxItems}
                  onChange={(e) =>
                    onChange({
                      ...section,
                      maxItems: Math.min(
                        40,
                        Math.max(4, Number(e.target.value) || 4)
                      ),
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <label className="mt-4 flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-[11px] text-zinc-200">
                <span>Niveau</span>
                <input
                  type="checkbox"
                  checked={section.showLevel}
                  onChange={(e) =>
                    onChange({ ...section, showLevel: e.target.checked })
                  }
                  className="h-3.5 w-3.5 accent-indigo-600"
                />
              </label>
              <label className="mt-4 flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-[11px] text-zinc-200">
                <span>Par catégorie</span>
                <input
                  type="checkbox"
                  checked={section.groupByCategory}
                  onChange={(e) =>
                    onChange({
                      ...section,
                      groupByCategory: e.target.checked,
                    })
                  }
                  className="h-3.5 w-3.5 accent-indigo-600"
                />
              </label>
            </div>
          </>
        );

      case "custom_cards":
        return (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Titre">
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) =>
                    onChange({ ...section, title: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Sous-titre">
                <input
                  type="text"
                  value={section.subtitle}
                  onChange={(e) =>
                    onChange({ ...section, subtitle: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-zinc-400">Colonnes :</span>
              {([2, 3] as const).map((cols) => (
                <button
                  key={cols}
                  type="button"
                  onClick={() => onChange({ ...section, columns: cols })}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                    section.columns === cols
                      ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                      : "border-zinc-800 bg-zinc-950 text-zinc-400"
                  }`}
                >
                  {cols} colonnes
                </button>
              ))}
            </div>
            <div className="space-y-2.5">
              {section.cards.map((card, idx) => (
                <div
                  key={card.id}
                  className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3"
                >
                  <div className="grid grid-cols-[4rem_1fr_auto] gap-2">
                    <input
                      type="text"
                      value={card.icon}
                      onChange={(e) => {
                        const next = [...section.cards];
                        next[idx] = { ...card, icon: e.target.value };
                        onChange({ ...section, cards: next });
                      }}
                      className={`${INPUT_CLS} text-center`}
                    />
                    <input
                      type="text"
                      value={card.title}
                      onChange={(e) => {
                        const next = [...section.cards];
                        next[idx] = { ...card, title: e.target.value };
                        onChange({ ...section, cards: next });
                      }}
                      placeholder="Titre"
                      className={INPUT_CLS}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...section,
                          cards: section.cards.filter((c) => c.id !== card.id),
                        })
                      }
                      className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-2.5 text-xs text-rose-400"
                    >
                      ×
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={card.description}
                    onChange={(e) => {
                      const next = [...section.cards];
                      next[idx] = { ...card, description: e.target.value };
                      onChange({ ...section, cards: next });
                    }}
                    placeholder="Description..."
                    className={INPUT_CLS}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...section,
                    cards: [
                      ...section.cards,
                      {
                        id: generateHomeId(),
                        icon: "",
                        title: "",
                        description: "",
                      },
                    ],
                  })
                }
                className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-[11px] font-medium text-zinc-200 hover:border-indigo-500/40"
              >
                + Ajouter une carte
              </button>
            </div>
          </>
        );

      case "timeline":
        return (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Titre">
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) =>
                    onChange({ ...section, title: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Sous-titre">
                <input
                  type="text"
                  value={section.subtitle}
                  onChange={(e) =>
                    onChange({ ...section, subtitle: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>
            <Field label="Orientation de la frise (bureau)">
              <div className="flex gap-1.5">
                {(
                  [
                    { id: "horizontal", label: "Horizontale (scroll)" },
                    { id: "vertical", label: "Verticale (liste)" },
                  ] as const
                ).map((mode) => {
                  const active = (section.layout ?? "horizontal") === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onChange({ ...section, layout: mode.id })}
                      className={`flex-1 rounded-xl border py-2 text-[11px] font-medium transition ${
                        active
                          ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-950 dark:text-indigo-200"
                          : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700"
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </Field>
            <div className="space-y-2.5">
              {section.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3"
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[7.5rem_1fr_auto]">
                    <input
                      type="text"
                      value={item.period}
                      onChange={(e) => {
                        const next = [...section.items];
                        next[idx] = { ...item, period: e.target.value };
                        onChange({ ...section, items: next });
                      }}
                      placeholder="2025 – 2026"
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const next = [...section.items];
                        next[idx] = { ...item, title: e.target.value };
                        onChange({ ...section, items: next });
                      }}
                      placeholder="Poste / Formation"
                      className={INPUT_CLS}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...section,
                          items: section.items.filter((t) => t.id !== item.id),
                        })
                      }
                      className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-400"
                    >
                      ×
                    </button>
                  </div>
                  <input
                    type="text"
                    value={item.organization}
                    onChange={(e) => {
                      const next = [...section.items];
                      next[idx] = { ...item, organization: e.target.value };
                      onChange({ ...section, items: next });
                    }}
                    placeholder="Entreprise / École / Projet"
                    className={INPUT_CLS}
                  />
                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) => {
                      const next = [...section.items];
                      next[idx] = { ...item, description: e.target.value };
                      onChange({ ...section, items: next });
                    }}
                    placeholder="Description..."
                    className={INPUT_CLS}
                  />
                  <div className="space-y-1 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[10px] font-semibold text-emerald-300">
                        Texte affiché sur le CV (optionnel)
                      </label>
                      <span className="font-mono text-[10px] text-zinc-500">
                        {(item.cvDescription ?? "").length}/600
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      maxLength={600}
                      value={item.cvDescription ?? ""}
                      onChange={(e) => {
                        const next = [...section.items];
                        next[idx] = { ...item, cvDescription: e.target.value };
                        onChange({ ...section, items: next });
                      }}
                      placeholder="Texte court pour /cv (si vide, la description ci-dessus est utilisée)."
                      className={INPUT_CLS}
                    />
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...section,
                    items: [
                      ...section.items,
                      {
                        id: generateHomeId(),
                        period: "",
                        title: "",
                        organization: "",
                        description: "",
                        cvDescription: "",
                      },
                    ],
                  })
                }
                className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-[11px] font-medium text-zinc-200 hover:border-indigo-500/40"
              >
                + Ajouter une étape
              </button>
            </div>
          </>
        );

      case "quote":
        return (
          <>
            <Field label="Citation / Devise">
              <textarea
                rows={3}
                value={section.quote}
                onChange={(e) =>
                  onChange({ ...section, quote: e.target.value })
                }
                className={INPUT_CLS}
              />
            </Field>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Auteur">
                <input
                  type="text"
                  value={section.author}
                  onChange={(e) =>
                    onChange({ ...section, author: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Rôle / Sous-titre">
                <input
                  type="text"
                  value={section.role}
                  onChange={(e) =>
                    onChange({ ...section, role: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>
          </>
        );

      case "links_grid":
        return (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Titre">
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) =>
                    onChange({ ...section, title: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Sous-titre">
                <input
                  type="text"
                  value={section.subtitle}
                  onChange={(e) =>
                    onChange({ ...section, subtitle: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-zinc-400">Colonnes :</span>
              {([2, 3] as const).map((cols) => (
                <button
                  key={cols}
                  type="button"
                  onClick={() => onChange({ ...section, columns: cols })}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                    section.columns === cols
                      ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                      : "border-zinc-800 bg-zinc-950 text-zinc-400"
                  }`}
                >
                  {cols} colonnes
                </button>
              ))}
            </div>
            <div className="space-y-2.5">
              {section.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3"
                >
                  <div className="grid grid-cols-[4rem_1fr_auto] gap-2">
                    <input
                      type="text"
                      value={item.icon}
                      onChange={(e) => {
                        const next = [...section.items];
                        next[idx] = { ...item, icon: e.target.value };
                        onChange({ ...section, items: next });
                      }}
                      className={`${INPUT_CLS} text-center`}
                    />
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const next = [...section.items];
                        next[idx] = { ...item, title: e.target.value };
                        onChange({ ...section, items: next });
                      }}
                      placeholder="Nom (ex. GitHub)"
                      className={INPUT_CLS}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...section,
                          items: section.items.filter((l) => l.id !== item.id),
                        })
                      }
                      className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-2.5 text-xs text-rose-400"
                    >
                      ×
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={item.subtitle}
                      onChange={(e) => {
                        const next = [...section.items];
                        next[idx] = { ...item, subtitle: e.target.value };
                        onChange({ ...section, items: next });
                      }}
                      placeholder="Description courte..."
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      value={item.url}
                      onChange={(e) => {
                        const next = [...section.items];
                        next[idx] = { ...item, url: e.target.value };
                        onChange({ ...section, items: next });
                      }}
                      placeholder="https://... ou mailto:..."
                      className={INPUT_CLS}
                    />
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...section,
                    items: [
                      ...section.items,
                      {
                        id: generateHomeId(),
                        icon: "",
                        title: "",
                        subtitle: "",
                        url: "",
                      },
                    ],
                  })
                }
                className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-[11px] font-medium text-zinc-200 hover:border-indigo-500/40"
              >
                + Ajouter un lien
              </button>
            </div>
          </>
        );

      case "faq":
        return (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Titre">
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) =>
                    onChange({ ...section, title: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Sous-titre">
                <input
                  type="text"
                  value={section.subtitle}
                  onChange={(e) =>
                    onChange({ ...section, subtitle: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>
            <datalist id={`faq-cats-${section.id}`}>
              {[
                ...new Set(
                  section.items
                    .map((f) => f.category?.trim() || "")
                    .filter(Boolean)
                ),
              ].map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
            <div className="space-y-2.5">
              {section.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3"
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[10rem_1fr_auto]">
                    <input
                      type="text"
                      list={`faq-cats-${section.id}`}
                      value={item.category ?? ""}
                      onChange={(e) => {
                        const next = [...section.items];
                        next[idx] = { ...item, category: e.target.value };
                        onChange({ ...section, items: next });
                      }}
                      placeholder="Catégorie (ex. Général)"
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      value={item.question}
                      onChange={(e) => {
                        const next = [...section.items];
                        next[idx] = { ...item, question: e.target.value };
                        onChange({ ...section, items: next });
                      }}
                      placeholder="Question..."
                      className={INPUT_CLS}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...section,
                          items: section.items.filter((f) => f.id !== item.id),
                        })
                      }
                      className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-2.5 text-xs text-rose-400"
                    >
                      ×
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={item.answer}
                    onChange={(e) => {
                      const next = [...section.items];
                      next[idx] = { ...item, answer: e.target.value };
                      onChange({ ...section, items: next });
                    }}
                    placeholder="Réponse..."
                    className={INPUT_CLS}
                  />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={item.ctaLabel ?? ""}
                      onChange={(e) => {
                        const next = [...section.items];
                        next[idx] = { ...item, ctaLabel: e.target.value };
                        onChange({ ...section, items: next });
                      }}
                      placeholder="Bouton (optionnel, ex. Voir mes projets)"
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      value={item.ctaUrl ?? ""}
                      onChange={(e) => {
                        const next = [...section.items];
                        next[idx] = { ...item, ctaUrl: e.target.value };
                        onChange({ ...section, items: next });
                      }}
                      placeholder="Lien (ex. /projets, /contact, https://...)"
                      className={INPUT_CLS}
                    />
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-[11px] font-medium text-zinc-300">
                    <input
                      type="checkbox"
                      checked={Boolean(item.featured)}
                      onChange={(e) => {
                        const next = [...section.items];
                        next[idx] = { ...item, featured: e.target.checked };
                        onChange({ ...section, items: next });
                      }}
                      className="h-3.5 w-3.5 accent-indigo-600"
                    />
                    <span>Mettre en avant sur la page d&apos;accueil</span>
                  </label>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...section,
                    items: [
                      ...section.items,
                      { id: generateHomeId(), question: "", answer: "" },
                    ],
                  })
                }
                className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-[11px] font-medium text-zinc-200 hover:border-indigo-500/40"
              >
                + Ajouter une question
              </button>
            </div>
          </>
        );

      case "cta":
        return (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Badge">
                <input
                  type="text"
                  value={section.badge}
                  onChange={(e) =>
                    onChange({ ...section, badge: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Titre">
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) =>
                    onChange({ ...section, title: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>
            <Field label="Description">
              <textarea
                rows={2}
                value={section.description}
                onChange={(e) =>
                  onChange({ ...section, description: e.target.value })
                }
                className={INPUT_CLS}
              />
            </Field>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Bouton principal (libellé)">
                <input
                  type="text"
                  value={section.primaryCta.label}
                  onChange={(e) =>
                    onChange({
                      ...section,
                      primaryCta: {
                        ...section.primaryCta,
                        label: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Bouton principal (URL)">
                <input
                  type="text"
                  value={section.primaryCta.url}
                  onChange={(e) =>
                    onChange({
                      ...section,
                      primaryCta: {
                        ...section.primaryCta,
                        url: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Bouton secondaire (libellé)">
                <input
                  type="text"
                  value={section.secondaryCta.label}
                  onChange={(e) =>
                    onChange({
                      ...section,
                      secondaryCta: {
                        ...section.secondaryCta,
                        label: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Bouton secondaire (URL)">
                <input
                  type="text"
                  value={section.secondaryCta.url}
                  onChange={(e) =>
                    onChange({
                      ...section,
                      secondaryCta: {
                        ...section.secondaryCta,
                        url: e.target.value,
                      },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>
          </>
        );
    }
  }

  return (
    <div className="space-y-3 border-t border-zinc-800/80 p-3.5 sm:p-4">
      {renderFields()}
      <SectionAppearanceEditor
        style={currentStyle}
        onChange={(style) => onChange({ ...section, style })}
      />
    </div>
  );
}
