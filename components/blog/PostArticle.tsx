import { breadcrumbSchema } from "@/lib/schema";
import { getHome, getShared, getTreatments } from "@/lib/content";
import { formatDate } from "@/lib/text";
import type { Post } from "@/lib/types";
import { JsonLd } from "@/components/ui/JsonLd";
import { SanityPageLayout } from "@/components/pages/SanityPageLayout";

/*
 * One blog post: /blog/<url>/ and, on Vercel, its signed draft preview. Same
 * layout as a new page (components/pages/SanityPageLayout.tsx): the site's
 * hero (the post's own photo, or a site photo) with the title, a trust strip,
 * the date and text in one reading column, related services and the closing band.
 */
export async function PostArticle({ post }: { post: Post }) {
  const [treatments, home, shared] = await Promise.all([getTreatments(), getHome(), getShared()]);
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
      />
    </>
  );
}
