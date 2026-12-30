// Nothing unready on the site (TTR-4738; Kia, Dec 30: "Whatever is not ready, let's just not put it on the website."). Reads every built page in out/
// (run `npm run build` first) and fails on visible text with "package", "coming soon", "TBD" or a review number (a Google rating or a count of five-star reviews), and on any link to a page that is on hold.
// Usage: node scripts/check-not-ready.mjs [dir]
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const dir = process.argv[2] || "out";
const HELD = ["/wedding-smile-package/", "/es/dentista-ecuestre-wellington/"];
const WORDS = [/\bpackages?\b/i, /coming soon/i, /\bTBD\b/, /\b[1-5]\.\d\s+on Google/i, /\b\d+\s+five-star reviews/i];
const pages = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith(".html")) pages.push(p); } };
walk(dir);
const skip = (rel) => /^(cms|404|_not-found)/.test(rel) || rel === "404.html";
const text = (html) => html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ");
const bad = [];
let read = 0;
for (const p of pages) {
  const rel = relative(dir, p);
  if (skip(rel)) continue;
  read++;
  const html = readFileSync(p, "utf8"), t = text(html);
  for (const w of WORDS) { const m = t.match(w); if (m) bad.push(`${rel}: "${t.slice(Math.max(0, m.index - 40), m.index + 40).trim()}"`); }
  for (const h of HELD) if (html.includes(`href="${h}"`)) bad.push(`${rel}: links to ${h}`);
  for (const h of HELD) if (rel === `${h.slice(1)}index.html` && !/http-equiv="refresh"|NEXT_REDIRECT/.test(html)) bad.push(`${rel}: a held page is built as a page`);
}
console.log(`${read} pages read; ${bad.length ? `${bad.length} problems:\n${bad.join("\n")}` : "no package, coming soon, TBD or review-number text, and no link to a held page."}`);
process.exit(bad.length ? 1 : 0);
