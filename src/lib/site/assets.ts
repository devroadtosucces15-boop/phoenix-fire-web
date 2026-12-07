// The stylesheets and scripts every page loads, in the order the original shell wrote them.
// These are copied unchanged to the site root by tools/site-files.mjs (sources: src/styles/legacy, src/scripts/legacy).
export interface HeadAsset { css?: string; js?: string; defer?: boolean }

/** After the page title and icon: shared stylesheets and the small behaviour scripts that must run early. */
export const HEAD_ASSETS: HeadAsset[] = [
  ...['style', 'widgets', 'fx', 'motion', 'themes', 'gear', 'navigator', 'header', 'botfeat', 'ownerfab', 'dock', 'fxmotion', 'tap'].map((css) => ({ css })),
  { js: 'tap', defer: true }, { js: 'roving', defer: true }, { js: 'menus', defer: true },
  { css: 'tooltip' }, { js: 'tooltip', defer: true },
  { css: 'states' }, { js: 'states', defer: true },
  { css: 'forms' }, { js: 'forms', defer: true },
  { css: 'tables' }, { js: 'tables', defer: true },
  { css: 'notices' }, { js: 'notices', defer: true },
  { css: 'dialogs' }, { js: 'dialogs', defer: true },
  { css: 'chips' }, { js: 'chips', defer: true },
  { css: 'themestudio' }, { css: 'upgrades' }, { css: 'themeeditor' }, { js: 'themestudio' },
];
/** Only on pages that scroll natively (fixed-viewport tools keep native scrolling). */
export const SMOOTH_CSS: HeadAsset[] = [{ css: 'smooth' }, { css: 'layout' }];

/** End of <body>, after the page-specific scripts. */
export const BODY_SCRIPTS: HeadAsset[] = [
  'safe', 'fxconfig', 'session', 'links', 'motion', 'widgets', 'fx', 'cards', 'hub', 'app', 'pages', 'pwa', 'insights', 'watch', 'botfeat', 'staffnav', 'ownerfab', 'themeeditor',
].map((js): HeadAsset => ({ js })).concat([{ js: 'upgrades', defer: true }], ['gear', 'navigator', 'dock', 'fxmotion', 'header'].map((js): HeadAsset => ({ js })));
export const SMOOTH_SCRIPTS = (gsap: boolean): HeadAsset[] => [
  { js: 'vendor-lenis.min', defer: true },
  ...(gsap ? [{ js: 'vendor-gsap.min', defer: true }, { js: 'vendor-scrolltrigger.min', defer: true }] : []),
  { js: 'smooth', defer: true },
];
/** Pages that keep native scrolling. */
export const SMOOTH_OFF = new Set(['studio.html']);
/** Pages that also load GSAP + ScrollTrigger for scrubbed motion. */
export const GSAP_PAGES = new Set(['about.html']);
/** Theme scripts that follow the shell scripts. */
export const THEME_SCRIPTS: HeadAsset[] = [{ js: 'phoenix3d', defer: true }, { js: 'phoenix-fx', defer: true }];
