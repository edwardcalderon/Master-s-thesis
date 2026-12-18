import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { contentByLocale, release, type Locale } from "@tesis/content";
import englishMessages from "./locales/en.json";
import spanishMessages from "./locales/es.json";
import NotebookLab from "./features/notebook-lab/NotebookLab";
import Playground from "./features/playground/Playground";
import MetricTooltip from "./features/ui/MetricTooltip";

const SimulatorDashboard = lazy(() => import("./features/playground/SimulatorDashboard"));
const MicroworldDisplay = lazy(() => import("./features/microworld/MicroworldDisplay"));
const PrimaryFindings = lazy(() => import("./features/findings/PrimaryFindings"));
const QuestionEvidence = lazy(() => import("./features/findings/QuestionEvidence"));
const FlowWithdrawalSensitivity = lazy(() => import("./features/findings/FlowWithdrawalSensitivity"));
const EvidenceExplorer = lazy(() => import("./features/research/EvidenceExplorer"));
const EvidenceLedger = lazy(() => import("./features/findings/EvidenceLedger"));
const RevisionFindings = lazy(() => import("./features/playground/RevisionFindings"));
const EvidenceReplay = lazy(() => import("./features/research/EvidenceReplay"));
const HybridEvidence = lazy(() => import("./features/playground/HybridEvidence"));
const CitationAndResources = lazy(() => import("./features/research/CitationAndResources"));
const ReproducibilityData = lazy(() => import("./features/research/ReproducibilityData"));
const QuestionExampleModal = lazy(() => import("./features/research/QuestionExampleModal"));

type IconName = "arrow" | "book" | "check" | "code" | "download" | "external" | "file" | "github" | "menu" | "close" | "moon" | "play" | "sun";
type Theme = "light" | "dark";
type AppView = "research" | "simulator" | "notebook-lab";

const messages = { en: englishMessages, es: spanishMessages } satisfies Record<Locale, typeof englishMessages>;
const NAVIGATION_SECTION_IDS = ["question", "model", "findings", "evidence", "document", "reproduce", "cite"] as const;
type NavigationSection = "top" | (typeof NAVIGATION_SECTION_IDS)[number];

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  const paths: Record<IconName, ReactNode> = {
    arrow: <><path d="M5 12h13" /><path d="m13 6 6 6-6 6" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M4 5.5v16" /><path d="M8 7h8" /><path d="M8 11h6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    code: <><path d="m8 9-4 3 4 3" /><path d="m16 9 4 3-4 3" /><path d="m14 5-4 14" /></>,
    download: <><path d="M12 3v14" /><path d="m7 10 5 5 5-5" /><path d="M4 20h16" /></>,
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

function DeferredContent({ children, label, className, id }: { children: ReactNode; label: string; className?: string; id?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    if (nearViewport) return;
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setNearViewport(true);
        observer.disconnect();
      }
    }, { rootMargin: "720px 0px" });
    observer.observe(container);
    return () => observer.disconnect();
  }, [nearViewport]);

  const fallback = <p className="deferred-content-status" role="status">{label}</p>;
  return <div id={id} ref={containerRef} className={className ?? "deferred-content"}>
    {nearViewport ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}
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

function initialAppView(): AppView {
  if (typeof window === "undefined") return "research";
  if (window.location.hash === "#simulator") return "simulator";
  if (window.location.hash === "#lab") return "notebook-lab";
  return "research";
}

