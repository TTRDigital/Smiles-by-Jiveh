import { defineArrayMember, defineField, defineType } from "sanity";
import { blockTypes } from "./objects";

const groups = [
  { name: "content", title: "Content", default: true },
  { name: "seo", title: "SEO" },
];
const seoField = defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" });
// The page's address on the site, e.g. /dental-implants/. TTR OS's page fixer finds a page by this. Filled by scripts/fill-paths.ts.
const pathField = defineField({
  name: "path",
  title: "Page address (path)",
  type: "string",
  group: "seo",
  description: "Where this page lives, with slashes, e.g. /dental-implants/. Used by TTR OS to find the page. Normally filled in automatically; do not change it.",
  validation: (r) => r.custom((v) => (typeof v !== "string" || !v ? true : /^\/([a-z0-9-]+\/)*$/.test(v) || "Use slashes at both ends, e.g. /dental-implants/.")),
});
const section = (name: string, title: string, fields: ReturnType<typeof defineField>[]) =>
  defineField({ name, title, type: "object", group: "content", options: { collapsible: true, collapsed: false }, fields });
const s = (name: string, title?: string) => defineField({ name, title, type: "string" });
const t = (name: string, title?: string) => defineField({ name, title, type: "text", rows: 3 });
const rt = (name = "text", title = "Text") => defineField({ name, title, type: "richText" });
const img = (name = "image", title = "Photo") => defineField({ name, title, type: "altImage" });
const ctaF = (name = "cta", title = "Button") => defineField({ name, title, type: "cta" });
const ctas = (name = "ctas", title = "Buttons") => defineField({ name, title, type: "array", of: [defineArrayMember({ type: "cta" })] });
const cards = (name = "cards", title = "Cards") => defineField({ name, title, type: "array", of: [defineArrayMember({ type: "card" })] });
const strings = (name: string, title: string) => defineField({ name, title, type: "array", of: [defineArrayMember({ type: "string" })] });

