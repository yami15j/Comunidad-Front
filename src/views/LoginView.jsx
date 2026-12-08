import React, { useId, useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  LoaderCircle,
  ArrowUpRight,
} from "lucide-react";
import loginBackground from "../assets/login-background.png";
import loginFormBackground from "../assets/login-form-background.png";
import { Brand, Dialog } from "../components/ui";
import { privacyPath, termsPath } from "../data/legalDocuments";

const gmailInbox = "https://mail.google.com/mail/u/";
const cornerArtwork =
  "bg-(image:--login-form-background) bg-no-repeat [filter:hue-rotate(7deg)_saturate(1.08)] dark:[filter:invert(1)_hue-rotate(180deg)_saturate(1.4)_contrast(1.12)_brightness(1.45)]";

export function LoginView({ onLogin, onRecover }) {
  const passwordId = useId();
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryBusy, setRecoveryBusy] = useState(false);
  const [recoveryMessage, setRecoveryMessage] = useState("");
  const [recoveryError, setRecoveryError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const recoveryAddress = recoveryEmail.trim();
  const isGmailAddress = /@(?:gmail|googlemail)\.com$/i.test(recoveryAddress);
  const recoveryInbox = isGmailAddress
    ? `${gmailInbox}?${new URLSearchParams({ authuser: recoveryAddress.toLowerCase() })}`
    : gmailInbox;

  async function submit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    setError("");
    setIsSubmitting(true);
    try {
      await onLogin({ email: email.trim(), password, rememberMe });
    } catch (failure) {
      setError(failure.message || "No se pudo completar la operación.");
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <div className="grid min-h-dvh grid-cols-1 bg-surface lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative isolate hidden min-h-dvh items-center justify-center overflow-hidden px-6 py-10 lg:flex xl:px-10">
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 left-1 overflow-hidden rounded-l-2xl bg-slate-900 bg-cover bg-[position:40%_center]"
          style={{ backgroundImage: `linear-gradient(180deg, rgb(5 18 36 / 70%) 0% 56%, rgb(5 18 36 / 32%) 84%), url(${loginBackground})` }}
        />
        <div className="relative -translate-y-[6vh] text-center">
          <Brand light centered />
          <p className="mt-8 text-lg font-semibold text-slate-100 xl:mt-10 xl:text-xl">
            Conecta · Aprende ·{" "}
            <span className="relative text-sky-400 after:pointer-events-none after:absolute after:-bottom-3 after:left-1/2 after:h-3 after:w-[115%] after:-translate-x-1/2 after:-rotate-10 after:rounded-[50%] after:border-t-[3px] after:border-sky-500">
              Crece
            </span>
          </p>
        </div>
      </aside>
      <main className="relative isolate flex min-h-dvh min-w-0 flex-col bg-[#f8fafe] bg-[radial-gradient(ellipse_at_52%_46%,white_10%,#eff4fb_100%)] px-5 py-5 sm:px-12 sm:py-7 dark:bg-canvas dark:bg-none">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden dark:mix-blend-screen"
          style={{ "--login-form-background": `url(${loginFormBackground})` }}
        >
          <div className={`absolute inset-x-0 top-0 aspect-video max-h-[56%] bg-[length:140%_auto] bg-[position:right_top] [mask-image:linear-gradient(black_57%,transparent_84%)] ${cornerArtwork}`} />
          <div className={`absolute inset-x-0 bottom-0 aspect-video max-h-[50%] bg-[length:100%_auto] bg-bottom [mask-image:linear-gradient(transparent_31%,black_59%)] ${cornerArtwork}`} />
        </div>
        <div className="mx-auto flex w-[95%] max-w-[312px] flex-1 flex-col justify-center py-4 sm:w-full sm:max-w-[380px] sm:py-8 lg:pt-28 lg:pb-12">
          <div className="mb-4 max-sm:-translate-y-[clamp(2rem,7dvh,3rem)] max-sm:scale-105 sm:mb-7 lg:hidden">
            <Brand centered compact />
          </div>
          <h1 className="text-center text-2xl leading-tight font-extrabold tracking-[-0.045em] max-sm:-translate-y-6 sm:text-4xl">
            Inicia sesión
          </h1>
          <form onSubmit={submit} className="mt-11 space-y-3 max-sm:-translate-y-4 sm:mt-9 sm:space-y-5">
            <label className="grid gap-1.5 text-xs font-semibold text-muted sm:gap-2">
              <span className="text-[15px] font-extrabold sm:text-sm sm:font-bold">Correo electrónico</span>
              <input
                type="email"
                autoComplete="email"
                required
                disabled={isSubmitting}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@correo.com"
                className="w-full !rounded-[20px] text-[13px] sm:text-sm"
              />
            </label>
            <div className="grid gap-1.5 sm:gap-2">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs font-semibold">
                <label htmlFor={passwordId} className="text-[15px] font-extrabold text-muted sm:text-sm sm:font-bold">Contraseña</label>
                {onRecover && (
                  <button
                    type="button"
                    className="ml-auto text-brand hover:underline max-sm:-my-1 max-sm:py-1"
                    onClick={() => {
                      setRecoveryEmail(email);
                      setRecoveryError("");
                      setRecoveryMessage("");
                      setRecoveryOpen(true);
                    }}
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id={passwordId}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  disabled={isSubmitting}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  className="w-full !rounded-[20px] !pr-12 text-base sm:!pr-11 sm:text-sm"
                />
                <button
                  type="button"
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  className="absolute top-1/2 right-1 grid size-11 -translate-y-1/2 place-items-center rounded-lg text-subtle hover:text-brand sm:right-2 sm:size-8"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <label className="flex w-fit origin-left -translate-y-1.5 scale-90 cursor-pointer items-center gap-2 text-[10px] text-muted sm:-translate-y-3">
              <input
                type="checkbox"
                className="size-3.5"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Recordarme en este dispositivo
            </label>
            {error && (
              <div role="alert" className="flex items-start gap-2.5">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary !min-h-11 w-full !rounded-[20px] !text-sm"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Conectando...
                </>
              ) : (
                <>
                  Ingresar
                  <ArrowRight size={17} aria-hidden="true" />
                </>
              )}
            </button>
          </form>
          <p className="mx-auto mt-5 max-w-xs text-center text-[0.6875rem] leading-[1.15rem] text-muted max-sm:-translate-y-4 sm:mt-8 sm:text-xs sm:leading-5">
            Al ingresar a la plataforma, aceptas los{" "}
            <a href={termsPath} className="font-semibold text-brand underline underline-offset-2">Términos de uso</a>
            {" "}y la{" "}
            <a href={privacyPath} className="font-semibold text-brand underline underline-offset-2">Política de privacidad</a>.
          </p>
        </div>
        <footer className="text-center">
          <p className="text-[10px] text-subtle/70">Comunidad del Intercambio</p>
        </footer>
      </main>
      <Dialog open={recoveryOpen} onClose={() => { if (!recoveryBusy) setRecoveryOpen(false); }} title="Recuperar contraseña" className="max-w-sm">
        <form className="grid gap-4" onSubmit={async event => {
          event.preventDefault(); if (recoveryBusy || recoveryMessage) return;
          setRecoveryBusy(true); setRecoveryError("");
          try {
            const result = await onRecover(recoveryAddress);
            setRecoveryMessage(result.message);
          }
          catch (failure) { setRecoveryError(failure.message); }
          finally { setRecoveryBusy(false); }
        }}>
          <p className="text-xs leading-6 text-subtle">Escribe el correo de tu cuenta. Te enviaremos un enlace para crear una contraseña nueva.</p>
          <label className="grid gap-2 text-xs font-semibold">Correo electrónico<input type="email" autoComplete="email" required value={recoveryEmail} onChange={event => { setRecoveryEmail(event.target.value); setRecoveryMessage(""); }} disabled={recoveryBusy} /></label>
          {recoveryError && <p role="alert" className="text-xs text-danger">{recoveryError}</p>}
          {recoveryMessage && (
            <p role="status" className="rounded-xl border border-brand-line bg-brand-soft p-3 text-xs leading-6 text-brand">
              {recoveryMessage} Abre tu correo en otra pestaña y sigue el enlace. Revisa también la carpeta de spam.
            </p>
          )}
          {recoveryMessage ? (
            <a className="btn btn-primary" href={recoveryInbox} target="_blank" rel="noopener noreferrer">
              Abrir Gmail <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          ) : (
            <button className="btn btn-primary" disabled={recoveryBusy}>{recoveryBusy ? "Enviando…" : "Enviar enlace de recuperación"}</button>
          )}
        </form>
      </Dialog>
    </div>
  );
}
export default LoginView;
