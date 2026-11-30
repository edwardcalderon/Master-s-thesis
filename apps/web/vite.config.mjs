import { spawn } from "node:child_process";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const manuscriptSources = [
  "thesis/main.tex",
  "thesis/es/main.tex",
  "thesis/chapters/00-abstract.tex",
  "thesis/es/chapters/00-abstract.tex",
  "thesis/chapters/02-problem-and-state-of-the-art.tex",
  "thesis/es/chapters/02-problem-and-state-of-the-art.tex",
].map((source) => resolve(workspaceRoot, source));

function bilingualManuscriptSync() {
  return {
    name: "bilingual-manuscript-sync",
    configureServer(server) {
      server.watcher.add(manuscriptSources);
      let timer;
      let syncing = false;
      let rerun = false;

      const runSync = async () => {
        if (syncing) {
          rerun = true;
          return;
        }
        syncing = true;
        try {
          await new Promise((resolvePromise, rejectPromise) => {
            const child = spawn(process.execPath, [resolve(workspaceRoot, "scripts/sync-manuscript-ui.mjs")], {
              cwd: workspaceRoot,
              stdio: "inherit",
            });
            child.once("error", rejectPromise);
            child.once("exit", (code) => code === 0
              ? resolvePromise()
              : rejectPromise(new Error("Manuscript synchronization exited with code " + code)));
          });
          server.ws.send({ type: "full-reload" });
        } catch (error) {
          const syncError = error instanceof Error ? error : new Error(String(error));
          server.config.logger.error("Manuscript sync failed; the page may be stale until the bilingual source mismatch is fixed.", { error: syncError });
        } finally {
          syncing = false;
          if (rerun) {
            rerun = false;
            void runSync();
          }
        }
      };

      const onSourceChange = (changedPath) => {
        const candidates = [resolve(changedPath), resolve(workspaceRoot, changedPath)];
        if (!candidates.some((candidate) => manuscriptSources.includes(candidate))) return;
        clearTimeout(timer);
        timer = setTimeout(() => { void runSync(); }, 150);
      };

      server.watcher.on("change", onSourceChange);
      server.httpServer?.once("close", () => {
        clearTimeout(timer);
        server.watcher.off("change", onSourceChange);
      });
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), bilingualManuscriptSync()]
});
