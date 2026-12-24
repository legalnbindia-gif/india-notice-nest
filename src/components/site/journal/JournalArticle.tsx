import { Link } from "@tanstack/react-router";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";

import type { BlogBlock } from "@/lib/blog";
import {
  formatJournalDate,
  getJournalCategory,
  getPrevNextEntries,
  getRelatedEntries,
  type JournalEntry,
} from "@/lib/journal";
import { journalArt } from "@/lib/journal-art";
import { NOTICE_PRICE_INR } from "@/lib/registry-demo";
import {
  JournalFooter,
  JournalMasthead,
  JournalShell,
  JournalSlip,
  useJournalTheme,
} from "./JournalChrome";

type JournalArticleProps = {
  entry: JournalEntry;
  onSearchSubmit: (value: string) => void;
};

export function JournalArticle({ entry, onSearchSubmit }: JournalArticleProps) {
  const { theme, toggleTheme } = useJournalTheme();
  const { post, blocks, faq, meta } = entry;
  const category = getJournalCategory(entry);
  const related = getRelatedEntries(entry);
  const { prev, next } = getPrevNextEntries(entry);

  const heads = blocks.flatMap((block, index) =>
    block.type === "h" ? [{ index, id: `sec-${index}`, text: block.text }] : [],
  );
  const showToc = heads.length > 0 || faq.length > 0;

  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState("");
  const [slip, setSlip] = useState("");
  const slipTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const updateProgress = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? Math.min(100, (window.scrollY / height) * 100) : 0);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [post.slug]);

  useEffect(() => {
    const ids = blocks.flatMap((block, index) => (block.type === "h" ? [`sec-${index}`] : []));
    if (faq.length > 0) ids.push("faq");
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((intersection) => {
          if (intersection.isIntersecting) setActiveId(intersection.target.id);
        });
      },
      { rootMargin: "-25% 0px -65% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [post.slug]);

  useEffect(
    () => () => {
      if (slipTimer.current !== undefined) window.clearTimeout(slipTimer.current);
    },
    [],
  );

  const showSlip = (message: string) => {
    setSlip(message);
    if (slipTimer.current !== undefined) window.clearTimeout(slipTimer.current);
    slipTimer.current = window.setTimeout(() => setSlip(""), 2400);
  };

  const copyLink = async () => {
    const url = window.location.href;
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch {
      try {
        const area = document.createElement("textarea");
        area.value = url;
        area.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand("copy");
        area.remove();
      } catch {
        ok = false;
      }
    }
    showSlip(ok ? "LINK COPIED — share this guide" : "COPY FAILED");
  };

  const scrollToSection = (event: ReactMouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    setActiveId(id);
    const target = document.getElementById(id);
    if (!target) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  const author = post.author || "The Notice Desk";

  return (
    <JournalShell theme={theme}>
      <JournalMasthead
        mode="article"
        theme={theme}
        onToggleTheme={toggleTheme}
        onSearchSubmit={onSearchSubmit}
      />
      <div className="prog" style={{ width: `${progress}%` }} />
      <div className="wrap">
        <div style={{ "--sec": category.colorVar } as CSSProperties}>
          <nav className="crumb" aria-label="Breadcrumb">
            <Link to="/blog">← Library</Link>
            <span>/</span>
            <span className="here">{category.name}</span>
            {entry.inJournal && (
              <>
                <span>/</span>
                <span style={{ color: "var(--mut)" }}>
                  № {String(meta.number).padStart(2, "0")}
                </span>
              </>
            )}
          </nav>

          <header className="ahead">
            <div className="cat">{category.name}</div>
            <h1>{post.title}</h1>
            <p className="adek">{post.description}</p>
            <div className="byline">
              <span>
                By <b>{author}</b>
              </span>
              <span>
                <time dateTime={post.date}>{formatJournalDate(post.date)}</time>
              </span>
              <span>{entry.readMinutes} min read</span>
              <span>Reviewed Dec 2026</span>
              <span className="acts">
                <button type="button" onClick={() => void copyLink()}>
                  Copy link
                </button>
                <button type="button" onClick={() => window.print()}>
                  Print / PDF
                </button>
              </span>
            </div>
          </header>

          <figure className="ahero">
            <div
              dangerouslySetInnerHTML={{
                __html: journalArt(meta.number, meta.illustrationAlt),
              }}
            />
            <figcaption>Illustration · The Notice Journal · {category.name}</figcaption>
          </figure>

          <div className={`alayout${showToc ? "" : " no-toc"}`}>
            {showToc && (
              <nav className="toc" aria-label="On this page">
                <h4>On this page</h4>
                {heads.map((head, index) => (
                  <a
                    key={head.id}
                    href={`#${head.id}`}
                    className={activeId === head.id ? "on" : undefined}
                    onClick={(event) => scrollToSection(event, head.id)}
                  >
                    <b>{String(index + 1).padStart(2, "0")}</b>
                    <span>{head.text}</span>
                  </a>
                ))}
                {faq.length > 0 && (
                  <a
                    href="#faq"
                    className={activeId === "faq" ? "on" : undefined}
                    onClick={(event) => scrollToSection(event, "faq")}
                  >
                    <b>Q</b>
                    <span>Questions</span>
                  </a>
                )}
              </nav>
            )}

            <article className="abody">
              {blocks.map((block, index) => (
                <ArticleBlock key={index} block={block} index={index} />
              ))}

              {faq.length > 0 && (
                <div className="faq" id="faq">
                  <h2>Questions, answered</h2>
                  {faq.map((item, index) => (
                    <details key={index}>
                      <summary>{item.question}</summary>
                      <p>{item.answer}</p>
                    </details>
                  ))}
                </div>
              )}

              <div className="cta">
                <div>
                  <b>Keep your notice on the record.</b>
                  <span>
                    A flat ₹{NOTICE_PRICE_INR}, reviewed before publication, permanent and searchable
                    in ten languages.
                  </span>
                </div>
                <Link to="/post-a-notice">Post a notice</Link>
                <Link className="ghost" to="/">
                  Browse the record
                </Link>
              </div>
              <p className="disc">
                General information, not legal advice. Where a statute requires publication in a
                newspaper, that requirement stands — see our{" "}
                <Link to="/about">legal position</Link>. For your specific case, consult the
                applicable statute or a lawyer.
              </p>
            </article>
          </div>

          {related.length > 0 && (
            <section className="rel">
              <h2>Related guides</h2>
              <div className="relgrid">
                {related.map((item) => (
                  <RelatedCard key={item.post.slug} entry={item} />
                ))}
              </div>
            </section>
          )}

          {(prev || next) && (
            <nav className="pn" aria-label="More guides">
              {prev ? (
                <Link to="/blog/$slug" params={{ slug: prev.post.slug }}>
                  <small>
                    ← Previous · № {String(prev.meta.number).padStart(2, "0")}
                  </small>
                  {prev.post.title}
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link className="next" to="/blog/$slug" params={{ slug: next.post.slug }}>
                  <small>
                    Next · № {String(next.meta.number).padStart(2, "0")} →
                  </small>
                  {next.post.title}
                </Link>
              )}
            </nav>
          )}
        </div>
        <JournalFooter />
      </div>
      <JournalSlip message={slip} />
    </JournalShell>
  );
}

function ArticleBlock({ block, index }: { block: BlogBlock; index: number }) {
  switch (block.type) {
    case "h":
      return <h2 id={`sec-${index}`}>{block.text}</h2>;
    case "p":
      return <p>{block.text}</p>;
    case "note":
      return <p className="note">{block.text}</p>;
    case "ul":
      return (
        <ul>
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>{item}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol>
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>{item}</li>
          ))}
        </ol>
      );
    case "table":
      return (
        <table>
          <thead>
            <tr>
              {block.head.map((cell, cellIndex) => (
                <th key={cellIndex}>{cell}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    default:
      return null;
  }
}

function RelatedCard({ entry }: { entry: JournalEntry }) {
  const category = getJournalCategory(entry);
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: entry.post.slug }}
      className="card in"
      style={{ "--sec": category.colorVar } as CSSProperties}
    >
      <div
        className="cimg"
        dangerouslySetInnerHTML={{
          __html: journalArt(entry.meta.number, entry.meta.illustrationAlt),
        }}
      />
      <div className="cbody">
        <span className="ctag">
          <span className="fol">№ {String(entry.meta.number).padStart(2, "0")}</span>
          <span className="cat">{category.name}</span>
        </span>
        <h3>{entry.post.title}</h3>
        <span className="cmeta">
          <span>{formatJournalDate(entry.post.date)}</span>
          <span>{entry.readMinutes} min</span>
        </span>
      </div>
    </Link>
  );
}
