import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCheck,
  FileText,
  Film,
  MessageSquare,
  Radio,
  RefreshCw,
  X,
} from "lucide-react";
import { EmptyState } from "./ui";

const types = {
  question: { label: "Pregunta de lección", Icon: MessageSquare, color: "bg-brand-soft text-brand" },
  answer: { label: "Respuesta del mentor", Icon: MessageSquare, color: "bg-brand-soft text-brand" },
  support: { label: "Soporte", Icon: MessageSquare, color: "bg-brand-soft text-brand" },
  forum: { label: "Comunidad", Icon: MessageSquare, color: "bg-brand-soft text-brand" },
  chat: { label: "Mensaje", Icon: MessageSquare, color: "bg-brand-soft text-brand" },
  live: { label: "Clase en vivo", Icon: Radio, color: "bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300" },
  content: { label: "Lección", Icon: BookOpen, color: "bg-brand-soft text-brand" },
  resource: { label: "Material", Icon: FileText, color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" },
  replay: { label: "Grabación", Icon: Film, color: "bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300" },
  event: { label: "Evento", Icon: CalendarDays, color: "bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300" },
};

const dayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Guayaquil",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function dayGroup(value, today, yesterday) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Anteriores";
  const key = dayFormat.format(date);
  return key === today ? "Hoy" : key === yesterday ? "Ayer" : "Anteriores";
}

