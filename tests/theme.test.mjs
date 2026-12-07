import test from 'node:test'; import assert from 'node:assert/strict';
import { applyTheme } from '../src/lib/theme/applyTheme.ts';
test('phoenix theme remaps the base red and club name', () => {
  assert.equal(applyTheme('color:#C8352C', 'phoenix'), 'color:#e8741a');
  assert.equal(applyTheme('NOREX UNITED', 'phoenix'), 'PHOENIX FIRE');
  assert.equal(applyTheme('<b>NOREX</b> UNITED', 'phoenix'), '<b>PHOENIX</b> FIRE');
});
test('page html keeps real discord invites, assets do not', () => {
  const s = 'https://discord.gg/abc123';
  assert.equal(applyTheme(s, 'phoenix', { html: true }), s);
  assert.equal(applyTheme(s, 'phoenix'), '#join-discord');
});
test('no base brand leaks through the theme', () => {
  const out = applyTheme('NOREX Norex United #c8352c #080b11 rgba(200,53,44,.5)', 'phoenix');
  assert.ok(!/norex|c8352c|080b11|200,53,44/i.test(out), out);
});
