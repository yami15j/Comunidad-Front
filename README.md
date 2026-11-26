# Community frontend

Run this React application against the community API. Authentication uses real API accounts; the backend remains responsible for authorization.

## Tipos de contenido personalizados

El administrador puede escribir un tipo propio al crear o editar un programa. Los tipos existentes siguen disponibles y la biblioteca agrega filtros para los tipos personalizados. Para habilitarlo en un entorno, aplica primero la migración del repositorio de la API `supabase/migrations/20261125000100_custom_content_types.sql` y despliega la API actualizada antes del frontend. Sin la migración y la API actualizada, los tipos personalizados no se podrán guardar.

## Run locally

## Recuperación de contraseña

El login incluye **¿Olvidaste tu contraseña?**. El usuario introduce su correo, abre el enlace enviado por Supabase y crea su nueva contraseña en `/recuperar-contrasena`. Después inicia sesión normalmente. El cambio solo se aplica a la identidad verificada por Supabase; no se solicita ni se acepta un identificador de otro usuario.

En el backend, `FRONTEND_URL` indica el origen del frontend (por defecto `http://localhost:5174` solo en desarrollo). Para que el enlace funcione fuera de la computadora, publica el frontend en un dominio HTTPS y configura ese origen en `FRONTEND_URL` de la API. En Supabase Auth → URL Configuration, añade `${FRONTEND_URL}/recuperar-contrasena**` a las Redirect URLs y configura el correo de Supabase para la entrega. En el frontend publicado configura `VITE_API_URL` con la dirección HTTPS pública de la API y haz que el servidor entregue `index.html` para `/recuperar-contrasena`. Después solicita un enlace nuevo y pruébalo desde otro dispositivo. Los enlaces vencidos requieren solicitar uno nuevo; la confirmación de envío no revela si un correo existe.

Para la plataforma publicada en Vercel, configura `FRONTEND_URL=https://comunidad-front.vercel.app` en el entorno de la API y autoriza `https://comunidad-front.vercel.app/recuperar-contrasena**` en Supabase. Tras actualizar la configuración, reinicia o despliega la API y solicita un enlace nuevo.

1. Use Node.js 22 or newer and run `npm install` in this directory.
2. Set `VITE_API_URL=http://localhost:3000` in a local `.env.local` if needed. The same address is the default. Never put server credentials or service keys in Vite variables.
3. Start the backend, then run `npm run dev` and open the address Vite prints.

## Support workflow

Students can open **Soporte** to create tickets, read their own conversations, and reply. Accounts with backend role `soporte` land on **Mesa de soporte**, which shows available tickets and tickets assigned to that account. Support users must claim an available ticket before reading or replying. Only the assigned support account can close it.

Closing requires confirmation and permanently deletes the conversation. Closed tickets cannot receive messages or reopen. Ticket lists and conversations refresh every three seconds. Failed requests display an error and allow retry. A failed ticket request does not turn a successful login into a login error. An expired session returns to login and removes the conversation from the screen.

Support accounts load tickets and their profile without requesting courses, videos, or live sessions. Admin and mentor pages remain restricted to their existing roles. Account roles are assigned through the backend, never selected at login.

Live-session schedules still display course, date, and duration. Embedded provider access is unavailable until a new integration is configured.

## Verify

Run `npm test` for the dependency-free access, API contract, resource-isolation, and session-expiry regression tests. Run `npm run lint` and `npm run build` using this project's installed dependencies. For a browser smoke test, sign in with an existing student account, create a ticket, sign in with an existing support account, claim it, exchange replies, and confirm closure removes its messages. Use provisioned account details locally; do not commit credentials.

## Student learning workspace

Students use their enrolled courses, published modules/lessons, announcements, notes, questions and progress from the API. The library contains real courses, masterclasses, workshops, ready recordings and lesson resources; empty categories remain empty until content is published. Resource links are authorized by the backend.

