import { useEffect, useRef } from "react";
import type { Locale } from "@tesis/content";
import Playground, { type PlaygroundCopy } from "./Playground";

export type SimulatorDashboardCopy = {
  kicker: string;
  title: string;
  description: string;
  viewsLabel: string;
  viewsValue: string;
  executionLabel: string;
  executionValue: string;
  scopeLabel: string;
  scopeValue: string;
  returnToResearch: string;
  returnToEvidence: string;
  skipToContent: string;
};

type Props = {
  locale: Locale;
  copy: SimulatorDashboardCopy;
  playgroundCopy: PlaygroundCopy;
  projectName: string;
  projectVersion: string;
  manuscriptRevision: string;
  versionLabels: { project: string; manuscript: string };
  theme: "light" | "dark";
  language: { label: string; english: string; spanish: string };
  themeAction: string;
  onLocaleChange: (locale: Locale) => void;
  onThemeToggle: () => void;
};

export default function SimulatorDashboard({
  locale,
  copy,
  playgroundCopy,
  projectName,
  projectVersion,
  manuscriptRevision,
  versionLabels,
  theme,
  language,
  themeAction,
  onLocaleChange,
  onThemeToggle,
}: Props) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return <div className="site-shell simulator-dashboard-shell" data-theme={theme} data-reading="off" data-ui-version="v28">
    <a className="skip-link" href="#simulator">{copy.skipToContent}</a>
    <header className="simulator-dashboard-topbar page-pad">
      <a className="simulator-dashboard-brand" href="#top" aria-label={copy.returnToResearch}>
        <span className="simulator-dashboard-mark" aria-hidden="true">MT</span>
        <span><strong>{projectName}</strong><small>{versionLabels.project} {projectVersion} · {versionLabels.manuscript} {manuscriptRevision}</small></span>
      </a>
      <div className="simulator-dashboard-actions">
        <div className="locale-switch" role="group" aria-label={language.label}>
          <button className={locale === "en" ? "locale-option is-selected" : "locale-option"} type="button" onClick={() => onLocaleChange("en")} aria-pressed={locale === "en"} lang="en">{language.english}</button>
          <button className={locale === "es" ? "locale-option is-selected" : "locale-option"} type="button" onClick={() => onLocaleChange("es")} aria-pressed={locale === "es"} lang="es">{language.spanish}</button>
        </div>
        <button className="theme-button simulator-dashboard-theme" type="button" onClick={onThemeToggle} aria-label={themeAction} title={themeAction}>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">{theme === "light" ? <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" /> : <><circle cx="12" cy="12" r="3.5" /><path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.56 1.56M17.5 17.5l1.57 1.57M2 12h2.2M19.8 12H22M4.93 19.07l1.56-1.56M17.5 6.5l1.57-1.57" /></>}</svg>
        </button>
        <a className="simulator-dashboard-return" href="#top"><span>{copy.returnToResearch}</span><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19 12H5m6 6-6-6 6-6" /></svg></a>
      </div>
    </header>

    <main id="simulator" className="simulator-dashboard-main" tabIndex={-1}>
      <section className="simulator-dashboard-intro page-pad" aria-labelledby="simulator-dashboard-title">
        <div className="simulator-dashboard-copy">
          <p className="eyebrow">{copy.kicker}</p>
          <h1 id="simulator-dashboard-title" ref={titleRef} tabIndex={-1}>{copy.title}</h1>
          <p>{copy.description}</p>
        </div>
        <dl className="simulator-dashboard-facts">
          <div><dt>{copy.viewsLabel}</dt><dd>{copy.viewsValue}</dd></div>
          <div><dt>{copy.executionLabel}</dt><dd>{copy.executionValue}</dd></div>
          <div><dt>{copy.scopeLabel}</dt><dd>{copy.scopeValue}</dd></div>
        </dl>
      </section>

      <Playground locale={locale} copy={playgroundCopy} presentation="dashboard" />

      <footer className="simulator-dashboard-footer page-pad">
        <p>{playgroundCopy.assumptionsText}</p>
        <a href="#evidence">{copy.returnToEvidence}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h13m-5-6 6 6-6 6" /></svg></a>
      </footer>
    </main>
  </div>;
}
