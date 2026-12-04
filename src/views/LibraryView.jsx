import React, { useMemo, useState } from "react";
import {
  BookOpen,
  FileText,
  ArrowUpRight,
  Search,
  Library,
  LoaderCircle,
  Download,
  Play,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { RecordingWatchView } from "../components/RecordingWatchView";
import { RecordingThumbnail, useRecordingDurations } from "../components/RecordingThumbnail";
import { formatVideoDuration } from "../services/videoDuration";
import { libraryItems } from "../services/studentContent";
import { EmptyState } from "../components/ui";

const defaultCategories = [
  "Todos",
  "Cursos",
  "Masterclasses",
  "Talleres",
  "Grabaciones",
  "Recursos",
];
const sections = [
  {
    name: "Programas de aprendizaje",
    description: "Consulta tus programas de aprendizaje.",
    matches: (item) => Boolean(item.course),
  },
  {
    name: "Videoteca",
    description: "Clases grabadas para consultar cuando las necesites.",
    matches: (item) => Boolean(item.video),
  },
  {
    name: "Material de consulta",
    description: "Documentos y recursos de tus lecciones, en un solo lugar.",
    matches: (item) => Boolean(item.resource),
  },
];

export function LibraryView({
  courses = [],
  replays = [],
  onSelectCourse,
  onOpenResource,
  onPlay,
  collectionDescription = "Explorar colección",
  allContentLabel = "Toda la biblioteca",
}) {
  const [search, setSearch] = useState("");
  const [durations, onDuration] = useRecordingDurations();
  const [type, setType] = useState("Todos");
  const [programPage, setProgramPage] = useState(1);
  const [videoPage, setVideoPage] = useState(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(null);
  const [playing, setPlaying] = useState(null);
  const items = useMemo(
    () => libraryItems(courses, replays),
    [courses, replays],
  );
  const customCategories = [...new Map(items.filter(item => item.course && item.filterKey?.startsWith("custom:")).map(item => [item.filterKey, item.type])).entries()].map(([key, label]) => ({ key, label: defaultCategories.includes(label) ? `${label} (tipo)` : label }));
  const categories = [...defaultCategories.slice(0, 4).map(label => ({ key: label, label })), ...customCategories, ...defaultCategories.slice(4).map(label => ({ key: label, label }))];
  const filtered = items.filter(
    (item) =>
      (type === "Todos" || (item.filterKey || item.type) === type) &&
      [
        item.title,
        item.courseTitle,
        item.lessonTitle,
        item.description,
        item.course?.mentorName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase()
        .includes(search.trim().toLocaleLowerCase()),
  );

  async function open(item) {
    if (busy) return;
    setError("");
    setBusy(item.key);
    try {
      if (item.course) await onSelectCourse(item.course);
      else if (item.video) {
        const result = await onPlay(item.video);
        setPlaying({ ...item.video, duration: formatVideoDuration(durations[item.video.id] ?? item.video.durationSeconds), url: result.url });
      } else {
        const result = await onOpenResource(item.resource);
        const link = document.createElement("a");
        link.href = result.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        if (result.sourceType === "storage")
          link.download = result.fileName || item.title;
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
    } catch (failure) {
      setError(
        failure.message || "No se pudo abrir el contenido. Intenta nuevamente.",
      );
    } finally {
      setBusy(null);
    }
  }
  const counts = Object.fromEntries(
    categories.map(({ key }) => [
      key,
      key === "Todos"
        ? items.length
        : items.filter((item) => (item.filterKey || item.type) === key).length,
    ]),
  );
  if (playing) return <RecordingWatchView key={playing.id} video={playing} backLabel="Volver a la biblioteca" onBack={() => setPlaying(null)} />;
  return (
    <section className="space-y-6">
      <div className="space-y-6">
        <div>
          <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-subtle">
            {collectionDescription}
          </p>
          <nav
            aria-label="Tipos de contenido de la biblioteca"
            className="flex items-center gap-5 overflow-x-auto border-b border-line sm:gap-6"
          >
            {categories.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                aria-pressed={type === key}
                onClick={() => { setType(key); setProgramPage(1); setVideoPage(1); }}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 bg-transparent px-0.5 pb-3 pt-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-brand ${type === key ? "border-brand text-brand" : "border-transparent text-subtle hover:border-brand/30 hover:text-brand"}`}
              >
                <span>{label === "Todos" ? allContentLabel : label}</span>
                <span
                  className={`text-[10px] tabular-nums ${type === key ? "text-brand/70" : "text-subtle/70"}`}
                >
                  {counts[key]}
                </span>
              </button>
            ))}
          </nav>
        </div>
        <div className="min-w-0 space-y-7">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-subtle">
            <p aria-live="polite">
              <span className="font-semibold text-ink">{filtered.length}</span>{" "}
              {filtered.length === 1
                ? "contenido disponible"
                : "contenidos disponibles"}
              {search.trim() && <> para “{search.trim()}”</>}
            </p>
            <div className="relative w-full sm:order-last sm:ml-auto sm:max-w-xs">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle" />
              <input aria-label="Buscar contenido" type="search" placeholder="Buscar título, curso o mentor…" value={search} onChange={(event) => { setSearch(event.target.value); setProgramPage(1); setVideoPage(1); }} className="w-full !min-h-10 !rounded-xl !border-line !bg-surface !py-2.5 !pl-10 !text-xs focus:!border-brand" />
            </div>
            {(search || type !== "Todos") && (
              <button
                type="button"
                className="font-semibold text-brand hover:underline"
                onClick={() => {
                  setSearch("");
                  setType("Todos");
                  setProgramPage(1);
                  setVideoPage(1);
                }}
              >
                Limpiar filtros
              </button>
            )}
          </div>
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-danger-line bg-danger-soft p-3 text-xs text-danger"
            >
              {error}
            </p>
          )}
          {!filtered.length ? (
            <EmptyState
              icon={Library}
              title="Sin contenido disponible"
              description="Los materiales publicados de tus programas aparecerán aquí. Prueba otra categoría o búsqueda."
            />
          ) : (
            sections.map((section) => {
              const entries = filtered.filter(section.matches);
              if (!entries.length) return null;
              const isPrograms = section.name === 'Programas de aprendizaje';
              const isVideos = section.name === 'Videoteca';
              const pageSize = isVideos ? 12 : 20;
              const pageCount = Math.max(1, Math.ceil(entries.length / pageSize));
              const currentPage = Math.min(isVideos ? videoPage : programPage, pageCount);
              const visibleEntries = isPrograms || isVideos ? entries.slice((currentPage - 1) * pageSize, currentPage * pageSize) : entries;
              return (
                <section key={section.name} aria-label={section.name}>
                  <div className="mb-4 flex items-center gap-4">
                    <div>
                      <h2 className="flex items-center gap-2.5 text-base font-bold tracking-tight text-ink">
                        {section.name}<span className="grid min-w-6 place-items-center rounded-md border border-line bg-surface px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-subtle">{entries.length}</span>
                      </h2>
                      <p className="mt-1 text-xs leading-5 text-subtle">
                        {section.description}
                      </p>
                    </div>
                    <span aria-hidden="true" className="hidden h-px flex-1 bg-line sm:block" />
                  </div>
                  <div
                    className={
                      section.name === "Material de consulta"
                        ? "overflow-hidden rounded-xl border border-line bg-surface divide-y divide-line"
                        : section.name === "Programas de aprendizaje"
                          ? "grid items-stretch gap-x-3 gap-y-6 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5"
                          : "grid items-stretch gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
                    }
                  >
                    {visibleEntries.map((item) =>
                      item.course ? (
                        <LibraryProgram
                          key={item.key}
                          item={item}
                          busy={busy}
                          onOpen={() => open(item)}
                        />
                      ) : item.video ? (
                        <article
                          key={item.key}
                          className="group flex min-w-0 flex-col"
                        >
                          <button
                            type="button"
                            aria-label={`Reproducir: ${item.title}`}
                            disabled={busy !== null}
                            onClick={() => open(item)}
                            className="relative block aspect-video w-full overflow-hidden rounded-xl border border-line bg-slate-900 text-white shadow-sm transition duration-200 hover:border-brand/50 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand disabled:!opacity-100"
                          >
                            <RecordingThumbnail videoId={item.video.id} onDuration={onDuration} />
                            <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
                            <span className="absolute bottom-2.5 left-3 text-[9px] font-semibold tracking-wide text-white/95">Clase grabada</span>
                            <span className="absolute bottom-2.5 right-3 rounded bg-black/50 px-1.5 py-0.5 text-[9px] font-semibold tabular-nums text-white">{formatVideoDuration(durations[item.video.id] ?? item.video.durationSeconds)}</span>
                            <span className="absolute inset-0 grid place-items-center"><span className="grid size-10 place-items-center rounded-full border border-white/60 bg-white/95 text-brand shadow-lg transition duration-200 group-hover:scale-110 group-hover:bg-brand group-hover:text-white">{busy === item.key ? <LoaderCircle size={17} className="animate-spin"/> : <Play size={16} fill="currentColor" className="ml-0.5"/>}</span></span>
                          </button>
                          <div className="flex flex-1 flex-col px-0.5 pt-3">
                            <p title={item.courseTitle} className="mb-1.5 truncate text-[10px] font-medium text-subtle">
                              {item.courseTitle || "Grabación de clase"}
                            </p>
                            <h3 title={item.title} className="line-clamp-2 text-[13px] font-semibold leading-5 tracking-tight text-ink">
                              {item.title}
                            </h3>
                          </div>
                        </article>
                      ) : (
                        <article
                          key={item.key}
                          className="flex items-center gap-3 p-4 transition hover:bg-elevated/50 sm:gap-4"
                        >
                          <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-brand-line bg-brand-soft text-brand">
                            <FileText size={19} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <h3 className="break-words text-xs font-semibold leading-5">
                              {item.title}
                            </h3>
                            <p className="mt-1 text-[10px] leading-5 text-subtle">
                              {[item.courseTitle, item.lessonTitle]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Abrir recurso: ${item.title}`}
                            disabled={busy !== null}
                            onClick={() => open(item)}
                            className="flex shrink-0 items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-brand hover:border-brand disabled:opacity-50"
                          >
                            {busy === item.key ? (
                              <LoaderCircle
                                size={14}
                                className="animate-spin"
                              />
                            ) : (
                              <Download size={14} />
                            )}
                            <span className="hidden sm:inline">
                              Abrir recurso
                            </span>
                          </button>
                        </article>
                      ),
                    )}
                  </div>
                  {isVideos && pageCount > 1 && <nav aria-label="Páginas de grabaciones" className="mt-5 flex items-center justify-end gap-3 py-2 text-xs text-subtle"><button type="button" aria-label="Página anterior de grabaciones" disabled={currentPage === 1} onClick={() => setVideoPage(currentPage - 1)} className="grid size-8 place-items-center rounded-lg hover:bg-elevated disabled:opacity-35"><ChevronLeft size={16}/></button><span aria-live="polite">{currentPage} de {pageCount}</span><button type="button" aria-label="Página siguiente de grabaciones" disabled={currentPage === pageCount} onClick={() => setVideoPage(currentPage + 1)} className="grid size-8 place-items-center rounded-lg hover:bg-elevated disabled:opacity-35"><ChevronRight size={16}/></button></nav>}
                  {isPrograms && <nav aria-label="Páginas de programas" className="mt-5 flex items-center justify-between gap-3 py-2 text-xs text-subtle"><p>{entries.length} {entries.length === 1 ? 'programa' : 'programas'}</p><div className="flex items-center gap-3"><button type="button" aria-label="Página anterior de programas" disabled={currentPage === 1} onClick={() => setProgramPage(currentPage - 1)} className="grid size-8 place-items-center rounded-lg transition hover:bg-elevated hover:text-brand focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-default disabled:opacity-35"><ChevronLeft size={16}/></button><span aria-live="polite" aria-label={`Página ${currentPage} de ${pageCount}`} className="min-w-12 text-center tabular-nums">{currentPage} de {pageCount}</span><button type="button" aria-label="Página siguiente de programas" disabled={currentPage === pageCount} onClick={() => setProgramPage(currentPage + 1)} className="grid size-8 place-items-center rounded-lg transition hover:bg-elevated hover:text-brand focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-default disabled:opacity-35"><ChevronRight size={16}/></button></div></nav>}
                </section>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}

function LibraryProgram({ item, busy, onOpen }) {
  const course = item.course;
  const available = course.totalLessonsCount > 0;
  return <article className="group flex min-w-0 flex-col gap-4 bg-transparent">
    <div className="flex flex-1 items-start gap-3">
      <button type="button" aria-label={`Abrir programa: ${item.title}`} disabled={!available || busy !== null} onClick={onOpen} className="relative h-36 w-24 shrink-0 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand overflow-hidden rounded-r-xl rounded-l-md border-l-[5px] border-brand bg-brand-soft shadow-[3px_4px_10px_rgba(15,23,42,0.10)] sm:h-40 sm:w-28">
        {course.thumbnail ? <img src={course.thumbnail} alt="" loading="lazy" className="size-full object-cover transition duration-300 group-hover:scale-105"/> : <div className="grid size-full place-items-center text-brand"><BookOpen size={30} strokeWidth={1.3}/></div>}
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-2 bg-black/10"/>
      </button>
      <div className="flex min-w-0 flex-1 flex-col items-start py-1">
        <span className="rounded-md bg-brand-soft px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-brand">{item.label}</span>
        <h3 title={item.title} className="mt-2 line-clamp-3 text-xs font-semibold leading-4 text-ink">{item.title}</h3>
        <div className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-[10px] text-subtle"><span>{course.totalModulesCount || 0} {course.totalModulesCount === 1 ? 'módulo' : 'módulos'}</span><span>{course.totalLessonsCount || 0} {course.totalLessonsCount === 1 ? 'lección' : 'lecciones'}</span></div>
        {course.mentorName && <p title={course.mentorName} className="mt-3 line-clamp-2 text-[10px] leading-4 text-subtle">{course.mentorName}</p>}
      </div>
    </div>
  </article>;
}

export default LibraryView;

