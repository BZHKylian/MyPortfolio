"use client";

import {
  useState,
  useRef,
  useEffect,
  FormEvent,
  ChangeEvent,
} from "react";
import ThemeImage from "@/app/components/Theme/ThemeImage";

export interface SkillItem {
  _id: string;
  name: string;
  categories: string[];
  level?: string;
  description?: string;
  imageUrl: string;
  imageUrlDark?: string;
}

const CATEGORIES = [
  "Langages",
  "Frontend",
  "Backend",
  "Bases de données",
  "DevOps & Outils",
  "Cybersécurité & Système",
];

const LEVEL_OPTIONS = [
  "Maîtrisé / Production",
  "Avancé",
  "Intermédiaire",
  "Projets & Stage",
  "Notions / Veille",
  "Autre",
];

/* --- Dropdown custom stylisé (remplace le <select> natif) --- */
function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Choisir...",
}: {
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
          open
            ? "border-indigo-500 bg-zinc-950 text-white ring-2 ring-indigo-500/20"
            : "border-zinc-800 bg-zinc-950/90 text-white hover:border-zinc-700"
        }`}
      >
        <span className={value ? "truncate text-white" : "truncate text-zinc-500"}>
          {value || placeholder}
        </span>
        <svg
          className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
            open ? "rotate-180 text-indigo-400" : ""
          }`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-zinc-800 bg-[#111117] p-1.5 shadow-2xl shadow-black/70">
          {options.map((opt) => {
            const isSelected = opt === value;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                  isSelected
                    ? "bg-indigo-600/20 text-indigo-300"
                    : "text-zinc-300 hover:bg-zinc-800/80 hover:text-white"
                }`}
              >
                <span>{opt}</span>
                {isSelected && (
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* --- Sélecteur multiple de catégories stylisé --- */
function MultiCategoryPicker({
  selected,
  onToggle,
}: {
  selected: string[];
  onToggle: (cat: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map((cat) => {
        const active = selected.includes(cat);
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onToggle(cat)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              active
                ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200 shadow-sm shadow-indigo-600/20"
                : "border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
            }`}
          >
            <span
              className={`flex h-3.5 w-3.5 items-center justify-center rounded border text-[10px] transition ${
                active
                  ? "border-indigo-400 bg-indigo-500 text-white"
                  : "border-zinc-700 bg-transparent"
              }`}
            >
              {active ? "✓" : ""}
            </span>
            {cat}
          </button>
        );
      })}
    </div>
  );
}