/* ---------- Settings ---------- */

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  groups: [
    { name: "practice", title: "Practice", default: true },
    { name: "menus", title: "Menus" },
    { name: "reviews", title: "Reviews" },
  ],
  fields: [
    defineField({ name: "name", title: "Practice name", type: "string", group: "practice" }),
    defineField({ name: "phone", type: "string", description: "As shown, e.g. (561) 798-9997. Call links follow it.", group: "practice" }),
    defineField({ name: "email", type: "string", group: "practice" }),
    defineField({ name: "street", type: "string", group: "practice" }),
    defineField({ name: "city", type: "string", group: "practice" }),
    defineField({ name: "region", title: "State", type: "string", group: "practice" }),
    defineField({ name: "postalCode", title: "ZIP code", type: "string", group: "practice" }),
    defineField({
      name: "hours",
      title: "Working hours (as shown)",
      type: "array",
      group: "practice",
      of: [
        defineArrayMember({
          name: "hoursRow",
          type: "object",
          fields: [s("label", "Days"), s("value", "Hours")],
          preview: { select: { title: "label", subtitle: "value" } },
        }),
      ],
    }),
    defineField({
      name: "openingHours",
      title: "Opening hours for Google (schema.org)",
      type: "array",
      group: "practice",
      of: [defineArrayMember({ type: "string" })],
      description: "e.g. Mo-Th 09:00-17:00. Leave out by-request hours.",
    }),
    defineField({ name: "mapsUrl", title: "Google Maps link", type: "url", group: "practice" }),
    defineField({
      name: "social",
      title: "Social profiles",
      type: "array",
      group: "practice",
      of: [
        defineArrayMember({
          name: "socialLink",
          type: "object",
          fields: [
            defineField({ name: "network", type: "string", options: { list: ["facebook", "instagram", "youtube", "tiktok", "linkedin", "google", "yelp"] } }),
            defineField({ name: "href", title: "Link", type: "url" }),
          ],
          preview: { select: { title: "network", subtitle: "href" } },
        }),
      ],
    }),
    defineField({ name: "logo", type: "altImage", group: "practice", description: "Leave empty to use the built-in logo." }),
    defineField({ name: "headerCta", title: "Header button", type: "cta", group: "menus" }),
    defineField({
      name: "nav",
      title: "Main menu",
      type: "array",
      group: "menus",
      of: [
        defineArrayMember({
          name: "navItem",
          type: "object",
          fields: [s("label", "Label"), s("href", "Link"), defineField({ name: "children", title: "Dropdown links", type: "array", of: [defineArrayMember({ type: "navLink" })] })],
          preview: { select: { title: "label", subtitle: "href" } },
        }),
      ],
    }),
    defineField({
      name: "footerColumns",
      title: "Footer link columns",
      type: "array",
      group: "menus",
      of: [
        defineArrayMember({
          name: "footerColumn",
          type: "object",
          fields: [s("title", "Heading"), defineField({ name: "links", type: "array", of: [defineArrayMember({ type: "navLink" })] })],
          preview: { select: { title: "title" } },
        }),
      ],
    }),
    defineField({ name: "copyright", type: "string", group: "menus", description: "{year} becomes the current year." }),
    defineField({ name: "credit", title: "Footer credit", type: "cta", group: "menus" }),
    defineField({ name: "googleRating", title: "Google rating", type: "number", group: "reviews" }),
    defineField({ name: "reviewCount", title: "Google review count", type: "number", group: "reviews" }),
    defineField({ name: "googlePlaceId", title: "Google place ID", type: "string", group: "reviews" }),
    defineField({ name: "reviewsUrl", title: "Google reviews link", type: "url", group: "reviews" }),
    defineField({ name: "writeReviewUrl", title: '"Review us on Google" link', type: "url", group: "reviews" }),
    defineField({
      name: "reviewsWidgetId",
      title: "Elfsight reviews widget ID",
      type: "string",
      group: "reviews",
      description: "The live Google reviews widget (auto-updating). Clear it to show the reviews entered under Reviews instead.",
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});

export const sharedSections = defineType({
  name: "sharedSections",
  title: "Shared sections",
  type: "document",
  description: "Sections that appear on many treatment pages. Edit once here.",
  groups: [{ name: "content", title: "Content", default: true }],
  fields: [
    section("whyChooseUs", "Why Choose Jiveh Aesthetics", [s("eyebrow", "Small label"), s("heading"), t("text"), cards()]),
    section("process", "Our Process", [
      s("eyebrow", "Small label"),
      s("heading"),
      t("text"),
      defineField({
        name: "steps",
        type: "array",
        of: [defineArrayMember({ name: "step", type: "object", fields: [s("title"), t("text")], preview: { select: { title: "title" } } })],
      }),
      ctas(),
    ]),
    section("testimonials", "Reviews section", [s("eyebrow", "Small label"), s("heading")]),
  ],
  preview: { prepare: () => ({ title: "Shared sections" }) },
});

/* ---------- Page singletons ---------- */

export const homePage = defineType({
  name: "homePage",
  title: "Home",
  type: "document",
  groups,
  fields: [
    section("hero", "Hero", [
      s("heading"),
      t("text", "Text under the heading"),
      defineField({
        name: "videoUrl",
        title: "Background video (YouTube link or video file)",
        type: "url",
        description: "Plays muted behind the hero. A YouTube link, or a link to an .mp4 file (plays on every phone and computer). Leave empty to show the photo only.",
        validation: (r) => r.uri({ allowRelative: true, scheme: ["https", "http"] }),
      }),
      img("image", "Photo (shown before the video starts, and instead of it)"),
      ctas(),
    ]),
    section("intro", "Intro cards", [s("eyebrow", "Small label"), s("heading"), cards()]),
    section("about", "Functional and beautiful", [s("heading"), rt(), ctaF(), img()]),
    section("services", "Services slider", [
      s("heading"),
      t("text"),
      defineField({
        name: "slides",
        type: "array",
        of: [
          defineArrayMember({
            name: "serviceSlide",
            type: "object",
            fields: [s("title"), t("text"), s("href", "Link"), img()],
            preview: { select: { title: "title", media: "image" } },
          }),
        ],
      }),
    ]),
    section("doctor", "Meet Dr. Jiveh", [s("eyebrow", "Small label"), s("heading"), rt(), strings("highlights", "Highlights"), ctaF(), img()]),
    section("beforeAfter", "Before and after", [
      s("eyebrow", "Small label"),
      s("heading"),
      defineField({ name: "images", type: "array", of: [defineArrayMember({ type: "altImage" })] }),
    ]),
    section("testimonials", "Reviews heading", [s("eyebrow", "Small label"), s("heading")]),
    section("contact", "Contact Us (form)", [s("eyebrow", "Small label"), s("heading"), s("lead", "Bold line"), t("text"), s("ghlFormId", "GoHighLevel form ID (type off for the website's own short form)"), t("formNote", "Note under the form")]),
    section("ctaBand", "Call to action band", [s("heading"), t("text"), ctas(), img("image", "Background")]),
    seoField,
    pathField,
  ],
  preview: { prepare: () => ({ title: "Home" }) },
});

export const aboutPage = defineType({
  name: "aboutPage",
  title: "Who We Are",
  type: "document",
  groups,
  fields: [
    section("hero", "Header", [s("eyebrow", "Small label"), s("heading"), t("text"), ctaF(), img()]),
    section("philosophy", "Practice philosophy", [s("eyebrow", "Small label"), s("heading"), rt(), img()]),
    section("specialties", "What we specialize in", [
      s("heading"),
      strings("items", "Specialties"),
      defineField({
        name: "stats",
        title: "Counters",
        type: "array",
        description: "Real numbers only.",
        of: [
          defineArrayMember({
            name: "stat",
            type: "object",
            fields: [
              defineField({ name: "value", type: "number" }),
              defineField({ name: "decimals", type: "number", initialValue: 0 }),
              s("suffix", "After the number, e.g. +"),
              s("label"),
            ],
            preview: { select: { title: "value", subtitle: "label" } },
          }),
        ],
      }),
    ]),
    seoField,
    pathField,
  ],
  preview: { prepare: () => ({ title: "Who We Are" }) },
});

export const doctorPage = defineType({
  name: "doctorPage",
  title: "Meet Dr. Jiveh",
  type: "document",
  groups,
  fields: [
    section("hero", "Header", [s("eyebrow", "Small label"), s("heading"), t("text"), ctaF(), img()]),
    section("story", "Personal story", [s("eyebrow", "Small label"), s("heading"), rt(), img()]),
    section("highlights", "Professional highlights", [s("heading"), strings("items", "Highlights")]),
    section("philosophy", "Philosophy quote", [s("eyebrow", "Small label"), t("quote")]),
    seoField,
    pathField,
  ],
  preview: { prepare: () => ({ title: "Meet Dr. Jiveh" }) },
});

export const insurancePage = defineType({
  name: "insurancePage",
  title: "Insurance & Payment Options",
  type: "document",
  groups,
  fields: [
    defineField({ name: "hero", title: "Header", type: "pageHero", group: "content" }),
    section("philosophy", "Insurance philosophy", [s("heading"), rt()]),
    section("payment", "Payment & financing", [
      s("heading"),
      t("text"),
      s("directHeading", "Direct payment heading"),
      t("directText", "Direct payment text"),
      defineField({
        name: "methods",
        title: "Payment methods",
        type: "array",
        of: [defineArrayMember({ name: "method", type: "object", fields: [s("emoji"), s("label"), s("note")], preview: { select: { title: "label", subtitle: "emoji" } } })],
      }),
      t("dueNote", "Payment due note"),
      s("financingHeading", "Financing heading"),
      t("financingText", "Financing text"),
      cards("options", "Financing options"),
    ]),
    section("cta", "Closing section", [s("heading"), rt(), ctaF(), img()]),
    seoField,
    pathField,
  ],
  preview: { prepare: () => ({ title: "Insurance & Payment Options" }) },
});

export const appointmentPage = defineType({
  name: "appointmentPage",
  title: "Book An Appointment",
  type: "document",
  groups,
  fields: [
    defineField({ name: "heading", type: "string", group: "content" }),
    defineField({ name: "text", type: "text", rows: 2, group: "content" }),
    defineField({
      name: "ghlFormId",
      title: "GoHighLevel form ID",
      type: "string",
      group: "content",
      description:
        "The GoHighLevel form shown on the page (Sites > Forms > Integrate: the ID in the embed code). Requests go straight into GoHighLevel. Type off to show the website's own form instead (sent through the GHL_WEBHOOK_URL webhook).",
    }),
    defineField({ name: "formNote", title: "Note under the form", type: "text", rows: 2, group: "content" }),
    defineField({ name: "contactHeading", type: "string", group: "content" }),
    defineField({ name: "contactText", type: "text", rows: 2, group: "content", description: "Phone, email, address and hours come from Site settings." }),
    seoField,
    pathField,
  ],
  preview: { prepare: () => ({ title: "Book An Appointment" }) },
});

export const privacyPage = defineType({
  name: "privacyPage",
  title: "Privacy Policy",
  type: "document",
  groups,
  fields: [
    defineField({ name: "heading", type: "string", group: "content" }),
    defineField({ name: "updated", title: "Effective date (as shown)", type: "string", group: "content" }),
    defineField({ name: "body", type: "richText", group: "content" }),
    seoField,
    pathField,
  ],
  preview: { prepare: () => ({ title: "Privacy Policy" }) },
});

/* ---------- Collections ---------- */

export const treatment = defineType({
  name: "treatment",
  title: "Treatment",
  type: "document",
  groups,
  fields: [
    defineField({ name: "title", title: "Name", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "URL",
      type: "slug",
      group: "content",
      options: { source: "title" },
      description: "The page address, e.g. dental-implants for /dental-implants/. Changing it changes the URL.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "category",
      type: "string",
      group: "content",
      options: {
        list: [
          { title: "General", value: "general" },
          { title: "Cosmetic", value: "cosmetic" },
          { title: "Restorative", value: "restorative" },
        ],
        layout: "radio",
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "order", type: "number", group: "content" }),
    defineField({ name: "hero", title: "Header", type: "pageHero", group: "content" }),
    defineField({
      name: "blocks",
      title: "Sections",
      type: "array",
      group: "content",
      of: blockTypes.map((type) => defineArrayMember({ type })),
      description: "The page sections in order. FAQs are added as an FAQ section.",
    }),
    seoField,
    pathField,
  ],
  orderings: [{ title: "Menu order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "category", media: "hero.images.0" } },
});

export const testimonial = defineType({
  name: "testimonial",
  title: "Review",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "quote", title: "Review", type: "text", rows: 4, validation: (r) => r.required() }),
    defineField({ name: "rating", type: "number", initialValue: 5, validation: (r) => r.min(1).max(5) }),
    defineField({ name: "date", type: "date" }),
    defineField({ name: "url", title: "Link to the review", type: "url" }),
    defineField({ name: "order", type: "number" }),
  ],
  orderings: [{ title: "Newest", name: "date", by: [{ field: "date", direction: "desc" }] }],
  preview: { select: { title: "name", subtitle: "quote" } },
});

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  description: "A question kept in the library. Treatment pages show the FAQ section stored on the page itself.",
  fields: [
    defineField({ name: "question", type: "string", validation: (r) => r.required() }),
    defineField({ name: "answer", type: "text", rows: 4, validation: (r) => r.required() }),
    defineField({ name: "treatment", type: "reference", to: [{ type: "treatment" }] }),
    defineField({ name: "order", type: "number" }),
  ],
  preview: { select: { title: "question", subtitle: "treatment.title" } },
});

