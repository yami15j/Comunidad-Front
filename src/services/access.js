export const ROLE_VIEWS = {
  student: [
    "dashboard",
    "courses",
    "business-skills",
    "course-player",
    "live",
    "replays",
    "library",
    "mentors",
    "community",
    "messages",
    "profile",
    "tickets",
  ],
  mentor: [
    "mentor-courses",
    "mentor-notifications",
    "mentor-dashboard",
    "live",
    "replays",
    "library",
    "community",
    "messages",
    "profile",
  ],
  admin: [
    "admin-support",
    "community",
    "admin-curriculum",
    "admin-access",
    "admin-mentors",
    "admin-notifications",
    "admin-overview",
    "admin-courses",
    "admin-live",
    "admin-users",
    "profile",
  ],
  soporte: ["tickets", "profile"],
};
export const homeViewForRole = (role) =>
  ({ admin: "admin-overview", mentor: "mentor-dashboard", soporte: "tickets" })[
    role
  ] || "dashboard";
export const canReadTicket = (ticket, user) =>
  Boolean(
    ticket &&
    ticket.status !== "closed" &&
    (user.role === "admin" || (user.role === "soporte"
      ? ticket.assigned_to === user.id
      : user.role === "student" && ticket.student_id === user.id)),
  );
export const visibleTickets = (tickets, user) =>
  tickets.filter((ticket) =>
    user.role === "admin" ? true : user.role === "soporte"
      ? !ticket.assigned_to || ticket.assigned_to === user.id
      : ticket.student_id === user.id,
  );
