import { breadcrumbSchema } from "@/lib/schema";
import { getHome, getShared, getSiteSettings, getTestimonials, getTreatments } from "@/lib/content";
import { formatDate } from "@/lib/text";
import type { Post } from "@/lib/types";
import { JsonLd } from "@/components/ui/JsonLd";
import { SanityPageLayout } from "@/components/pages/SanityPageLayout";

/*
 * One blog post: /blog/<url>/ and, on Vercel, its signed draft preview. Same
 * layout as a new page (components/pages/SanityPageLayout.tsx): the post's own
 * photo (or a site photo) beside the title and date, the text in sections,
 * then the site's shared sections and closing band.
 */
export async function PostArticle({ post }: { post: Post }) {
  const [treatments, home, shared, settings, reviews] = await Promise.all([getTreatments(), getHome(), getShared(), getSiteSettings(), getTestimonials()]);
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Blog", path: "/blog/" },
          { name: post.title, path: `/blog/${post.slug}/` },
        ])}
      />
      <SanityPageLayout
        slug={post.slug}
        title={post.title}
        body={post.body}
        image={post.image}
        eyebrow={post.date ? formatDate(post.date) : undefined}
        treatments={treatments}
        home={home}
        shared={shared}
        settings={settings}
        reviews={reviews}
      />
    </>
  );
}
