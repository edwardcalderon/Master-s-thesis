import { useState } from "react";
import type { Locale } from "@tesis/content";

type NotebookLabCopy = {
  kicker: string;
  title: string;
  intro: string;
  returnHome: string;
  openNotebook: string;
  downloadNotebook: string;
  downloadBaseline: string;
  runtimeLabel: string;
  runtimeValue: string;
  saveLabel: string;
  saveValue: string;
  evidenceLabel: string;
  evidenceValue: string;
  workbenchLabel: string;
  workbenchRuntime: string;
  iframeTitle: string;
  loading: string;
  localTitle: string;
  localText: string;
  persistentTitle: string;
  persistentText: string;
  persistentAction: string;
  workspacePending: string;
  sourceTitle: string;
  sourceText: string;
  scopeTitle: string;
  scopeText: string;
};

type NotebookLabProps = {
  locale: Locale;
  copy: NotebookLabCopy;
  projectName: string;
  projectVersion: string;
  manuscriptRevision: string;
  theme: "light" | "dark";
  language: { label: string; english: string; spanish: string };
  themeAction: string;
  onLocaleChange: (locale: Locale) => void;
  onThemeToggle: () => void;
};

const NOTEBOOK_URL = "./notebook-lab/lab/index.html?path=files/03-main-thesis-lab.ipynb";
const MAIN_NOTEBOOK_SOURCE = "./notebooks/03-main-thesis-lab.ipynb";
const STABILITY_NOTEBOOK_SOURCE = "./notebooks/04-amm-control-stability-baseline.ipynb";

function NotebookLab({ locale, copy, projectName, projectVersion, manuscriptRevision, theme, language, themeAction, onLocaleChange, onThemeToggle }: NotebookLabProps) {
  const privateWorkspaceUrl = import.meta.env.VITE_JUPYTERHUB_URL?.trim();
  const [iframeLoaded, setIframeLoaded] = useState(false);

  return <div className="site-shell notebook-lab-shell" data-theme={theme} data-ui-version="v31">
    <a className="skip-link" href="#notebook-workbench">{locale === "es" ? "Saltar al cuaderno" : "Skip to notebook"}</a>
    <header className="lab-topbar page-pad">
      <a className="brand" href="#top" aria-label={copy.returnHome}>
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 28 28" fill="none">
            <path d="M4.5 7.5H16.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M4.5 20.5C8 20.5 8 11.5 12.5 11.5S17 17.5 20 17.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M22.5 6.5v15M20.5 6.5h4M20.5 21.5h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </span>
        <span className="brand-copy"><strong>{projectName}</strong><small>{projectVersion} · {manuscriptRevision}</small></span>
      </a>
      <a className="lab-return-link" href="#top">← {copy.returnHome}</a>
      <div className="lab-header-actions">
        <div className="locale-switch" role="group" aria-label={language.label}>
          <button className={locale === "en" ? "locale-option is-selected" : "locale-option"} type="button" onClick={() => onLocaleChange("en")} aria-pressed={locale === "en"} lang="en">{language.english}</button>
          <button className={locale === "es" ? "locale-option is-selected" : "locale-option"} type="button" onClick={() => onLocaleChange("es")} aria-pressed={locale === "es"} lang="es">{language.spanish}</button>
        </div>
        <button className="theme-button" type="button" aria-label={themeAction} title={themeAction} onClick={onThemeToggle}>{theme === "light" ? "◐" : "☼"}</button>
      </div>
    </header>

    <main className="notebook-lab-main" id="top">
      <section className="notebook-lab-hero page-pad" aria-labelledby="notebook-lab-title">
        <div className="notebook-lab-hero-copy">
          <p className="hero-kicker"><span className="status-dot" />{copy.kicker}</p>
          <h1 id="notebook-lab-title">{copy.title}</h1>
          <p className="notebook-lab-intro">{copy.intro}</p>
          <div className="notebook-lab-actions">
            <a className="button button-primary" href={NOTEBOOK_URL} target="_blank" rel="noreferrer">{copy.openNotebook}<span aria-hidden="true">↗</span></a>
            <a className="button button-quiet" href={MAIN_NOTEBOOK_SOURCE} download>{copy.downloadNotebook}</a>
          </div>
        </div>
        <div className="notebook-lab-facts" aria-label={copy.kicker}>
          <div><span>{copy.runtimeLabel}</span><strong>{copy.runtimeValue}</strong></div>
          <div><span>{copy.saveLabel}</span><strong>{copy.saveValue}</strong></div>
          <div><span>{copy.evidenceLabel}</span><strong>{copy.evidenceValue}</strong></div>
        </div>
      </section>

      <section className="notebook-workbench page-pad" id="notebook-workbench" aria-label={copy.workbenchLabel}>
        <div className="notebook-workbench-bar">
          <div className="notebook-workbench-identity"><span className="mono">{copy.workbenchLabel}</span><strong>{copy.workbenchRuntime}</strong></div>
          <a className="notebook-baseline-link" href={STABILITY_NOTEBOOK_SOURCE} download>{copy.downloadBaseline} <span aria-hidden="true">↓</span></a>
        </div>
        <div className="notebook-frame-wrap">
          <iframe
            className="notebook-frame"
            src={NOTEBOOK_URL}
            title={copy.iframeTitle}
            loading="lazy"
            allow="clipboard-read; clipboard-write"
            onLoad={() => setIframeLoaded(true)}
          />
          {!iframeLoaded && <p className="notebook-frame-status" role="status">{copy.loading}</p>}
        </div>
      </section>

      <section className="notebook-lab-notes page-pad" aria-label={locale === "es" ? "Notas del espacio de trabajo" : "Workspace notes"}>
        <article>
          <span className="mono">01 / {copy.saveLabel}</span>
          <h2>{copy.localTitle}</h2>
          <p>{copy.localText}</p>
        </article>
        <article>
          <span className="mono">02 / AZURE</span>
          <h2>{copy.persistentTitle}</h2>
          <p>{copy.persistentText}</p>
          {privateWorkspaceUrl
            ? <a className="arrow-link" href={privateWorkspaceUrl} target="_blank" rel="noreferrer">{copy.persistentAction}<span aria-hidden="true">↗</span></a>
            : <span className="lab-pending-status" role="status">{copy.workspacePending}</span>}
        </article>
        <article>
          <span className="mono">03 / {locale === "es" ? "ALCANCE" : "SCOPE"}</span>
          <h2>{copy.scopeTitle}</h2>
          <p>{copy.scopeText}</p>
          <a className="notebook-source-link" href={STABILITY_NOTEBOOK_SOURCE} download>{copy.sourceTitle}<span aria-hidden="true">↓</span></a>
          <p className="notebook-source-note">{copy.sourceText}</p>
        </article>
      </section>
    </main>

    <footer className="footer page-pad"><span>© {new Date().getFullYear()} {projectName}</span><span>{projectVersion} · {manuscriptRevision}</span><a href="https://github.com/edwardcalderon/Master-s-thesis/tree/main/notebooks" target="_blank" rel="noreferrer">{locale === "es" ? "Ver cuadernos fuente" : "Browse source notebooks"} ↗</a></footer>
  </div>;
}

export default NotebookLab;
