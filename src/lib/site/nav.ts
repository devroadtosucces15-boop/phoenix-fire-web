export type NavGroup = { k: string; l: string; i: string; href: string; subs: string[][] };
export const MAP: NavGroup[] = [
  { k: 'club', l: 'Club', i: 'shield', href: 'index.html', subs: [['index.html', 'Home', 'Where the club stands'], ['squad.html', 'Squad', 'Every player card'], ['halloffame.html', 'Hall of Fame', 'Awards and records'], ['news.html', 'News', 'Feed and docs'], ['watch.html', 'Watch', 'Live and replays'], ['join.html', 'Join', 'Apply to play'], ['scouting.html', 'Scouting', 'Members only']] },
  { k: 'matches', l: 'Matches', i: 'pitch', href: 'results.html', subs: [['fixtures.html', 'Fixtures', 'Match nights'], ['results.html', 'Results', 'Every game, broadcast style'], ['opponents.html', 'Opponents', 'Rivals we have played'], ['rush.html', 'Rush', 'Confirmed Rush games']] },
  { k: 'stats', l: 'Stats', i: 'chart', href: 'stats.html', subs: [['stats.html', 'Overview', 'Club numbers'], ['leaders.html', 'Leaders', 'Every table'], ['players.html', 'Players', 'Directory and Compare'], ['burners.html', 'Burners', 'Temporary clubs, kept apart'], ['rushboard.html', 'Rush leaderboard', 'Global Rush ladder'], ['seasoncards.html', 'Season cards', 'End-of-season Rush stats']] },
  { k: 'tactics', l: 'Tactics', i: 'brain', href: 'tactics.html', subs: [['tactics.html', 'Tactics table', 'Our XI and every formation'], ['studio.html', 'Studio', 'Chalkboard and keyframes'], ['playbook.html', 'Playbook', 'Members: plays to learn'], ['builds.html', 'Builds', 'Builder and pro builds'], ['updates.html', 'Game updates', 'FC 27 patch notes']] },
];
export const TABEMO: Record<string, string> = { club: '🛡️', matches: '⚽', stats: '📊', tactics: '🧠' };
// one emoji per sub-page link: the sub bar and the hover dropdowns both use it, so every group is even
export const SUBEMO: Record<string, string> = {
  'index.html': '🏠', 'squad.html': '👥', 'halloffame.html': '🏆', 'news.html': '📰', 'watch.html': '📺', 'join.html': '✍️', 'scouting.html': '🔭',
  'fixtures.html': '📅', 'results.html': '🎬', 'opponents.html': '⚔️', 'rush.html': '⚡',
  'stats.html': '📊', 'leaders.html': '🥇', 'players.html': '🧑‍🤝‍🧑', 'burners.html': '🔥', 'rushboard.html': '🪜', 'seasoncards.html': '🃏',
  'tactics.html': '📋', 'studio.html': '🎨', 'playbook.html': '📖', 'builds.html': '🛠️', 'updates.html': '🆕',
  'hub.html': '🔐', 'hub-matchnight.html': '🌙', 'hub-squad.html': '🧩', 'hub-clubhouse.html': '🛋️', 'hub-handbook.html': '📚', 'hub-watchlist.html': '👀', 'hub-discoveries.html': '🧭', 'hub-music.html': '🎵', 'staff-controlcenter.html': '🎛️',
};
export const subEmoji = (h: string): string => SUBEMO[h] ?? '';
export const HUBSUB: string[][] = [['hub.html', 'My Locker'], ['hub-matchnight.html', 'Match Night'], ['hub-squad.html', 'Squad Room'], ['hub-clubhouse.html', 'Clubhouse'], ['hub-handbook.html', 'Handbook'], ['hub-watchlist.html', 'Watch list', 'watchlist'], ['hub-discoveries.html', 'Discoveries', 'discoveries'], ['hub-music.html', 'Music', 'music'], ['staff-controlcenter.html', 'Control Center']];
