
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const outputDirectory = join(process.cwd(), "output");
const basePath = process.env.VITE_BASE_PATH || "/";
let pageCount = 0;

function yearbookRoutes() {
  return {
    name: "yearbook-routes",
    enforce: "post",
    apply: "build",

    async buildStart() {
      const classDirectories = await readdir(outputDirectory, {
        withFileTypes: true,
      });

      const pageCounts = await Promise.all(
        classDirectories
          .filter(
            (entry) =>
              entry.isDirectory() && /^Kelas 12\.\d+$/.test(entry.name),
          )
          .map(async (entry) => {
            const dataFile = join(outputDirectory, entry.name, "data.json");
            const raw = await readFile(dataFile, "utf8");
            const data = JSON.parse(raw);

            return Object.entries(data).filter(
              ([key, people]) =>
                /^page\d+$/.test(key) &&
                Array.isArray(people) &&
                people.length > 0,
            ).length;
          }),
      );

      pageCount = Math.max(0, ...pageCounts);
    },

    async generateBundle(_, bundle) {
      const entryPage = bundle["index.html"];

      if (!entryPage || entryPage.type !== "asset") {
        throw new Error("Vite did not emit the yearbook entry page.");
      }

      const lcpImage = Object.values(bundle).find(
        (file) =>
          file.type === "asset" && file.name === "back-cloudwide.webp",
      );

      if (!lcpImage) {
        throw new Error("Vite did not emit the home page LCP image.");
      }

      const pageSource = Buffer.from(entryPage.source).toString("utf8");
      const assetBasePath = basePath.endsWith("/") ? basePath : `${basePath}/`;
      const lcpImageHref = `${assetBasePath}${lcpImage.fileName}`;
      const preload = `<link rel="preload" as="image" href="${lcpImageHref}" fetchpriority="high" />`;
      const homePageSource = pageSource.replace(
        "</head>",
        `    ${preload}\n  </head>`,
      );
      entryPage.source = homePageSource;

      for (let index = 1; index <= pageCount; index += 1) {
        this.emitFile({
          type: "asset",
          fileName: `yearbook/${index}/index.html`,
          source: pageSource,
        });
      }

      for (const route of [
        "extraculiculer",
        "guru",
        "sejarah",
        "doverty",
        "celebration",
        "pesan",
        "memo",
      ]) {
        this.emitFile({
          type: "asset",
          fileName: `${route}/index.html`,
          source: pageSource,
        });
      }
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: await readFile(join(process.cwd(), "robots.txt"), "utf8"),
      });
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  publicDir: false,
  plugins: [react(), yearbookRoutes()],
});
