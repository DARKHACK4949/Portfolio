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
    | { kind: 'ui'; web?: string; webDark?: string; phones?: string[]; video?: string; videoOn?: 'web' | 'phone' };
};

export const WORK: Work[] = [
  { slug: 'sline-sales', name: 'Sline Sales', line: 'Elevator sales from first call to installed.', status: 'In use', tint: 'sales', glyph: 'tri',
    device: { kind: 'ui', web: '/media/case/sline_sales_web_01.webp', phones: ['/media/case/sline_sales_mobile_01.webp'], video: '/media/vid-sales-tab.mp4', videoOn: 'web' } },
  { slug: 'sline-services', name: 'Sline Services', line: 'Four apps, one design language, for an elevator company in the UAE.', status: 'Live', tint: 'services', glyph: 'plus',
    device: { kind: 'ui', phones: ['/media/case/sline_technician_app_01.webp', '/media/case/sline_client_app_01.webp'], video: '/media/vid-services-ph.mp4', videoOn: 'phone' } },
  { slug: 'tathasthu', name: 'Tathasthu', line: 'An AI that lets you refine a room instead of rerolling it.', status: 'Live', tint: 'tathasthu', glyph: 'spark',
    device: { kind: 'ui', web: '/media/case/tathasthu_home.webp' } },
  { slug: 'arcgrow', name: 'ArcGrow', line: 'Taking architecture projects out of WhatsApp groups.', status: 'In development', tint: 'arcgrow', glyph: 'sq',
    device: { kind: 'ui', phones: ['/media/case/arcgrow_mobile_08.webp', '/media/case/arcgrow_mobile_02.webp'] } },
  { slug: 'slinetech', name: 'Sline Tech', line: 'The website for the company behind Sline.', status: 'Live website', tint: 'slinetech', glyph: 'dot',
    device: { kind: 'ui', web: '/media/case/slinetech_web_01_n.webp' } },
  { slug: 'psquare-web', name: 'Psquare Company website', line: 'Rebuilt from scratch, in light and dark. Design, motion and build, end to end.', status: 'Launching soon', tint: 'psqweb', glyph: 'half',
    device: { kind: 'ui', web: '/media/case/psqweb-light-hero.webp', webDark: '/media/case/psqweb-dark-hero.webp' } },
];
