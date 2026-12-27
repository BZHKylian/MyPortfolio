"use client";

import {
  ChangeEvent,
  FormEvent,
  KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  PROJECT_BLOCK_REGISTRY,
  ProjectBlock,
  generateBlockId,
  isBlockEmpty,
} from "@/lib/project-blocks";
import {
  PROJECT_CATEGORIES,
  PROJECT_STATES,
  ProjectContext,
  ProjectItem,
  ProjectLink,
  ProjectMetric,
  ProjectState,
} from "@/lib/projects";
import {
  CustomSelect,
  MultiCategoryPicker,
  StringListEditor,
} from "./ProjectFormControls";
import ProjectBlockEditor from "./ProjectBlockEditor";
import ProjectPreview from "./ProjectPreview";

type ModalTab = "info" | "context" | "blocks" | "preview";

export default function ProjectModal({
  editingProject,
  availableSkills,
  onClose,
  onSaved,
}: {
  editingProject: ProjectItem | null;
  availableSkills: string[];
  onClose: () => void;
  onSaved: (project: ProjectItem, isEdit: boolean) => void;
}) {
  const [tab, setTab] = useState<ModalTab>("info");
  const [title, setTitle] = useState(editingProject?.title ?? "");
  const [summary, setSummary] = useState(editingProject?.summary ?? "");
  const [description, setDescription] = useState(
    editingProject?.description ?? ""
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    editingProject && editingProject.categories.length > 0
      ? editingProject.categories
      : [PROJECT_CATEGORIES[0]]
  );
  const [technologies, setTechnologies] = useState<string[]>(
    editingProject?.technologies ?? []
  );
  const [techInput, setTechInput] = useState("");
  const [state, setState] = useState<ProjectState>(
    editingProject?.state ?? "Terminé"
  );
  const [period, setPeriod] = useState(editingProject?.period ?? "");
  const [published, setPublished] = useState(editingProject?.published ?? true);
  const [featured, setFeatured] = useState(editingProject?.featured ?? false);
  const [showOnCv, setShowOnCv] = useState(editingProject?.showOnCv ?? false);
  const [cvDescription, setCvDescription] = useState(
    editingProject?.cvDescription ?? ""
  );

  // Contexte, objectifs, chiffres clés, liens & roadmap
  const [context, setContext] = useState<ProjectContext>(
    editingProject?.context ?? {
      role: "",
      organization: "",
      teamSize: "",
      duration: "",
    }
  );
  const [objectives, setObjectives] = useState<string[]>(
    editingProject?.objectives ?? []
  );
  const [highlights, setHighlights] = useState<ProjectMetric[]>(
    editingProject?.highlights ?? []
  );
  const [roadmap, setRoadmap] = useState<string[]>(
    editingProject?.roadmap ?? []
  );
  const [repoUrl, setRepoUrl] = useState(editingProject?.repoUrl ?? "");
  const [liveUrl, setLiveUrl] = useState(editingProject?.liveUrl ?? "");
  const [docsUrl, setDocsUrl] = useState(editingProject?.docsUrl ?? "");
  const [videoUrl, setVideoUrl] = useState(editingProject?.videoUrl ?? "");
  const [extraLinks, setExtraLinks] = useState<ProjectLink[]>(
    editingProject?.extraLinks ?? []
  );

  // Blocs modulaires
  const [blocks, setBlocks] = useState<ProjectBlock[]>(
    editingProject?.blocks ?? []
  );
  const [expandedBlockIds, setExpandedBlockIds] = useState<string[]>(() => {
    const initial = editingProject?.blocks ?? [];
    return initial.length <= 2 ? initial.map((b) => b.id) : [];
  });

  // Fichiers images de couverture (thème clair + variante sombre optionnelle)
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [removeCover, setRemoveCover] = useState(false);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  const [coverDarkFile, setCoverDarkFile] = useState<File | null>(null);
  const [coverDarkPreviewUrl, setCoverDarkPreviewUrl] = useState<string | null>(
    null
  );
  const [removeCoverDark, setRemoveCoverDark] = useState(false);
  const coverDarkInputRef = useRef<HTMLInputElement | null>(null);

  // Fichiers images des blocs (indexés par block.id)
  const [blockFiles, setBlockFiles] = useState<Record<string, File>>({});
  const [blockPreviewUrls, setBlockPreviewUrls] = useState<
    Record<string, string>
  >({});

  const liveCoverUrlRef = useRef<string | null>(null);
  const liveCoverDarkUrlRef = useRef<string | null>(null);
  const liveBlockUrlsRef = useRef<Record<string, string>>({});

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    liveCoverUrlRef.current = coverPreviewUrl;
  }, [coverPreviewUrl]);

  useEffect(() => {
    liveCoverDarkUrlRef.current = coverDarkPreviewUrl;
  }, [coverDarkPreviewUrl]);

  useEffect(() => {
    liveBlockUrlsRef.current = blockPreviewUrls;
  }, [blockPreviewUrls]);

  useEffect(() => {
    return () => {
      if (liveCoverUrlRef.current) URL.revokeObjectURL(liveCoverUrlRef.current);
      if (liveCoverDarkUrlRef.current) {
        URL.revokeObjectURL(liveCoverDarkUrlRef.current);
      }
      for (const url of Object.values(liveBlockUrlsRef.current)) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submitting) {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, submitting]);

  function toggleCategory(cat: string) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function addTechnology(raw: string) {
    const items = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) return;

    setTechnologies((prev) => {
      const existing = new Set(prev.map((t) => t.toLowerCase()));
      const next = [...prev];
      for (const item of items) {
        const key = item.toLowerCase();
        if (!existing.has(key)) {
          existing.add(key);
          next.push(item);
        }
      }
      return next;
    });
  }

  function toggleSkillTech(skillName: string) {
    const key = skillName.toLowerCase();
    setTechnologies((prev) =>
      prev.some((t) => t.toLowerCase() === key)
        ? prev.filter((t) => t.toLowerCase() !== key)
        : [...prev, skillName]
    );
  }

  function handleTechKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTechnology(techInput);
      setTechInput("");
    }
  }

  function handleCoverChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    setFeedback(null);
    if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
    setCoverFile(selected);
    setCoverPreviewUrl(selected ? URL.createObjectURL(selected) : null);
    if (selected) setRemoveCover(false);
  }

  function handleClearCover() {
    if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
    setCoverPreviewUrl(null);
    setCoverFile(null);
    setRemoveCover(true);
    if (coverInputRef.current) coverInputRef.current.value = "";
  }

  function handleCoverDarkChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    setFeedback(null);
    if (coverDarkPreviewUrl) URL.revokeObjectURL(coverDarkPreviewUrl);
    setCoverDarkFile(selected);
    setCoverDarkPreviewUrl(selected ? URL.createObjectURL(selected) : null);
    if (selected) setRemoveCoverDark(false);
  }

  function handleClearCoverDark() {
    if (coverDarkPreviewUrl) URL.revokeObjectURL(coverDarkPreviewUrl);
    setCoverDarkPreviewUrl(null);
    setCoverDarkFile(null);
    setRemoveCoverDark(true);
    if (coverDarkInputRef.current) coverDarkInputRef.current.value = "";
  }

  function handleSelectBlockFile(blockId: string, file: File | null) {
    setBlockPreviewUrls((prev) => {
      if (prev[blockId]) URL.revokeObjectURL(prev[blockId]);
      const next = { ...prev };
      if (file) {
        next[blockId] = URL.createObjectURL(file);
      } else {
        delete next[blockId];
      }
      return next;
    });

    setBlockFiles((prev) => {
      const next = { ...prev };
      if (file) {
        next[blockId] = file;
      } else {
        delete next[blockId];
      }
      return next;
    });
  }

  function handleClearBlockImage(blockId: string) {
    handleSelectBlockFile(blockId, null);
    setBlocks((prev) =>
      prev.map((b) =>
        b.id === blockId && b.type === "image" ? { ...b, imageUrl: "" } : b
      )
    );
  }

  function toggleBlockExpanded(id: string) {
    setExpandedBlockIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function expandIds(ids: string[]) {
    setExpandedBlockIds(ids);
  }

  const activeCoverPreview =
    coverPreviewUrl || (!removeCover ? editingProject?.imageUrl || null : null);
  const activeCoverDarkPreview =
    coverDarkPreviewUrl ||
    (!removeCoverDark ? editingProject?.imageUrlDark || null : null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);

    if (!title.trim()) {
      setTab("info");
      setFeedback("Le titre du projet est obligatoire.");
      return;
    }

    if (selectedCategories.length === 0) {
      setTab("info");
      setFeedback("Sélectionne au moins une catégorie.");
      return;
    }

    // Validation des blocs avant envoi
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      const hasPendingFile = b.type === "image" && Boolean(blockFiles[b.id]);
      if (isBlockEmpty(b) && !hasPendingFile) continue;

      if (!b.title.trim()) {
        setTab("blocks");
        setExpandedBlockIds((prev) =>
          prev.includes(b.id) ? prev : [...prev, b.id]
        );
        setFeedback(
          `Le bloc ${i + 1} (${PROJECT_BLOCK_REGISTRY[b.type].label}) doit avoir un titre ou une question.`
        );
        return;
      }
      if (b.type === "faq" && !b.content.trim()) {
        setTab("blocks");
        setExpandedBlockIds((prev) =>
          prev.includes(b.id) ? prev : [...prev, b.id]
        );
        setFeedback(
          `La question FAQ « ${b.title.trim()} » doit avoir une réponse.`
        );
        return;
      }
      if (b.type === "code" && !b.code.trim()) {
        setTab("blocks");
        setExpandedBlockIds((prev) =>
          prev.includes(b.id) ? prev : [...prev, b.id]
        );
        setFeedback(
          `Le bloc de code « ${b.title.trim()} » doit contenir du code.`
        );
        return;
      }
      if (b.type === "image" && !b.imageUrl.trim() && !hasPendingFile) {
        setTab("blocks");
        setExpandedBlockIds((prev) =>
          prev.includes(b.id) ? prev : [...prev, b.id]
        );
        setFeedback(
          `Le bloc image « ${b.title.trim()} » doit contenir une image.`
        );
        return;
      }
    }

    // Inclure une techno encore saisie dans l'input
    let finalTechnologies = technologies;
    if (techInput.trim()) {
      const extra = techInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const seen = new Set(technologies.map((t) => t.toLowerCase()));
      finalTechnologies = [...technologies];
      for (const item of extra) {
        if (!seen.has(item.toLowerCase())) {
          seen.add(item.toLowerCase());
          finalTechnologies.push(item);
        }
      }
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("summary", summary.trim());
      formData.append("description", description.trim());
      formData.append("categories", JSON.stringify(selectedCategories));
      formData.append("technologies", JSON.stringify(finalTechnologies));
      formData.append("context", JSON.stringify(context));
      formData.append("objectives", JSON.stringify(objectives));
      formData.append("highlights", JSON.stringify(highlights));
      formData.append("roadmap", JSON.stringify(roadmap));
      formData.append("repoUrl", repoUrl.trim());
      formData.append("liveUrl", liveUrl.trim());
      formData.append("docsUrl", docsUrl.trim());
      formData.append("videoUrl", videoUrl.trim());
      formData.append("extraLinks", JSON.stringify(extraLinks));
      formData.append("blocks", JSON.stringify(blocks));
      formData.append("state", state);
      formData.append("period", period.trim());
      formData.append("published", String(published));
      formData.append("featured", String(featured));
      formData.append("showOnCv", String(showOnCv));
      formData.append("cvDescription", cvDescription.trim());

      if (removeCover && !coverFile) {
        formData.append("removeImage", "true");
      }
      if (coverFile) {
        formData.append("image", coverFile);
      }
      if (removeCoverDark && !coverDarkFile) {
        formData.append("removeImageDark", "true");
      }
      if (coverDarkFile) {
        formData.append("imageDark", coverDarkFile);
      }

      const activeBlockIds = new Set(blocks.map((b) => b.id));
      for (const [blockId, file] of Object.entries(blockFiles)) {
        if (activeBlockIds.has(blockId)) {
          formData.append(`blockImage_${blockId}`, file);
        }
      }

      const isEdit = Boolean(editingProject);
      const endpoint = isEdit
        ? `/api/projects/${editingProject!._id}`
        : "/api/projects";
      const res = await fetch(endpoint, {
        method: isEdit ? "PATCH" : "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback(
          data.error ||
            (isEdit
              ? "Erreur lors de la modification."
              : "Erreur lors de la création.")
        );
        return;
      }

      onSaved(data.project as ProjectItem, isEdit);
    } catch {
      setFeedback("Erreur réseau lors de l'envoi.");
    } finally {
      setSubmitting(false);
    }
  }

  const tabs: { id: ModalTab; label: string; count?: number }[] = [
    { id: "info", label: "Informations" },
    {
      id: "context",
      label: "Contexte & Liens",
      count:
        objectives.length + highlights.length + extraLinks.length + roadmap.length ||
        undefined,
    },
    { id: "blocks", label: "Blocs de contenu", count: blocks.length },
    { id: "preview", label: "Aperçu" },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="flex max-h-[93vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#0d0d12] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* En-tête + onglets */}
        <div className="shrink-0 border-b border-zinc-800/80 px-6 pb-4 pt-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-white">
                {editingProject
                  ? `Modifier « ${editingProject.title} »`
                  : "Nouveau projet"}
              </h3>
              <p className="mt-0.5 text-xs text-zinc-400">
                Construis une fiche projet complète : contexte, objectifs,
                blocs techniques, code, schémas, comparatifs et FAQ.
              </p>
            </div>
            <button
              type="button"
              onClick={() => !submitting && onClose()}
              aria-label="Fermer"
              className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                    active
                      ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                      : "border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                  }`}
                >
                  <span>{t.label}</span>
                  {typeof t.count === "number" && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        active
                          ? "bg-indigo-500 text-white"
                          : "bg-zinc-800 text-zinc-300"
                      }`}
                    >
                      {t.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto px-6 py-5">
            {/* TAB 1 : INFORMATIONS */}
            {tab === "info" && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Titre du projet *
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    maxLength={120}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex. Portfolio v2, API de monitoring, App mobile..."
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Catégories (sélection multiple possible) *
                  </label>
                  <MultiCategoryPicker
                    selected={selectedCategories}
                    onToggle={toggleCategory}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Avancement
                    </label>
                    <CustomSelect
                      value={state}
                      onChange={(val) => setState(val as ProjectState)}
                      options={PROJECT_STATES}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Date / Période
                    </label>
                    <input
                      type="text"
                      value={period}
                      onChange={(e) => setPeriod(e.target.value)}
                      placeholder="Ex. 2026, Mars – Juin 2026..."
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Résumé court
                  </label>
                  <input
                    type="text"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Une phrase d'accroche affichée sur la carte du projet..."
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Introduction / présentation générale
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Présentation générale avant les blocs détaillés..."
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Technologies */}
                <div className="space-y-2.5">
                  <label className="block text-xs font-medium text-zinc-300">
                    Technologies utilisées
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={techInput}
                      onChange={(e) => setTechInput(e.target.value)}
                      onKeyDown={handleTechKeyDown}
                      placeholder="Ajoute une techno (Entrée ou virgule)..."
                      className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-sm text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        addTechnology(techInput);
                        setTechInput("");
                      }}
                      className="shrink-0 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-indigo-500/40 hover:bg-indigo-500/15 hover:text-indigo-200"
                    >
                      Ajouter
                    </button>
                  </div>

                  {technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {technologies.map((tech) => (
                        <span
                          key={tech}
                          className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/35 bg-indigo-500/15 px-2.5 py-1 text-xs font-medium text-indigo-200"
                        >
                          {tech}
                          <button
                            type="button"
                            onClick={() =>
                              setTechnologies((prev) =>
                                prev.filter((t) => t !== tech)
                              )
                            }
                            aria-label={`Retirer ${tech}`}
                            className="text-indigo-300 transition hover:text-white"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {availableSkills.length > 0 && (
                    <div className="rounded-xl border border-zinc-800/70 bg-zinc-950/60 p-3">
                      <p className="mb-2 text-[11px] text-zinc-500">
                        Depuis tes compétences enregistrées :
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {availableSkills.map((skillName) => {
                          const selected = technologies.some(
                            (t) => t.toLowerCase() === skillName.toLowerCase()
                          );
                          return (
                            <button
                              key={skillName}
                              type="button"
                              onClick={() => toggleSkillTech(skillName)}
                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                                selected
                                  ? "border-indigo-500/50 bg-indigo-600/20 text-indigo-200"
                                  : "border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                              }`}
                            >
                              {selected ? "✓ " : "+ "}
                              {skillName}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Images de couverture (clair / sombre + fallback logo) */}
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300">
                      Images de couverture (AVIF/WebP auto — max 5 Mo)
                    </label>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      Une seule image suffit si elle passe sur les deux thèmes.
                      Sans image, le logo du portfolio (adapté au thème) est
                      utilisé automatiquement.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {/* Couverture thème clair */}
                    <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
                      <label className="block text-[11px] font-semibold text-zinc-200">
                        Image thème clair
                      </label>
                      <div className="flex h-24 items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-white">
                        {activeCoverPreview ? (
                          <img
                            src={activeCoverPreview}
                            alt="Aperçu couverture clair"
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <img
                            src="/assets/image/logo/logo_light.png"
                            alt="Logo fallback clair"
                            className="h-12 w-12 object-contain opacity-30"
                          />
                        )}
                      </div>
                      <input
                        ref={coverInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
                        onChange={handleCoverChange}
                        className="block w-full cursor-pointer text-[10px] text-zinc-400 file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-500/15 file:px-2.5 file:py-1 file:text-[10px] file:font-medium file:text-indigo-300"
                      />
                      {activeCoverPreview && (
                        <button
                          type="button"
                          onClick={handleClearCover}
                          className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-[10px] font-medium text-rose-400 hover:bg-rose-500/20"
                        >
                          Retirer
                        </button>
                      )}
                    </div>

                    {/* Couverture thème sombre */}
                    <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
                      <label className="block text-[11px] font-semibold text-zinc-200">
                        Image thème sombre
                      </label>
                      <div className="flex h-24 items-center justify-center overflow-hidden rounded-lg border border-zinc-800 bg-[#09090b]">
                        {activeCoverDarkPreview ? (
                          <img
                            src={activeCoverDarkPreview}
                            alt="Aperçu couverture sombre"
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <img
                            src="/assets/image/logo/logo_dark.png"
                            alt="Logo fallback sombre"
                            className="h-12 w-12 object-contain opacity-30"
                          />
                        )}
                      </div>
                      <input
                        ref={coverDarkInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
                        onChange={handleCoverDarkChange}
                        className="block w-full cursor-pointer text-[10px] text-zinc-400 file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-500/15 file:px-2.5 file:py-1 file:text-[10px] file:font-medium file:text-indigo-300"
                      />
                      {activeCoverDarkPreview && (
                        <button
                          type="button"
                          onClick={handleClearCoverDark}
                          className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-[10px] font-medium text-rose-400 hover:bg-rose-500/20"
                        >
                          Retirer
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Options */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-3 transition hover:border-zinc-700">
                    <div>
                      <p className="text-xs font-medium text-zinc-200">
                        Publier sur le site
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Décoché = brouillon
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={published}
                      onChange={(e) => setPublished(e.target.checked)}
                      className="h-4 w-4 accent-indigo-600"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-3 transition hover:border-zinc-700">
                    <div>
                      <p className="text-xs font-medium text-zinc-200">
                        Mettre en vedette
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Affiché en priorité
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="h-4 w-4 accent-indigo-600"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-3 transition hover:border-zinc-700">
                    <div>
                      <p className="text-xs font-medium text-zinc-200">
                        Afficher sur le CV
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Inclus dans /cv
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={showOnCv}
                      onChange={(e) => setShowOnCv(e.target.checked)}
                      className="h-4 w-4 accent-emerald-600"
                    />
                  </label>
                </div>

                {showOnCv && (
                  <div className="space-y-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-semibold text-emerald-300">
                        Texte affiché sur le CV
                      </label>
                      <span className="font-mono text-[10px] text-zinc-500">
                        {cvDescription.length}/600
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      maxLength={600}
                      value={cvDescription}
                      onChange={(e) => setCvDescription(e.target.value)}
                      placeholder="Résumé court adapté au format A4 (si vide, le résumé du projet est utilisé)."
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>
            )}

            {/* TAB 2 : CONTEXTE, OBJECTIFS, CHIFFRES CLÉS, LIENS & ROADMAP */}
            {tab === "context" && (
              <div className="space-y-6">
                {/* Fiche d'identité / Contexte */}
                <section className="space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Contexte du projet
                  </h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                        Ton rôle
                      </label>
                      <input
                        type="text"
                        value={context.role}
                        onChange={(e) =>
                          setContext({ ...context, role: e.target.value })
                        }
                        placeholder="Ex. Développeur Fullstack, Lead dev..."
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                        Cadre / Client / Organisation
                      </label>
                      <input
                        type="text"
                        value={context.organization}
                        onChange={(e) =>
                          setContext({
                            ...context,
                            organization: e.target.value,
                          })
                        }
                        placeholder="Ex. Projet perso, Stage, BTS SIO, Association..."
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                        Équipe
                      </label>
                      <input
                        type="text"
                        value={context.teamSize}
                        onChange={(e) =>
                          setContext({ ...context, teamSize: e.target.value })
                        }
                        placeholder="Ex. Solo, Équipe de 3..."
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                        Durée
                      </label>
                      <input
                        type="text"
                        value={context.duration}
                        onChange={(e) =>
                          setContext({ ...context, duration: e.target.value })
                        }
                        placeholder="Ex. 6 semaines, 2 mois..."
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </section>

                {/* Objectifs */}
                <section className="rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-4">
                  <StringListEditor
                    label="Objectifs du projet"
                    items={objectives}
                    onChange={setObjectives}
                    placeholder="Ex. Réduire le temps de chargement sous 200ms..."
                    emptyHint="Liste les buts initiaux que ce projet devait atteindre."
                    bulletPrefix="check"
                  />
                </section>

                {/* Chiffres clés / métriques */}
                <section className="space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Chiffres clés / Résultats
                    </h4>
                    <button
                      type="button"
                      onClick={() =>
                        setHighlights((prev) => [
                          ...prev,
                          { id: generateBlockId(), label: "", value: "" },
                        ])
                      }
                      className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-indigo-700 transition hover:border-indigo-500/40 dark:text-indigo-300"
                    >
                      + Ajouter un indicateur
                    </button>
                  </div>

                  {highlights.length === 0 ? (
                    <p className="text-[11px] italic text-zinc-500">
                      Ex. « Score Lighthouse » → « 98/100 », « Temps de réponse »
                      → « 65 ms »...
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {highlights.map((kpi, idx) => (
                        <div
                          key={kpi.id}
                          className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.5fr_auto]"
                        >
                          <input
                            type="text"
                            value={kpi.value}
                            onChange={(e) => {
                              const next = [...highlights];
                              next[idx] = { ...kpi, value: e.target.value };
                              setHighlights(next);
                            }}
                            placeholder="Valeur (ex. 98/100)"
                            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs font-semibold text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                          />
                          <input
                            type="text"
                            value={kpi.label}
                            onChange={(e) => {
                              const next = [...highlights];
                              next[idx] = { ...kpi, label: e.target.value };
                              setHighlights(next);
                            }}
                            placeholder="Libellé (ex. Score Lighthouse)"
                            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setHighlights((prev) =>
                                prev.filter((item) => item.id !== kpi.id)
                              )
                            }
                            aria-label="Retirer"
                            className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-2.5 py-2 text-xs text-rose-400 transition hover:bg-rose-500/20"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Liens principaux & ressources */}
                <section className="space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Liens &amp; ressources
                  </h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                        Dépôt (GitHub, GitLab...)
                      </label>
                      <input
                        type="url"
                        value={repoUrl}
                        onChange={(e) => setRepoUrl(e.target.value)}
                        placeholder="https://github.com/..."
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                        Démo / site en ligne
                      </label>
                      <input
                        type="url"
                        value={liveUrl}
                        onChange={(e) => setLiveUrl(e.target.value)}
                        placeholder="https://..."
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                        Documentation / Wiki
                      </label>
                      <input
                        type="url"
                        value={docsUrl}
                        onChange={(e) => setDocsUrl(e.target.value)}
                        placeholder="https://docs..."
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-zinc-300">
                        Vidéo de présentation
                      </label>
                      <input
                        type="url"
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="https://youtube.com/..."
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Liens personnalisés supplémentaires */}
                  <div className="space-y-2 border-t border-zinc-800/70 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-zinc-400">
                        Liens supplémentaires (Figma, article, API...)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExtraLinks((prev) => [
                            ...prev,
                            { id: generateBlockId(), label: "", url: "" },
                          ])
                        }
                        className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition hover:border-indigo-500/40"
                      >
                        + Ajouter un lien
                      </button>
                    </div>
                    {extraLinks.map((lnk, idx) => (
                      <div
                        key={lnk.id}
                        className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_2fr_auto]"
                      >
                        <input
                          type="text"
                          value={lnk.label}
                          onChange={(e) => {
                            const next = [...extraLinks];
                            next[idx] = { ...lnk, label: e.target.value };
                            setExtraLinks(next);
                          }}
                          placeholder="Libellé (ex. Maquette Figma)"
                          className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                        />
                        <input
                          type="url"
                          value={lnk.url}
                          onChange={(e) => {
                            const next = [...extraLinks];
                            next[idx] = { ...lnk, url: e.target.value };
                            setExtraLinks(next);
                          }}
                          placeholder="https://..."
                          className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setExtraLinks((prev) =>
                              prev.filter((item) => item.id !== lnk.id)
                            )
                          }
                          aria-label="Retirer ce lien"
                          className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-2.5 py-2 text-xs text-rose-400 transition hover:bg-rose-500/20"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Roadmap */}
                <section className="rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-4">
                  <StringListEditor
                    label="Prochaines évolutions / Roadmap"
                    items={roadmap}
                    onChange={setRoadmap}
                    placeholder="Ex. Ajouter un mode multilingue FR/EN..."
                    emptyHint="Liste ce que tu prévois d'ajouter ou d'améliorer ensuite."
                    bulletPrefix="dot"
                  />
                </section>
              </div>
            )}

            {/* TAB 3 : BLOCS DE CONTENU */}
            {tab === "blocks" && (
              <ProjectBlockEditor
                blocks={blocks}
                onChangeBlocks={setBlocks}
                blockPreviewUrls={blockPreviewUrls}
                onSelectBlockFile={handleSelectBlockFile}
                onClearBlockImage={handleClearBlockImage}
                expandedIds={expandedBlockIds}
                onToggleExpanded={toggleBlockExpanded}
                onExpandIds={expandIds}
              />
            )}

            {/* TAB 4 : APERÇU COMPLET */}
            {tab === "preview" && (
              <ProjectPreview
                title={title}
                summary={summary}
                description={description}
                categories={selectedCategories}
                technologies={technologies}
                state={state}
                period={period}
                coverPreviewUrl={activeCoverPreview}
                context={context}
                objectives={objectives}
                highlights={highlights}
                roadmap={roadmap}
                repoUrl={repoUrl}
                liveUrl={liveUrl}
                docsUrl={docsUrl}
                videoUrl={videoUrl}
                extraLinks={extraLinks}
                blocks={blocks}
                blockPreviewUrls={blockPreviewUrls}
              />
            )}
          </div>

          {/* Pied fixe */}
          <div className="shrink-0 space-y-3 border-t border-zinc-800/80 px-6 py-4">
            {feedback && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                {feedback}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-[11px]">
                {tab !== "blocks" && (
                  <button
                    type="button"
                    onClick={() => setTab("blocks")}
                    className="text-indigo-400 transition hover:text-indigo-300"
                  >
                    Gérer les blocs ({blocks.length}) →
                  </button>
                )}
                {tab !== "preview" && (
                  <button
                    type="button"
                    onClick={() => setTab("preview")}
                    className="text-zinc-400 transition hover:text-zinc-200"
                  >
                    Aperçu complet
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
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
                    : editingProject
                      ? "Mettre à jour"
                      : "Créer le projet"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
