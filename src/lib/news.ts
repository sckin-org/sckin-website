import type { NewsLandingFrontmatter } from "./content";
import { INTL_LOCALE } from "./events";
import type { Locale } from "./i18n";
import type { StorySummary } from "./news-api";

/** Display helpers shared by the News list and story pages. */

/** Fill `{name}` slots in a copy string from content/news.md. */
export function fill(copy: string, values: Record<string, string | number>) {
  return copy.replace(/\{(\w+)\}/g, (slot, name) =>
    name in values ? String(values[name]) : slot
  );
}

/** "August 28, 2026", or null when the publisher's date is unknown. */
export function storyDate(story: StorySummary, locale: Locale): string | null {
  if (!story.publishedAt) return null;
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(story.publishedAt));
}

/** "FDA · August 28, 2026 · Regulatory", leaving out what is unknown. */
export function storyMeta(
  story: StorySummary,
  copy: NewsLandingFrontmatter,
  locale: Locale
): string {
  // An opinion piece already carries the Opinion label.
  const type =
    story.storyType && !(story.opinion && story.storyType === "opinion")
      ? copy.story_types[story.storyType]
      : null;
  return [story.publisher, storyDate(story, locale), type]
    .filter(Boolean)
    .join(" · ");
}
