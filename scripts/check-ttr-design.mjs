/*
 * TTR-3659: only the TTR OS content template (components/pages/SanityPageLayout.tsx) may carry
 * data-ttr-design. The portal's design gate reads it, so any other page carrying it would pass a gate it
 * should not. Run after `npm run build`: `npm run check:ttr-design`.
 * 1. Source: the attribute is written in that one file and nowhere else.
 * 2. Built pages (out/, the static export): the home page, the fixed pages, the blog list and every
 *    treatment page must not carry it.
 */
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const MARK = "data-ttr-design";
const TEMPLATE = "components/pages/SanityPageLayout.tsx";
const errors = [];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

for (const dir of ["app", "components", "lib"]) {
  for (const f of walk(join(root, dir))) {
    if (!/\.(tsx?|jsx?|mjs)$/.test(f)) continue;
    const rel = relative(root, f);
    if (rel !== TEMPLATE && readFileSync(f, "utf8").includes(MARK)) errors.push(`${rel} writes ${MARK}; only ${TEMPLATE} may`);
  }
}
if (!readFileSync(join(root, TEMPLATE), "utf8").includes(`${MARK}={TTR_DESIGN}`)) errors.push(`${TEMPLATE} lost ${MARK}`);

const out = join(root, "out");
let checked = 0;
if (existsSync(out)) {
  const treatments = [...readFileSync(join(root, "lib/data/treatments.ts"), "utf8").matchAll(/^\s*slug: "([a-z0-9-]+)"/gm)].map((m) => m[1]);
  const fixed = ["", "blog", "appointment", "who-we-are", "meet-dr-jiveh", "privacy-policy", "insurance-payment-options"];
  for (const slug of [...fixed, ...treatments]) {
    const file = join(out, slug, "index.html");
    if (!existsSync(file)) continue;
    checked++;
    if (readFileSync(file, "utf8").includes(MARK)) errors.push(`/${slug ? slug + "/" : ""} is not a TTR OS page but carries ${MARK}`);
  }
  for (const f of ["404.html"]) {
    const file = join(out, f);
    if (existsSync(file) && (checked++, readFileSync(file, "utf8").includes(MARK))) errors.push(`${f} carries ${MARK}`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`${MARK}: only ${TEMPLATE} writes it; ${checked} built non-template pages checked${existsSync(out) ? "" : " (no out/ folder, source check only)"}.`);