export default function SkillsManager({
  initialSkills,
}: {
  initialSkills: SkillItem[];
}) {
  const [skills, setSkills] = useState<SkillItem[]>(initialSkills);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillItem | null>(null);
  const [skillToDelete, setSkillToDelete] = useState<SkillItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Filtres & recherche (sélection multiple de catégories)
  const [search, setSearch] = useState("");
  const [filterCategories, setFilterCategories] = useState<string[]>([]);

  // États du formulaire (ajout & édition)
  const [name, setName] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    CATEGORIES[0],
  ]);
  const [levelPreset, setLevelPreset] = useState(LEVEL_OPTIONS[0]);
  const [customLevel, setCustomLevel] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [removeLightImage, setRemoveLightImage] = useState(false);
  const [darkFile, setDarkFile] = useState<File | null>(null);
  const [darkPreviewUrl, setDarkPreviewUrl] = useState<string | null>(null);
  const [removeDarkImage, setRemoveDarkImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const darkFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (darkPreviewUrl) URL.revokeObjectURL(darkPreviewUrl);
    };
  }, [previewUrl, darkPreviewUrl]);

  useEffect(() => {
    if (!isModalOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeModal();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  function toggleFilterCategory(cat: string) {
    setFilterCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function toggleFormCategory(cat: string) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function getResolvedLevel() {
    if (levelPreset === "Autre") {
      return customLevel.trim();
    }
    return levelPreset;
  }

  function resetForm() {
    setEditingSkill(null);
    setName("");
    setSelectedCategories([CATEGORIES[0]]);
    setLevelPreset(LEVEL_OPTIONS[0]);
    setCustomLevel("");
    setDescription("");
    setFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setRemoveLightImage(false);
    setDarkFile(null);
    if (darkPreviewUrl) URL.revokeObjectURL(darkPreviewUrl);
    setDarkPreviewUrl(null);
    setRemoveDarkImage(false);
    setFeedback(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (darkFileInputRef.current) {
      darkFileInputRef.current.value = "";
    }
  }

  function openCreateModal() {
    resetForm();
    setIsModalOpen(true);
  }

  function openEditModal(skill: SkillItem) {
    resetForm();
    setEditingSkill(skill);
    setName(skill.name);
    setSelectedCategories(
      skill.categories && skill.categories.length > 0
        ? skill.categories
        : [CATEGORIES[0]]
    );

    const currentLevel = skill.level ?? "";
    if (!currentLevel) {
      setLevelPreset(LEVEL_OPTIONS[0]);
      setCustomLevel("");
    } else if (LEVEL_OPTIONS.slice(0, -1).includes(currentLevel)) {
      setLevelPreset(currentLevel);
      setCustomLevel("");
    } else {
      setLevelPreset("Autre");
      setCustomLevel(currentLevel);
    }

    setDescription(skill.description ?? "");
    setIsModalOpen(true);
  }

  function closeModal() {
    if (submitting) return;
    resetForm();
    setIsModalOpen(false);
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    setFeedback(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setPreviewUrl(selected ? URL.createObjectURL(selected) : null);
    if (selected) setRemoveLightImage(false);
  }

  function handleDarkFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    setFeedback(null);
    if (darkPreviewUrl) URL.revokeObjectURL(darkPreviewUrl);
    setDarkFile(selected);
    setDarkPreviewUrl(selected ? URL.createObjectURL(selected) : null);
    if (selected) setRemoveDarkImage(false);
  }

  function clearLightImage() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setRemoveLightImage(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function clearDarkImage() {
    if (darkPreviewUrl) URL.revokeObjectURL(darkPreviewUrl);
    setDarkFile(null);
    setDarkPreviewUrl(null);
    setRemoveDarkImage(true);
    if (darkFileInputRef.current) darkFileInputRef.current.value = "";
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);

    if (selectedCategories.length === 0) {
      setFeedback({
        type: "error",
        message: "Sélectionne au moins une catégorie.",
      });
      return;
    }

    const finalLevel = getResolvedLevel();
    if (levelPreset === "Autre" && !finalLevel) {
      setFeedback({
        type: "error",
        message: "Précise ton niveau ou contexte personnalisé.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("categories", JSON.stringify(selectedCategories));
      formData.append("level", finalLevel);
      formData.append("description", description);
      if (file) {
        formData.append("image", file);
      } else if (removeLightImage) {
        formData.append("removeImage", "true");
      }
      if (darkFile) {
        formData.append("imageDark", darkFile);
      } else if (removeDarkImage) {
        formData.append("removeImageDark", "true");
      }

      const isEdit = Boolean(editingSkill);
      const endpoint = isEdit
        ? `/api/skills/${editingSkill!._id}`
        : "/api/skills";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message:
            data.error ||
            (isEdit
              ? "Erreur lors de la modification."
              : "Erreur lors de l'ajout."),
        });
        return;
      }

      if (isEdit) {
        setSkills((prev) =>
          prev.map((item) =>
            item._id === data.skill._id ? data.skill : item
          )
        );
      } else {
        setSkills((prev) => [data.skill, ...prev]);
      }

      resetForm();
      setIsModalOpen(false);
    } catch {
      setFeedback({
        type: "error",
        message: "Erreur réseau lors de l'envoi.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmDeleteSkill() {
    if (!skillToDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/skills/${skillToDelete._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setDeleteError(data.error || "Erreur lors de la suppression.");
        return;
      }
      setSkills((prev) =>
        prev.filter((item) => item._id !== skillToDelete._id)
      );
      setSkillToDelete(null);
    } catch {
      setDeleteError("Erreur réseau lors de la suppression.");
    } finally {
      setDeleting(false);
    }
  }

  const filteredSkills = skills.filter((skill) => {
    const skillCats = skill.categories ?? [];
    const matchesCategory =
      filterCategories.length === 0 ||
      filterCategories.some((cat) => skillCats.includes(cat));

    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      skill.name.toLowerCase().includes(q) ||
      skillCats.some((c) => c.toLowerCase().includes(q)) ||
      (skill.level ?? "").toLowerCase().includes(q) ||
      (skill.description ?? "").toLowerCase().includes(q);

    return matchesCategory && matchesQuery;
  });

  const activePreview =
    previewUrl || (removeLightImage ? null : editingSkill?.imageUrl || null);
  const activeDarkPreview =
    darkPreviewUrl ||
    (removeDarkImage ? null : editingSkill?.imageUrlDark || null);

  return (
    <div className="space-y-6">
      {/* Barre de contrôle : recherche + filtre multi-catégories + bouton + */}
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/45 p-4 backdrop-blur-md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher une techno, un contexte..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950/90 px-3.5 py-2 text-sm text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98]"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/15 text-base font-bold leading-none">
              +
            </span>
            Ajouter une techno
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-800/70 pt-3">
          <button
            type="button"
            onClick={() => setFilterCategories([])}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
              filterCategories.length === 0
                ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                : "border border-zinc-800/80 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
            }`}
          >
            Toutes
          </button>

          {CATEGORIES.map((cat) => {
            const active = filterCategories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggleFilterCategory(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border border-indigo-400/50 bg-indigo-600/25 text-indigo-200 shadow-sm shadow-indigo-600/20"
                    : "border border-zinc-800/80 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                }`}
              >
                {cat}
              </button>
            );
          })}

          {filterCategories.length > 0 && (
            <span className="ml-2 text-[11px] text-zinc-500">
              {filterCategories.length} sélectionnée(s)
            </span>
          )}
        </div>
      </div>

      {/* Grille de cartes */}
      {filteredSkills.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/25 p-12 text-center">
          <p className="text-sm font-medium text-zinc-300">
            Aucune compétence correspondante
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Ajuste tes filtres ou clique sur{" "}
            <span className="font-medium text-indigo-400">
              + Ajouter une techno
            </span>
            .
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {filteredSkills.map((skill) => (
            <article
              key={skill._id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800/80 bg-gradient-to-b from-zinc-900/70 to-zinc-950/80 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-950/25"
            >
              <div className="pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-indigo-500/0 blur-2xl transition duration-300 group-hover:bg-indigo-500/15" />

              <div className="relative">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-zinc-800/90 bg-zinc-950 p-2.5 shadow-inner transition group-hover:border-indigo-500/30">
                    <ThemeImage
                      src={skill.imageUrl}
                      darkSrc={skill.imageUrlDark}
                      alt={skill.name}
                      fallbackToLogo
                      className="h-full w-full object-contain"
                      logoClassName="object-contain opacity-45"
                    />
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(skill)}
                      className="rounded-lg border border-zinc-800 bg-zinc-900/90 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-indigo-500/50 hover:bg-indigo-500/15 hover:text-indigo-200"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError(null);
                        setSkillToDelete(skill);
                      }}
                      className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-400 transition hover:border-rose-500/40 hover:bg-rose-500/20"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold tracking-tight text-white">
                    {skill.name}
                  </h3>
                  {(!skill.imageUrl || (skill.categories ?? []).length === 0) && (
                    <span className="rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300">
                      À compléter
                    </span>
                  )}
                  {skill.level && (
                    <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                      {skill.level}
                    </span>
                  )}
                </div>

                {(skill.categories ?? []).length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {(skill.categories ?? []).map((cat) => (
                      <span
                        key={cat}
                        className="rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-medium text-indigo-300"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                )}

                {skill.description ? (
                  <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-zinc-400">
                    {skill.description}
                  </p>
                ) : (
                  <p className="mt-3 text-xs italic text-zinc-600">
                    Aucune description renseignée
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Popup / Modale d'ajout et d'édition */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-800 bg-[#0d0d12] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {editingSkill
                    ? `Modifier « ${editingSkill.name} »`
                    : "Nouvelle compétence"}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Fermer"
                className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Nom de la technologie *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex. Next.js, TypeScript, Docker, C#..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Catégories (sélection multiple possible) *
                </label>
                <MultiCategoryPicker
                  selected={selectedCategories}
                  onToggle={toggleFormCategory}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Niveau / Contexte
                </label>
                <CustomSelect
                  value={levelPreset}
                  onChange={setLevelPreset}
                  options={LEVEL_OPTIONS}
                />
              </div>

              {levelPreset === "Autre" && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-indigo-300">
                    Préciser le niveau ou contexte *
                  </label>
                  <input
                    type="text"
                    value={customLevel}
                    onChange={(e) => setCustomLevel(e.target.value)}
                    placeholder="Ex. Stage 14 semaines, LabNum, Home-lab..."
                    className="w-full rounded-xl border border-indigo-500/40 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ce que tu réalises avec cette technologie..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="space-y-3">
                <p className="text-[11px] leading-relaxed text-zinc-400">
                  Une seule image suffit si elle passe sur les deux thèmes. Si
                  aucune image n&apos;est ajoutée, le logo du portfolio (adapté
                  au thème) est utilisé automatiquement sans duplication.
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Image thème clair */}
                  <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
                    <label className="block text-[11px] font-semibold text-zinc-200">
                      Image thème clair
                    </label>
                    <div className="flex h-20 items-center justify-center rounded-lg border border-neutral-200 bg-white p-2">
                      {activePreview ? (
                        <img
                          src={activePreview}
                          alt="Aperçu thème clair"
                          decoding="async"
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <img
                          src="/assets/image/logo/logo_light.png"
                          alt="Logo fallback clair"
                          className="h-10 w-10 object-contain opacity-30"
                        />
                      )}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
                      onChange={handleFileChange}
                      className="block w-full cursor-pointer text-[10px] text-zinc-400 file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-500/15 file:px-2.5 file:py-1 file:text-[10px] file:font-medium file:text-indigo-300"
                    />
                    {activePreview && (
                      <button
                        type="button"
                        onClick={clearLightImage}
                        className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-[10px] font-medium text-rose-400 hover:bg-rose-500/20"
                      >
                        Retirer
                      </button>
                    )}
                  </div>

                  {/* Image thème sombre */}
                  <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
                    <label className="block text-[11px] font-semibold text-zinc-200">
                      Image thème sombre
                    </label>
                    <div className="flex h-20 items-center justify-center rounded-lg border border-zinc-800 bg-[#09090b] p-2">
                      {activeDarkPreview ? (
                        <img
                          src={activeDarkPreview}
                          alt="Aperçu thème sombre"
                          decoding="async"
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <img
                          src="/assets/image/logo/logo_dark.png"
                          alt="Logo fallback sombre"
                          className="h-10 w-10 object-contain opacity-30"
                        />
                      )}
                    </div>
                    <input
                      ref={darkFileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
                      onChange={handleDarkFileChange}
                      className="block w-full cursor-pointer text-[10px] text-zinc-400 file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-500/15 file:px-2.5 file:py-1 file:text-[10px] file:font-medium file:text-indigo-300"
                    />
                    {activeDarkPreview && (
                      <button
                        type="button"
                        onClick={clearDarkImage}
                        className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-[10px] font-medium text-rose-400 hover:bg-rose-500/20"
                      >
                        Retirer
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {feedback && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                    feedback.type === "success"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : "border-rose-500/30 bg-rose-500/10 text-rose-300"
                  }`}
                >
                  {feedback.message}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-medium text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting
                    ? "Enregistrement..."
                    : editingSkill
                      ? "Mettre à jour"
                      : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modale de confirmation de suppression */}
      {skillToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => !deleting && setSkillToDelete(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#0d0d12] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-white">
              Supprimer cette compétence ?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              La compétence{" "}
              <span className="font-medium text-zinc-200">
                « {skillToDelete.name} »
              </span>{" "}
              et son image sur le serveur seront définitivement supprimées.
            </p>
            {deleteError && (
              <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {deleteError}
              </div>
            )}
            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSkillToDelete(null)}
                disabled={deleting}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmDeleteSkill}
                disabled={deleting}
                className="rounded-xl border border-rose-500/30 bg-rose-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-rose-500 disabled:opacity-50"
              >
                {deleting ? "Suppression..." : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}