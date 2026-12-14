/* The product cards on the homepage, in the order they appear. Each `slug` matches a case study in cases.ts. */

export type Glyph = 'tri' | 'plus' | 'spark' | 'sq' | 'dot' | 'half' | 'ring';

export type Work = {
  slug: string;
  name: string;
  line: string;          // one line under the title
  status: string;        // small label above the title
  tint: string;          // colour family key used by the card CSS (data-t)
  glyph: Glyph;          // halftone mark drawn on hover
  device:
    | { kind: 'tablet'; still: string; video?: string }
    | { kind: 'mac'; still: string; dark?: string }
    | { kind: 'phone'; still: string; video?: string }
    /* real screens, no hardware: a web screen bleeding off the card, optional phone screens beside it */
    | { kind: 'dev'; mac?: string; macDark?: string; phones?: string[]; video?: string };
};

export const WORK: Work[] = [
  { slug: 'sline-sales', name: 'Sline Sales', line: 'Elevator sales from first call to installed.', status: 'In use', tint: 'sales', glyph: 'tri',
    device: { kind: 'dev', mac: '/media/dev/sline-sales-mac.webp', phones: ['/media/dev/sline-sales-iphone.webp'] } },
  { slug: 'sline-services', name: 'Sline Services', line: 'Four apps, one design language, for an elevator company in the UAE.', status: 'Live', tint: 'services', glyph: 'plus',
    device: { kind: 'dev', phones: ['/media/dev/sline-services-iphone-tech.webp', '/media/dev/sline-services-iphone-client.webp'], video: '/media/vid-services-ph.mp4' } },
  { slug: 'tathasthu', name: 'Tathasthu', line: 'An AI that lets you refine a room instead of rerolling it.', status: 'Live', tint: 'tathasthu', glyph: 'spark',
    device: { kind: 'dev', mac: '/media/dev/tathasthu-mac.webp' } },
  { slug: 'arcgrow', name: 'ArcGrow', line: 'Taking architecture projects out of WhatsApp groups.', status: 'In development', tint: 'arcgrow', glyph: 'sq',
    device: { kind: 'dev', phones: ['/media/dev/arcgrow-iphone-notes.webp', '/media/dev/arcgrow-iphone-tasks.webp'] } },
  { slug: 'slinetech', name: 'Sline Tech', line: 'The website for the company behind Sline.', status: 'Live website', tint: 'slinetech', glyph: 'dot',
    device: { kind: 'dev', mac: '/media/dev/slinetech-mac.webp' } },
  { slug: 'psquare-web', name: 'Psquare Company website', line: 'Rebuilt from scratch, in light and dark. Design, motion and build, end to end.', status: 'Launching soon', tint: 'psqweb', glyph: 'half',
    device: { kind: 'dev', mac: '/media/dev/psquare-web-mac-light.webp', macDark: '/media/dev/psquare-web-mac-dark.webp' } },
];
