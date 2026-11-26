import { RecordingWatchView } from "../components/RecordingWatchView";
import { RecordingThumbnail, useRecordingDurations } from "../components/RecordingThumbnail";
import { formatVideoDuration } from "../services/videoDuration";
import React, { useEffect, useState } from "react";
import {
  Film,
  Play,
  Search,
  CalendarDays,
  LoaderCircle,
} from "lucide-react";
import { EmptyState } from "../components/ui";
export function ReplaysView({ replays = [], onNavigate, onPlay, compact = false, onViewingChange, studentView = false }) {
  const [search, setSearch] = useState("");
  const [durations, onDuration] = useRecordingDurations();
  const [category, setCategory] = useState("all");
  const [playing, setPlaying] = useState(null);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { onViewingChange?.(Boolean(playing)); return () => onViewingChange?.(false); }, [Boolean(playing), onViewingChange]);
  const categories = [
    ...new Set(replays.map((item) => item.category).filter(Boolean)),
  ];
  const filtered = replays.filter(
    (item) =>
      [item.title, item.mentor, item.courseTitle]
        .join(" ")
        .toLocaleLowerCase()
        .includes(search.toLocaleLowerCase()) &&
      (studentView || category === "all" || category === item.category),
  );
  async function open(video) {
    if (busy) return;
    setBusy(video.id);
    setError("");
    try {
      const access = await onPlay(video);
      setPlaying({ ...video, duration: formatVideoDuration(durations[video.id] ?? video.durationSeconds), url: access.url });
    } catch (failure) {
      setError(failure.message || "No se pudo reproducir el video.");
    } finally {
      setBusy(null);
    }
  }
  if (playing) return <RecordingWatchView key={playing.id} video={playing} onBack={() => setPlaying(null)} />;
  return (
    <section className="space-y-7">
      {onNavigate && !studentView && <header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <button
              className="btn btn-secondary self-start shrink-0 !min-h-9 !rounded-xl !px-4 !py-2 !text-xs lg:self-center"
              onClick={() => onNavigate("live")}
            >
              Ver clases en vivo
            </button>
      </header>}
      <div className="flex flex-wrap items-center gap-3 border-b border-line pb-3">
        <span className="text-[10px] text-subtle">{filtered.length} {filtered.length === 1 ? 'grabación disponible' : 'grabaciones disponibles'}</span>
        {(search || (!studentView && category !== 'all')) && <button type="button" className="text-[10px] font-semibold text-brand hover:underline" onClick={() => { setSearch(''); setCategory('all'); }}>Limpiar filtros</button>}
        <div className="relative w-full sm:ml-auto sm:max-w-xs">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-subtle"
          />
          <input
            className="w-full !min-h-9 !rounded-xl !border-line !bg-surface !py-2 !pl-10 !text-xs focus:!border-brand"
            type="search"
            aria-label="Buscar grabaciones"
            placeholder="Buscar por programa o mentor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {!studentView && <select
          aria-label="Categoría de grabaciones"
          className="w-full !rounded-xl !py-2.5 !text-xs sm:!w-48"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">Todas las categorías</option>
          {categories.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>}
      </div>
      {error && <p role="alert">{error}</p>}
      {filtered.length ? (
        <div className={compact ? "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 [&>article]:!rounded-xl [&>article>button]:!aspect-auto [&>article>button]:!h-28 [&>article>div]:!p-3 [&_h3]:!text-xs [&_h3]:!leading-5 [&_h3]:line-clamp-2 [&_.mt-4]:!mt-2 [&_.pt-4]:!pt-2 [&_.size-12]:!size-8 [&_.top-3]:!top-2 [&_.left-3]:!left-2 [&_.bottom-3]:!bottom-2 [&_.right-3]:!right-2" : "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"}>
          {filtered.map((item) => (
            <article
              key={item.id}
              className="group overflow-hidden rounded-xl border border-line bg-surface shadow-panel transition hover:-translate-y-1 hover:border-brand/25"
            >
              <button
                className="relative block aspect-video w-full overflow-hidden bg-elevated"
                onClick={() => open(item)}
                disabled={busy !== null}
                aria-label={"Reproducir " + item.title}
              >
                <RecordingThumbnail videoId={item.id} onDuration={onDuration} />
                <span className="absolute inset-0 bg-linear-to-t from-slate-950/45 to-transparent" />
                <span className="absolute top-3 left-3 rounded-lg bg-surface/95 px-2.5 py-1 text-[9px] font-bold text-brand">
                  GRABACIÓN
                </span>
                <span className="absolute top-1/2 left-1/2 flex size-12 -translate-1/2 items-center justify-center rounded-full border border-line/50 bg-surface/95 text-brand shadow-lg">
                  {busy === item.id ? (
                    <LoaderCircle size={20} className="animate-spin" />
                  ) : (
                    <Play size={19} fill="currentColor" className="ml-0.5" />
                  )}
                </span>
                <span className="absolute right-3 bottom-3 rounded-md bg-slate-950/70 px-2 py-1 text-[9px] font-semibold text-white">
                  {formatVideoDuration(durations[item.id] ?? item.durationSeconds)}
                </span>
              </button>
              <div className="p-3">
                <p className="mb-1 truncate text-[9px] font-bold uppercase tracking-wider text-brand">
                  {item.courseTitle || item.category}
                </p>
                <h3 className="line-clamp-2 text-xs font-semibold leading-5" title={item.title}>{item.title}</h3>
                <p className="mt-1 truncate text-[10px] text-subtle" title={item.mentor}>{item.mentor}</p>
                <div className="mt-2 flex items-center border-t border-line pt-2 text-[10px] text-subtle">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={12} />
                    {item.date}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Film}
          title="Las grabaciones aparecerán aquí"
          description="No hay grabaciones publicadas que coincidan con tu búsqueda. Cuando se publique una clase de tus cursos, podrás volver a verla desde este espacio."
        />
      )}

    </section>
  );
}
export default ReplaysView;
