import type { ReactNode } from "react";
import { isPlaceholder, SITE } from "@/lib/site";

interface LegalPageProps {
  title: string;
  children: ReactNode;
}

export function LegalPage({ title, children }: LegalPageProps) {
  return (
    <div className="px-4 py-16">
      <article className="mx-auto max-w-3xl space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-heading text-primary">{title}</h1>
          <p className="text-sm text-muted-foreground">
            Dernière mise à jour : {SITE.legalUpdatedAt}
          </p>
        </header>
        <div className="legal-content space-y-8 text-[15px] leading-relaxed text-foreground/90">
          {children}
        </div>
      </article>
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  );
}

/** Affiche une valeur de configuration, surlignée s'il s'agit d'un placeholder */
export function Value({ children }: { children: string }) {
  if (isPlaceholder(children)) {
    return (
      <mark className="rounded bg-amber-200/80 px-1 text-amber-950 dark:bg-amber-500/30 dark:text-amber-100">
        {children}
      </mark>
    );
  }
  return <>{children}</>;
}

/** Email de contact cliquable (ou placeholder surligné) */
export function ContactEmail() {
  if (isPlaceholder(SITE.contactEmail)) return <Value>{SITE.contactEmail}</Value>;
  return (
    <a href={`mailto:${SITE.contactEmail}`} className="text-primary underline underline-offset-2 hover:no-underline">
      {SITE.contactEmail}
    </a>
  );
}
