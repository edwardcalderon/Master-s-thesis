import { useEffect, useRef, useState, type ReactNode } from "react";
import { contentByLocale, release, type Locale } from "@tesis/content";
import englishMessages from "./locales/en.json";
import spanishMessages from "./locales/es.json";
import Playground from "./features/playground/Playground";
import MicroworldDisplay from "./features/microworld/MicroworldDisplay";
import PrimaryFindings from "./features/findings/PrimaryFindings";
import EvidenceLedger from "./features/findings/EvidenceLedger";
import RevisionFindings from "./features/playground/RevisionFindings";
import HybridEvidence from "./features/playground/HybridEvidence";
import { thesisChapters } from "./data/thesis-chapters";

type IconName = "arrow" | "book" | "check" | "code" | "download" | "external" | "file" | "github" | "menu" | "close" | "moon" | "play" | "sun";
type Theme = "light" | "dark";

const messages = { en: englishMessages, es: spanishMessages } satisfies Record<Locale, typeof englishMessages>;

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  const paths: Record<IconName, ReactNode> = {
    arrow: <><path d="M5 12h13" /><path d="m13 6 6 6-6 6" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M4 5.5v16" /><path d="M8 7h8" /><path d="M8 11h6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    code: <><path d="m8 9-4 3 4 3" /><path d="m16 9 4 3-4 3" /><path d="m14 5-4 14" /></>,
    download: <><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M4 20h16" /></>,
    external: <><path d="M14 4h6v6" /><path d="M20 4 11 13" /><path d="M18 13v6H5V6h6" /></>,
    file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v5h5" /><path d="M9 13h6" /><path d="M9 17h6" /></>,
    github: <><path d="M15 22v-3.5c.05-1.3-.45-2.1-1-2.5 3.3-.35 6.75-1.6 6.75-7.15a5.6 5.6 0 0 0-1.5-3.9A5.2 5.2 0 0 0 19.1 2S17.85 1.6 15 3.55a13.2 13.2 0 0 0-6 0C6.15 1.6 4.9 2 4.9 2a5.2 5.2 0 0 0-1.15 4.95 5.6 5.6 0 0 0-1.5 3.9c0 5.55 3.45 6.8 6.75 7.15-.55.4-1.05 1.2-1.05 2.5V22" /><path d="M7 18c-3 .9-3-1.5-4.5-1.8" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    moon: <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />,
    play: <path d="m8 5 11 7-11 7z" />,
    sun: <><circle cx="12" cy="12" r="3.5" /><path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.56 1.56M17.5 17.5l1.57 1.57M2 12h2.2M19.8 12H22M4.93 19.07l1.56-1.56M17.5 6.5l1.57-1.57" /></>
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function Label({ children }: { children: ReactNode }) {
  return <span className="label">{children}</span>;
}

function SectionHeading({ index, title, children }: { index: string; title: string; children?: ReactNode }) {
  return <div className="section-heading">
    <div className="section-heading-meta">
      <span className="section-index">{index}</span>
    </div>
    <div className="section-heading-main">
      <h2>{title}</h2>
      {children && <p className="section-intro">{children}</p>}
    </div>
  </div>;
}

function initialLocale(): Locale {
  if (typeof window === "undefined") return "en";
  return window.localStorage.getItem("thesis-language") === "es" ? "es" : "en";
}

function initialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const savedTheme = window.localStorage.getItem("thesis-theme");
  if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function App() {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const copy = messages[locale];
  const content = contentByLocale[locale];
  const [pdfOpen, setPdfOpen] = useState(false);
  const [pdfAvailable, setPdfAvailable] = useState(false);
  const [pdfSpanishAvailable, setPdfSpanishAvailable] = useState(false);
  const [pdfLanguage, setPdfLanguage] = useState<Locale>("en");
  const [selectedChapterId, setSelectedChapterId] = useState("01");
  const [copied, setCopied] = useState(false);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [readingMode, setReadingMode] = useState(() => typeof window !== "undefined" && window.localStorage.getItem("thesis-reading-mode") === "on");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    fetch("./thesis/master-thesis.pdf", { method: "HEAD" })
      .then((response) => setPdfAvailable(response.ok))
      .catch(() => setPdfAvailable(false));
    fetch("./thesis/master-thesis.es.pdf", { method: "HEAD" })
      .then((response) => setPdfSpanishAvailable(response.ok))
      .catch(() => setPdfSpanishAvailable(false));
  }, []);

  useEffect(() => {
    window.localStorage.setItem("thesis-language", locale);
    document.documentElement.lang = locale;
    document.title = copy.seo.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", copy.seo.description);
  }, [copy.seo.description, copy.seo.title, locale]);

  useEffect(() => {
    window.localStorage.setItem("thesis-theme", theme);
    document.documentElement.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#191b1a" : "#f7f5ef");
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem("thesis-reading-mode", readingMode ? "on" : "off");
  }, [readingMode]);

  useEffect(() => {
    const dialog = mobileMenuRef.current;
    if (!dialog) return;
    if (mobileMenuOpen && !dialog.open) dialog.showModal();
    if (!mobileMenuOpen && dialog.open) dialog.close();
  }, [mobileMenuOpen]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1161px)");
    const closeOnDesktop = () => { if (desktop.matches) setMobileMenuOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  const copyCloneCommand = async () => {
    const command = [
      "git clone https://github.com/edwardcalderon/Master-s-thesis.git",
      "cd Master-s-thesis",
      "pnpm install --frozen-lockfile",
      "pnpm experiment:mvp:check",
      "pnpm experiment:mvp:confirm",
      "pnpm experiment:mvp:export -- --run-dir experiments/cex_dex_mvp/output/confirm/cex-dex-confirm-5b06486d695e",
      "pnpm thesis:pdf",
      "pnpm build"
    ].join("\n");
    await navigator.clipboard?.writeText(command);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const nextTheme = theme === "light" ? "dark" : "light";
  const readingLabel = readingMode ? copy.header.exitReading : copy.header.enterReading;
  const selectedPdfAvailable = pdfLanguage === "en" ? pdfAvailable : pdfSpanishAvailable;
  const selectedPdfUrl = pdfLanguage === "en" ? "./thesis/master-thesis.pdf" : "./thesis/master-thesis.es.pdf";
  const activeChapter = thesisChapters[locale].find((chapter) => chapter.id === selectedChapterId) ?? thesisChapters[locale][1];
  const selectedChapterPage = thesisChapters[pdfLanguage].find((chapter) => chapter.id === selectedChapterId)?.page ?? 13;
  const selectedPdfPageUrl = `${selectedPdfUrl}#page=${selectedChapterPage}&view=FitH`;
  const pdfStatus = pdfAvailable && pdfSpanishAvailable
    ? copy.pdf.available
    : pdfAvailable
      ? copy.pdf.missing
      : copy.pdf.pending;
  const openNotebookLabel = (title: string) => `${copy.reproduce.openNotebook}: ${title}`;
  const navigationLinks = [
    { href: "#question", label: copy.header.question },
    { href: "#model", label: copy.header.model },
    { href: "#findings", label: copy.header.findings },
    { href: "#evidence", label: copy.header.evidence },
    { href: "#document", label: copy.header.thesis },
    { href: "#reproduce", label: copy.header.reproduce }
  ];

  const pathCount = new Intl.NumberFormat(locale === "es" ? "es-ES" : "en-US").format(13_500);

  return <div className="site-shell" data-theme={theme} data-reading={readingMode ? "on" : "off"} data-ui-version="v3">
    <header className="topbar page-pad">
      <a className="brand" href="#top" aria-label={copy.header.home}>
        <span className="brand-mark">MT</span>
        <span className="brand-copy"><strong>{content.thesis.shortTitle}</strong><small>{copy.header.subtitle} · {release.tag} · {copy.header.uiVersion}</small></span>
      </a>
      <nav className="topnav" aria-label={copy.header.navigation}>
        {navigationLinks.map((link) => <a href={link.href} key={link.href}>{link.label}</a>)}
      </nav>
      <div className="header-actions">
        <div className="locale-switch" role="group" aria-label={copy.language.label}>
          <button className={locale === "en" ? "locale-option is-selected" : "locale-option"} type="button" onClick={() => setLocale("en")} aria-pressed={locale === "en"} lang="en">{copy.language.english}</button>
          <button className={locale === "es" ? "locale-option is-selected" : "locale-option"} type="button" onClick={() => setLocale("es")} aria-pressed={locale === "es"} lang="es">{copy.language.spanish}</button>
        </div>
        <button className="utility-button" type="button" onClick={() => setReadingMode((value) => !value)} aria-pressed={readingMode} title={readingLabel}>
          <Icon name="book" size={16} /><span>{readingMode ? copy.header.readingOn : copy.header.reading}</span>
        </button>
        <button className="theme-button" type="button" onClick={() => setTheme(nextTheme)} aria-label={theme === "light" ? copy.header.useDark : copy.header.useLight} title={theme === "light" ? copy.header.useDark : copy.header.useLight}>
          <Icon name={theme === "light" ? "moon" : "sun"} size={17} />
        </button>
        <a className="repository-link" href="https://github.com/edwardcalderon/Master-s-thesis" target="_blank" rel="noreferrer" aria-label={copy.header.openRepository}><Icon name="github" size={17} /></a>
        <button className="mobile-menu-trigger" type="button" aria-label={mobileMenuOpen ? copy.header.closeNavigation : copy.header.openNavigation} aria-expanded={mobileMenuOpen} aria-controls="mobile-navigation" onClick={() => setMobileMenuOpen((open) => !open)}>
          <Icon name={mobileMenuOpen ? "close" : "menu"} size={19} />
        </button>
      </div>
      <dialog ref={mobileMenuRef} className="mobile-menu" id="mobile-navigation" aria-label={copy.header.navigation} onClose={() => setMobileMenuOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) setMobileMenuOpen(false); }}>
        <div className="mobile-menu-inner">
          <div className="mobile-menu-bar">
            <span className="mono">{copy.header.navigation}</span>
            <button className="mobile-menu-close" type="button" autoFocus onClick={() => setMobileMenuOpen(false)} aria-label={copy.header.closeNavigation}><Icon name="close" size={20} /></button>
          </div>
          <nav className="mobile-menu-links" aria-label={copy.header.navigation}>
            {navigationLinks.map((link, index) => <a href={link.href} key={link.href} onClick={() => setMobileMenuOpen(false)}><span className="mobile-menu-index">0{index + 1}</span><span>{link.label}</span><Icon name="arrow" size={18} /></a>)}
          </nav>
          <div className="mobile-menu-tools">
            <div className="locale-switch" role="group" aria-label={copy.language.label}>
              <button className={locale === "en" ? "locale-option is-selected" : "locale-option"} type="button" onClick={() => setLocale("en")} aria-pressed={locale === "en"} lang="en">{copy.language.english}</button>
              <button className={locale === "es" ? "locale-option is-selected" : "locale-option"} type="button" onClick={() => setLocale("es")} aria-pressed={locale === "es"} lang="es">{copy.language.spanish}</button>
            </div>
            <button className="utility-button" type="button" onClick={() => setReadingMode((value) => !value)} aria-pressed={readingMode}><Icon name="book" size={16} /><span>{readingMode ? copy.header.readingOn : copy.header.reading}</span></button>
            <button className="theme-button" type="button" onClick={() => setTheme(nextTheme)} aria-label={theme === "light" ? copy.header.useDark : copy.header.useLight}><Icon name={theme === "light" ? "moon" : "sun"} size={17} /><span>{theme === "light" ? copy.header.useDark : copy.header.useLight}</span></button>
            <a className="repository-link" href="https://github.com/edwardcalderon/Master-s-thesis" target="_blank" rel="noreferrer"><Icon name="github" size={17} /><span>{copy.header.openRepository}</span></a>
          </div>
        </div>
      </dialog>
    </header>

    <main id="top">
      <section className="hero hero-compact page-pad" aria-labelledby="page-title">
        <div className="hero-copy">
          <h1 id="page-title">{content.thesis.title}</h1>
          <section className="hero-overview" aria-labelledby="hero-overview-title">
            <h2 id="hero-overview-title">{copy.hero.overviewTitle}</h2>
            <p className="hero-subject">{copy.hero.subject}</p>
            <p className="hero-lede">{copy.hero.lede}</p>
          </section>
          <div className="hero-facts" aria-label={copy.hero.overviewTitle}>
            <div><strong>{pathCount}</strong><span>{copy.hero.gridPaths}</span></div>
            <div><strong>20</strong><span>{copy.hero.pathLength}</span></div>
            <div><strong>2 log(1 + c)</strong><span>{copy.hero.capacityStep}</span></div>
          </div>
          <div className="hero-actions">
            <a className="button button-primary" href="#model">{copy.hero.begin} <Icon name="play" size={15} /></a>
            <a className="button button-quiet" href="#document">{copy.hero.read} <Icon name="book" size={16} /></a>
          </div>
        </div>
        <div className="hero-model-wrap"><MicroworldDisplay locale={locale} /></div>
      </section>

      <section id="question" className="abstract-section page-pad" aria-label={copy.question.title}>
        <SectionHeading index="01" title={copy.question.title} />
        <div className="research-question-panel">
          <blockquote className="research-question-copy"><p>{copy.question.main}</p></blockquote>
          <p className="research-question-scope">{copy.question.scope}</p>
          <div className="research-question-parts">
            <div><span>{copy.question.partA}</span><h3>{copy.question.partATitle}</h3></div>
            <div><span>{copy.question.partB}</span><h3>{copy.question.partBTitle}</h3></div>
          </div>
        </div>
        <details className="abstract-disclosure">
          <summary><span>{copy.question.readAbstract}</span><Icon name="arrow" size={16} /></summary>
          <div className="abstract-copy">
            {content.thesis.abstract.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            <p className="abstract-keywords"><span className="mono">{copy.abstract.keywords}:</span> {content.thesis.abstract.keywords.join("; ")}</p>
          </div>
        </details>
      </section>

      <Playground locale={locale} copy={copy.playground} />

      <section id="findings" className="findings-section page-pad">
        <SectionHeading index="03" title={copy.findings.title}>{copy.findings.intro}</SectionHeading>
        <PrimaryFindings locale={locale} />
        <RevisionFindings locale={locale} />
        <HybridEvidence locale={locale} />
      </section>

      <section id="evidence" className="evidence-section page-pad">
        <SectionHeading index="04" title={copy.evidence.title}>{copy.evidence.intro}</SectionHeading>
        <EvidenceLedger locale={locale} />
      </section>

      <section id="document" className="thesis-section page-pad">
        <SectionHeading index="05" title={copy.chapters.title}>{copy.chapters.intro}</SectionHeading>
        <div className="thesis-layout">
          <nav className="chapter-navigator" aria-label={copy.chapters.navigator}>
            <p className="mono chapter-navigator-label">{copy.chapters.contents}</p>
            {thesisChapters[locale].map((chapter) => <button
              className={selectedChapterId === chapter.id ? "chapter-nav-item is-selected" : "chapter-nav-item"}
              type="button"
              key={chapter.id}
              aria-current={selectedChapterId === chapter.id ? "location" : undefined}
              onClick={() => { setSelectedChapterId(chapter.id); setPdfOpen(true); }}
            >
              <span className="chapter-nav-number">{chapter.id}</span>
              <span className="chapter-nav-title">{chapter.title}</span>
              <span className="chapter-nav-page">{copy.chapters.page} {chapter.page}</span>
            </button>)}
          </nav>

          <div className="thesis-reading-pane">
            <article className="selected-chapter-card" aria-live="polite">
              <span className="mono">{copy.chapters.chapter} {activeChapter.id} · {copy.chapters.page} {activeChapter.page}</span>
              <h3>{activeChapter.title}</h3>
              <p>{activeChapter.summary}</p>
              <button className="quiet-link" type="button" onClick={() => setPdfOpen(true)}>{copy.chapters.openChapter} <Icon name="arrow" size={14} /></button>
            </article>

            <div className="thesis-reader-tools">
              <div className="pdf-language-switch" role="group" aria-label={copy.pdf.languageGroup}>
                <button className={pdfLanguage === "en" ? "language-option is-selected" : "language-option"} type="button" onClick={() => setPdfLanguage("en")} aria-pressed={pdfLanguage === "en"} disabled={!pdfAvailable} title={pdfAvailable ? copy.pdf.primary : copy.pdf.downloadUnavailable}>{copy.pdf.primary}</button>
                <button className={pdfLanguage === "es" ? "language-option is-selected" : "language-option"} type="button" onClick={() => setPdfLanguage("es")} aria-pressed={pdfLanguage === "es"} disabled={!pdfSpanishAvailable} title={pdfSpanishAvailable ? copy.pdf.openSpanish : copy.pdf.missingSpanish}>{copy.pdf.translation}</button>
              </div>
              <div className="pdf-actions">
                <button className="button button-primary" type="button" onClick={() => setPdfOpen((value) => !value)}><Icon name="book" size={16} />{pdfOpen ? copy.pdf.closeViewer : copy.pdf.openViewer}</button>
                <a className="button button-quiet" href={pdfAvailable ? "./thesis/master-thesis.pdf" : undefined} aria-disabled={!pdfAvailable} title={pdfAvailable ? copy.pdf.englishPdf : copy.pdf.downloadUnavailable} onClick={(event) => { if (!pdfAvailable) event.preventDefault(); }} download><Icon name="download" size={16} /> {copy.pdf.englishPdf}</a>
                <a className="button button-quiet" href={pdfSpanishAvailable ? "./thesis/master-thesis.es.pdf" : undefined} aria-disabled={!pdfSpanishAvailable} title={pdfSpanishAvailable ? copy.pdf.translation : copy.pdf.missingSpanish} onClick={(event) => { if (!pdfSpanishAvailable) event.preventDefault(); }} download><Icon name="download" size={16} /> {copy.pdf.spanishPdf}</a>
              </div>
              <p className="pdf-meta"><span className="mono">{copy.pdf.artifactLabel} / {release.tag}</span><span>{pdfStatus}</span></p>
              <a className="quiet-link thesis-source-link" href={locale === "es" ? "https://github.com/edwardcalderon/Master-s-thesis/tree/main/thesis/es/chapters" : "https://github.com/edwardcalderon/Master-s-thesis/tree/main/thesis/chapters"} target="_blank" rel="noreferrer">{copy.chapters.latexSource} <Icon name="external" size={14} /></a>
            </div>

            <div className={"pdf-frame" + (pdfOpen ? " pdf-frame-open" : "")}>
              <div className="pdf-window-bar"><span className="mono">{pdfLanguage === "en" ? "master-thesis.pdf · EN" : "master-thesis.es.pdf · ES"}</span><span>{pdfOpen ? `${copy.pdf.reader} · ${copy.chapters.page} ${selectedChapterPage}` : copy.pdf.pdfReady}</span></div>
              <div className={"pdf-page" + (selectedPdfAvailable && pdfOpen ? " pdf-page-live" : "")}>
                {selectedPdfAvailable && pdfOpen ? <iframe className="pdf-embed" src={selectedPdfPageUrl} title={pdfLanguage === "en" ? copy.pdf.englishPdfTitle : copy.pdf.spanishPdfTitle} /> : <><p className="pdf-page-label">{copy.pdf.pageLabel} · {release.tag}</p><h3>{content.thesis.title}</h3><p>{pdfOpen ? (pdfLanguage === "es" ? copy.pdf.spanishPending : copy.pdf.englishPending) : copy.pdf.closedHint}</p><span className="pdf-page-number">{activeChapter.id}</span></>}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="reproduce" className="reproduce-section page-pad">
        <SectionHeading index="06" title={copy.reproduce.title}>{copy.reproduce.intro}</SectionHeading>
        <div className="reproduce-run-grid">
          <article><span className="mono">{copy.reproduce.confirmation}</span><strong>cex-dex-confirm-5b06486d695e</strong><small>13,500 {copy.reproduce.paths} · seeds 1000–1299</small></article>
          <article><span className="mono">{copy.reproduce.exploratory}</span><strong>cex-dex-h2-review-81af3e984e2c</strong><small>9,000 {copy.reproduce.paths} · seeds 2000–2299 · replayed</small></article>
          <article><span className="mono">{copy.reproduce.heldOut}</span><strong>cex-dex-hybrid-1d1d9d2f8c5b</strong><small>300 {copy.reproduce.paths} · selection 3000–3299 · confirmation 4000–4299</small></article>
        </div>
        <div className="reproduce-content">
          <article className="reproduce-command-card">
            <span className="mono">{copy.reproduce.workflow}</span>
            <pre><code>{"git clone https://github.com/edwardcalderon/Master-s-thesis.git\ncd Master-s-thesis\npnpm install --frozen-lockfile\npnpm experiment:mvp:check\npnpm experiment:mvp:confirm\npnpm experiment:mvp:export -- --run-dir experiments/cex_dex_mvp/output/confirm/cex-dex-confirm-5b06486d695e\npnpm thesis:pdf\npnpm build"}</code></pre>
            <p>{copy.reproduce.limit}</p>
            <button type="button" onClick={copyCloneCommand}>{copied ? <><Icon name="check" size={15} />{copy.reproduce.copied}</> : <><Icon name="code" size={15} />{copy.reproduce.copyCommand}</>}</button>
          </article>
          <div className="reproduce-resources">
            <section className="reproduce-resource-group">
              <h3>{copy.reproduce.documents}</h3>
              <div className="docs-list">
                {content.docs.map((doc, index) => <a className="doc-row" href={doc.href} key={doc.label}><span className="doc-index">{String(index + 1).padStart(2, "0")}</span><span className="doc-label"><strong>{doc.label}</strong><small>{doc.meta}</small></span><Icon name="arrow" size={16} /></a>)}
              </div>
            </section>
            <section className="reproduce-resource-group">
              <div className="reproduce-notebook-heading"><h3>{copy.reproduce.notebooks}</h3><a className="quiet-link" href="https://github.com/edwardcalderon/Master-s-thesis/tree/main/notebooks" target="_blank" rel="noreferrer">{copy.reproduce.browse} <Icon name="external" size={14} /></a></div>
              <div className="notebook-list">
                {content.notebooks.map((notebook) => <article className="notebook-row" key={notebook.id}>
                  <span className="notebook-index">{notebook.id}</span>
                  <div className="notebook-main"><div className="notebook-title-line"><h4>{notebook.title}</h4><Label>{notebook.status}</Label></div><p>{notebook.description}</p><div className="notebook-meta"><span>{notebook.kind}</span><span>{notebook.runtime}</span></div></div>
                  <a className="notebook-open" href={notebook.href} aria-label={openNotebookLabel(notebook.title)}><Icon name="arrow" size={16} /></a>
                </article>)}
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>

    <footer className="footer page-pad"><span>© {new Date().getFullYear()} {copy.footer.copyright}</span><span>{copy.footer.tagline}</span><div className="footer-links"><a href={release.trackerUrl} target="_blank" rel="noreferrer"><span className="mono">{release.tag}</span> {copy.footer.release} <Icon name="external" size={14} /></a><a href="https://github.com/edwardcalderon/Master-s-thesis" target="_blank" rel="noreferrer">{copy.footer.repository} <Icon name="external" size={14} /></a></div></footer>
  </div>;
}

export default App;
