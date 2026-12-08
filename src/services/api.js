const API_URL = (
  import.meta.env?.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

const ACCESS_TOKEN_KEY = "traction_access_token";
const REFRESH_TOKEN_KEY = "traction_refresh_token";

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

function getErrorMessage(payload, fallback) {
  if (Array.isArray(payload?.message)) return payload.message.join(", ");
  return payload?.message || payload?.error || fallback;
}

function permissionMessage(path) {
  const section = path.startsWith('/users') ? 'administrar usuarios'
    : path.startsWith('/dashboard/admin') ? 'consultar el panel administrativo'
    : path.startsWith('/admin') ? 'administrar contenido y accesos'
    : path.startsWith('/live-sessions') ? 'consultar o modificar clases en vivo'
    : path.startsWith('/videos') ? 'consultar o publicar grabaciones'
    : path.startsWith('/courses') ? 'consultar o administrar cursos'
    : 'realizar esta acción';
  return `La cuenta de esta sesión no tiene permiso para ${section}. Cierra sesión y vuelve a ingresar con tu cuenta autorizada. Si continúa, solicita que un administrador revise el rol asignado.`;
}

async function request(path, options = {}, { authenticated = true } = {}) {
  const token = authenticated ? localStorage.getItem(ACCESS_TOKEN_KEY) : null;
  const headers = new Headers(options.headers || {});

  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError(
      `No se pudo conectar con la API en ${API_URL}. Comprueba que el backend esté iniciado.`,
      0,
    );
  }

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    if (
      response.status === 401 &&
      token &&
      localStorage.getItem(ACCESS_TOKEN_KEY) === token
    ) {
      clearSession();
      window.dispatchEvent(new Event("traction:session-expired"));
    }
    throw new ApiError(
      response.status === 403 && payload?.message === 'Insufficient permissions'
        ? permissionMessage(path)
        : getErrorMessage(payload, `Error ${response.status}`),
      response.status,
      payload,
    );
  }

  return payload;
}

export function saveSession(session) {
  localStorage.setItem(ACCESS_TOKEN_KEY, session.accessToken);
  if (session.refreshToken)
    localStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
}

export function clearSession() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem("traction_authenticated");
  localStorage.removeItem("traction_auth_role");
}

export function hasSession() {
  return Boolean(localStorage.getItem(ACCESS_TOKEN_KEY));
}

