"use client";

import { ChangeEvent, useState } from "react";
import {
  CALLOUT_VARIANTS,
  CODE_LANGUAGES,
  PROJECT_BLOCK_GROUPS,
  PROJECT_BLOCK_REGISTRY,
  PROJECT_BLOCK_TEMPLATES,
  PROJECT_BLOCK_TYPES,
  ProjectBlock,
  ProjectBlockType,
  createEmptyBlock,
  generateBlockId,
} from "@/lib/project-blocks";
import { CustomSelect, StringListEditor } from "./ProjectFormControls";

function BlockFields({
  block,
  onChange,
  blockPreviewUrl,
  onSelectBlockFile,
  onClearBlockImage,
}: {
  block: ProjectBlock;
  onChange: (next: ProjectBlock) => void;
  blockPreviewUrl?: string;
  onSelectBlockFile: (blockId: string, file: File | null) => void;
  onClearBlockImage: (blockId: string) => void;
}) {
  const meta = PROJECT_BLOCK_REGISTRY[block.type];

  function handleBlockFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    onSelectBlockFile(block.id, selected);
  }

  return (
    <div className="space-y-3 border-t border-zinc-800/80 p-4">
      {/* Titre / Question commun à tous les blocs */}
      <div>
        <label className="mb-1.5 block text-[11px] font-medium text-zinc-300">
          {block.type === "faq" ? "Question *" : "Titre de la section *"}
        </label>
        <input
          type="text"
          maxLength={200}
          value={block.title}
          onChange={(e) => onChange({ ...block, title: e.target.value })}
          placeholder={meta.placeholderTitle}
          className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-sm text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {/* Champs spécifiques par type de bloc */}
      {block.type === "callout" && (
        <div>
          <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
            Style d&apos;encadré
          </label>
          <div className="flex flex-wrap gap-1.5">
            {CALLOUT_VARIANTS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => onChange({ ...block, variant: v.id })}
                className={`rounded-lg border px-3 py-1 text-[11px] font-medium transition ${
                  block.variant === v.id
                    ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200"
                    : "border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {block.type === "decision" && (
        <div className="space-y-3 rounded-xl border border-violet-500/20 bg-zinc-950/50 p-3.5">
          <div>
            <label className="mb-1.5 block text-[11px] font-medium text-zinc-300">
              Option retenue
            </label>
            <input
              type="text"
              value={block.chosen}
              onChange={(e) => onChange({ ...block, chosen: e.target.value })}
              placeholder="Ex. MongoDB (driver natif), Next.js App Router..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <StringListEditor
            label="Alternatives écartées"
            items={block.alternatives}
            onChange={(alternatives) => onChange({ ...block, alternatives })}
            placeholder="Ex. PostgreSQL, Firebase, REST Express..."
            bulletPrefix="dot"
          />

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <StringListEditor
              label="Avantages (+)"
              items={block.pros}
              onChange={(pros) => onChange({ ...block, pros })}
              placeholder="Ex. Schéma flexible pour les blocs..."
              bulletPrefix="plus"
              accentClass="border-emerald-500/20 bg-emerald-500/5 text-zinc-200"
            />
            <StringListEditor
              label="Limites / Compromis (−)"
              items={block.cons}
              onChange={(cons) => onChange({ ...block, cons })}
              placeholder="Ex. Pas de jointures SQL natives..."
              bulletPrefix="minus"
              accentClass="border-rose-500/20 bg-rose-500/5 text-zinc-200"
            />
          </div>
        </div>
      )}

      {block.type === "challenge" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[11px] font-medium text-amber-700 dark:text-amber-300">
              Problème / Blocage rencontré
            </label>
            <textarea
              rows={4}
              value={block.problem}
              onChange={(e) => onChange({ ...block, problem: e.target.value })}
              placeholder="Symptômes, cause identifiée, contraintes..."
              className="w-full rounded-xl border border-amber-500/25 bg-zinc-950 px-3 py-2 text-xs leading-relaxed text-white placeholder-zinc-500 transition focus:border-amber-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              Solution mise en place
            </label>
            <textarea
              rows={4}
              value={block.solution}
              onChange={(e) => onChange({ ...block, solution: e.target.value })}
              placeholder="Comment tu as corrigé ou contourné le problème..."
              className="w-full rounded-xl border border-emerald-500/25 bg-zinc-950 px-3 py-2 text-xs leading-relaxed text-white placeholder-zinc-500 transition focus:border-emerald-400 focus:outline-none"
            />
          </div>
        </div>
      )}

      {block.type === "implementation" && (
        <StringListEditor
          label="Étapes de mise en œuvre (optionnel)"
          items={block.steps}
          onChange={(steps) => onChange({ ...block, steps })}
          placeholder="Ex. Créer le modèle TypeScript et les validateurs..."
          emptyHint="Ajoute des étapes numérotées pour guider le lecteur pas à pas."
          bulletPrefix="number"
        />
      )}

      {block.type === "architecture" && (
        <div className="space-y-2.5 rounded-xl border border-cyan-500/20 bg-zinc-950/50 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-[11px] font-medium text-zinc-300">
              Briques / Services clés
            </label>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...block,
                  components: [
                    ...block.components,
                    { id: generateBlockId(), name: "", role: "" },
                  ],
                })
              }
              className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-cyan-700 transition hover:border-cyan-500/40 dark:text-cyan-300"
            >
              + Ajouter une brique
            </button>
          </div>

          {block.components.length === 0 ? (
            <p className="text-[11px] italic text-zinc-500">
              Ex. « Frontend Next.js », « API REST », « MongoDB », « Reverse proxy
              Nginx »...
            </p>
          ) : (
            <div className="space-y-2">
              {block.components.map((comp, idx) => (
                <div
                  key={comp.id}
                  className="grid grid-cols-1 gap-2 rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 sm:grid-cols-[1fr_2fr_auto]"
                >
                  <input
                    type="text"
                    value={comp.name}
                    onChange={(e) => {
                      const next = [...block.components];
                      next[idx] = { ...comp, name: e.target.value };
                      onChange({ ...block, components: next });
                    }}
                    placeholder="Nom (ex. MongoDB)"
                    className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={comp.role}
                    onChange={(e) => {
                      const next = [...block.components];
                      next[idx] = { ...comp, role: e.target.value };
                      onChange({ ...block, components: next });
                    }}
                    placeholder="Rôle / responsabilité..."
                    className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...block,
                        components: block.components.filter(
                          (c) => c.id !== comp.id
                        ),
                      })
                    }
                    aria-label="Retirer cette brique"
                    className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-2 py-1 text-xs text-rose-400 transition hover:bg-rose-500/20"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {block.type === "code" && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                Langage
              </label>
              <CustomSelect
                value={block.language}
                onChange={(language) => onChange({ ...block, language })}
                options={CODE_LANGUAGES}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                Fichier (optionnel)
              </label>
              <input
                type="text"
                value={block.filename}
                onChange={(e) =>
                  onChange({ ...block, filename: e.target.value })
                }
                placeholder="Ex. app/api/projects/route.ts"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 font-mono text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-medium text-zinc-300">
              Code *
            </label>
            <textarea
              rows={7}
              maxLength={15000}
              spellCheck={false}
              value={block.code}
              onChange={(e) => onChange({ ...block, code: e.target.value })}
              placeholder="// Colle ou écris ton extrait de code ici..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-zinc-100 placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>
      )}

      {block.type === "checklist" && (
        <StringListEditor
          label="Éléments de la liste"
          items={block.items}
          onChange={(items) => onChange({ ...block, items })}
          placeholder="Ex. Vérification de session serveur sur chaque route..."
          emptyHint="Idéal pour les fonctionnalités clés, mesures de sécurité ou tests."
          bulletPrefix="check"
          accentClass="border-teal-500/20 bg-teal-500/5 text-zinc-200"
        />
      )}

      {block.type === "comparison" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
            <input
              type="text"
              value={block.leftLabel}
              onChange={(e) =>
                onChange({ ...block, leftLabel: e.target.value })
              }
              placeholder="Label gauche (ex. Avant)"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900/70 px-2.5 py-1.5 text-xs font-semibold text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
            />
            <textarea
              rows={4}
              value={block.leftContent}
              onChange={(e) =>
                onChange({ ...block, leftContent: e.target.value })
              }
              placeholder="Approche initiale, limites ou métriques avant..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-2 text-xs leading-relaxed text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="space-y-2 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3">
            <input
              type="text"
              value={block.rightLabel}
              onChange={(e) =>
                onChange({ ...block, rightLabel: e.target.value })
              }
              placeholder="Label droite (ex. Après)"
              className="w-full rounded-lg border border-emerald-500/30 bg-zinc-900/70 px-2.5 py-1.5 text-xs font-semibold text-white placeholder-zinc-500 focus:border-emerald-400 focus:outline-none"
            />
            <textarea
              rows={4}
              value={block.rightContent}
              onChange={(e) =>
                onChange({ ...block, rightContent: e.target.value })
              }
              placeholder="Approche finale, gains ou métriques après..."
              className="w-full rounded-lg border border-emerald-500/25 bg-zinc-950 px-2.5 py-2 text-xs leading-relaxed text-white placeholder-zinc-500 focus:border-emerald-400 focus:outline-none"
            />
          </div>
        </div>
      )}

      {block.type === "image" && (
        <div className="space-y-3 rounded-xl border border-pink-500/20 bg-zinc-950/50 p-3.5">
          <div>
            <label className="mb-1.5 block text-[11px] font-medium text-zinc-300">
              Importer un visuel (PNG, JPG, WebP, AVIF, SVG — max 5 Mo) *
            </label>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
              onChange={handleBlockFileChange}
              className="block w-full cursor-pointer rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-400 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-500/15 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-indigo-300 hover:file:bg-indigo-500/25"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
              Ou URL externe (https://...)
            </label>
            <input
              type="url"
              value={block.imageUrl.startsWith("/") ? "" : block.imageUrl}
              onChange={(e) =>
                onChange({ ...block, imageUrl: e.target.value })
              }
              placeholder="https://..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {(blockPreviewUrl || block.imageUrl) && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-2.5">
              <img
                src={blockPreviewUrl || block.imageUrl}
                alt={block.alt || block.title || "Aperçu"}
                loading="lazy"
                decoding="async"
                className="h-20 w-36 rounded-lg border border-zinc-800 bg-zinc-900 object-cover"
              />
              <button
                type="button"
                onClick={() => onClearBlockImage(block.id)}
                className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-400 transition hover:bg-rose-500/20"
              >
                Retirer
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={block.caption}
              onChange={(e) => onChange({ ...block, caption: e.target.value })}
              placeholder="Légende affichée sous l'image..."
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="text"
              value={block.alt}
              onChange={(e) => onChange({ ...block, alt: e.target.value })}
              placeholder="Texte alternatif (accessibilité)..."
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>
      )}

      {block.type === "retrospective" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <StringListEditor
            label="Ce qui a bien fonctionné"
            items={block.workedWell}
            onChange={(workedWell) => onChange({ ...block, workedWell })}
            placeholder="Ex. Architecture modulaire claire..."
            bulletPrefix="check"
            accentClass="border-emerald-500/20 bg-emerald-500/5 text-zinc-200"
          />
          <StringListEditor
            label="Ce que je ferais différemment"
            items={block.improvements}
            onChange={(improvements) => onChange({ ...block, improvements })}
            placeholder="Ex. Ajouter des tests E2E dès le début..."
            bulletPrefix="dot"
            accentClass="border-amber-500/20 bg-amber-500/5 text-zinc-200"
          />
        </div>
      )}

      {block.type === "cta" && (
        <div className="space-y-3 rounded-xl border border-indigo-500/25 bg-indigo-500/5 p-3.5">
          <div>
            <label className="mb-1.5 block text-[11px] font-medium text-zinc-300">
              Badge (optionnel)
            </label>
            <input
              type="text"
              maxLength={60}
              value={block.badge}
              onChange={(e) => onChange({ ...block, badge: e.target.value })}
              placeholder="Ex. Échangeons, Open source..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-300">
                Bouton principal (libellé)
              </label>
              <input
                type="text"
                maxLength={50}
                value={block.primaryLabel}
                onChange={(e) =>
                  onChange({ ...block, primaryLabel: e.target.value })
                }
                placeholder="Ex. Me contacter"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-300">
                Bouton principal (URL / #ancre)
              </label>
              <input
                type="text"
                value={block.primaryUrl}
                onChange={(e) =>
                  onChange({ ...block, primaryUrl: e.target.value })
                }
                placeholder="/#contact ou mailto:..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                Bouton secondaire (optionnel)
              </label>
              <input
                type="text"
                maxLength={50}
                value={block.secondaryLabel}
                onChange={(e) =>
                  onChange({ ...block, secondaryLabel: e.target.value })
                }
                placeholder="Ex. Voir le code"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                Bouton secondaire (URL)
              </label>
              <input
                type="text"
                value={block.secondaryUrl}
                onChange={(e) =>
                  onChange({ ...block, secondaryUrl: e.target.value })
                }
                placeholder="https://github.com/..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* Texte principal / explication */}
      <div>
        <label className="mb-1.5 block text-[11px] font-medium text-zinc-300">
          {block.type === "faq"
            ? "Réponse *"
            : block.type === "code"
              ? "Explication du code"
              : block.type === "image"
                ? "Analyse / commentaire"
                : "Contenu / explication détaillée"}
        </label>
        <textarea
          rows={block.type === "faq" || block.type === "text" ? 4 : 3}
          maxLength={12000}
          value={block.content}
          onChange={(e) => onChange({ ...block, content: e.target.value })}
          placeholder={meta.placeholderContent}
          className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm leading-relaxed text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none"
        />
      </div>
    </div>
  );
}

export default function ProjectBlockEditor({
  blocks,
  onChangeBlocks,
  blockPreviewUrls,
  onSelectBlockFile,
  onClearBlockImage,
  expandedIds,
  onToggleExpanded,
  onExpandIds,
}: {
  blocks: ProjectBlock[];
  onChangeBlocks: (next: ProjectBlock[]) => void;
  blockPreviewUrls: Record<string, string>;
  onSelectBlockFile: (blockId: string, file: File | null) => void;
  onClearBlockImage: (blockId: string) => void;
  expandedIds: string[];
  onToggleExpanded: (id: string) => void;
  onExpandIds: (ids: string[]) => void;
}) {
  const [activeGroup, setActiveGroup] = useState<string>("all");

  function addBlock(type: ProjectBlockType) {
    const block = createEmptyBlock(type);
    onChangeBlocks([...blocks, block]);
    onExpandIds([block.id]);
  }

  function applyTemplate(types: readonly ProjectBlockType[]) {
    const created = types.map((t) => createEmptyBlock(t));
    onChangeBlocks([...blocks, ...created]);
    if (created[0]) {
      onExpandIds([created[0].id]);
    }
  }

  function updateBlock(updated: ProjectBlock) {
    onChangeBlocks(blocks.map((b) => (b.id === updated.id ? updated : b)));
  }

  function duplicateBlock(index: number) {
    const source = blocks[index];
    const cloned: ProjectBlock = {
      ...structuredClone(source),
      id: generateBlockId(),
    };
    const next = [...blocks];
    next.splice(index + 1, 0, cloned);
    onChangeBlocks(next);
    onExpandIds([cloned.id]);
  }

  function removeBlock(id: string) {
    onChangeBlocks(blocks.filter((b) => b.id !== id));
    onClearBlockImage(id);
  }

  function moveBlock(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChangeBlocks(next);
  }

  const paletteTypes = PROJECT_BLOCK_TYPES.filter((type) => {
    if (activeGroup === "all") return true;
    return PROJECT_BLOCK_REGISTRY[type].group === activeGroup;
  });

  return (
    <div className="space-y-4">
      {/* Palette d'ajout de blocs & modèles */}
      <div className="space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-white">
              Construire l&apos;étude de cas par blocs
            </p>
            <p className="text-[11px] text-zinc-400">
              Combine librement explications, choix techniques, code, schémas,
              comparatifs et questions FAQ.
            </p>
          </div>
          {blocks.length > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onExpandIds(blocks.map((b) => b.id))}
                className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[10px] font-medium text-zinc-300 transition hover:text-white"
              >
                Tout déplier
              </button>
              <button
                type="button"
                onClick={() => onExpandIds([])}
                className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[10px] font-medium text-zinc-300 transition hover:text-white"
              >
                Tout replier
              </button>
            </div>
          )}
        </div>

        {/* Modèles rapides */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-800/70 pt-3">
          <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Modèles :
          </span>
          {PROJECT_BLOCK_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => applyTemplate(tpl.types)}
              title={tpl.description}
              className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-700 transition hover:bg-indigo-500/20 dark:text-indigo-300"
            >
              ⚡ {tpl.label}
            </button>
          ))}
        </div>

        {/* Filtre de groupes */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveGroup("all")}
            className={`rounded-lg px-2.5 py-1 text-[10px] font-medium transition ${
              activeGroup === "all"
                ? "bg-indigo-600 text-white"
                : "border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Tous ({PROJECT_BLOCK_TYPES.length})
          </button>
          {PROJECT_BLOCK_GROUPS.map((grp) => (
            <button
              key={grp.id}
              type="button"
              onClick={() => setActiveGroup(grp.id)}
              className={`rounded-lg px-2.5 py-1 text-[10px] font-medium transition ${
                activeGroup === grp.id
                  ? "bg-indigo-600 text-white"
                  : "border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {grp.label}
            </button>
          ))}
        </div>

        {/* Boutons d'ajout */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {paletteTypes.map((type) => {
            const meta = PROJECT_BLOCK_REGISTRY[type];
            return (
              <button
                key={type}
                type="button"
                onClick={() => addBlock(type)}
                className="flex items-start gap-2.5 rounded-xl border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-left transition hover:border-indigo-500/50 hover:bg-indigo-500/10"
              >
                <span className="mt-0.5 text-sm leading-none">{meta.icon}</span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-medium text-white">
                    + {meta.label}
                  </span>
                  <span className="block truncate text-[10px] text-zinc-500">
                    {meta.shortDesc}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pile de blocs */}
      {blocks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/20 p-10 text-center">
          <p className="text-sm font-medium text-zinc-300">
            Aucun bloc ajouté pour le moment
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Clique sur un bloc ci-dessus ou démarre avec{" "}
            <span className="font-medium text-indigo-400">
              ⚡ Étude de cas complète
            </span>
            .
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {blocks.map((block, idx) => {
            const meta = PROJECT_BLOCK_REGISTRY[block.type];
            const isExpanded = expandedIds.includes(block.id);

            return (
              <div
                key={block.id}
                className="rounded-xl border border-zinc-800 bg-zinc-950/70 transition hover:border-zinc-700"
              >
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleExpanded(block.id)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-[11px] font-semibold text-zinc-400">
                      {idx + 1}
                    </span>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium ${meta.badgeClass}`}
                    >
                      <span>{meta.icon}</span>
                      <span>{meta.label}</span>
                    </span>
                    <span className="truncate text-xs font-medium text-white">
                      {block.title.trim() || "Sans titre..."}
                    </span>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, -1)}
                      disabled={idx === 0}
                      title="Monter"
                      aria-label="Monter le bloc"
                      className="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-35"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, 1)}
                      disabled={idx === blocks.length - 1}
                      title="Descendre"
                      aria-label="Descendre le bloc"
                      className="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-35"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateBlock(idx)}
                      title="Dupliquer ce bloc"
                      aria-label="Dupliquer ce bloc"
                      className="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-300 transition hover:bg-zinc-800"
                    >
                      ⧉
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleExpanded(block.id)}
                      title={isExpanded ? "Replier" : "Déplier"}
                      aria-label={
                        isExpanded ? "Replier le bloc" : "Déplier le bloc"
                      }
                      className="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-300 transition hover:bg-zinc-800"
                    >
                      {isExpanded ? "−" : "+"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBlock(block.id)}
                      title="Supprimer ce bloc"
                      aria-label="Supprimer ce bloc"
                      className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-2 py-1 text-[11px] text-rose-400 transition hover:bg-rose-500/20"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <BlockFields
                    block={block}
                    onChange={updateBlock}
                    blockPreviewUrl={blockPreviewUrls[block.id]}
                    onSelectBlockFile={onSelectBlockFile}
                    onClearBlockImage={onClearBlockImage}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