The class agenda includes a monthly calendar in the device timezone. Administrators enter a Zoom HTTPS link when scheduling a class or update it later under **Agendar Vivos & Replays**. The details dialog opens Zoom in a separate tab; ended classes do not offer an entry link. No video provider SDK is required.

Administrators publish a downloaded Zoom recording under **Agendar Vivos & Replays > Publicar grabacion**, selecting the course and optionally its class. Uploading bytes must succeed before the recording is marked ready. Students see published recordings in the videoteca and library. Zoom recording and transfer are manual. Existing backend storage and retention settings still apply.

The last visited lesson and video position are stored per authenticated student/course. Video position is saved periodically, on pause, and when switching lessons. Offline or interrupted saves display an error; the latest successfully saved point is restored on return. Lesson completion updates the displayed percentage after the API confirms it.

Backend changes are in the sibling Traction API repository. Apply its migration **20261028000100_student_resume_zoom.sql** before running this version; it adds Zoom links, private resume data, course content types and recording/session associations without replacing existing data. Run **npm test**, **npm run build**, and **npm run lint** for validation.

## Mentor autonomy and administration

Administrators have **Perfiles de mentores** and **Avisos y eventos** in the sidebar. Mentor profiles show saved professional data and actual assigned courses. The mentor selected when creating a course is persisted together with the course; existing course assignments remain managed by administrators.

Mentors use **Mis cursos y estudiantes** to review their assigned course outlines, enroll already registered student accounts by exact email, schedule Zoom classes, upload recordings and update meeting links. They can edit their own professional profile and publish course notices/events without administrator approval. Enrollment and publication permissions are checked by the API against the course assignment; mentors cannot change roles or enroll in another mentor's courses.

Notifications now come from real classes, published lessons/resources, ready recordings and published notices/events. Read status is stored per user. The bell refreshes every 15 seconds while the page is visible and on focus; clicking a notification refreshes the academic data. Support accounts do not load academic notifications. No email, push or Google Calendar integration is enabled.

The API requires migration **20261028000200_notifications.sql** in addition to the student workspace migration. This adds private read records, event kinds and a service-only feed scoped by enrollment/course assignment.

## Administrative curriculum and manual access

Use **Modulos y lecciones** (or **Abrir editor curricular** in a course) to edit course data and its teacher, create ordered modules/lessons, attach a ready video from the same course, add complementary links, upload private files and publish/withdraw materials. Draft lessons/resources remain hidden from students.

Use **Accesos por programa** to grant full, content/recordings-only or live-class-only access. Access may be suspended or expire at a chosen date. These rules are enforced by the backend on dashboards, files, videos, lesson actions, Zoom schedules and notifications. Existing enrollments keep full access without expiry. No purchase or payment workflow was added.

Apply backend migration **20261028000300_administration_access.sql** before using these screens. Community, assessments and mentoring remain future module extensions, not advertised as completed administrative features. Backend verification and extension guidance are documented in its docs/administration.md.

## Tailwind design system

The frontend uses Tailwind CSS 4 with the official Vite plugin. The existing sky blue, white and slate palette is retained. Shared colors, typography, radii, surfaces and components live in src/index.css; reusable brand, avatar, cards, metrics, progress, empty states and keyboard-accessible dialogs live in src/components/ui.jsx. Role navigation is defined in src/services/navigation.js. Static inline declarations across the legacy screens were migrated to Tailwind utilities; dynamic progress/video styling remains driven by state.

The redesigned login, app shell, student dashboard, program cards, library, calendar, recordings, mentor profiles, personal profile, notifications and support share these primitives. Administrative and mentor forms use responsive layouts and data tables can scroll horizontally on narrow screens. The mobile drawer closes on navigation and global search supports mobile. Reduced-motion and visible keyboard focus styles are included.

