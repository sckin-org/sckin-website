import type { Metadata } from "next";
import Link from "next/link";
import { getNewsLanding } from "@/lib/content";
import { localizedHref, type Locale } from "@/lib/i18n";
import { fill } from "@/lib/news";
import { getStories } from "@/lib/news-api";
import NewsCard from "@/components/NewsCard";
import PageHeader from "@/components/PageHeader";

export function generateMetadata(): Metadata {
  const { frontmatter } = getNewsLanding();
  return {
    title: frontmatter.title,
    description: frontmatter.meta_description,
  };
}

/** ?page=N as a whole number from 1 up; anything else is page 1. */
function pageNumber(value: string | string[] | undefined): number {
  return typeof value === "string" && /^[1-9]\d{0,3}$/.test(value)
    ? Number(value)
    : 1;
}

const linkClass =
  "text-[15px] font-semibold text-link transition-colors hover:text-link-hover";

/**
 * Sickle Cell News — the stories approved in the review portal, read from the
 * pipeline's API on the server (src/lib/news-api.ts), 20 a page. While News is
 * off (WEBSITE_API_URL unset) this is the intro and the "In development"
 * badge. Copy and every label come from content/news.md.
 */
export default async function NewsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const locale = (await params).locale as Locale;
  const page = pageNumber((await searchParams).page);
  const { frontmatter } = getNewsLanding();
  const { labels } = frontmatter;
  const result = await getStories(page);
  const { stories, totalPages } =
    result.status === "ok" ? result.data : { stories: [], totalPages: 0 };
  const pageHref = (n: number) =>
    localizedHref(n === 1 ? "/news" : `/news?page=${n}`, locale);

  return (
    <div className="px-6 py-14 md:px-12 md:py-20">
      <article data-page="news" className="mx-auto max-w-[720px] break-words">
        <PageHeader title={frontmatter.title} subhead={frontmatter.intro} />
        {result.status === "off" ? (
          <p data-role="status" className="mt-4">
            <span className="rounded-pill border border-hairline-strong px-2.5 py-[3px] text-[12px] font-semibold uppercase tracking-[0.04em] text-body">
              {frontmatter.status}
            </span>
          </p>
        ) : null}

        {stories.length ? (
          <ul data-role="story-list" className="mt-8 grid gap-4 md:grid-cols-2">
            {stories.map((story) => (
              <NewsCard
                key={story.id}
                story={story}
                copy={frontmatter}
                locale={locale}
              />
            ))}
          </ul>
        ) : (
          <p data-role="empty" className="mt-8 text-[15px] text-body">
            {result.status === "off"
              ? frontmatter.empty_off
              : result.status !== "ok"
                ? frontmatter.unavailable
                : page > 1
                  ? frontmatter.empty_page
                  : frontmatter.empty}
          </p>
        )}

        {result.status === "ok" && !stories.length && page > 1 ? (
          <p className="mt-3">
            <Link href={pageHref(1)} className={linkClass}>
              {labels.first_page} →
            </Link>
          </p>
        ) : null}

        {stories.length && totalPages > 1 ? (
          <nav
            aria-label={labels.pagination}
            className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3"
          >
            {page > 1 ? (
              <Link href={pageHref(page - 1)} rel="prev" className={linkClass}>
                ← {labels.newer}
              </Link>
            ) : null}
            <span className="text-[15px] text-body">
              {fill(labels.page_of, { page, total: totalPages })}
            </span>
            {page < totalPages ? (
              <Link href={pageHref(page + 1)} rel="next" className={linkClass}>
                {labels.older} →
              </Link>
            ) : null}
          </nav>
        ) : null}

        {frontmatter.blog ? (
          <section
            data-section="blog-teaser"
            className="mt-10 border-t border-(--gray-100) pt-8"
          >
            <h2 className="text-[22px] font-semibold tracking-[-0.01em] text-heading">
              {frontmatter.blog.heading}
            </h2>
            {frontmatter.blog.body ? (
              <p className="mt-2 text-[15px] leading-(--line-height-body) text-body text-pretty">
                {frontmatter.blog.body}
              </p>
            ) : null}
            <Link
              href={localizedHref(frontmatter.blog.cta.href, locale)}
              className={`mt-3 inline-block ${linkClass}`}
            >
              {frontmatter.blog.cta.label} →
            </Link>
          </section>
        ) : null}
      </article>
    </div>
  );
}
