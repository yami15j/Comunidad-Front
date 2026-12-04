import React from "react";
import { LegalLinks } from "../components/LegalLinks";
import { Brand } from "../components/ui";

const dateFormat = new Intl.DateTimeFormat("es-EC", { dateStyle: "long", timeZone: "UTC" });
const linkClass = "rounded text-brand-hover underline decoration-brand/45 underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand";

function ContentsLinks({ sections }) {
  return (
    <ol className="grid list-decimal gap-2 pl-5 text-sm leading-5 marker:text-subtle">
      {sections.map(({ id, title }) => (
        <li key={id} className="pl-0.5">
          <a href={`#${id}`} className="block rounded py-0.5 text-muted underline-offset-4 hover:text-brand-hover hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
            {title}
          </a>
        </li>
      ))}
    </ol>
  );
}

export function LegalDocumentView({ legalDocument }) {
  const { path, title, summary, revisedOn, sections } = legalDocument;

  return (
    <div className="min-h-dvh bg-surface text-ink">
      <header className="border-t-4 border-b border-t-brand border-b-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-5 py-3 sm:px-8">
          <Brand />
          <a
            href="/"
            className="inline-flex min-h-10 items-center rounded-lg border border-line px-3 text-sm font-semibold text-ink hover:border-brand hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Volver a la plataforma
          </a>
        </div>
      </header>

      <main aria-labelledby="legal-title">
        <div className="border-b border-line bg-feature px-5 py-12 text-center text-feature-ink sm:px-8 sm:py-16 lg:py-20">
          <h1 id="legal-title" className="text-4xl !leading-tight !font-extrabold !tracking-[-0.04em] sm:text-[2.5rem]">
            {title}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-feature-muted">{summary}</p>
          <LegalLinks currentPath={path} onFeature className="mt-5 justify-center text-sm sm:mt-7" />
        </div>

        <div className="mx-auto max-w-6xl px-5 pt-8 pb-14 sm:px-8 sm:pt-12 lg:pt-14 lg:pb-20">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-line pb-5">
            <div>
              <p className="text-base font-bold">Comunidad del Intercambio</p>
              <p className="mt-1 text-sm text-subtle">Última revisión el <time dateTime={revisedOn}>{dateFormat.format(new Date(revisedOn))}</time></p>
            </div>
            <p className="text-sm font-semibold text-warning">Borrador para revisión</p>
          </div>

          <details className="mb-8 rounded-xl border border-line bg-canvas px-4 py-3 lg:hidden">
            <summary className="cursor-pointer rounded text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">En este documento</summary>
            <nav aria-label="En este documento" className="mt-4">
              <ContentsLinks sections={sections} />
            </nav>
          </details>

          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-12">
            <nav aria-label="En este documento" className="sticky top-6 hidden max-h-[calc(100dvh-3rem)] self-start overflow-y-auto rounded-xl border border-line bg-canvas p-5 lg:col-start-2 lg:row-start-1 lg:block">
              <p className="mb-4 text-sm font-bold">En este documento</p>
              <ContentsLinks sections={sections} />
            </nav>

            <article className="space-y-8 sm:space-y-10 lg:col-start-1 lg:row-start-1" aria-labelledby="legal-title">
              {sections.map(({ id, title, paragraphs = [], items, links }, index) => (
                <section key={id} id={id} tabIndex={-1} className="scroll-mt-6 border-b border-line pb-8 last:border-0 last:pb-0 sm:pb-10">
                  <h2 className="text-lg font-bold sm:text-xl">{index + 1}. {title}</h2>
                  <div className="mt-3 space-y-3.5 text-base leading-7 text-muted sm:leading-8">
                    {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                    {items && (
                      <ul className="list-disc space-y-2 pl-5 marker:text-brand">
                        {items.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    )}
                    {links && (
                      <ul className="grid gap-2">
                        {links.map(({ label, href }) => (
                          <li key={href}><a href={href} className={`${linkClass} wrap-anywhere`}>{label}</a></li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>
              ))}
            </article>
          </div>
        </div>
      </main>
    </div>
  );
}
