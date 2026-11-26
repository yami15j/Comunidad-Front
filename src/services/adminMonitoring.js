import { zoomLink } from "./studentContent.js";

export function summarizeMonitoring({ dashboard, users, sessions, videos, tickets, enrollments }, now) {
  const courses = dashboard?.courses;
  const pendingTickets = tickets?.filter(ticket => !["resolved", "closed"].includes(ticket.status));
  const missingZoom = sessions?.filter(session => {
    const when = Date.parse(session.scheduledAt);
    return session.status !== "ended" && Number.isFinite(when) && when >= now && when <= now + 7 * 86400000 && !zoomLink(session.joinUrl);
  });
  const expiring = enrollments?.filter(item => item.status === "active" && item.expires_at && Date.parse(item.expires_at) > now && Date.parse(item.expires_at) <= now + 7 * 86400000);
  return {
    missingZoom: missingZoom?.length,
    missingMentor: courses?.filter(course => !course.docenteId).length,
    missingLessons: courses?.filter(course => course.totalLessonsCount === 0).length,
    studentsWithoutMentor: users?.filter(user => user.role === "estudiante" && !user.mentorId).length,
    activeEnrollments: enrollments?.filter(item => item.status === "active" && (!item.expires_at || Date.parse(item.expires_at) > now)).length,
    expiredEnrollments: enrollments?.filter(item => item.status === "active" && item.expires_at && Date.parse(item.expires_at) <= now).length,
    suspended: enrollments?.filter(item => item.status === "suspended").length,
    expiring: expiring?.length,
    pendingVideos: videos?.filter(video => video.status === "pending").length,
    failedVideos: videos?.filter(video => video.status === "error").length,
    pendingTickets: pendingTickets?.length,
    unassignedTickets: pendingTickets?.filter(ticket => !ticket.assigned_to).length,
    progress: courses?.filter(course => Number.isFinite(course.averageCompletionRate) && course.activeStudents > 0).sort((a, b) => a.averageCompletionRate - b.averageCompletionRate).slice(0, 4),
  };
}

export async function loadAllEnrollments(api, options) {
  const rows = [];
  for (let page = 0; ; page++) {
    const result = await api.administration.access({ page }, options);
    if (!Array.isArray(result.items) || !Number.isFinite(result.total)) throw new Error("Respuesta de matrículas inválida");
    rows.push(...result.items);
    if (rows.length >= result.total) return rows;
    if (!result.items.length) throw new Error("No se pudo cargar la lista completa de matrículas");
  }
}
