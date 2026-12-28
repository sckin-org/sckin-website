import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNewsLanding } from "@/lib/content";
import { localizedHref, type Locale } from "@/lib/i18n";
import { fill, storyDate, storyMeta } from "@/lib/news";
import { getStory } from "@/lib/news-api";
import NewsLabels from "@/components/NewsLabels";
import PageHeader from "@/components/PageHeader";

const SITE_URL = "https://sckin.org";

/*
 * No generateStaticParams here, on purpose: story ids are not known at build
 * time. The [locale] layout's `dynamicParams = false` closes only routes that
 * are prerendered; without generated ids this one renders per request, so a
 * new story opens without a deploy. Adding generateStaticParams would make
 * every story published after the build a 404.
 */

type Params = Promise<{ locale: string; id: string }>;

/**
 * The browser title names the publisher and date, never the headline: Google
 * Analytics receives it, and headlines often name a condition. The headline
 * goes in og:title, which only link previews read.
 */
export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { locale, id } = await params;
  const { frontmatter: copy } = getNewsLanding();
  const result = await getStory(id);
  if (result.status === "archived") {
    return { title: copy.archived.title, robots: { index: false } };
  }
  if (result.status === "unavailable") {
    return { title: copy.story_unavailable.title, robots: { index: false } };
  }
  if (result.status !== "ok") return {};

  const story = result.data;
  const description = story.teaser ?? copy.meta_description;
  return {
    title: [
      story.publisher
        ? fill(copy.story_title, { publisher: story.publisher })
        : copy.story_title_no_publisher,
      storyDate(story, locale as Locale),
    ]
      .filter(Boolean)
      .join(", "),
    description,
    alternates: {
      canonical: `${SITE_URL}${localizedHref(`/news/${story.id}`, locale as Locale)}`,
    },
    openGraph: { type: "article", title: story.title, description },
  };
}

/** A story from the pipeline, linked to the publisher's original. */
export default async function StoryPage({ params }: { params: Params }) {
  const { locale: rawLocale, id } = await params;
  const locale = rawLocale as Locale;
  const { frontmatter: copy } = getNewsLanding();
  const { labels } = copy;
  const result = await getStory(id);
  if (result.status === "off" || result.status === "not_found") notFound();

  const story = result.status === "ok" ? result.data : null;
  const message =
    result.status === "archived" ? copy.archived : copy.story_unavailable;
  const linkClass =
    "font-semibold text-link transition-colors hover:text-link-hover";
  const sectionHeading =
    "text-[22px] font-semibold tracking-[-0.01em] text-heading";

  return (
    <div className="px-6 py-14 md:px-12 md:py-20">
      <article data-page="story" className="mx-auto max-w-[720px] break-words">
        <p className="mb-6">
          <Link
            href={localizedHref("/news", locale)}
            className={`text-[15px] ${linkClass}`}
          >
            ← {labels.back}
          </Link>
        </p>
        <PageHeader
          overline={copy.title}
          title={story ? story.title : message.title}
          subhead={story ? undefined : message.body}
        />

        {story ? (
          <>
            <p data-role="meta" className="mt-4 text-[15px] text-body">
              {storyMeta(story, copy, locale)}
            </p>
            <NewsLabels story={story} labels={labels} className="mt-4" />

            {story.teaser ? (
              <p
                data-role="teaser"
                className="mt-6 text-[19px] leading-[1.5] text-heading text-pretty"
              >
                {story.teaser}
              </p>
            ) : null}
            {story.summary ? (
              <p
                data-role="summary"
                className="mt-4 whitespace-pre-line text-[17px] leading-(--line-height-body) text-body text-pretty"
              >
                {story.summary}
              </p>
            ) : null}
            {story.teaser || story.summary ? (
              <p data-role="ai-label" className="mt-3 text-[13px] text-body">
                {story.teaserEdited || story.summaryEdited
                  ? labels.ai_edited
                  : labels.ai}
              </p>
            ) : null}

            <p className="mt-6">
              <a
                href={story.freeUrl ?? story.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-pill bg-cta px-5 py-2.5 text-[15px] font-semibold text-on-band transition-colors hover:bg-cta-hover hover:no-underline focus-visible:no-underline"
              >
                {story.publisher
                  ? fill(labels.read_original, { publisher: story.publisher })
                  : labels.read_original_no_publisher}{" "}
                ↗
              </a>
            </p>

            {story.tags.length ? (
              <ul
                aria-label={labels.topics}
                className="mt-6 flex flex-wrap gap-1.5"
              >
                {story.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-pill bg-chip px-3 py-1 text-[12px] font-semibold text-chip-fg"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}

            {story.creditLine || story.creditNotice ? (
              <section
                data-role="credit"
                aria-label={labels.credit}
                className="mt-6 rounded-lg bg-subtle p-6 text-[15px] leading-(--line-height-body) text-body md:p-7"
              >
                {story.creditLine ? (
                  <p className="font-semibold text-heading">
                    {story.creditLine}
                  </p>
                ) : null}
                {story.creditNotice ? (
                  <p className="mt-2 whitespace-pre-line first:mt-0">
                    {story.creditNotice}
                  </p>
                ) : null}
              </section>
            ) : null}

            {story.alsoCoveredBy.length ? (
              <section
                data-section="also-covered"
                className="mt-10 border-t border-(--gray-100) pt-8"
              >
                <h2 className={sectionHeading}>{labels.also_covered}</h2>
                <ul className="mt-3 flex flex-col gap-3 text-[15px] leading-(--line-height-body) text-body">
                  {story.alsoCoveredBy.map((other) => (
                    <li key={other.id}>
                      {other.publisher ? `${other.publisher}: ` : null}
                      <Link
                        href={localizedHref(`/news/${other.id}`, locale)}
                        prefetch={false}
                        className={linkClass}
                      >
                        {other.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </>
        ) : null}
      </article>
    </div>
  );
}