export function NotificationsModal({
  isOpen,
  onClose,
  notifications = [],
  onMarkAllAsRead,
  onNotificationClick,
  error,
  onRetry,
}) {
  const [filter, setFilter] = useState("all");
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    function keydown(event) {
      if (event.key === "Escape") closeRef.current?.();
    }
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, [isOpen]);

  if (!isOpen) return null;

  const unread = notifications.filter((item) => !item.read).length;
  const visible = notifications
    .filter((item) => filter === "all" || !item.read)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const today = dayFormat.format(new Date());
  const yesterday = dayFormat.format(new Date(Date.now() - 86400000));
  const groups = ["Hoy", "Ayer", "Anteriores"]
    .map((label) => ({
      label,
      items: visible.filter((item) => dayGroup(item.createdAt, today, yesterday) === label),
    }))
    .filter((group) => group.items.length);

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-label="Notificaciones"
      className="fixed inset-x-3 top-[76px] z-50 flex max-h-[min(78dvh,560px)] flex-col overflow-visible rounded-2xl border border-line bg-surface shadow-floating motion-safe:animate-[view-enter_180ms_ease_both] sm:absolute sm:inset-x-auto sm:top-0 sm:right-full sm:mr-3 sm:w-[400px] sm:max-w-[calc(100vw-6rem)]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-1.5 top-3.5 hidden size-3 rotate-45 border-t border-r border-line bg-surface sm:block"
      />
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl">
        <div className="shrink-0 flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-brand-line/70 bg-brand-soft text-brand">
              <Bell size={17} strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="!m-0 text-sm font-extrabold tracking-tight text-ink">
                  Notificaciones
                </h2>
                {unread > 0 && (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-on-brand">
                    {unread}
                  </span>
                )}
              </div>
              <p className="mt-0.5 truncate text-[11px] text-subtle">
                Las novedades de tus clases y tu comunidad.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Cerrar"
            className="icon-button shrink-0"
            onClick={onClose}
          >
            <X size={17} />
          </button>
        </div>

        <div className="shrink-0 border-b border-line bg-surface px-4 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 rounded-xl border border-line/70 bg-elevated p-1">
              {[
                ["all", "Todas", notifications.length],
                ["unread", "Sin leer", unread],
              ].map(([value, label, count]) => {
                const active = filter === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(value)}
                    className={
                      "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition focus-visible:outline-2 focus-visible:outline-brand " +
                      (active
                        ? "bg-surface text-brand shadow-sm"
                        : "text-subtle hover:text-ink")
                    }
                  >
                    <span>{label}</span>
                    <span
                      className={
                        "rounded-full px-1.5 text-[10px] tabular-nums " +
                        (active ? "bg-brand-soft text-brand" : "bg-surface/60 text-subtle")
                      }
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={!unread}
              onClick={onMarkAllAsRead}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold text-brand transition hover:bg-brand-soft disabled:pointer-events-none disabled:text-subtle disabled:opacity-45"
            >
              <CheckCheck size={14} strokeWidth={1.8} aria-hidden="true" />
              Marcar todas como leídas
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mx-3.5 mt-3 shrink-0 rounded-xl border border-danger-line bg-danger-soft p-3 text-xs text-danger"
          >
            <p className="font-medium">{error}</p>
            <button
              type="button"
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink shadow-sm transition hover:bg-elevated"
              onClick={onRetry}
            >
              <RefreshCw size={12} />
              Reintentar
            </button>
          </div>
        )}

        <div
          className="flex-1 overflow-y-auto overscroll-contain bg-elevated/35 px-3.5 py-3.5"
          aria-label="Lista de notificaciones"
        >
          {!visible.length && !error ? (
            <div className="py-4">
              <EmptyState
                icon={Bell}
                title={filter === "unread" ? "Estás al día" : "No tienes notificaciones disponibles"}
                description={
                  filter === "unread"
                    ? "Ya revisaste todas tus notificaciones."
                    : "Las novedades de tu comunidad aparecerán aquí."
                }
              />
            </div>
          ) : (
            <div className="space-y-4">
              {groups.map((group) => (
                <section key={group.label} aria-label={group.label}>
                  <div className="sticky top-0 z-10 -mx-1 mb-2 flex items-center gap-2 rounded-lg bg-elevated/95 px-2 py-1 backdrop-blur-sm">
                    <h3 className="!m-0 text-[10px] font-bold uppercase tracking-[0.14em] text-subtle">
                      {group.label}
                    </h3>
                    <span className="h-px flex-1 bg-line" aria-hidden="true" />
                    <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold tabular-nums text-subtle">
                      {group.items.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {group.items.map((item) => {
                      const meta = types[item.type] || {
                        label: "Novedad",
                        Icon: Bell,
                        color: "bg-brand-soft text-brand",
                      };
                      const Icon = meta.Icon;
                      const date = new Date(item.createdAt);
                      const dateText = Number.isNaN(date.getTime())
                        ? ""
                        : date.toLocaleString("es-EC", {
                            timeZone: "America/Guayaquil",
                            ...(group.label === "Anteriores"
                              ? { day: "numeric", month: "short" }
                              : {}),
                            hour: "2-digit",
                            minute: "2-digit",
                          });
                      const starting =
                        item.id?.startsWith("live-reminder:") && item.id.endsWith(":live");
                      const categoryLabel = starting
                        ? "Tu clase comienza ahora"
                        : item.id?.startsWith("live-reminder:")
                          ? "Recordatorio de clase"
                          : meta.label;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onNotificationClick?.(item)}
                          className={
                            "group relative flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-brand " +
                            (!item.read
                              ? "border-brand-line/80 bg-surface shadow-panel hover:border-brand hover:shadow-md"
                              : "border-line/70 bg-surface/65 hover:border-line-strong hover:bg-surface")
                          }
                        >
                          <span
                            className={
                              "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ring-current/10 " +
                              (item.read
                                ? "bg-elevated text-subtle"
                                : starting
                                  ? "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300"
                                  : meta.color)
                            }
                          >
                            <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="mb-0.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                              <span
                                className={
                                  "text-[10px] font-semibold " +
                                  (starting
                                    ? "text-red-600 dark:text-red-400"
                                    : !item.read
                                      ? "text-brand"
                                      : "text-subtle")
                                }
                              >
                                {categoryLabel}
                              </span>
                              <time
                                dateTime={item.createdAt}
                                className="text-[10px] tabular-nums text-subtle/80"
                              >
                                {dateText}
                              </time>
                            </span>
                            <span
                              className={
                                "block break-words text-xs leading-5 text-ink " +
                                (item.read ? "font-medium" : "font-bold")
                              }
                            >
                              {item.title}
                            </span>
                            {item.description && (
                              <span className="mt-0.5 block line-clamp-2 whitespace-pre-wrap break-words text-[11px] leading-4 text-muted">
                                {item.description}
                              </span>
                            )}
                          </span>
                          <span className="flex shrink-0 flex-col items-center gap-1.5 pt-1">
                            {!item.read && (
                              <span
                                aria-label="Sin leer"
                                className="size-2 rounded-full bg-brand"
                              />
                            )}
                            <ArrowUpRight
                              size={14}
                              strokeWidth={1.8}
                              aria-hidden="true"
                              className="text-subtle/60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand"
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>

        <div className="shrink-0 flex items-center justify-between gap-3 border-t border-line bg-surface px-4 py-2.5 text-[11px] text-subtle">
          <span className="inline-flex items-center gap-2">
            {unread > 0 && (
              <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
            )}
            {unread
              ? `${unread} ${unread === 1 ? "notificación pendiente" : "notificaciones pendientes"}`
              : "Todas tus notificaciones están leídas"}
          </span>
          <span className="font-semibold text-brand">Tu comunidad, al día</span>
        </div>
      </div>
    </section>
  );
}

export default NotificationsModal;
