import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchiveHero } from "@/components/archive/ArchiveHero";
import { ArchiveCard } from "@/components/archive/ArchiveCard";
import { ArchiveArticleLayout } from "@/components/archive/ArchiveArticleLayout";
import { archiveCategoryTitle, ogLocale } from "@/lib/i18n";
import { RenderMdx } from "@/lib/mdx";
import {
  getArchivePostBySlug,
  getArchivePosts,
  getArchiveSlugs,
  getCategoryBySlug,
  CATEGORIES,
} from "@/lib/last-click-city";
import {
  JsonLd,
  absoluteUrl,
  archiveCollectionSchema,
  archivePostingSchema,
  breadcrumbSchema,
  localeRobots,
  localizedAlternates,
  personSchema,
} from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

type RouteParams = { slug: string };

// Articles and the four category listings share this one dynamic route, same as
// the English twin. Only translated articles are generated; the categories always
// are, since they come from shared data rather than from translated files.
export function generateStaticParams(): RouteParams[] {
  return [...getArchiveSlugs("nl"), ...CATEGORIES.map((c) => c.slug)].map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  // Category first, exactly as on the English side — the two slug sets are
  // disjoint, and keeping the branch order identical keeps the two in step.
  const category = getCategoryBySlug(slug);
  if (category) {
    const title = `${archiveCategoryTitle(category, "nl")} — Last Click City`;
    const description = `${category.articleSlugs.length} gearchiveerde artikelen over ${archiveCategoryTitle(category, "nl")}, uit de blog Last Click City.`;
    return {
      title,
      description,
      alternates: localizedAlternates(`/last-click-city/${category.slug}`, "nl"),
      robots: localeRobots("nl"),
      openGraph: {
        type: "website",
        siteName: siteConfig.name,
        locale: ogLocale.nl,
        title,
        description,
        url: absoluteUrl(`/nl/last-click-city/${category.slug}`),
      },
      twitter: { card: "summary_large_image", title, description },
    };
  }

  const post = getArchivePostBySlug(slug, "nl");
  // Unresolvable slug — the page itself 404s, but keep it out of the index in
  // case a stale URL is served before the 404 is seen.
  if (!post) return { robots: { index: false, follow: false } };
  const { frontmatter } = post;
  const url = absoluteUrl(`/nl/last-click-city/${frontmatter.slug}`);
  return {
    title: frontmatter.title,
    description: frontmatter.description,
    // Translating a post does not change who wrote it: 17 of the 40 archived
    // posts are a guest's, and the guard is the same here as in English.
    authors: [
      frontmatter.author
        ? {
            name: frontmatter.author,
            ...(frontmatter.authorUrl ? { url: frontmatter.authorUrl } : {}),
          }
        : { name: siteConfig.author.name, url: absoluteUrl("/nl/about") },
    ],
    // Slug identity with the English twin is the URL-mirror invariant, enforced
    // at parse time by lib/last-click-city.ts.
    alternates: localizedAlternates(`/last-click-city/${frontmatter.slug}`, "nl"),
    robots: localeRobots("nl"),
    openGraph: {
      type: "article",
      siteName: siteConfig.name,
      locale: ogLocale.nl,
      title: frontmatter.title,
      description: frontmatter.description,
      url,
      publishedTime: frontmatter.date,
      modifiedTime: frontmatter.date,
    },
    twitter: {
      card: "summary_large_image",
      title: frontmatter.title,
      description: frontmatter.description,
    },
  };
}

export default async function ArchiveSlugPage({ params }: { params: Promise<RouteParams> }) {
  const { slug } = await params;

  // Category listing.
  const category = getCategoryBySlug(slug);
  if (category) {
    const bySlug = new Map(getArchivePosts("nl").map((p) => [p.frontmatter.slug, p]));
    // Members with no translation yet drop out, so the listing never links to a
    // Dutch page that doesn't exist.
    const posts = category.articleSlugs
      .map((s) => bySlug.get(s))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    const title = archiveCategoryTitle(category, "nl");
    return (
      <div className="mx-auto max-w-3xl">
        <JsonLd
          schemas={[
            archiveCollectionSchema(category, posts, "nl"),
            breadcrumbSchema([
              { name: "Home", path: "/nl" },
              { name: "Last Click City", path: "/nl/last-click-city" },
              { name: title, path: `/nl/last-click-city/${category.slug}` },
            ]),
          ]}
        />
        <ArchiveHero
          eyebrow="Categorie"
          title={title}
          subtitle="Uit het archief van Last Click City."
        />
        <div className="mt-14">
          {posts.map((post) => (
            <ArchiveCard key={post.frontmatter.slug} post={post} locale="nl" />
          ))}
        </div>
        <div className="mt-16 border-t border-rule pt-8">
          <Link
            href="/nl/last-click-city"
            className="text-sm font-medium text-accent hover:text-accent-hover"
          >
            ← Alle artikelen
          </Link>
        </div>
      </div>
    );
  }

  // Article.
  const post = getArchivePostBySlug(slug, "nl");
  if (!post) notFound();

  return (
    <>
      <JsonLd
        schemas={[
          archivePostingSchema(post, "nl"),
          // Publisher `@id` on the posting points at the site owner's Person node,
          // so it has to be declared here too.
          personSchema(),
          breadcrumbSchema([
            { name: "Home", path: "/nl" },
            { name: "Last Click City", path: "/nl/last-click-city" },
            {
              name: post.frontmatter.title,
              path: `/nl/last-click-city/${post.frontmatter.slug}`,
            },
          ]),
        ]}
      />
      <ArchiveArticleLayout post={post} locale="nl">
        <RenderMdx source={post.content} />
      </ArchiveArticleLayout>
    </>
  );
}
