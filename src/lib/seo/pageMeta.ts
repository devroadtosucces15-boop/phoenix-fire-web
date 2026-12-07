import { cfg } from '../data';
import { indexable, isPublicLaunch } from './indexable';

export interface PageMeta { robots?: string; description?: string; canonical?: string; og: Record<string, string>; twitter: Record<string, string> }
/** Title, robots, canonical, Open Graph and Twitter tags for one page, from the site config. */
export function pageMeta(file: string, title: string): PageMeta {
  const noindex = !isPublicLaunch() || !indexable(file);
  if (noindex) return { robots: 'noindex,nofollow', og: {}, twitter: {} };
  const name = String(cfg.siteTitle || ''), DESC = `${name}: Pro Clubs stats, results, squad and rankings. ${cfg.brand?.motto ?? ''}`.trim();
  const site = String(cfg.siteUrl || '').replace(/\/?$/, '/');
  const url = site + (file === 'index.html' ? '' : file), img = site + 'share.png';
  return {
    description: DESC, canonical: url,
    og: { type: 'website', site_name: name, title, description: DESC, url, image: img, 'image:width': '1200', 'image:height': '630', 'image:alt': `${name} crest on a dark ember background` },
    twitter: { card: 'summary_large_image', title, description: DESC, image: img },
  };
}
