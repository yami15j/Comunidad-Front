import { ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../services/api";

export function HotmartPrograms({ courses }) {
  const [offers, setOffers] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    let loading = false;
    async function load() {
      if (loading) return;
      loading = true;
      try {
        const catalog = await api.hotmart.catalog({ signal: controller.signal });
        if (!controller.signal.aborted) setOffers(catalog);
      } catch {
        if (!controller.signal.aborted) setOffers([]);
      } finally {
        loading = false;
      }
    }
    load();
    window.addEventListener("focus", load);
    return () => {
      controller.abort();
      window.removeEventListener("focus", load);
    };
  }, []);

  const owned = new Set(courses.map((course) => course.id));
  const available = offers.filter((offer) => !owned.has(offer.course_id));
  if (!available.length) return null;

  return (
    <section aria-labelledby="hotmart-programs-title" className="space-y-4 border-t border-line pt-6">
      <header className="border-l-2 border-brand pl-3">
        <h2 id="hotmart-programs-title" className="!m-0 !bg-transparent !p-0 text-base font-extrabold text-ink">
          Programas para comprar
        </h2>
        <p className="mt-1 text-xs leading-5 text-subtle">
          Usa el correo de tu cuenta al pagar en Hotmart. Tu programa aparecerá aquí cuando Hotmart confirme el pago.
        </p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {available.map((offer) => (
          <li key={offer.course_id} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
            <div className="flex-1 space-y-2">
              <h3 className="text-sm font-bold text-ink">{offer.title}</h3>
              <p className="line-clamp-3 text-xs leading-5 text-muted">{offer.description}</p>
              <p className="text-xs font-semibold text-brand">
                Acceso por {offer.duration_days} {offer.duration_days === 1 ? "día" : "días"}
              </p>
            </div>
            <a
              href={offer.checkout_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm self-start"
              aria-label={`Comprar ${offer.title} en Hotmart (abre en otra pestaña)`}
            >
              Comprar en Hotmart <ExternalLink size={13} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
