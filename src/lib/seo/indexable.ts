import { cfg } from '../data';
/** Public pages only: the Hub, staff pages and design proposal pages are member-gated or not for search. */
export const indexable = (file: string): boolean => /\.html$/.test(file) && !/^(hub|staff|lookbook|canvas|playstyle|offline|404|design-system)/.test(file);
/** After launch, public pages are indexable; before, everything is hidden from search engines. */
export const isPublicLaunch = (): boolean => cfg.launch?.public === true;
