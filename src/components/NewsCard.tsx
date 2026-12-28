import Link from "next/link";
import NewsLabels from "@/components/NewsLabels";
import type { NewsLandingFrontmatter } from "@/lib/content";
import { localizedHref, type Locale } from "@/lib/i18n";
import { storyMeta } from "@/lib/news";
import type { StorySummary } from "@/lib/news-api";

/** One story on /news — the news-card pattern (Homepage.dc.html §4b). */
export default function NewsCard({
  story,
  copy,
  locale,
}: {
  story: StorySummary;
  copy: NewsLandingFrontmatter;
  locale: Locale;
}) {
  return (
    <li data-role="story" className="min-w-0 rounded-lg bg-subtle p-6 md:p-7">
      <p data-role="meta" className="text-[13px] text-body">
        {storyMeta(story, copy, locale)}
      </p>
      <NewsLabels story={story} labels={copy.labels} className="mt-2.5" />
      <h2 className="mt-2.5 text-[19px] font-semibold leading-[1.35] text-heading text-pretty">
        <Link
          href={localizedHref(`/news/${story.id}`, locale)}
          prefetch={false}
          className="transition-colors hover:text-link-hover"
        >
          {story.title}
        </Link>
      </h2>
      {story.teaser ? (
        <p className="mt-2.5 text-[15px] leading-(--line-height-body) text-body text-pretty">
          {story.teaser}
        </p>
      ) : null}
      {story.creditLine ? (
        <p data-role="credit" className="mt-3.5 text-[13px] text-body">
          {story.creditLine}
        </p>
      ) : null}
    </li>
  );
}
