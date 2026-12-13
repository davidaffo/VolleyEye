import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSkillEntries } from '../src/features/analysis/statistic-model.js';
import { buildReactAggregatedHeaders, buildAggregatedSkillCells } from '../src/features/analysis/summary-model.js';

test('il tabellino distingue gli errori di invasione dai mani fuori', () => {
  const counts = { '#': 2, '/': 3, '=': 4 };
  const entries = buildSkillEntries('block', counts);
  assert.deepEqual(entries.map(({ label, value }) => [label, value]), [
    ['Tot', 9], ['Err', 3], ['Punti', 2],
  ]);
  assert.deepEqual(buildSkillEntries('block', {}).map(({ value }) => value), [0, 0, 0]);
  const headers = buildReactAggregatedHeaders([], false);
  assert.equal(headers[0].find(cell => cell.skillId === 'block').colspan, 3);
  assert.deepEqual(headers[1].filter(cell => cell.className === 'skill-col skill-block').map(cell => cell.text), ['Tot', 'Err', 'Punti']);
  const cells = buildAggregatedSkillCells({ block: counts }, 0).filter(cell => cell.comparisonSkill === 'block');
  assert.deepEqual(cells.map(cell => cell.text), [9, 3, 2]);
  assert.equal(cells[1].comparisonBetter, 'lower');
});