function App() {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [view, setView] = useState<AppView>(initialAppView);
  const copy = messages[locale];
  const content = contentByLocale[locale];
  const [pdfAvailable, setPdfAvailable] = useState(false);
  const [pdfSpanishAvailable, setPdfSpanishAvailable] = useState(false);
  const [copied, setCopied] = useState(false);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [readingMode, setReadingMode] = useState(() => typeof window !== "undefined" && window.localStorage.getItem("thesis-reading-mode") === "on");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeQuestionExample, setActiveQuestionExample] = useState<"a" | "b" | null>(null);
  const [currentSection, setCurrentSection] = useState<NavigationSection>("top");
  const topbarRef = useRef<HTMLElement>(null);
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
    const pageTitle = view === "simulator" ? copy.dashboard.title : view === "notebook-lab" ? copy.notebookLab.title : copy.seo.title;
    document.title = `${pageTitle} · ${copy.seo.title}`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", copy.seo.description);
  }, [copy.dashboard.title, copy.notebookLab.title, copy.seo.description, copy.seo.title, locale, view]);

  useEffect(() => {
    const syncView = () => setView(initialAppView());
    window.addEventListener("hashchange", syncView);
    window.addEventListener("popstate", syncView);
    return () => {
      window.removeEventListener("hashchange", syncView);
      window.removeEventListener("popstate", syncView);
    };
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (view !== "research") {
        const root = document.documentElement;
        const scrollBehavior = root.style.scrollBehavior;
        root.style.scrollBehavior = "auto";
        root.scrollTop = 0;
        root.style.scrollBehavior = scrollBehavior;
        return;
      }
      const targetId = window.location.hash.slice(1);
      if (!targetId || targetId === "top") {
        window.scrollTo(0, 0);
        return;
      }
      document.getElementById(targetId)?.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [view]);

  // Earlier lazy sections can expand by several screens after anchor navigation.
  useEffect(() => {
    if (view !== "research" || typeof ResizeObserver === "undefined") return;
    const evidence = document.getElementById("evidence");
    if (!evidence) return;
    const observer = new ResizeObserver(() => {
      if (window.location.hash === "#evidence") evidence.scrollIntoView({ behavior: "instant" });
    });
    const stop = () => observer.disconnect();
    const followAnchor = () => {
      stop();
      if (window.location.hash === "#evidence") {
        document.querySelectorAll("main > section, .hero-model-wrap").forEach(section => {
          if (section.compareDocumentPosition(evidence) & Node.DOCUMENT_POSITION_FOLLOWING) observer.observe(section);
        });
      }
    };
    followAnchor();
    window.addEventListener("hashchange", followAnchor);
    const events = ["pointerdown", "wheel", "touchstart", "keydown"];
    events.forEach(event => window.addEventListener(event, stop, { passive: true }));
    return () => {
      stop();
      window.removeEventListener("hashchange", followAnchor);
      events.forEach(event => window.removeEventListener(event, stop));
    };
  }, [view]);

  useEffect(() => {
    window.localStorage.setItem("thesis-theme", theme);
    document.documentElement.style.colorScheme = theme;
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", theme === "dark" ? "#191b1a" : "#f7f5ef"));
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem("thesis-reading-mode", readingMode ? "on" : "off");
  }, [readingMode]);

  useEffect(() => {
    const sections = NAVIGATION_SECTION_IDS
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section instanceof HTMLElement);
    let frame = 0;

    const updateCurrentSection = () => {
      frame = 0;
      let nextSection: NavigationSection = "top";
      const page = document.documentElement;
      const maximumScroll = page.scrollHeight - window.innerHeight;
      const progress = maximumScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maximumScroll)) : 0;
      topbarRef.current?.style.setProperty("--scroll-progress", `${progress * 100}%`);
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= page.scrollHeight - 2;

      if (window.scrollY >= 24) {
        const headerHeight = document.querySelector(".topbar")?.getBoundingClientRect().height ?? 0;
        const readingLine = headerHeight + window.innerHeight * 0.3;
        for (const section of sections) {
          if (section.getBoundingClientRect().top <= readingLine) nextSection = section.id as NavigationSection;
          else break;
        }
      }

      if (atBottom) nextSection = "cite";
      setCurrentSection((previous) => previous === nextSection ? previous : nextSection);
    };

    const scheduleUpdate = () => {
      if (frame === 0) frame = window.requestAnimationFrame(updateCurrentSection);
    };

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("hashchange", scheduleUpdate);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, [view]);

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

  const openSimulatorDashboard = () => {
    const root = document.documentElement;
    const scrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    root.scrollTop = 0;
    root.style.scrollBehavior = scrollBehavior;
    window.history.pushState(null, "", "#simulator");
    setView("simulator");
  };

  const nextTheme = theme === "light" ? "dark" : "light";
  const readingLabel = readingMode ? copy.header.exitReading : copy.header.enterReading;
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
    { href: "#reproduce", label: copy.header.reproduce },
    { href: "#cite", label: copy.header.cite },
    { href: "#lab", label: copy.header.notebookLab }
  ];
  const currentSectionName = currentSection === "top"
    ? copy.hero.overviewTitle
    : navigationLinks.find((link) => link.href === `#${currentSection}`)?.label ?? copy.hero.overviewTitle;
  const currentSectionIndex = currentSection === "top"
    ? "00"
    : String(NAVIGATION_SECTION_IDS.indexOf(currentSection) + 1).padStart(2, "0");

  const pathCount = new Intl.NumberFormat(locale === "es" ? "es-ES" : "en-US").format(13_500);

  if (view === "simulator") return <Suspense fallback={<main className="simulator-dashboard-main"><p className="deferred-content-status" role="status">{copy.loadingInteractive}</p></main>}><SimulatorDashboard
    locale={locale}
    copy={copy.dashboard}
    playgroundCopy={copy.playground}
    projectName={content.thesis.shortTitle}
    projectVersion={release.tag}
    manuscriptRevision={content.thesis.manuscriptRevision}
    versionLabels={{ project: copy.header.projectVersion, manuscript: copy.header.manuscriptRevision }}
    theme={theme}
    language={copy.language}
    themeAction={theme === "light" ? copy.header.useDark : copy.header.useLight}
    onLocaleChange={setLocale}
    onThemeToggle={() => setTheme((current) => current === "light" ? "dark" : "light")}
  /></Suspense>;

  if (view === "notebook-lab") return <NotebookLab
    locale={locale}
    copy={copy.notebookLab}
    projectName={content.thesis.shortTitle}
    projectVersion={release.tag}
    manuscriptRevision={content.thesis.manuscriptRevision}
    theme={theme}
    language={copy.language}
    themeAction={theme === "light" ? copy.header.useDark : copy.header.useLight}
    onLocaleChange={setLocale}
    onThemeToggle={() => setTheme((current) => current === "light" ? "dark" : "light")}
  />;

  return <div className="site-shell" data-theme={theme} data-reading={readingMode ? "on" : "off"} data-ui-version="v34" data-current-section={currentSection}>
    <a className="skip-link" href="#top">{copy.header.skipToContent}</a>
    <header ref={topbarRef} className="topbar page-pad">
      <a className="brand" href="#top" aria-label={copy.header.home} aria-current={currentSection === "top" ? "location" : undefined}>
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 28 28" fill="none">
            <path d="M4.5 7.5H16.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M4.5 20.5C8 20.5 8 11.5 12.5 11.5S17 17.5 20 17.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M22.5 6.5v15M20.5 6.5h4M20.5 21.5h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="4.5" cy="7.5" r="1.2" fill="currentColor" />
            <circle cx="20" cy="17.5" r="1.2" fill="currentColor" />
          </svg>
        </span>
        <span className="brand-copy"><strong>{content.thesis.shortTitle}</strong><small>{copy.header.subtitle} · {copy.header.projectVersion} {release.tag} · {copy.header.manuscriptRevision} {content.thesis.manuscriptRevision}</small></span>
      </a>
      <nav className="topnav" aria-label={copy.header.navigation}>
        {navigationLinks.map((link) => <a href={link.href} key={link.href} aria-current={currentSection === link.href.slice(1) ? "location" : undefined}>{link.label}</a>)}
      </nav>
      <div className="topbar-current" aria-live="polite" aria-atomic="true">
        <span className="topbar-current-label">{copy.header.currentSection}</span>
        <span className="topbar-current-index">{currentSectionIndex}</span>
        <strong>{currentSectionName}</strong>
      </div>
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
      <dialog ref={mobileMenuRef} className="mobile-menu" id="mobile-navigation" aria-label={copy.header.navigation} onCancel={() => setMobileMenuOpen(false)} onClose={() => setMobileMenuOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) setMobileMenuOpen(false); }}>
        <div className="mobile-menu-inner">
          <div className="mobile-menu-bar">
            <span className="mono">{copy.header.navigation}</span>
            <button className="mobile-menu-close" type="button" autoFocus onClick={() => setMobileMenuOpen(false)} aria-label={copy.header.closeNavigation}><Icon name="close" size={20} /></button>
          </div>
          <nav className="mobile-menu-links" aria-label={copy.header.navigation}>
            {navigationLinks.map((link, index) => <a href={link.href} key={link.href} aria-current={currentSection === link.href.slice(1) ? "location" : undefined} onClick={() => setMobileMenuOpen(false)}><span className="mobile-menu-index">0{index + 1}</span><span>{link.label}</span><Icon name="arrow" size={18} /></a>)}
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

    <main id="top" tabIndex={-1}>
      <section className="hero hero-compact page-pad" aria-labelledby="page-title">
        <div className="hero-copy">
          <h1 id="page-title">{content.thesis.title}</h1>
          <p className="hero-manuscript-revision"><span>{copy.header.manuscriptRevision}</span> {content.thesis.manuscriptRevision}</p>
          <section className="hero-overview" aria-labelledby="hero-overview-title">
            <h2 id="hero-overview-title">{copy.hero.overviewTitle}</h2>
            <p className="hero-subject">{copy.hero.subject}</p>
            <p className="hero-lede">{copy.hero.lede}</p>
          </section>
          <div className="hero-facts" aria-label={copy.hero.overviewTitle}>
            <div><div className="hero-fact-value"><strong>{pathCount}</strong><MetricTooltip label={copy.hero.gridPaths} buttonLabel={locale === "es" ? `Explicar ${copy.hero.gridPaths}` : `Explain ${copy.hero.gridPaths}`} explanation={locale === "es" ? "Trayectorias de Monte Carlo de la grilla principal de confirmación (300 por celda). Cuenta escenarios simulados; no son observaciones de mercado." : "Monte Carlo trajectories in the main confirmation grid (300 per cell). This counts simulated scenarios, not observed market data."} /></div><span>{copy.hero.gridPaths}</span></div>
            <div><div className="hero-fact-value"><strong>20</strong><MetricTooltip label={copy.hero.pathLength} buttonLabel={locale === "es" ? `Explicar ${copy.hero.pathLength}` : `Explain ${copy.hero.pathLength}`} explanation={locale === "es" ? "Cada trayectoria avanza 20 ticks discretos después del choque. El horizonte fijo permite comparar el retorno bajo la misma ventana de observación; no equivale a tiempo de mercado." : "Each trajectory advances for 20 discrete ticks after the shock. The fixed horizon makes return timing comparable; it is not a forecast of market time."} /></div><span>{copy.hero.pathLength}</span></div>
            <div><div className="hero-fact-value"><strong>2 log(1 + c)</strong><MetricTooltip label={copy.hero.capacityStep} buttonLabel={locale === "es" ? `Explicar ${copy.hero.capacityStep}` : `Explain ${copy.hero.capacityStep}`} explanation={locale === "es" ? "Límite analítico de corrección logarítmica por una acción ideal de arbitraje, con capacidad c como fracción de la reserva relevante, en una piscina aislada y sin comisiones. Sirve de referente; no es desempeño medido." : "Analytical upper bound on the log-price correction from one ideal arbitrage action when capacity c is a fraction of the relevant reserve in an isolated, fee-free pool. It is a benchmark, not measured performance."} /></div><span>{copy.hero.capacityStep}</span></div>
          </div>
          <div className="hero-actions">
            <a className="button button-primary" href="#model">{copy.hero.begin} <Icon name="arrow" size={15} /></a>
            <a className="button button-quiet" href="#document">{copy.hero.read} <Icon name="book" size={16} /></a>
            <a className="button button-quiet" href="#lab">{copy.hero.openNotebookLab} <Icon name="code" size={15} /></a>
          </div>
        </div>
        <DeferredContent className="hero-model-wrap" label={copy.loadingInteractive}><MicroworldDisplay locale={locale} /></DeferredContent>
      </section>

      <section id="question" className="abstract-section page-pad" aria-label={copy.question.title}>
        <SectionHeading index="01" title={copy.question.title} />
        <div className="research-question-panel">
          <blockquote className="research-question-copy"><p>{copy.question.main}</p></blockquote>
          <p className="research-question-scope">{copy.question.scope}</p>
          <div className="research-question-parts" role="group" aria-label={copy.question.examplesLabel}>
            <details className="research-question-example">
              <summary>
                <span className="question-example-meta">{copy.question.partA}</span>
                <span className="question-example-title">{copy.question.partATitle}</span>
                <span className="question-example-action">{copy.question.openExample}<Icon name="arrow" size={15} /></span>
              </summary>
              <div className="question-example-body">
                <p>{copy.question.exampleA}</p>
                <button className="question-example-play" type="button" onClick={() => setActiveQuestionExample("a")}><Icon name="play" size={15} />{copy.question.playExample}</button>
                <a href="#findings">{copy.question.findingsLink}<Icon name="arrow" size={15} /></a>
              </div>
            </details>
            <details className="research-question-example">
              <summary>
                <span className="question-example-meta">{copy.question.partB}</span>
                <span className="question-example-title">{copy.question.partBTitle}</span>
                <span className="question-example-action">{copy.question.openExample}<Icon name="arrow" size={15} /></span>
              </summary>
              <div className="question-example-body">
                <p>{copy.question.exampleB}</p>
                <button className="question-example-play" type="button" onClick={() => setActiveQuestionExample("b")}><Icon name="play" size={15} />{copy.question.playExample}</button>
                <a href="#findings">{copy.question.findingsLink}<Icon name="arrow" size={15} /></a>
              </div>
            </details>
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
        <DeferredContent label={copy.loadingInteractive}>
          <PrimaryFindings locale={locale} />
          <QuestionEvidence locale={locale} />
          <FlowWithdrawalSensitivity locale={locale} />
          <RevisionFindings locale={locale} />
          <HybridEvidence locale={locale} />
        </DeferredContent>
      </section>

      <section id="evidence" className="evidence-section page-pad">
        <SectionHeading index="04" title={copy.evidence.title}>{copy.evidence.intro}</SectionHeading>
        <DeferredContent label={copy.loadingInteractive}>
          <EvidenceExplorer locale={locale} />
          <EvidenceLedger locale={locale} />
          <EvidenceReplay locale={locale} dashboardCopy={copy.dashboard} onOpenDashboard={openSimulatorDashboard} />
        </DeferredContent>
      </section>

      <section id="document" className="thesis-section page-pad">
        <SectionHeading index="05" title={copy.pdf.title}>{copy.pdf.intro}</SectionHeading>
        <div className="thesis-download-grid">
          <a className={"thesis-download-card" + (pdfAvailable ? "" : " is-unavailable")} href={pdfAvailable ? "./thesis/master-thesis.pdf" : undefined} aria-disabled={!pdfAvailable} title={pdfAvailable ? copy.pdf.downloadEnglish : copy.pdf.downloadUnavailable} onClick={(event) => { if (!pdfAvailable) event.preventDefault(); }} download>
            <span className="eyebrow">{copy.pdf.primary}</span>
            <h3>{copy.pdf.englishPdf}</h3>
            <p>{copy.pdf.englishDescription}</p>
            <strong>{copy.pdf.downloadEnglish} <Icon name="download" size={16} /></strong>
          </a>
          <a className={"thesis-download-card" + (pdfSpanishAvailable ? "" : " is-unavailable")} href={pdfSpanishAvailable ? "./thesis/master-thesis.es.pdf" : undefined} aria-disabled={!pdfSpanishAvailable} title={pdfSpanishAvailable ? copy.pdf.downloadSpanish : copy.pdf.downloadUnavailable} onClick={(event) => { if (!pdfSpanishAvailable) event.preventDefault(); }} download>
            <span className="eyebrow">{copy.pdf.translation}</span>
            <h3>{copy.pdf.spanishPdf}</h3>
            <p>{copy.pdf.spanishDescription}</p>
            <strong>{copy.pdf.downloadSpanish} <Icon name="download" size={16} /></strong>
          </a>
        </div>
        <div className="thesis-download-foot"><span className="mono">{copy.pdf.manuscriptVersion} {content.thesis.manuscriptRevision}</span><span>{pdfStatus}</span></div>
        <div className="thesis-source-links">
          <a className="quiet-link" href="https://github.com/edwardcalderon/Master-s-thesis/tree/main/thesis/chapters" target="_blank" rel="noreferrer">{copy.pdf.englishSource} <Icon name="external" size={14} /></a>
          <a className="quiet-link" href="https://github.com/edwardcalderon/Master-s-thesis/tree/main/thesis/es/chapters" target="_blank" rel="noreferrer">{copy.pdf.spanishSource} <Icon name="external" size={14} /></a>
        </div>
      </section>

      <section id="reproduce" className="reproduce-section page-pad">
        <SectionHeading index="06" title={copy.reproduce.title}>{copy.reproduce.intro}</SectionHeading>
        <div className="reproduce-run-grid">
          <article><span className="mono">{copy.reproduce.confirmation}</span><strong>cex-dex-confirm-5b06486d695e</strong><small>13,500 {copy.reproduce.paths} · {copy.reproduce.seeds} 1000–1299</small></article>
          <article><span className="mono">{copy.reproduce.exploratory}</span><strong>cex-dex-h2-review-81af3e984e2c</strong><small>9,000 {copy.reproduce.paths} · {copy.reproduce.seeds} 2000–2299 · {copy.reproduce.replayed}</small></article>
          <article><span className="mono">{copy.reproduce.heldOut}</span><strong>cex-dex-hybrid-1d1d9d2f8c5b</strong><small>300 {copy.reproduce.paths} · {copy.reproduce.selection} 3000–3299 · {copy.reproduce.confirmation.toLowerCase()} 4000–4299</small></article>
        </div>
        <DeferredContent label={copy.loadingInteractive}><ReproducibilityData locale={locale} /></DeferredContent>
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

      <DeferredContent id="cite" label={copy.loadingInteractive}><CitationAndResources locale={locale} /></DeferredContent>
    </main>

    <footer className="footer page-pad"><span>© {new Date().getFullYear()} {copy.footer.copyright}</span><span>{copy.footer.tagline}</span><div className="footer-links"><a href={release.trackerUrl} target="_blank" rel="noreferrer"><span className="mono">{release.tag}</span> {copy.footer.release} <Icon name="external" size={14} /></a><a href="https://github.com/edwardcalderon/Master-s-thesis" target="_blank" rel="noreferrer">{copy.footer.repository} <Icon name="external" size={14} /></a></div></footer>
    {activeQuestionExample && <Suspense fallback={<p className="deferred-content-status" role="status">{copy.loadingInteractive}</p>}><QuestionExampleModal locale={locale} example={activeQuestionExample} onClose={() => setActiveQuestionExample(null)} /></Suspense>}
  </div>;
}

export default App;
