export function zoomLink(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      /(^|\.)zoom\.(us|com)$/.test(url.hostname) &&
      (!url.port || url.port === "443") &&
      !url.username &&
      !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}
export function programGrouping(contentType) {
  const value = String(contentType || "").trim();
  const normalized = value.toLocaleLowerCase("es");
  if (!value || normalized === "course" || normalized === "curso" || normalized === "cursos") return { type: "Cursos", label: "Curso", filterKey: "Cursos" };
  if (normalized === "masterclass" || normalized === "masterclasses") return { type: "Masterclasses", label: "Masterclass", filterKey: "Masterclasses" };
  if (["workshop", "taller", "talleres"].includes(normalized)) return { type: "Talleres", label: "Taller", filterKey: "Talleres" };
  return { type: value, label: value, filterKey: `custom:${normalized}` };
}
export function libraryItems(courses, videos) {
  return [
    ...courses.filter(course => course.accessType !== "live").map((course) => ({
      ...course,
      key: "course-" + course.id,
      ...programGrouping(course.contentType || (/masterclass|taller|workshop/i.test(course.category || "") ? course.category : "")),
      course,
    })),
    ...videos
      .filter((video) => video.status === "ready")
      .map((video) => ({
        ...video,
        key: "video-" + video.id,
        type: "Grabaciones",
        video,
      })),
    ...courses.filter(course => course.accessType !== "live").flatMap((course) =>
      (course.modules || []).flatMap((module) =>
        module.lessons.flatMap((lesson) =>
          (lesson.resources || []).map((resource) => ({
            ...resource,
            key: "resource-" + resource.id,
            type: "Recursos",
            courseTitle: course.title,
            lessonTitle: lesson.title,
            resource,
          })),
        ),
      ),
    ),
  ];
}
