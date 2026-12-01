import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const files = [
  "wartung.html", "index.html", "worklex.html", "rechtliches.html", "style.css", "site.js", "cookie-settings.js",
  "alpen.jpg", "vizsla-hero.webp", "glasring-hero.webp", "cm-logo.png", "cm-marketing-social.jpg", "favicon.png",
  "worklex-icon.png", "it-recht-kanzlei.png", "fonts",
];

mkdirSync("public", { recursive: true });
for (const file of files) {
  cpSync(file, `public/${file}`, { recursive: true });
}

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
if (productionHost) {
  const home = "public/index.html";
  const html = readFileSync(home, "utf8");
  writeFileSync(home, html.replaceAll(
    "https://cm-marketing-zillertal.pristineorbit16.chatgpt.site/",
    `https://${productionHost}/`,
  ));
}