export const post = defineType({
  name: "post",
  title: "Blog post",
  type: "document",
  groups,
  fields: [
    defineField({ name: "title", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "URL",
      type: "slug",
      group: "content",
      options: { source: "title" },
      description: "Published at /blog/<url>/.",
      validation: (r) => r.required(),
    }),
    defineField({ name: "date", type: "date", group: "content" }),
    defineField({ name: "excerpt", type: "text", rows: 3, group: "content" }),
    defineField({ name: "image", type: "altImage", group: "content" }),
    defineField({ name: "body", type: "richText", group: "content" }),
    seoField,
    pathField,
  ],
  orderings: [{ title: "Newest", name: "date", by: [{ field: "date", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "date", media: "image" } },
});

// Addresses a new page can never take: the site's own pages and folders. Treatment addresses are checked in the URL field below.
const reservedSlugs = new Set(["api", "appointment", "appoinment", "blog", "blog-draft-preview", "cms", "images", "insurance-payment-options", "meet-dr-jiveh", "privacy-policy", "who-we-are"]);

/*
 * A new page at /<url>/ (for example a town or topic page), shown in the
 * site's article layout: the title as the H1, then the text. TTR OS stages
 * new pages as drafts of this type. Rendered by app/(site)/[slug].
 */
export const page = defineType({
  name: "page",
  title: "Page",
  type: "document",
  groups,
  fields: [
    defineField({ name: "title", type: "string", group: "content", description: "The main heading (H1) of the page.", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "URL",
      type: "slug",
      group: "content",
      options: {
        source: "title",
        // One address per page: no other page and no treatment may use it.
        isUnique: async (slug, context) => {
          const id = context.document?._id.replace(/^drafts\./, "") ?? "";
          const client = context.getClient({ apiVersion: "2025-02-19" });
          const taken = await client.fetch<number>(`count(*[_type in ["page", "treatment"] && slug.current == $slug && !(_id in [$id, $draftId])])`, { slug, id, draftId: `drafts.${id}` });
          return taken === 0;
        },
      },
      description: "The page address, e.g. dentist-wellington-fl for /dentist-wellington-fl/. Changing it changes the URL.",
      validation: (r) =>
        r.required().custom((v) => {
          const s = v?.current;
          if (!s) return true;
          if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)) return "Use small letters, numbers and dashes only, e.g. dentist-wellington-fl.";
          return reservedSlugs.has(s) ? "This address is already used by the site. Choose another." : true;
        }),
    }),
    defineField({ name: "body", title: "Text", type: "pageText", group: "content" }),
    seoField,
    pathField,
  ],
  preview: { select: { title: "title", subtitle: "slug.current" } },
});

