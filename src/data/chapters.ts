/* The work on the homepage, grouped the way it happened: one chapter per place.
   Each slide uses its project's own card tint. Screens are placeholders until the real crops are ready. */

export type Shape = 'web' | 'phone' | 'duo' | 'system';

export type Slide = {
  slug?: string;          // case study it opens, when there is one
  href?: string;          // or an outside link
  name: string;
  kind: 'Case study' | 'Live site' | 'Storybook';
  t: string;              // the project's tint, the same one its card uses (data-t in home.css)
  shape: Shape;           // what the placeholder screen looks like
  tone?: 'dark';          // dark placeholder screen
};

export type Chapter = { id: string; who: string; role: string; slides: Slide[] };

export const CHAPTERS: Chapter[] = [
  {
    id: 'psquare',
    who: 'Psquare',
    role: 'Product design and design systems, 2025 to now',
    slides: [
      { slug: 'sline-sales', name: 'Sline Sales', kind: 'Case study', t: 'sales', shape: 'web' },
      { slug: 'sline-services', name: 'Sline Services', kind: 'Case study', t: 'services', shape: 'duo' },
      { slug: 'psquare-ds', name: 'Three products, three systems', kind: 'Case study', t: 'psds', shape: 'system' },
      { slug: 'tathasthu', name: 'Tathasthu', kind: 'Case study', t: 'tathasthu', shape: 'web' },
      { slug: 'arcgrow', name: 'ArcGrow', kind: 'Case study', t: 'arcgrow', shape: 'phone' },
      { slug: 'psquare-web', name: 'Psquare website', kind: 'Case study', t: 'psqweb', shape: 'web', tone: 'dark' },
      { slug: 'slinetech', name: 'Sline Tech', kind: 'Case study', t: 'slinetech', shape: 'web', tone: 'dark' },
    ],
  },
  {
    id: 'era',
    who: 'ERA',
    role: 'My own multi-brand design system',
    slides: [
      { slug: 'era', name: 'ERA', kind: 'Case study', t: 'era', shape: 'system' },
      { href: 'https://darkhack4949.github.io/Era-Design-Foundation-Story-book/', name: 'ERA Storybook', kind: 'Storybook', t: 'era', shape: 'web' },
    ],
  },
];
