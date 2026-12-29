import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const files = [
  "index.html", "worklex.html", "rechtliches.html", "style.css", "site.js", "cookie-settings.js",
  "alpen.jpg", "vizsla-hero.webp", "glasring-hero.webp", "cm-logo.png", "cm-marketing-social.jpg", "favicon.png",
  "worklex-icon.png", "it-recht-kanzlei.png", "fonts", "webdesign", "upload", "motorroller", "waldschloessl", "princess", "insole", "friends-get-together", "markus-stadler",
];

mkdirSync("public", { recursive: true });
for (const file of files) {
  cpSync(file, `public/${file}`, { recursive: true });
}

const motorrollerOffer = readFileSync("motorroller/index.html", "utf8");
const teamPage = motorrollerOffer.replace(/<!-- offer-only -->[\s\S]*?<!-- \/offer-only -->/g, "");
mkdirSync("public/mottorrollerinfo", { recursive: true });
writeFileSync("public/mottorrollerinfo/index.html", teamPage);
