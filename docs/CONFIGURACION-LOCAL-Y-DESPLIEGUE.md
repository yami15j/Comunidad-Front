# Configuración local y despliegue

Comunidad del Intercambio usa React y Vite para el portal, NestJS para la API y Supabase para la base de datos, autenticación y archivos. Los bloques contienen URLs públicas y marcadores para las credenciales.

| Componente | Desarrollo local | Producción |
| --- | --- | --- |
| Frontend, repositorio Comunidad-Front | `http://localhost:5174` | `https://comunidad-front.vercel.app` en Vercel |
| Backend, repositorio ComDelIntercambio | `http://localhost:3000` | `https://comdelintercambio.onrender.com` en Render |
| Supabase | Proyecto alojado autorizado o proyecto local con Docker | Proyecto alojado de producción |

## 1. Frontend local

En la raíz de `traction-frontend`, crea o edita `.env.local`.

```dotenv
VITE_API_URL=http://localhost:3000
```

El portal lee esta variable para encontrar la API. Reinicia Vite después de cambiarla. Las variables con prefijo `VITE_` que usa el portal quedan accesibles en el navegador. Guarda las credenciales del servidor en los ajustes privados de la API. [Variables de entorno de Vite](https://vite.dev/guide/env-and-mode)

## 2. Backend local

En la raíz de `traction`, completa el archivo `.env` que tienes abierto. Para una instalación nueva, puedes copiar `.env.example` como punto de partida. Conserva los valores válidos que ya tengas y sustituye los marcadores según el proyecto que vas a usar.

```dotenv
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:5174
CORS_ORIGINS=http://localhost:5174

SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_ANON_KEY=TU_CLAVE_ANON_DE_SUPABASE
SUPABASE_SERVICE_ROLE_KEY=TU_CLAVE_SERVICE_ROLE_DE_SUPABASE

PASSWORD_RECOVERY_PROVIDER=supabase
VIDEO_RETENTION_DAYS=180

# Invitaciones por correo
# RESEND_API_KEY=TU_CLAVE_DE_RESEND
# RESEND_FROM_EMAIL="Comunidad del Intercambio <acceso@tu-dominio.com>"

# Meeting SDK, para la integración de Zoom dentro del portal
# ZOOM_MEETING_CLIENT_ID=TU_CLIENT_ID_DE_ZOOM
# ZOOM_MEETING_CLIENT_SECRET=TU_CLIENT_SECRET_DE_ZOOM

# Webhook de Hotmart en un entorno que pueda recibirlo
# HOTMART_WEBHOOK_TOKEN=TU_HOTTOK_DE_HOTMART

# Límite opcional para archivos, en bytes
# VIDEO_MAX_UPLOAD_BYTES=52428800
```

La instalación local revisada apunta a un proyecto alojado de Supabase. Obtén su URL y sus claves desde **Connect** o **Settings → API Keys**. Los tres valores deben corresponder al mismo proyecto. Si ya están configurados en tu `.env` para ese proyecto, consérvalos. [Claves de Supabase](https://supabase.com/docs/guides/getting-started/api-keys)

Para una base aislada de desarrollo, instala Docker y ejecuta estos comandos desde la raíz de `traction`. Usa la URL que indique `db:status`, normalmente `http://127.0.0.1:54321`, y las claves locales que devuelve. La salida de `db:status` contiene credenciales. [Supabase local](https://supabase.com/docs/guides/local-development)

```powershell
npm.cmd ci
npm.cmd run db:start
npm.cmd run db:status
```

### Ejecutar ambos proyectos en Windows

Con Node.js 24, abre una terminal PowerShell en cada repositorio.

| Terminal | Comandos |
| --- | --- |
| Backend, raíz de `traction` | `npm.cmd ci` y luego `npm.cmd run dev:api` |
| Frontend, raíz de `traction-frontend` | `npm.cmd ci` y luego `npm.cmd run dev` |

Abre [el estado de la API local](http://localhost:3000/health) y comprueba que devuelva `status: ok`. Después abre [el inicio de sesión local](http://localhost:5174/login) y prueba con una cuenta del Supabase configurado. Si abres el portal por `http://127.0.0.1:5174`, añade ese origen a `CORS_ORIGINS` y ajusta `FRONTEND_URL` si quieres que los correos regresen a esa dirección.

## 3. Frontend en Vercel

En el proyecto **Comunidad-Front**, abre **Settings → Environment Variables**. Crea esta variable en **Production** y genera un nuevo despliegue. Configúrala también en **Preview** si esa versión debe usar la misma API. Cada origen de Preview autorizado también debe figurar en el CORS de la API que utilizará. [Variables de Vercel](https://vercel.com/docs/environment-variables)

```dotenv
VITE_API_URL=https://comdelintercambio.onrender.com
```

| Ajuste | Valor |
| --- | --- |
| Framework Preset | Vite |
| Root Directory | Raíz del repositorio Comunidad-Front |
| Build Command | `npm run build` |
| Output Directory | `dist` |

El `vercel.json` del repositorio contiene la regla para abrir directamente rutas como `/login`, `/recuperar-contrasena` y `/activar-cuenta`. [Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite)

## 4. Backend en Render

En **Render → servicio ComDelIntercambio → Environment**, agrega las variables como pares de nombre y valor. Usa los valores del proyecto de Supabase de producción.

```dotenv
NODE_ENV=production
FRONTEND_URL=https://comunidad-front.vercel.app
CORS_ORIGINS=https://comunidad-front.vercel.app
PUBLIC_API_URL=https://comdelintercambio.onrender.com

SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_ANON_KEY=TU_CLAVE_ANON_DE_SUPABASE
SUPABASE_SERVICE_ROLE_KEY=TU_CLAVE_SERVICE_ROLE_DE_SUPABASE

PASSWORD_RECOVERY_PROVIDER=supabase
VIDEO_RETENTION_DAYS=180

# Agrega las variables de las integraciones que habilites.
# RESEND_API_KEY=TU_CLAVE_DE_RESEND
# RESEND_FROM_EMAIL=Comunidad del Intercambio <acceso@tu-dominio.com>
# HOTMART_WEBHOOK_TOKEN=TU_HOTTOK_DE_HOTMART
# ZOOM_MEETING_CLIENT_ID=TU_CLIENT_ID_DE_ZOOM
# ZOOM_MEETING_CLIENT_SECRET=TU_CLIENT_SECRET_DE_ZOOM
# VIDEO_MAX_UPLOAD_BYTES=52428800
```

| Ajuste del servicio web | Valor |
| --- | --- |
| Repositorio | ComDelIntercambio |
| Root Directory | Raíz del repositorio, donde está el `package.json` de los workspaces |
| Runtime | Node, con Node.js 24 |
| Build Command | `npm ci && npm run build --workspace api` |
| Start Command | `npm run start:prod --workspace api` |
| Health Check Path | `/health` |

- **Puerto.** Nest lee `PORT` del entorno. Render proporciona `10000` por defecto. Si el servicio tiene un `PORT` configurado explícitamente, usa su valor actual. El puerto de escucha queda detrás de la URL pública HTTPS. [Puertos de Render](https://render.com/docs/web-services#port-binding)
- **Proxy.** Para `TRUST_PROXY`, conserva el valor validado en el servicio actual. En un servicio nuevo, configura esta variable según los proxies de confianza de esa instalación. La API usa el protocolo reenviado para reconocer HTTPS y la IP para limitar intentos de acceso. `loopback` en `deploy/production.env.example` corresponde al ejemplo con Caddy en la misma máquina. [Ajuste de proxy en Express](https://expressjs.com/en/guide/behind-proxies/)
- **Orígenes permitidos.** En `CORS_ORIGINS` anota los orígenes HTTPS desde los que se abrirá el portal. Separa varios con comas. Registra cada origen sin rutas ni barra al final.
- **Direcciones públicas.** `PUBLIC_API_URL` apunta a la API de Render. `FRONTEND_URL` apunta al portal y se usa en enlaces de correo. Si el dominio principal del portal cambia, actualiza también CORS y las redirecciones de Supabase.

Guarda, despliega la API y verifica [el estado de la API publicada](https://comdelintercambio.onrender.com/health). Después prueba el inicio de sesión en Vercel. Si el navegador muestra un error de CORS, compara el origen de la barra de direcciones con `CORS_ORIGINS`. Si la API redirige repetidamente o responde «Esta operación requiere HTTPS», revisa `PUBLIC_API_URL` y el proxy de confianza. [Variables y secretos de Render](https://render.com/docs/configure-environment-variables)

## 5. Variables adicionales y credenciales

| Variable | Función y ubicación |
| --- | --- |
| `PASSWORD_RECOVERY_PROVIDER` | `supabase` activa el flujo de recuperación actual. Backend local y Render. |
| `RESEND_API_KEY` | Clave de API de Resend para las invitaciones. Backend local o Render según el entorno. |
| `RESEND_FROM_EMAIL` | Remitente con un dominio verificado en Resend. Las invitaciones requieren la clave y este remitente. |
| `ZOOM_MEETING_CLIENT_ID` y `ZOOM_MEETING_CLIENT_SECRET` | Credenciales de Zoom Meeting SDK. Se guardan en la API. |
| `HOTMART_WEBHOOK_TOKEN` | Hottok de la cuenta de Hotmart. La API lo compara con el encabezado `X-HOTMART-HOTTOK`. |
| `VIDEO_RETENTION_DAYS` | Retención de archivos subidos a Supabase Storage. El valor predeterminado y máximo del código es `180` días. |
| `VIDEO_MAX_UPLOAD_BYTES` | Límite opcional de subida. `52428800` bytes equivalen a 50 MiB. El límite de Supabase Storage se configura por separado. |
| `DATABASE_URL` | Conexión directa a PostgreSQL para herramientas de base de datos. La API obtiene su conexión a través de `SUPABASE_URL` y las claves de Supabase. |
| `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` | Figuran en el ejemplo del backend para el entorno auxiliar `apps/web`. El portal Comunidad-Front usa `VITE_API_URL`. |
| `RENDER_GIT_COMMIT` | Render la proporciona automáticamente. La API la lee para informar la revisión en `/health`. |

En tu `traction/.env` se encontraron las variables principales de Supabase, las dos de Zoom, el token de Hotmart y una clave de Resend. `RESEND_FROM_EMAIL` estaba sin valor. Esta revisión comprobó presencia en el archivo local. Puedes consultar los valores activos de producción en el panel privado de Render.

## 6. Configuración en los proveedores

### Supabase y correos

- Para un proyecto nuevo, aplica las migraciones del backend, en `supabase/migrations`. Para un proyecto alojado, vincula el repositorio con `npx.cmd supabase link --project-ref TU_REFERENCIA`, revisa el destino con `npx.cmd supabase db push --linked --dry-run` y ejecuta `npx.cmd supabase db push --linked` cuando corresponda aplicar las migraciones. [Entornos de Supabase](https://supabase.com/docs/guides/deployment/managing-environments)
- En **Authentication → URL Configuration**, usa `https://comunidad-front.vercel.app` como **Site URL** de producción. Añade `https://comunidad-front.vercel.app/recuperar-contrasena` en **Redirect URLs**. Si ese mismo Supabase también se usa para desarrollo, añade `http://localhost:5174/recuperar-contrasena`. La invitación que envía la API por Resend lleva al portal en `/activar-cuenta`. [URLs de redirección de Supabase](https://supabase.com/docs/guides/auth/redirect-urls)
- Configura el SMTP directamente en Supabase Auth para la recuperación por correo. El backend incluye la plantilla `supabase/templates/recovery.html`. Si el equipo usa Gmail, el ejemplo del repositorio indica servidor `smtp.gmail.com`, puerto `587` y contraseña de aplicación guardada en Supabase. Para las invitaciones, configura las dos variables de Resend en la API. [SMTP de Supabase Auth](https://supabase.com/docs/guides/auth/auth-smtp)

### Zoom

El portal actual abre la reunión en Zoom mediante **Ingresar a Zoom**. En **Agendar Vivos & Replays**, registra el enlace HTTPS del participante y, cuando corresponda, el ID de reunión y su código de acceso. Este recorrido funciona con los datos de la clase. Las dos variables de Meeting SDK se usarían para entrar dentro del portal. El componente existe y está pendiente de conectarse a la navegación actual. [Credenciales de Zoom Meeting SDK](https://developers.zoom.us/docs/meeting-sdk/auth/)

### Vimeo

En **Agendar Vivos & Replays → Grabaciones → Publicar grabación**, selecciona **Enlace de video** y pega el enlace HTTPS completo de Vimeo. Para videos no listados, incluye el código privado del enlace. Si el video permite inserción solo en dominios específicos, añade `comunidad-front.vercel.app` en **Share → Embed → Specific domains**. Comprueba la reproducción con una cuenta que tenga matrícula y acceso a la grabación. Este flujo funciona sin variables de API de Vimeo. [Privacidad de inserción de Vimeo](https://help.vimeo.com/hc/en-us/articles/30030693052305-How-do-I-set-up-domain-level-privacy)

### Hotmart

En Hotmart, configura el webhook de compra versión `2.0.0` hacia `https://comdelintercambio.onrender.com/payments/hotmart/webhook`. Guarda el Hottok en `HOTMART_WEBHOOK_TOKEN` dentro de Render. En el portal, vincula el producto y su oferta al programa desde **Información del curso → Pagos con Hotmart**. Para probar la recepción local de eventos, Hotmart necesita una URL HTTPS a la que pueda llegar desde fuera de tu equipo. [Webhook de compras de Hotmart](https://developers.hotmart.com/docs/es/2.0.0/webhook/purchase-webhook/)

## 7. Material para compartir

Puedes compartir esta guía, los nombres de variables y las plantillas con marcadores. Conserva `traction/.env`, `traction-frontend/.env.local` y `.env.seed.local` en el entorno privado. Guarda las credenciales de producción en los paneles de los proveedores. Mantén fuera del repositorio y de la tesis las credenciales de Supabase, Resend, SMTP, Zoom SDK y Hotmart, las contraseñas de acceso, los enlaces privados de grabaciones y los códigos de clases.
