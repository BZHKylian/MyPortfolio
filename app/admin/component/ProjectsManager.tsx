"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { PROJECT_BLOCK_REGISTRY } from "@/lib/project-blocks";
import {
  PROJECT_CATEGORIES,
  ProjectItem,
  ProjectState,
  getBlockSearchText,
} from "@/lib/projects";

// Chargement paresseux de la modale d'édition (lourde : 4 onglets + 12 blocs)
const ProjectModal = dynamic(() => import("./projects/ProjectModal"), {
  ssr: false,
});

const STATE_BADGE_CLASSES: Record<ProjectState, string> = {
  Terminé:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  "En cours":
    "border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  Maintenance:
    "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  Archivé: "border-zinc-700/60 bg-zinc-800/50 text-zinc-400",
};

export default function ProjectsManager({
  initialProjects,
  availableSkills,
}: {
  initialProjects: ProjectItem[];
  availableSkills: string[];
}) {
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(
    null
  );
  const [projectToDelete, setProjectToDelete] = useState<ProjectItem | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  // Filtres & recherche
  const [search, setSearch] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState<
    "all" | "published" | "draft"
  >("all");
  const [filterCategories, setFilterCategories] = useState<string[]>([]);

  useEffect(() => {
    if (!projectToDelete) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !deleting) {
        setProjectToDelete(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [projectToDelete, deleting]);

  function toggleFilterCategory(cat: string) {
    setFilterCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function openCreateModal() {
    setEditingProject(null);
    setModalOpen(true);
  }

  function openEditModal(project: ProjectItem) {
    setEditingProject(project);
    setModalOpen(true);
  }

  function handleSaved(saved: ProjectItem, isEdit: boolean) {
    setProjects((prev) => {
      const updated = isEdit
        ? prev.map((item) => (item._id === saved._id ? saved : item))
        : [saved, ...prev];
      return [...updated].sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return (b.createdAt ?? "").localeCompare(a.createdAt ?? "");
      });
    });
    setModalOpen(false);
    setEditingProject(null);
  }

  async function confirmDelete() {
    if (!projectToDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/projects/${projectToDelete._id}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      setProjects((prev) =>
        prev.filter((item) => item._id !== projectToDelete._id)
      );
      setProjectToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  const publishedCount = projects.filter((p) => p.published).length;
  const draftCount = projects.length - publishedCount;
  const featuredCount = projects.filter((p) => p.featured).length;
  const totalBlocksCount = projects.reduce(
    (sum, p) => sum + (p.blocks?.length ?? 0),
    0
  );

  const filteredProjects = projects.filter((project) => {
    if (visibilityFilter === "published" && !project.published) return false;
    if (visibilityFilter === "draft" && project.published) return false;

    const matchesCategory =
      filterCategories.length === 0 ||
      filterCategories.some((cat) => project.categories.includes(cat));

    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      project.title.toLowerCase().includes(q) ||
      project.summary.toLowerCase().includes(q) ||
      project.description.toLowerCase().includes(q) ||
      project.categories.some((c) => c.toLowerCase().includes(q)) ||
      project.technologies.some((t) => t.toLowerCase().includes(q)) ||
      project.context?.organization?.toLowerCase().includes(q) ||
      project.context?.role?.toLowerCase().includes(q) ||
      (project.objectives ?? []).some((o) => o.toLowerCase().includes(q)) ||
      (project.blocks ?? []).some((b) =>
        getBlockSearchText(b).toLowerCase().includes(q)
      ) ||
      project.state.toLowerCase().includes(q) ||
      project.period.toLowerCase().includes(q);

    return matchesCategory && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Statistiques */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 px-5 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Total projets
          </p>
          <p className="mt-1.5 text-2xl font-bold text-white">
            {String(projects.length).padStart(2, "0")}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 px-5 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Publiés / Brouillons
          </p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-400">
            {String(publishedCount).padStart(2, "0")}{" "}
            <span className="text-sm font-medium text-zinc-500">
              / {String(draftCount).padStart(2, "0")}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 px-5 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            En vedette
          </p>
          <p className="mt-1.5 text-2xl font-bold text-indigo-400">
            {String(featuredCount).padStart(2, "0")}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 px-5 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Blocs rédigés
          </p>
          <p className="mt-1.5 text-2xl font-bold text-white">
            {String(totalBlocksCount).padStart(2, "0")}
          </p>
        </div>
      </div>

      {/* Barre de contrôle */}
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/45 p-4 backdrop-blur-md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-sm">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un projet, une techno, un bloc..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/90 px-3.5 py-2 text-sm text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="inline-flex rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-1">
              {(
                [
                  { id: "all", label: "Tous" },
                  { id: "published", label: "Publiés" },
                  { id: "draft", label: "Brouillons" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setVisibilityFilter(opt.id)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                    visibilityFilter === opt.id
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98]"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/15 text-base font-bold leading-none">
              +
            </span>
            Ajouter un projet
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

          {PROJECT_CATEGORIES.map((cat) => {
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
        </div>
      </div>

      {/* Grille des projets */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/25 p-12 text-center">
          <p className="text-sm font-medium text-zinc-300">
            {projects.length === 0
              ? "Aucun projet créé pour le moment"
              : "Aucun projet ne correspond aux filtres"}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {projects.length === 0 ? (
              <>
                Clique sur{" "}
                <span className="font-medium text-indigo-400">
                  + Ajouter un projet
                </span>{" "}
                pour créer ta première étude de cas complète.
              </>
            ) : (
              "Ajuste ta recherche ou tes filtres."
            )}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {filteredProjects.map((project) => {
            const blockIcons = [
              ...new Set(
                (project.blocks ?? []).map(
                  (b) => PROJECT_BLOCK_REGISTRY[b.type].icon
                )
              ),
            ].slice(0, 4);

            return (
              <article
                key={project._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-800/80 bg-gradient-to-b from-zinc-900/70 to-zinc-950/80 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-950/25"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-zinc-800/80 bg-zinc-950">
                  {project.imageUrl ? (
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-900 to-zinc-950 text-zinc-600">
                      <span className="text-3xl">📁</span>
                      <span className="text-[11px] font-medium">
                        Aucune image de couverture
                      </span>
                    </div>
                  )}

                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-md ${
                        project.published
                          ? "border-emerald-500/30 bg-emerald-500/20 text-emerald-300"
                          : "border-zinc-700/70 bg-zinc-900/80 text-zinc-300"
                      }`}
                    >
                      {project.published ? "Publié" : "Brouillon"}
                    </span>
                    {project.featured && (
                      <span className="rounded-full border border-indigo-400/40 bg-indigo-600/80 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                        ★ Vedette
                      </span>
                    )}
                    {project.showOnCv && (
                      <span className="rounded-full border border-sky-400/40 bg-sky-600/80 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                        CV
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-semibold tracking-tight text-white">
                        {project.title}
                      </h3>
                      <span
                        className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-medium ${STATE_BADGE_CLASSES[project.state]}`}
                      >
                        {project.state}
                      </span>
                    </div>

                    {(project.period || project.context?.organization) && (
                      <p className="mt-1 text-[11px] text-zinc-500">
                        {[project.context?.organization, project.period]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    )}

                    {project.categories.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {project.categories.map((cat) => (
                          <span
                            key={cat}
                            className="rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-medium text-indigo-300"
                          >
                            {cat}
                          </span>
                        ))}
                      </div>
                    )}

                    {project.summary || project.description ? (
                      <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-zinc-400">
                        {project.summary || project.description}
                      </p>
                    ) : (
                      <p className="mt-3 text-xs italic text-zinc-600">
                        Aucune description renseignée
                      </p>
                    )}

                    {project.technologies.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {project.technologies.slice(0, 5).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-zinc-300"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.technologies.length > 5 && (
                          <span className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-zinc-500">
                            +{project.technologies.length - 5}
                          </span>
                        )}
                      </div>
                    )}

                    {(project.blocks ?? []).length > 0 && (
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/70 px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                        <span>{blockIcons.join("")}</span>
                        <span>
                          {project.blocks.length} bloc
                          {project.blocks.length > 1 ? "s" : ""}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/70 pt-3">
                    <div className="flex items-center gap-1.5">
                      {project.publicId && (
                        <a
                          href={`${
                            process.env.NODE_ENV === "production"
                              ? "https://kylianhouedec.fr"
                              : "http://localhost:3000"
                          }/projets?id=${encodeURIComponent(project.publicId)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Ouvrir la page publique (ID sécurisé)"
                          className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                        >
                          Voir ↗
                        </a>
                      )}
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg border border-zinc-800 bg-zinc-900/90 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
                        >
                          Dépôt ↗
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-300 transition hover:bg-indigo-500/20"
                        >
                          Démo ↗
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(project)}
                        className="rounded-lg border border-zinc-800 bg-zinc-900/90 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-indigo-500/50 hover:bg-indigo-500/15 hover:text-indigo-200"
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => setProjectToDelete(project)}
                        className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-400 transition hover:border-rose-500/40 hover:bg-rose-500/20"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modale d'édition / création montée proprement */}
      {modalOpen && (
        <ProjectModal
          key={editingProject?._id ?? "new-project"}
          editingProject={editingProject}
          availableSkills={availableSkills}
          onClose={() => {
            setModalOpen(false);
            setEditingProject(null);
          }}
          onSaved={handleSaved}
        />
      )}

      {/* Confirmation suppression */}
      {projectToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => !deleting && setProjectToDelete(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#0d0d12] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-white">
              Supprimer ce projet ?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Le projet{" "}
              <span className="font-medium text-zinc-200">
                « {projectToDelete.title} »
              </span>
              , sa couverture et les images de ses blocs seront définitivement
              supprimés.
            </p>
            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setProjectToDelete(null)}
                disabled={deleting}
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmDelete}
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
