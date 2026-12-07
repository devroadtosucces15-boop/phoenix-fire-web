import { cfg } from '../data';

export const POSITIONS_15 = ['GK', 'CB', 'LB', 'RB', 'LWB', 'RWB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'CF', 'ST'];
export const JOIN_STEPS: [string, string, string][] = [['1', 'Apply', 'Join the Discord and press Apply to Join, or send the short form below.'], ['2', 'Trial', 'Play with us on a match night.'], ['3', 'Decision', 'Managers review your trial.'], ['4', 'Your card', 'Join the Hub, submit your AI Studio artwork and get your own locker.']];
export function recruitment() {
  const R = cfg.recruitment ?? {};
  return { headline: String(R.headline ?? 'Trials are by application only'), requirements: (R.requirements ?? []) as string[], positions: (R.positions ?? []) as string[], open: R.open !== false, apply: String(cfg.discord?.applyLink ?? ''), platform: cfg.platform === 'common-gen5' ? 'PS5, Xbox Series and PC' : 'new gen' };
}
