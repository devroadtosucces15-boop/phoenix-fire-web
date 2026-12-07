import { cfg, media } from '../data';

export interface VideoTileData { p: 'yt' | 'tw'; kind: string; id: string; secs: number; title: string; thumb: string; label: string }
const tile = (p: 'yt' | 'tw', kind: string, v: Record<string, any>): VideoTileData => {
  const yt = p === 'yt';
  return { p, kind, id: String(v.id ?? ''), secs: v.secs ?? 0, title: String(v.title ?? ''), thumb: yt ? `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg` : v.thumb,
    label: yt ? (kind === 'short' ? '🔴 Short' : '🔴 YouTube') : (kind === 'clip' ? '🟣 Clip' : '🟣 Recording') };
};
export function watchTiles() {
  const yt = media.youtube ?? [], tw = media.twitch ?? [];
  const shorts = yt.filter((v) => v.short).map((v) => tile('yt', 'short', v));
  const long = [...tw.filter((v) => v.kind === 'clip').map((v) => tile('tw', 'clip', v)), ...yt.filter((v) => !v.short).map((v) => tile('yt', 'video', v)), ...tw.filter((v) => v.kind === 'video').map((v) => tile('tw', 'vod', v))];
  return { shorts, long };
}
const CHANNELS: [string, string, string, string, string][] = [['twitch', 'Twitch', '🟣', '#9146ff', 'Live match nights, Rush sessions and trials'], ['youtube', 'YouTube', '🔴', '#ff0033', 'Highlights, goals of the week and full streams']];
export function watchChannels() {
  const S = cfg.streams ?? {};
  return CHANNELS.filter(([k]) => S[k]).map(([k, label, emoji, color, blurb]) => ({ href: String(S[k]), label, emoji, color, blurb }));
}
