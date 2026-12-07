# TTR-3791: the 11 area pages as Sanity page drafts

Data only, not for merging. One file per page: the full Sanity `page` draft (`_id`, `_type`, `title`, `slug`, `path`, `seo`, `body`),
converted word for word from `areaTreatments` on branch `claude/smile-area-pages` (commit 0bf371d, `lib/data/areas.ts` + `areas-more.ts`,
extra sections and questions merged in as that branch does).

Mapping: H1 = hero heading; opening = hero text; each section block = H2 with its text, bullets, cards (linked, bold title: text),
steps (H3 + text), doctor points, location areas; closing band = H2 + text; FAQ = H2 "Frequently Asked Questions" with H3 questions (all end in "?").
Left out: section eyebrow labels, button labels, the stats strip, shared testimonials and gallery photos (smiles-v2 shows its own).

`convert.ts.txt` is the converter (run it against a checkout of claude/smile-area-pages).
