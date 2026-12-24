import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const outputDirectory = join(process.cwd(), "output");
let pageCount = 0;

function yearbookRoutes() {
  return {
    name: "yearbook-routes",
    enforce: "post",
    apply: "build",
    async buildStart() {
      const classDirectories = await readdir(outputDirectory, { withFileTypes: true });
      const pageCounts = await Promise.all(
        classDirectories
          .filter((entry) => entry.isDirectory() && /^Kelas 12\.\d+$/.test(entry.name))
          .map(async (entry) => {
            const dataDirectory = join(outputDirectory, entry.name, "data");
            const files = await readdir(dataDirectory);
            const numericFiles = files.filter((file) => /^\d+\.json$/.test(file));
            const records = await Promise.all(
              numericFiles.map((file) => readFile(join(dataDirectory, file), "utf8")),
            );

            return new Set(records.map((record) => JSON.parse(record).page)).size;
          }),
      );

      pageCount = Math.max(0, ...pageCounts);
    },
    async generateBundle(_, bundle) {
      const entryPage = bundle["index.html"];
      if (!entryPage || entryPage.type !== "asset") {
        throw new Error("Vite did not emit the yearbook entry page.");
      }

      for (let index = 1; index <= pageCount; index += 1) {
        this.emitFile({
          type: "asset",
          fileName: `yearbook/${index}/index.html`,
          source: entryPage.source,
        });
      }
    },
  };
}

export default defineConfig({
  publicDir: false,
  plugins: [react(), yearbookRoutes()],
});