export const api = {
  hotmart: {
    catalog: (options) => request("/payments/hotmart/catalog", options),
    configuration: (courseId, options) =>
      request("/admin/courses/" + encodeURIComponent(courseId) + "/hotmart", options),
    save: (courseId, input, options = {}) =>
      request("/admin/courses/" + encodeURIComponent(courseId) + "/hotmart", {
        ...options,
        method: "PUT",
        body: JSON.stringify(input),
      }),
  },
  forums: {
    list: options => request('/forums/threads',options),
    create: (input,options={}) => request('/forums/threads',{...options,method:'POST',body:JSON.stringify(input)}),
    reply: (id,content,options={}) => request('/forums/threads/'+encodeURIComponent(id)+'/replies',{...options,method:'POST',body:JSON.stringify({content})}),
    like: (id,liked,options={}) => request('/forums/threads/'+encodeURIComponent(id)+'/like',{...options,method:'PUT',body:JSON.stringify({liked})}),
  },
  mentorChat: {
    conversations: options => request('/mentor-chat/conversations',options),
    messages: (id,mentorId,options) => request('/mentor-chat/'+encodeURIComponent(id)+'/messages?mentorId='+encodeURIComponent(mentorId),options),
    send: (id,body,mentorId,options={}) => request('/mentor-chat/'+encodeURIComponent(id)+'/messages',{...options,method:'POST',body:JSON.stringify({body,mentorId})}),
  },
  administration: {
    modules: (courseId, options) =>
      request("/admin/courses/" + courseId + "/modules", options),
    updateMentorProfile: (id, input) => request("/admin/mentors/" + id + "/profile", { method: "PATCH", body: JSON.stringify(input) }),
    curriculum: (id, options) =>
      request("/admin/courses/" + id + "/curriculum", options),
    updateCourse: (id, input) =>
      request("/admin/courses/" + id, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
    saveModule: (courseId, input, id) =>
      request(
        "/admin/courses/" + courseId + "/modules" + (id ? "/" + id : ""),
        { method: id ? "PATCH" : "POST", body: JSON.stringify(input) },
      ),
    saveLesson: (moduleId, input, id) =>
      request(
        "/admin/modules/" + moduleId + "/lessons" + (id ? "/" + id : ""),
        { method: id ? "PATCH" : "POST", body: JSON.stringify(input) },
      ),
    resourceLink: (lessonId, input) =>
      request("/admin/lessons/" + lessonId + "/resources/link", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    resourceUpload: (lessonId, file, title) => {
      const body = new FormData();
      body.append("file", file);
      body.append("title", title);
      return request("/admin/lessons/" + lessonId + "/resources/upload", {
        method: "POST",
        body,
      });
    },
    resourceState: (id, isPublished) =>
      request("/admin/resources/" + id, {
        method: "PATCH",
        body: JSON.stringify({ isPublished }),
      }),
    access: (filters, options) =>
      request(
        "/admin/access?" +
          new URLSearchParams(
            Object.entries(filters).filter(
              ([, value]) => value !== "" && value !== undefined,
            ),
          ),
        options,
      ),
    grantAccess: (input) =>
      request("/admin/access", { method: "POST", body: JSON.stringify(input) }),
    updateAccess: (id, input) =>
      request("/admin/access/" + id, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
  },
  notifications: {
    list: (options) => request("/notifications", options),
    markRead: (ids) =>
      request("/notifications/read", {
        method: "PATCH",
        body: JSON.stringify({ ids }),
      }),
    publish: (input) =>
      request("/notifications", {
        method: "POST",
        body: JSON.stringify(input),
      }),
  },
  tickets: {
    options: options => request('/tickets/options', options),
    createOption: (input, options) => request('/tickets/options', { ...options, method: 'POST', body: JSON.stringify(input) }),
    editOption: (id, input, options) => request(`/tickets/options/${id}`, { ...options, method: 'POST', body: JSON.stringify(input) }),
    customStatus: (id, optionId, options) => request(`/tickets/${id}/custom-status`, { ...options, method: 'POST', body: JSON.stringify({ optionId }) }),
    setStatus: (id, status, options) => request(`/tickets/${id}/status`, { ...options, method: "POST", body: JSON.stringify({ status }) }),
    resolve: (id, options) => request(`/tickets/${id}/resolve`, { ...options, method: "POST" }),
    labels: (id, labels, options) => request(`/tickets/${id}/labels`, { ...options, method: "POST", body: JSON.stringify({ labels }) }),
    remove: (id, options) => request(`/tickets/${id}`, { ...options, method: "DELETE" }),
    list: (options) => request("/tickets", options),
    create: (input, options) =>
      request("/tickets", {
        ...options,
        method: "POST",
        body: JSON.stringify(input),
      }),
    messages: (id, options) => request(`/tickets/${id}/messages`, options),
    send: (id, body, options) =>
      request(`/tickets/${id}/messages`, {
        ...options,
        method: "POST",
        body: JSON.stringify({ body }),
      }),
    claim: (id, options) =>
      request(`/tickets/${id}/claim`, { ...options, method: "POST" }),
    close: (id, options) =>
      request(`/tickets/${id}/close`, { ...options, method: "POST" }),
  },
  health: (options) => request("/health/db", options),
  recoverPassword: (email) => request('/auth/recover-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (accessToken, password, challenge) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify({ accessToken, password, challenge }) }),
  resetPasswordWithLink: (token, password, challenge) => request('/auth/reset-password-link', {
    method: 'POST', body: JSON.stringify({ token, password, challenge }),
  }, { authenticated: false }),
  activateAccount: (token, password, challenge) => request('/auth/activate-account', {
    method: 'POST', body: JSON.stringify({ token, password, challenge }),
  }, { authenticated: false }),
  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: (options) => request("/auth/me", options),
  profile: {
    update: (input) =>
      request("/auth/me", { method: "PATCH", body: JSON.stringify(input) }),
    uploadAvatar: (file) => {
      const body = new FormData();
      body.append("avatar", file);
      return request("/auth/me/avatar", { method: "POST", body });
    },
  },
  courses: {
    removeCover: (id) => request(`/courses/${id}/cover`, { method: "DELETE" }),
    uploadCover: (id, file) => { const body = new FormData(); body.append("image", file); return request(`/courses/${id}/cover`, { method: "POST", body }); },
    remove: (id) => request(`/courses/${id}`, { method: "DELETE" }),
    enrollmentCandidates: (id, page = 0, options) => request(`/courses/${id}/enrollment-candidates?page=${page}`, options),
    enrollByEmail: (courseId, email) =>
      request("/courses/" + courseId + "/enrollments/by-email", {
        method: "POST",
        body: JSON.stringify({ email }),
      }),
    list: (options) => request("/courses", options),
    create: (input) => {
      if (!input.image) return request("/courses", { method: "POST", body: JSON.stringify(input) });
      const body = new FormData();
      for (const [key, value] of Object.entries(input)) { if (value !== undefined && value !== null) body.append(key, value); }
      return request("/courses", { method: "POST", body });
    },
    assignTeacher: (courseId, docenteId) =>
      request(`/courses/${courseId}/docente`, {
        method: "PATCH",
        body: JSON.stringify({ docenteId }),
      }),
    enroll: (courseId, studentId) =>
      request(`/courses/${courseId}/enrollments`, {
        method: "POST",
        body: JSON.stringify({ studentId }),
      }),
  },
  liveSessions: {
    zoomJoin: (id, options = {}) => request("/live-sessions/" + id + "/zoom-join", { ...options, method: "POST" }),
    remove: (id) => request(`/live-sessions/${id}`, { method: "DELETE" }),
    update: (id, input) => request('/live-sessions/' + id, { method: 'PATCH', body: JSON.stringify(input) }),
    updateLink: (id, joinUrl, details = {}) =>
      request("/live-sessions/" + id + "/link", {
        method: "PATCH",
        body: JSON.stringify({ joinUrl, ...details }),
      }),
    list: (options) => request("/live-sessions", options),
    create: (input) =>
      request("/live-sessions", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    end: (id) => request(`/live-sessions/${id}/end`, { method: "POST" }),
  },
  videos: {
    discussion: (id, options) => request("/videos/" + id + "/discussion", options),
    create: (input) =>
      request("/videos", { method: "POST", body: JSON.stringify(input) }),
    complete: (id, input) =>
      request("/videos/" + id + "/complete", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    remove: (id) => request("/videos/" + id, { method: "DELETE" }),
    list: (options) => request("/videos", options),
    playback: (id, options) => request(`/videos/${id}/playback`, options),
  },
  dashboard: {
    resume: (courseId) =>
      request("/dashboard/student/courses/" + courseId + "/resume"),
    saveResume: (courseId, lessonId, positionSeconds) =>
      request("/dashboard/student/courses/" + courseId + "/resume", {
        method: "PUT",
        keepalive: true,
        body: JSON.stringify({ lessonId, positionSeconds }),
      }),
    student: (options) => request("/dashboard/student", options),
    mentor: (options) => request("/dashboard/mentor", options),
    admin: (options) => request("/dashboard/admin", options),
    resourceAccess: (resourceId) =>
      request(`/dashboard/student/resources/${resourceId}/access`),
    updateLessonProgress: (lessonId, completed) =>
      request(`/dashboard/student/lessons/${lessonId}`, {
        method: "PATCH",
        body: JSON.stringify({ completed }),
      }),
    saveLessonNote: (lessonId, content) =>
      request(`/dashboard/student/lessons/${lessonId}/note`, {
        method: "PUT",
        body: JSON.stringify({ content }),
      }),
    createLessonQuestion: (lessonId, question) =>
      request(`/dashboard/student/lessons/${lessonId}/questions`, {
        method: "POST",
        body: JSON.stringify({ question }),
      }),
    answerMentorQuestion: (questionId, reply) =>
      request(`/dashboard/mentor/questions/${questionId}`, {
        method: "PATCH",
        body: JSON.stringify({ reply }),
      }),
  },
  users: {
    update: (id, input) => request(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
    remove: (id) => request(`/users/${id}`, { method: 'DELETE' }),
    assignMentor: (id, mentorId) => request(`/users/${id}/mentor`, { method: "PATCH", body: JSON.stringify({ mentorId: mentorId || null }) }),
    list: (options) => request("/users", options),
    create: (input) =>
      request("/users", { method: "POST", body: JSON.stringify(input) }),
    resendInvitation: (id) => request(`/users/${id}/access-invitation`, { method: 'POST' }),
    updateRole: (id, role) =>
      request(`/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      }),
  },
};

export { API_URL };
