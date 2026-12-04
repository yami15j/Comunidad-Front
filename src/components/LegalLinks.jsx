import React from "react";
import { legalDocuments } from "../data/legalDocuments";

export function LegalLinks({ className = "", currentPath, newTab = false, onFeature = false }) {
  const linkColors = onFeature
    ? "text-feature-muted hover:text-feature-accent aria-[current=page]:text-feature-ink focus-visible:outline-feature-accent"
    : "text-muted hover:text-brand focus-visible:outline-brand";

  return (
    <nav aria-label="Documentos legales" className={`flex flex-wrap gap-x-4 gap-y-1 ${className}`}>
      {legalDocuments.map(({ path, title }) => (
        <a
          key={path}
          href={path}
          target={newTab ? "_blank" : undefined}
          rel={newTab ? "noopener noreferrer" : undefined}
          aria-current={path === currentPath ? "page" : undefined}
          className={`inline-flex min-h-8 items-center rounded underline-offset-4 hover:underline aria-[current=page]:font-bold aria-[current=page]:underline focus-visible:outline-2 focus-visible:outline-offset-2 ${linkColors}`}
        >
          {title}
          {newTab && <span className="sr-only"> (se abre en otra pestaña)</span>}
        </a>
      ))}
    </nav>
  );
}
