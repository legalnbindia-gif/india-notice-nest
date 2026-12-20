import type { ReactNode } from "react";
import { SiteFooter, SiteMasthead } from "./SiteFooter";
import { ORG_TAGLINE, type LegalBlock, type LegalDocument } from "@/lib/legal";

function Block({ block }: { block: LegalBlock }): ReactNode {
  return (
    <>
      {block.p && <p>{block.p}</p>}
      {block.ul && (
        <ul className="list-disc space-y-1 pl-6">
          {block.ul.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      )}
    </>
  );
}

export function LegalPage({ document }: { document: LegalDocument }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteMasthead />
      <main className="mx-auto max-w-3xl px-4 py-10 leading-relaxed">
        <h1 className="font-serif text-3xl font-semibold">{document.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Last Updated: {document.lastUpdated}
        </p>

        <div className="mt-6 space-y-4">
          {document.intro.map((block, index) => (
            <Block key={`intro-${index}`} block={block} />
          ))}
          {document.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="mt-6 font-serif text-xl font-semibold">{section.heading}</h2>
              <div className="mt-2 space-y-3">
                {section.blocks.map((block, index) => (
                  <Block key={`${section.heading}-${index}`} block={block} />
                ))}
              </div>
            </section>
          ))}
          <section>
            <h2 className="mt-6 font-serif text-xl font-semibold">{document.contact.heading}</h2>
            <div className="mt-2 space-y-1">
              {document.contact.lines.map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
          </section>
        </div>

        <p className="mt-10 border-t border-border pt-4 text-sm text-muted-foreground">
          {ORG_TAGLINE}
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
