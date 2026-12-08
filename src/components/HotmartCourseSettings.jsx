import { useEffect, useRef, useState } from "react";
import { api } from "../services/api";

const emptyOffer = { productUcode: "", checkoutUrl: "", durationDays: "", enabled: false };

function formValues(offer) {
  return offer ? {
    productUcode: offer.product_ucode,
    checkoutUrl: offer.checkout_url,
    durationDays: String(offer.duration_days),
    enabled: offer.enabled,
  } : emptyOffer;
}

export function HotmartCourseSettings({ courseId }) {
  const [configuration, setConfiguration] = useState(null);
  const [form, setForm] = useState(emptyOffer);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const activeRequest = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    activeRequest.current = controller;
    api.hotmart.configuration(courseId, { signal: controller.signal }).then((configuration) => {
      if (controller.signal.aborted) return;
      setConfiguration(configuration);
      setForm(formValues(configuration.offer));
    }).catch((error) => {
      if (!controller.signal.aborted) setError(error.message);
    });
    return () => controller.abort();
  }, [courseId]);

  function change(event) {
    const { name, type, value, checked } = event.target;
    setForm((previous) => ({ ...previous, [name]: type === "checkbox" ? checked : value }));
    setMessage("");
    setError("");
  }

  async function save(event) {
    event.preventDefault();
    const signal = activeRequest.current.signal;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const offer = await api.hotmart.save(courseId, {
        ...form,
        productUcode: form.productUcode.trim(),
        checkoutUrl: form.checkoutUrl.trim(),
        durationDays: Number(form.durationDays),
      }, { signal });
      if (signal.aborted) return;
      setForm(formValues(offer));
      setMessage("Oferta de Hotmart guardada.");
    } catch (error) {
      if (!signal.aborted) setError(error.message);
    } finally {
      if (!signal.aborted) setSaving(false);
    }
  }

  return (
    <article className="card" aria-labelledby="hotmart-settings-title">
      <h2 id="hotmart-settings-title">Pagos con Hotmart</h2>
      <p className="text-xs leading-5 text-subtle">
        Vincula una oferta de pago único. Una compra aprobada da acceso al programa completo durante los días indicados.
      </p>
      {error && <p role="alert" className="mt-3 text-xs text-danger">{error}</p>}
      {message && <p role="status" className="mt-3 text-xs text-brand">{message}</p>}
      {!configuration && !error && <p role="status" className="mt-3 text-xs text-subtle">Cargando oferta…</p>}
      {configuration && (
        <>
          {!configuration.ready && (
            <p className="mt-3 text-xs font-medium text-muted">
              La oferta se puede guardar. Para publicarla, configura el Hottok en el servidor de la plataforma.
            </p>
          )}
          <form onSubmit={save} className="mt-4">
            <label className="sm:grid sm:grid-cols-[1fr_2fr]">
              UCODE del producto
              <input name="productUcode" value={form.productUcode} onChange={change} maxLength={100} required disabled={saving} />
            </label>
            <label className="sm:grid sm:grid-cols-[1fr_2fr]">
              Enlace directo de la oferta
              <input name="checkoutUrl" type="url" value={form.checkoutUrl} onChange={change} maxLength={2048} placeholder="https://pay.hotmart.com/…?off=…" required disabled={saving} />
            </label>
            <label className="sm:grid sm:grid-cols-[1fr_2fr]">
              Duración del acceso en días
              <input name="durationDays" type="number" min={1} max={3650} step={1} value={form.durationDays} onChange={change} required disabled={saving} />
            </label>
            <label className="!flex !items-center gap-2">
              <input name="enabled" type="checkbox" className="!m-0 !min-h-0 !w-auto accent-brand" checked={form.enabled} onChange={change} disabled={saving || (!configuration.ready && !form.enabled)} />
              Mostrar oferta en Mis programas
            </label>
            <p className="text-xs leading-5 text-subtle">
              Al ocultarla, la plataforma seguirá procesando los pagos hechos con ese enlace. Desactiva la oferta en Hotmart para cerrar la venta.
            </p>
            <button className="btn btn-primary" disabled={saving}>
              {saving ? "Guardando…" : "Guardar oferta"}
            </button>
          </form>
          {configuration.reviews.length > 0 && (
            <section className="mt-5 border-t border-line pt-4">
              <h3 className="text-sm font-bold text-ink">Últimas compras por revisar</h3>
              <p className="mt-1 text-xs leading-5 text-subtle">
                Busca la transacción en Hotmart. Si la cuenta estaba pendiente de activar, reenvía el evento tras su activación.
              </p>
              <ul className="mt-2 divide-y divide-line">
                {configuration.reviews.map((purchase) => (
                  <li key={purchase.transaction_code} className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs">
                    <span className="font-medium text-ink">{purchase.transaction_code}</span>
                    <span className="text-subtle">
                      {purchase.state === "awaiting_account" ? "Sin cuenta de estudiante verificada" : "Acceso gestionado por el equipo"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </article>
  );
}
