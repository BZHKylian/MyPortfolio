"use client";

import { useMemo, useState } from "react";

export type AdminMessageStatus = "unread" | "read" | "archived";

export interface AdminMessageItem {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: AdminMessageStatus;
  emailSent: boolean;
  createdAt: string;
}

function formatDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(d);
}

function formatShortDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
  }).format(d);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function MessagesManager({
  initialMessages,
}: {
  initialMessages: AdminMessageItem[];
}) {
  const [messages, setMessages] = useState<AdminMessageItem[]>(initialMessages);
  const [filter, setFilter] = useState<"all" | AdminMessageStatus>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialMessages[0]?._id ?? null
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const counts = useMemo(() => {
    let unread = 0;
    let read = 0;
    let archived = 0;
    for (const m of messages) {
      if (m.status === "unread") unread++;
      else if (m.status === "read") read++;
      else archived++;
    }
    return { total: messages.length, unread, read, archived };
  }, [messages]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      const matchesStatus = filter === "all" || m.status === filter;
      const matchesQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [messages, filter, search]);

  const selected = useMemo(
    () =>
      filtered.find((m) => m._id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId]
  );

  async function updateStatus(id: string, status: AdminMessageStatus) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Impossible de mettre à jour le message.",
        });
        return;
      }
      setMessages((prev) =>
        prev.map((m) => (m._id === id ? { ...m, status } : m))
      );
    } catch {
      setFeedback({
        type: "error",
        message: "Erreur réseau lors de la mise à jour.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function deleteMessage(id: string) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Impossible de supprimer le message.",
        });
        return;
      }
      setMessages((prev) => prev.filter((m) => m._id !== id));
      setConfirmDeleteId(null);
      setFeedback({
        type: "success",
        message: "Message supprimé définitivement.",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Erreur réseau lors de la suppression.",
      });
    } finally {
      setBusyId(null);
    }
  }

  function handleSelect(msg: AdminMessageItem) {
    setSelectedId(msg._id);
    setConfirmDeleteId(null);
    if (msg.status === "unread") {
      void updateStatus(msg._id, "read");
    }
  }

  return (
    <div className="space-y-5">
      {/* Statistiques */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Total reçus", value: counts.total, accent: "text-zinc-900 dark:text-white" },
          { label: "Non lus", value: counts.unread, accent: "text-indigo-600 dark:text-indigo-400" },
          { label: "Lus", value: counts.read, accent: "text-emerald-600 dark:text-emerald-400" },
          { label: "Archivés", value: counts.archived, accent: "text-zinc-500 dark:text-zinc-400" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800/80 dark:bg-zinc-900/50"
          >
            <p className={`text-2xl font-extrabold tracking-tight ${stat.accent}`}>
              {stat.value}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Barre de filtres & recherche */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-sm lg:flex-row lg:items-center lg:justify-between dark:border-zinc-800/80 dark:bg-zinc-900/50">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: `Tous (${counts.total})` },
              { id: "unread", label: `Non lus (${counts.unread})` },
              { id: "read", label: `Lus (${counts.read})` },
              { id: "archived", label: `Archivés (${counts.archived})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                filter === tab.id
                  ? "bg-indigo-600 text-white"
                  : "border border-zinc-200 bg-zinc-50 text-zinc-600 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par nom, email, sujet..."
          className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-400 transition focus:border-indigo-500 focus:outline-none lg:w-72 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:placeholder-zinc-500"
        />
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            feedback.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Boîte de réception en deux panneaux */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/60 p-12 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/30 dark:text-zinc-400">
          Aucun message dans cette vue.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[380px_1fr]">
          {/* Liste des messages */}
          <div className="max-h-[68vh] space-y-2 overflow-y-auto pr-1">
            {filtered.map((msg) => {
              const isSelected = selected?._id === msg._id;
              const isUnread = msg.status === "unread";

              return (
                <button
                  key={msg._id}
                  type="button"
                  onClick={() => handleSelect(msg)}
                  className={`w-full rounded-2xl border p-3.5 text-left transition ${
                    isSelected
                      ? "border-indigo-500/60 bg-indigo-500/10 shadow-sm"
                      : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800/80 dark:bg-zinc-900/45 dark:hover:border-zinc-700"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                        isUnread
                          ? "bg-indigo-600 text-white"
                          : "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                      }`}
                    >
                      {getInitials(msg.name)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          {isUnread && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
                          )}
                          <span
                            className={`truncate text-xs ${
                              isUnread
                                ? "font-bold text-zinc-900 dark:text-white"
                                : "font-semibold text-zinc-700 dark:text-zinc-200"
                            }`}
                          >
                            {msg.name}
                          </span>
                        </div>
                        <span className="shrink-0 text-[10px] text-zinc-500">
                          {formatShortDate(msg.createdAt)}
                        </span>
                      </div>

                      <p
                        className={`mt-0.5 truncate text-xs ${
                          isUnread
                            ? "font-semibold text-zinc-900 dark:text-zinc-100"
                            : "text-zinc-600 dark:text-zinc-400"
                        }`}
                      >
                        {msg.subject}
                      </p>
                      <p className="mt-1 line-clamp-1 text-[11px] text-zinc-500 dark:text-zinc-500">
                        {msg.message}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Panneau de lecture détaillé */}
          {selected && (
            <article className="flex min-h-[420px] flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800/80 dark:bg-zinc-900/50">
              <div className="space-y-5">
                <header className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white shadow-md">
                      {getInitials(selected.name)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-bold text-zinc-900 dark:text-white">
                        {selected.subject}
                      </h3>
                      <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">
                        <strong className="text-zinc-900 dark:text-zinc-200">
                          {selected.name}
                        </strong>{" "}
                        ·{" "}
                        <a
                          href={`mailto:${selected.email}`}
                          className="text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          {selected.email}
                        </a>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5">
                    <span className="text-[11px] font-medium text-zinc-500">
                      {formatDate(selected.createdAt)}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                        selected.emailSent
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                      }`}
                    >
                      {selected.emailSent
                        ? "Mail admin envoyé"
                        : "Enregistré (mail non envoyé)"}
                    </span>
                  </div>
                </header>

                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5 text-sm leading-relaxed text-zinc-800 whitespace-pre-wrap dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-200">
                  {selected.message}
                </div>
              </div>

              {/* Barre d'actions */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`mailto:${encodeURIComponent(selected.email)}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                    className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:from-indigo-500 hover:to-violet-500"
                  >
                    Répondre par e-mail
                  </a>

                  <button
                    type="button"
                    disabled={busyId === selected._id}
                    onClick={() =>
                      updateStatus(
                        selected._id,
                        selected.status === "unread" ? "read" : "unread"
                      )
                    }
                    className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    {selected.status === "unread"
                      ? "Marquer comme lu"
                      : "Marquer non lu"}
                  </button>

                  <button
                    type="button"
                    disabled={busyId === selected._id}
                    onClick={() =>
                      updateStatus(
                        selected._id,
                        selected.status === "archived" ? "read" : "archived"
                      )
                    }
                    className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    {selected.status === "archived" ? "Restaurer" : "Archiver"}
                  </button>
                </div>

                {confirmDeleteId === selected._id ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === selected._id}
                      onClick={() => deleteMessage(selected._id)}
                      className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-500 disabled:opacity-50"
                    >
                      Confirmer suppression
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                    >
                      Annuler
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selected._id)}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-400"
                  >
                    Supprimer
                  </button>
                )}
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
