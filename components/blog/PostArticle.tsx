import { breadcrumbSchema } from "@/lib/schema";
import type { Post } from "@/lib/types";
import { JsonLd, PageJsonLd } from "@/components/ui/JsonLd";
import { SanityPageLayout } from "@/components/pages/SanityPageLayout";

/* One blog post: /blog/<url>/ and, on Vercel, its signed draft preview. Same smiles-v2 design as a new page. */
export function PostArticle({ post }: { post: Post }) {
  return (
    <>
      <PageJsonLd path={`/blog/${post.slug}/`} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Blog", path: "/blog/" },
          { name: post.title, path: `/blog/${post.slug}/` },
        ])}
      />
      <SanityPageLayout slug={post.slug} title={post.title} body={post.body} image={post.image} date={post.date} />
    </>
  );
}
