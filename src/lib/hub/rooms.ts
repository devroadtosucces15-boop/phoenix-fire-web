// The Hub rooms, defined once: the guest gate lists them and the ring menu (dock.js, via window.PF_ROOMS) draws its room map from them.
export type Room = [href: string, emoji: string, title: string, blurb: string];
export const ROOMS: Room[] = [['hub.html', '🎽', 'My Locker', 'Your card, artwork, stats, trophies and alerts'], ['hub-matchnight.html', '🗓️', 'Match Night', 'RSVP, availability, MOTM votes, ratings, Rush log'], ['hub-squad.html', '🤝', 'Squad Room', 'Team up, awards, predictions, Rush squads and scouting'], ['hub-clubhouse.html', '💬', 'Clubhouse', 'Club feed, ideas board, chat room and who is on Discord'], ['hub-handbook.html', '📜', 'Handbook', 'Club rules, docs and how the site works']];
export const ROOMCLS: Record<string, string> = { 'hub.html': 'locker', 'hub-matchnight.html': 'night', 'hub-squad.html': 'squadr', 'hub-clubhouse.html': 'clubh', 'hub-handbook.html': 'handb', 'hub-watchlist.html': 'clubh', 'hub-discoveries.html': 'clubh', 'hub-music.html': 'clubh' };
// [href, emoji, title, blurb, colour class]
export const RING_ROOMS = [...ROOMS.map(([h, i, t, d]) => [h, i, t, d, ROOMCLS[h] || 'clubh']), ['hub-watchlist.html', '🎬', 'Watch list', 'Pro Clubs videos sorted by topic', 'clubh'], ['hub-music.html', '🎧', 'Music', 'DJ rooms: now playing and the queue', 'clubh'], ['hub-discoveries.html', '🔎', 'Discoveries', 'Tips teammates found, checked by the managers', 'clubh']];
export const LK_BUTTONS: [string, string, string][] = [['hub-profile.html', '🪪', 'My profile'], ['hub-stats.html', '📊', 'My stats'], ['hub-medals.html', '🏅', 'Medals'], ['hub-cardstudio.html', '🎨', 'Card Studio'], ['hub-alerts.html', '🔔', 'Alerts'], ['hub-alerts.html#lk-alertset', '⚙️', 'Settings']];
export type LockerVariant = 'landing' | 'me' | 'stats' | 'medals' | 'cards' | 'alerts';
export const LK_PAGES: Record<LockerVariant, [string, string]> = { landing: ['hub.html', 'My Locker'], me: ['hub-profile.html', 'My profile'], stats: ['hub-stats.html', 'My stats'], medals: ['hub-medals.html', 'Medals'], cards: ['hub-cardstudio.html', 'Card Studio'], alerts: ['hub-alerts.html', 'Alerts and settings'] };
/** body class of a hub page: every room has its own colour, staff pages share room-staff */
export const hubBodyClass = (page: string, extra = '') => `hub-page room-${ROOMCLS[page] || 'staff'}${extra ? ' ' + extra : ''}`;
/** window.PF_ROOMS, read by dock.js */
export const roomsScript = () => `window.PF_ROOMS=${JSON.stringify({ rooms: RING_ROOMS, lk: LK_BUTTONS })}`;
