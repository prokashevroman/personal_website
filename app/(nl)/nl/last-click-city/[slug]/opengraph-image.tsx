import { formatDate } from "@/lib/format-date";
import { archiveCategoryTitle, t } from "@/lib/i18n";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og-image";
import {
  CATEGORIES,
  getArchivePostBySlug,
  getArchiveSlugs,
  getCategoryBySlug,
} from "@/lib/last-click-city";

// Dutch share cards for both shapes of the route. Own generateStaticParams —
// without it the nl image route would not be generated for any slug.
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return [...getArchiveSlugs("nl"), ...CATEGORIES.map((c) => c.slug)].map((slug) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const category = getCategoryBySlug(slug);
  if (category) {
    return renderOgImage({
      eyebrow: "Last Click City · Categorie",
      headline: archiveCategoryTitle(category, "nl"),
      meta: `${category.articleSlugs.length} gearchiveerde artikelen`,
    });
  }

  const post = getArchivePostBySlug(slug, "nl");
  if (!post) {
    return renderOgImage({ eyebrow: "Archief", headline: "Last Click City" });
  }

  const { frontmatter, readingMinutes } = post;
  const byline = frontmatter.author ? ` · ${frontmatter.author}` : "";
  return renderOgImage({
    eyebrow: "Last Click City · Archief",
    headline: frontmatter.title,
    meta: `${formatDate(frontmatter.date, "nl", "long")} · ${readingMinutes} ${t.nl.article.minRead}${byline}`,
  });
}
