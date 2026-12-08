import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CircleCheck,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { Brand } from "../components/ui";
import { LegalLinks } from "../components/LegalLinks";
import { api } from "../services/api";

export function readPasswordRecovery(location) {
  const params = new URLSearchParams(location.hash.replace(/^#/, ""));
  const token = params.get("token");
  if (location.pathname === "/activar-cuenta") {
    return { activation: true, token, challenge: params.get("challenge") };
  }
  const queryChallenge = new URLSearchParams(location.search || "").get("challenge");
  if (location.pathname === "/recuperar-contrasena" && token) {
    return { token, challenge: params.get("challenge") || queryChallenge };
  }
  const isRecovery = params.get("type") === "recovery";
  if (!isRecovery && location.pathname !== "/recuperar-contrasena") return null;
  return {
    accessToken: isRecovery ? params.get("access_token") : null,
    challenge: queryChallenge,
  };
}

function PasswordField({ id, label, value, onChange, disabled, hint, invalid }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-[13px] font-semibold text-ink">{label}</label>
      <div className="relative">
        <LockKeyhole aria-hidden="true" size={17} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-subtle" />
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required
          aria-describedby={hint}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="!min-h-12 w-full !rounded-xl !pr-12 !pl-11 !text-base sm:!text-sm"
        />
        <button
          type="button"
          aria-label={`${visible ? "Ocultar" : "Mostrar"} ${label.toLowerCase()}`}
          aria-controls={id}
          disabled={disabled}
          onClick={() => setVisible((current) => !current)}
          className="absolute top-1/2 right-1.5 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-subtle hover:bg-elevated hover:text-brand focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
        >
          {visible ? <EyeOff aria-hidden="true" size={17} /> : <Eye aria-hidden="true" size={17} />}
        </button>
      </div>
    </div>
  );
}

export function PasswordRecoveryView({ recovery, onDone }) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mismatch, setMismatch] = useState(false);
  const [saved, setSaved] = useState(false);
  const [linkRejected, setLinkRejected] = useState(false);
  const { activation, token, accessToken, challenge } = recovery;
  const invalidLink = linkRejected || !((token || accessToken) && challenge);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    if (password !== confirmation) {
      setMismatch(true);
      setError("");
      return;
    }

    setBusy(true);
    setError("");
    try {
      if (activation) await api.activateAccount(token, password, challenge);
      else if (token) await api.resetPasswordWithLink(token, password, challenge);
      else await api.resetPassword(accessToken, password, challenge);
      setSaved(true);
      setPassword("");
      setConfirmation("");
    } catch (failure) {
      if (failure.status === 401) {
        setLinkRejected(true);
        setPassword("");
        setConfirmation("");
      } else {
        setError(failure.message || "Ocurrió un problema al guardar la contraseña. Intenta nuevamente.");
      }
    } finally {
      setBusy(false);
    }
  }

  const Icon = invalidLink ? TriangleAlert : saved ? CircleCheck : KeyRound;
  const formTitle = activation ? "Activa tu cuenta" : "Recupera tu contraseña";
  const resultTitle = activation ? "Tu cuenta está lista" : "Contraseña actualizada";

  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-4 py-6 sm:px-8 sm:py-10">
      <div className="grid w-full max-w-[1040px] overflow-hidden rounded-[26px] border border-line bg-surface shadow-[0_22px_70px_-45px_rgba(15,35,84,0.45)] lg:min-h-[600px] lg:grid-cols-[0.82fr_1fr]">
        <aside className="relative isolate flex flex-col justify-between overflow-hidden bg-slate-900 px-6 py-5 sm:px-9 lg:px-10 lg:py-9 dark:bg-feature">
          <div aria-hidden="true" className="pointer-events-none absolute -top-36 -right-40 -z-10 size-[430px] rounded-full border-[58px] border-sky-400/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -top-28 -right-28 -z-10 size-[460px] rounded-full border border-sky-300/15" />
          <Brand light />
          <div className="hidden max-w-[260px] lg:block">
            <span aria-hidden="true" className="mb-6 grid size-14 place-items-center rounded-2xl border border-sky-300/20 bg-sky-400/10 text-sky-300">
              <ShieldCheck size={30} strokeWidth={1.6} />
            </span>
            <p className="text-3xl leading-tight font-extrabold tracking-tight text-white">Protege tu cuenta</p>
            <p className="mt-3 text-sm leading-6 text-slate-300">Elige una contraseña que uses solo en Comunidad del Intercambio.</p>
          </div>
          <div className="hidden items-center gap-2 border-t border-white/10 pt-5 text-xs text-sky-200 lg:flex">
            <LockKeyhole aria-hidden="true" size={14} />
            Enlace personal de un solo uso
          </div>
        </aside>

        <section aria-labelledby="recovery-title" className="flex flex-col justify-center px-6 py-9 sm:px-10 sm:py-12 lg:px-14">
          <div className="mx-auto w-full max-w-[380px]">
            <span className={`mb-5 grid size-12 place-items-center rounded-2xl border ${invalidLink ? "border-danger-line bg-danger-soft text-danger" : "border-brand-line bg-brand-soft text-brand"}`}>
              <Icon aria-hidden="true" size={23} strokeWidth={1.75} />
            </span>
            <h1 id="recovery-title" className="!text-[27px] !leading-tight !font-extrabold !tracking-[-0.04em] sm:!text-[33px]">
              {invalidLink ? "Enlace inválido o vencido" : saved ? resultTitle : formTitle}
            </h1>

            {invalidLink && (
              <div className="mt-3">
                <p role="alert">
                  {activation ? "Pide a administración que te envíe otra invitación." : "Vuelve al inicio de sesión y solicita un enlace desde “¿Olvidaste tu contraseña?”."}
                </p>
                <button type="button" className="btn btn-primary mt-6 !min-h-12 w-full" onClick={onDone}>
                  <ArrowLeft aria-hidden="true" size={16} /> Volver al inicio de sesión
                </button>
              </div>
            )}

            {saved && (
              <div className="mt-3">
                <p role="status" className="text-sm leading-6 text-subtle">Ya puedes ingresar con tu correo y tu nueva contraseña.</p>
                <button type="button" className="btn btn-primary mt-6 !min-h-12 w-full" onClick={onDone}>
                  Iniciar sesión <ArrowRight aria-hidden="true" size={17} />
                </button>
              </div>
            )}

            {!invalidLink && !saved && (
              <>
                <p className="mt-3 text-sm leading-6 text-subtle">
                  {activation ? "Elige la contraseña con la que ingresarás a la plataforma." : "Elige una contraseña nueva para volver a ingresar a tu cuenta."}
                </p>
                <form className="mt-7 grid gap-5" onSubmit={submit} aria-busy={busy}>
                  <div>
                    <PasswordField id="recovery-password" label="Nueva contraseña" value={password} disabled={busy} hint="password-hint" onChange={(value) => { setPassword(value); setMismatch(false); setError(""); }} />
                    <p id="password-hint" className="mt-2 text-xs text-subtle">Usa al menos 8 caracteres.</p>
                  </div>
                  <PasswordField id="recovery-confirmation" label="Confirmar contraseña" value={confirmation} disabled={busy} invalid={mismatch} hint={mismatch ? "password-error" : undefined} onChange={(value) => { setConfirmation(value); setMismatch(false); setError(""); }} />
                  {(error || mismatch) && <p id="password-error" role="alert">{mismatch ? "Las contraseñas no coinciden." : error}</p>}
                  <button type="submit" className="btn btn-primary !min-h-12 w-full !text-sm" disabled={busy}>
                    {busy ? <><LoaderCircle aria-hidden="true" size={17} className="animate-spin" /> Guardando…</> : <>Guardar nueva contraseña <ArrowRight aria-hidden="true" size={17} /></>}
                  </button>
                  <button type="button" className="mx-auto inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-xs font-semibold text-subtle hover:text-brand focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none" disabled={busy} onClick={onDone}>
                    <ArrowLeft aria-hidden="true" size={15} /> Volver al inicio de sesión
                  </button>
                </form>
              </>
            )}
            {activation && <LegalLinks newTab className="mt-5 justify-center border-t border-line pt-3 text-xs" />}
          </div>
        </section>
      </div>
    </main>
  );
}