export const singletonTypes = new Set(["siteSettings", "sharedSections", "homePage", "aboutPage", "doctorPage", "insurancePage", "appointmentPage", "privacyPage"]);

/**
 * Photo and word swaps for one page (TTR-6226 for Smiles by Jiveh; lib/photo-swaps.ts; the same document as Alpha's, Capital's and Diamond's): the photos the client replaced and the body words they changed from Edit your
 * website, on a page whose content is built into the code. Only those change; the page's headings, layout, SEO and JSON-LD never come from here. Written by
 * the editing bar (TTR OS); each page's document is seeded by TTR OS with the photos and words it shows today (seededAt), so nothing changes until the client edits.
 */
export const photoSwaps = defineType({
  name: "photoSwaps",
  title: "Photo swaps",
  type: "document",
  fields: [
    defineField({ name: "path", title: "Page address", type: "string", readOnly: true, validation: (r) => r.required() }),
    defineField({
      name: "swaps", title: "Photos", type: "array",
      of: [defineArrayMember({ type: "object", name: "photoSwap", fields: [
        defineField({ name: "from", title: "Built-in photo", type: "string", readOnly: true }),
        defineField({ name: "image", title: "Photo shown instead", type: "altImage" }),
      ], preview: { select: { title: "from", media: "image" } } })],
    }),
    defineField({
      // body words the client changed (lib/photo-swaps.ts): never a heading, title, question, answer, button, link or SEO field
      name: "textSwaps", title: "Words", type: "array",
      of: [defineArrayMember({ type: "object", name: "textSwap", fields: [
        defineField({ name: "from", title: "Built-in words", type: "text", readOnly: true }),
        defineField({ name: "text", title: "Words shown instead", type: "text", validation: (r) => r.max(4000) }),
      ], preview: { select: { title: "text", subtitle: "from" } } })],
    }),
    defineField({ name: "seededAt", title: "Seeded", type: "datetime", readOnly: true, hidden: true }),
  ],
  preview: { select: { title: "path" }, prepare: ({ title }) => ({ title: `Photo and word swaps: ${title}` }) },
});

export const documentTypes = [siteSettings, sharedSections, homePage, aboutPage, doctorPage, insurancePage, appointmentPage, privacyPage, treatment, testimonial, faq, post, page, photoSwaps];
