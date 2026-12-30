import { mkdirSync, copyFileSync } from "node:fs";
mkdirSync("public", { recursive: true });
copyFileSync("index.html", "public/index.html");
copyFileSync("friends-social.svg", "public/friends-social.svg");
for (const name of ["IMG_4917.jpeg", "IMG_4918.jpeg", "IMG_4919.jpeg", "IMG_4921.jpeg", "IMG_4922.jpeg", "DA930B0F-37B7-47E1-B18E-8DAA7506044D.png"]) {
  copyFileSync(name, `public/${name}`);
}
