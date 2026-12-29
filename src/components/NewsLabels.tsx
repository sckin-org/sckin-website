import type { NewsLandingFrontmatter } from "@/lib/content";
import type { StorySummary } from "@/lib/news-api";

/** The visible "Opinion" and "Promotional" labels, on cards and story pages. */
export default function NewsLabels({
  story,
  labels,
  className = "",
}: {
  story: StorySummary;
  labels: NewsLandingFrontmatter["labels"];
  className?: string;
}) {
  const shown = [
    story.opinion ? labels.opinion : null,
    story.promotional ? labels.promotional : null,
  ].filter((label) => label !== null);
  if (!shown.length) return null;
  return (
    <p data-role="labels" className={`flex flex-wrap gap-2 ${className}`}>
      {shown.map((label) => (
        <span
          key={label}
          className="rounded-pill border border-hairline-strong px-2.5 py-[3px] text-[12px] font-semibold uppercase tracking-[0.04em] text-body"
        >
          {label}
        </span>
      ))}
    </p>
  );
}
