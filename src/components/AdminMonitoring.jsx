import React, { useEffect, useState } from "react";
import { Activity } from "lucide-react";
import { api } from "../services/api";
import { loadAllEnrollments, summarizeMonitoring } from "../services/adminMonitoring";

const labels = { dashboard: "cursos y avance", users: "estudiantes", tickets: "soporte", enrollments: "accesos" };

export function AdminMonitoring({ onNavigate }) {
  const [data, setData] = useState({});
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkedAt, setCheckedAt] = useState(null);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let timer;
    let timeout;
    const refresh = async () => {
      if (document.visibilityState === "hidden") { timer = setTimeout(refresh, 60000); return; }
      const requestController = new AbortController();
      const abort = () => requestController.abort();
      controller.signal.addEventListener("abort", abort, { once: true });
      timeout = setTimeout(abort, 20000);
      const options = { signal: requestController.signal };
      const requests = {
        dashboard: () => api.dashboard.admin(options),
        users: () => api.users.list(options),
        tickets: () => api.tickets.list(options),
        enrollments: () => loadAllEnrollments(api, options),
      };
      const keys = Object.keys(requests);
      const results = await Promise.allSettled(keys.map(key => requests[key]()));
      clearTimeout(timeout);
      controller.signal.removeEventListener("abort", abort);
      if (controller.signal.aborted) return;
      const next = {};
      const failed = [];
      results.forEach((result, index) => {
        if (result.status === "fulfilled") next[keys[index]] = result.value;
        else failed.push(keys[index]);
      });
      setData(next); setErrors(failed); setCheckedAt(Date.now()); setLoading(false);
      timer = setTimeout(refresh, 60000);
    };
    refresh();
    return () => { controller.abort(); clearTimeout(timer); clearTimeout(timeout); };
  }, [revision]);

  const summary = summarizeMonitoring(data, checkedAt || 0);
  return <div className="space-y-5">
    {errors.length > 0 && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200"><span>No se pudo actualizar: {errors.map(key => labels[key]).join(", ")}. Los datos afectados no se muestran.</span><button type="button" onClick={() => { setLoading(true); setRevision(value => value + 1); }} className="font-bold underline">Reintentar</button></div>}
    <div className="grid items-start gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6"><div className="mb-4 flex items-center justify-between gap-3 border-b border-line pb-4"><div><h2 className="text-sm font-bold text-ink">Estudiantes y accesos</h2><p className="mt-1 text-[10px] text-subtle">Matrículas vigentes y acompañamiento</p></div><button type="button" onClick={() => onNavigate?.("admin-access")} className="text-[11px] font-semibold text-brand hover:underline">Ver accesos</button></div><div className="grid grid-cols-2 gap-3">{[["Matrículas vigentes", summary.activeEnrollments], ["Estudiantes sin mentor", summary.studentsWithoutMentor]].map(([label, count]) => <div key={label} className="rounded-xl bg-elevated/60 p-3"><p className="text-lg font-bold text-ink">{count ?? "—"}</p><p className="mt-1 text-[10px] text-subtle">{label}</p></div>)}</div></section>
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6"><div className="mb-4 flex items-center justify-between gap-3 border-b border-line pb-4"><div><h2 className="text-sm font-bold text-ink">Soporte</h2><p className="mt-1 text-[10px] text-subtle">Seguimiento de solicitudes</p></div><button type="button" onClick={() => onNavigate?.("admin-support")} className="text-[11px] font-semibold text-brand hover:underline">Ver soporte</button></div><div className="grid grid-cols-2 gap-3">{[["Pendientes", summary.pendingTickets], ["Sin asignar", summary.unassignedTickets]].map(([label, count]) => <div key={label} className="rounded-xl bg-elevated/60 p-3"><p className="text-lg font-bold text-ink">{count ?? "—"}</p><p className="mt-1 text-[10px] text-subtle">{label}</p></div>)}</div></section>
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6"><div className="mb-4 flex items-center gap-3 border-b border-line pb-4"><span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand"><Activity size={17}/></span><div><h2 className="text-sm font-bold text-ink">Avance por programa</h2><p className="mt-1 text-[10px] text-subtle">Menor avance primero · matrículas con acceso a contenido</p></div></div>{!data.dashboard ? <p className="text-xs text-subtle">{loading ? "Consultando avance…" : "No se pudo consultar el avance."}</p> : summary.progress?.length ? <div className="space-y-4">{summary.progress.map(course => <div key={course.id}><div className="mb-1.5 flex justify-between gap-3 text-xs"><span className="min-w-0 truncate font-semibold text-ink">{course.title}</span><span className="shrink-0 text-subtle">{course.averageCompletionRate}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-elevated"><div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(0, Math.min(100, course.averageCompletionRate))}%` }}/></div></div>)}</div> : <p className="text-xs leading-5 text-subtle">No hay avance calculable para mostrar.</p>}</section>
    </div>
  </div>;
}
