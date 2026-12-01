import { cpSync, mkdirSync } from "node:fs";

const files = [
  "index.html", "worklex.html", "rechtliches.html", "style.css", "site.js", "cookie-settings.js",
  "alpen.jpg", "vizsla-hero.webp", "glasring-hero.webp", "cm-logo.png", "cm-marketing-social.jpg", "favicon.png",
  "worklex-icon.png", "it-recht-kanzlei.png", "fonts",
];

mkdirSync("public", { recursive: true });
for (const file of files) {
  cpSync(file, `public/${file}`, { recursive: true });
}

for (const page of ["index.html", "worklex.html"]) {
  cpSync("wartung.html", `public/${page}`);
}
