/**
 * Site navigation model — the locked 2026-07-22 set (design annex, Navigation),
 * amended 2026-09-04 with Events under News ▾, 2026-10-28 with Resources ▾
 * and 2026-10-29 with Articles going live under it:
 *   About us ▾ · SickleCellPedia · For Clinicians · Responsible AI ·
 *   Impact ▾ (Impact · Publications) · Resources ▾ (Books · Articles ·
 *   Clinical Trials · Educational Material · Who's Who) ·
 *   News ▾ (Latest News · Blog · Events) · [Donate]
 *
 * News ▾ taxonomy: Latest News = sickle cell stories from other publishers,
 * via the content pipeline · Blog = updates about SCKIN's work · Events =
 * events from across the sickle cell community, mostly organized by others
 * and shared with us.
 *
 * Logo links to Home (Home is not a nav item). "For Clinicians" is the nav
 * label for SickleCellPedia Pro — the full product name lives on the page.
 * The Donate CTA renders separately on the right, after the reserved
 * language-toggle slot. Contact and /feedback are deliberately out of the nav.
 */

export interface NavChild {
  label: string;
  /** Omitted for a "Coming soon" entry: rendered as plain, non-link text. */
  href?: string;
  comingSoon?: boolean;
}

export interface NavItem {
  label: string;
  href: string;
  children?: NavChild[];
}

/**
 * The Impact ▾ item went live 2026-09-16, once /impact carried real numbers
 * (content/impact-data/*.json, computed at build time — see src/lib/impact.ts
 * and content/impact-data/README.md). /publications remains reachable from
 * the footer's Explore group regardless of this flag.
 */
export const IMPACT_NAV_LIVE = true;

const IMPACT_ITEM: NavItem = {
  label: "Impact",
  href: "/impact",
  children: [
    { label: "Impact", href: "/impact" },
    { label: "Publications", href: "/publications" },
  ],
};

export const NAV_ITEMS: NavItem[] = [
  {
    label: "About us",
    href: "/about",
    children: [
      { label: "SCKIN", href: "/about#sckin" },
      { label: "Our Board", href: "/about#board" },
      { label: "Our Founder", href: "/about#founder" },
      { label: "Our Collaborators", href: "/about#collaborators" },
      { label: "Friends of SCKIN", href: "/about#friends" },
    ],
  },
  { label: "SickleCellPedia", href: "/sicklecellpedia" },
  { label: "For Clinicians", href: "/sicklecellpedia-pro" },
  { label: "Responsible AI", href: "/responsible-ai" },
  ...(IMPACT_NAV_LIVE ? [IMPACT_ITEM] : []),
  {
    label: "Resources",
    href: "/resources",
    children: [
      { label: "Books", href: "/resources/books" },
      { label: "Articles", href: "/resources/articles" },
      { label: "Clinical Trials", comingSoon: true },
      { label: "Educational Material", comingSoon: true },
      { label: "Who's Who", comingSoon: true },
    ],
  },
  {
    label: "News",
    href: "/news",
    children: [
      { label: "Latest News", href: "/news" },
      { label: "Blog", href: "/news/blog" },
      { label: "Events", href: "/events" },
    ],
  },
];

export const DONATE_CTA = { label: "Donate", href: "/donate" };