All roles can enable or disable **Modo oscuro** from the profile menu. This replaces the former membership action. Surfaces, fields, text, alerts and dialogs use the same theme; the sky blue branding is retained. The preference is stored locally in this browser, restored before the app renders, and synchronized across tabs. Signing out does not reset it. This changes appearance only and does not change course access.

Run npm test for the existing API/access regressions plus DOM interaction checks for login, role navigation, search, course selection, profile saving, lesson completion and modal keyboard behavior. npm run build compiles Tailwind into the production CSS; there is no runtime CSS CDN dependency.

## Grabaciones por archivo o Vimeo

En **Agendar Vivos & Replays > Publicar grabaci?n**, el administrador puede elegir archivo desde computadora o enlace de Vimeo, seleccionar curso, t?tulo y opcionalmente una clase. El enlace se registra como grabaci?n lista; no se descarga ni se copia el archivo de Vimeo a Supabase. Se reproduce dentro de la videoteca, biblioteca y lecciones que lo tengan asociado.

La API actualizada permite guardar enlaces incluso con el esquema original, mediante una referencia reservada en los metadatos existentes. La migración **20261106000100_vimeo_recordings.sql** es opcional para este flujo. Reinicia la API para usar el cambio. Se conserva el flujo de archivos y sus límites. Los estudiantes necesitan matrícula activa, no vencida y modalidad full/content para reproducir; live no concede grabaciones. Los enlaces de reproducción se entregan después de autorizar en la API.

Los enlaces privados no listados conservan el c?digo h de Vimeo. El propietario debe permitir incrustar en el dominio de Traction desde Vimeo; un video privado o bloqueado por dominio puede impedir la reproducci?n. Vimeo aloja el video y controla sus permisos externos. No hay reanudaci?n de posici?n autom?tica para el reproductor Vimeo. Publicar por enlace est? reservado a administradores; los permisos existentes de subida de archivos de mentores se conservan.
## Real community and private messages

The login has no test menu. Community (`/comunidad`) loads persisted API debates for students, mentors and administrators. Empty databases show an empty state. Posts, replies and explicit liked/unliked state are saved by the backend; failed writes retain the draft. The feed shows the latest 100 debates and latest 200 replies per debate.

Messages (`/mensajes`) is available only to students and mentors. Contacts come from the current personal assignment in `iam.student_mentors`, including assignments with no previous messages. A student without an assignment sees guidance to contact administration. Administrators and support cannot read this private chat. Each read/send includes the selected mentor ID, which the database compares with the current locked assignment; stale assignments are rejected. History is isolated by student/mentor pair. Conversations refresh every 3 seconds and contacts every 5 seconds; logout/account/contact changes cancel requests.

| Identity | Label | Color |
| --- | --- | --- |
| Support | soporte | Yellow |
| Mentor | mentor | Green |
| Administrator | administrador | Blue |
| Student or unknown | No staff badge | — |

Names and badges come from actual profile metadata. Plans and job titles do not determine staff identity. Support remains a separate ticket workflow. No forum or message data is stored in browser localStorage, and no example content or synthetic replies are supplied.

Use the existing local Supabase project `comunidad-del-intercambio` and real provisioned accounts. The backend includes two reviewed additive migrations: `20261111000000_legacy_communication_prerequisites.sql` then `20261111000100_real_communications.sql`. Commit the prerequisite migration before applying communications. Do not replay historical pending migrations indiscriminately on a legacy database: unrelated support/live/video changes require separate review. Legacy academic screens may report their own schema gaps; communication uses independent API requests and never masks those failures with fabricated data.

For the verified local runtime, use API port 3100 and frontend 5180 to avoid unrelated listeners. In PowerShell, set `$env:VITE_API_URL='http://127.0.0.1:3100'` for the frontend process, then run `npm run dev -- --host 127.0.0.1 --port 5180 --strictPort`. Open `http://127.0.0.1:5180/comunidad` or `/mensajes` and authenticate with an existing account. Backend uses `PORT=3100`; service credentials remain server-only.
