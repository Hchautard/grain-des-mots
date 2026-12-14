// Captures de vérification : node scripts/capture.mjs [baseUrl]
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://127.0.0.1:4173";
const out = ".impeccable/review";

const shots = [
  { name: "desktop", path: "/", width: 1440, height: 900, full: true },
  { name: "hero-desktop", path: "/", width: 1440, height: 900, full: false },
  { name: "hero-1280", path: "/", width: 1280, height: 720, full: false },
  { name: "mobile", path: "/", width: 390, height: 844, full: true },
  { name: "hero-mobile", path: "/", width: 390, height: 844, full: false },
  { name: "article", path: "/blog/la-derniere-des-wilberforce/", width: 1440, height: 900, full: true },
  { name: "article-event", path: "/blog/integrales-86-a-la-baignoire/", width: 1440, height: 900, full: false },
  { name: "blog", path: "/blog/", width: 1440, height: 900, full: true },
  { name: "rencontres", path: "/rencontres/", width: 1440, height: 900, full: false },
  { name: "venir-mobile", path: "/venir/", width: 390, height: 844, full: true },
];

const browser = await chromium.launch({
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const errors = [];
for (const shot of shots) {
  const page = await browser.newPage({ viewport: { width: shot.width, height: shot.height } });
  page.on("console", (m) => m.type() === "error" && errors.push(`${shot.name}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${shot.name}: ${e.message}`));
  await page.goto(base + shot.path, { waitUntil: "networkidle" });
  await page.waitForTimeout(shot.path === "/" ? 4500 : 800);
  await page.screenshot({ path: `${out}/${shot.name}.png`, fullPage: shot.full });
  await page.close();
}
await browser.close();
console.log(errors.length ? errors.join("\n") : "no console errors");
