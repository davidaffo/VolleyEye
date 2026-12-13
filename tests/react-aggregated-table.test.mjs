import {reference} from "./helpers/ui-reference.mjs";
import assert from "node:assert/strict";
import { readSourceFixture as readFileSync } from './helpers/source-fixture.mjs';
import vm from "node:vm";
import test from "node:test";
import { JSDOM } from "jsdom";
import { getAnalysisPlayerRole } from '../src/features/analysis/player-role-model.js';
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8"),
  skills = ["serve", "pass", "freeball", "attack", "block", "defense"],
  codes = ["#", "+", "!", "-", "=", "/"],
  empty = () => Object.fromEntries(codes.map((code) => [code, 0])),
  total = (counts) =>
    Object.values(counts || {}).reduce((sum, count) => sum + count, 0);
function extract(source, name, next) {
  return source.slice(
    source.indexOf("function " + name + "("),
    source.indexOf("function " + next + "("),
  );
}
for (const both of [false, true])
  for (const team of ["our", "opponent", "both"])
    test(`tabellino React conserva tutti i valori: doppia squadra ${both}, filtro ${team}`, () => {
      const dom = new JSDOM(
          '<table><thead></thead><tbody id="body"></tbody></table><table><tbody id="extra"></tbody></table>',
        ),
        document = dom.window.document,
        body = document.querySelector("#body"),
        extra = document.querySelector("#extra"),
        events = Array.from({ length: 36 }, (_, index) => ({
          team: index % 2 ? "opponent" : "our",
          set: (index % 3) + 1,
          skillId: skills[index % 6],
          playerIdx: index % 2,
          code: codes[(index * 3) % 6],
          attackBp: index % 2 === 0,
          receiveEvaluation: index % 4 ? "+" : "-",
          value: 1,
        })),
        state = { useOpponentTeam: both, events, metricsConfig: {} },
        roster = {
          our: ["Casa Uno", "Casa Due"],
          opponent: ["Ospite Uno", "Ospite Due"],
        };
      let view;
      const rotationInputs = [];
      let selectedSet = null;
      const scope = team === "opponent" ? "opponent" : "our",
        chosen = new Set(team === "both" ? [] : [team]);
      const context = vm.createContext({
        document,
        state,
        getAnalysisPlayerRole,
        elAggTableBody: body,
        elAggSummaryExtraBody: extra,
        aggTableHeadCache: null,
        aggTableView: { mode: "summary" },
        analysisTeamFilterState: { teams: chosen },
        SKILLS: skills.map((id) => ({ id, label: id })),
        analysisStatsCache: null,
        analysisStatsScope: null,
        getAggTableElements: () => ({
          table: body.closest("table"),
          thead: document.querySelector("thead"),
        }),
        ensureAggTableHeadCache: () => {},
        renderAnalysisTeamFilter: () => {},
        renderAnalysisSummarySetFilter: () => {},
        isAggSubtabVisible: () => false,
        getAnalysisTeamScope: () => scope,
        getAnalysisEvents: () => events,
        getSummarySetNumbers: () => [1, 2, 3],
        isSkillEnabledForScope: () => true,
        computePointsSummary: () => ({}),
        bindSetStartHeaderClicks: () => {},
        bindSetStartBodyHeaderClicks: () => {},
        bindAggSummaryInteractions: () => {},
        applyAggColumnsVisibility: () => {},
        renderScoreAndRotations: () => {},
        renderSecondTable: () => {},
        renderTrajectoryAnalysis: () => {},
        renderServeTrajectoryAnalysis: () => {},
        getPlayersForScope: (scope) => roster[scope],
        getPlayerNumbersForScope: () => ({}),
        matchesTeamFilter: (event, teams) =>
          !teams.size || teams.has(event.team),
        matchesSummarySetFilter: (event) => selectedSet === null || event.set === selectedSet,
        getTeamNameForScope: (scope) => (scope === "our" ? "Casa" : "Ospite"),
        getTeamScopeFromEvent: (event) => event.team,
        emptyCounts: empty,
        normalizeCounts: (counts) => ({ ...empty(), ...counts }),
        mergeCounts: (target, counts) => {
          if (!target) return;
          codes.forEach(
            (code) =>
              (target[code] = (target[code] || 0) + (counts[code] || 0)),
          );
        },
        totalFromCounts: total,
        computeMetrics: (counts = {}) => {
          const n = total(counts);
          return {
            total: n,
            eff: n ? ((counts["#"] || 0) - (counts["="] || 0)) / n : null,
            pos: n ? ((counts["#"] || 0) + (counts["+"] || 0)) / n : null,
            prf: n ? (counts["#"] || 0) / n : null,
            negativeCount: counts["="] || 0,
          };
        },
        formatPercent: (value) => `${Math.round(value * 100)}%`,
        formatPercentValue: (value, n) =>
          n ? `${Math.round((value / n) * 100)}%` : "-",
        formatPercentValueSafe: (value, n) =>
          n ? `${Math.round((value / n) * 100)}%` : "0%",
        formatDelta: (value) => (value > 0 ? "+" + value : String(value)),
        computePlayerRallies: () => ({ 0: 7, 1: 4 }),
        computePlayerPointsMap: (events) => {
          const result = {};
          events.forEach((event) => {
            result[event.playerIdx] ??= { for: 0, against: 0 };
            result[event.playerIdx][event.code === "#" ? "for" : "against"]++;
          });
          return result;
        },
        computePlayerErrorsMap: () => ({ 0: 2, 1: 1 }),
        computeOpponentErrorsMap: () => ({ 0: 0, 1: 3 }),
        computeOpponentErrorsTotal: (events) => events.length,
        computePlayerPassAceMap: () => ({ 0: 1, 1: 0 }),
        getSortedPlayerEntriesForScope: (scope) =>
          roster[scope].map((name, idx) => ({ name, idx })),
        getSortedPlayerEntries: () =>
          roster.our.map((name, idx) => ({ name, idx })),
        buildSetStartInfoList: () =>
          [1, 2, 3].map((set, index) => ({
            positions: new Map([
              ["casa uno", 1],
              ["ospite uno", 1],
            ]),
            subsIn: new Set(index ? ["casa due", "ospite due"] : []),
            setterPos: 1,
          })),
        makePlayerNameKey: (name) => name.toLowerCase(),
        formatNameWithNumber: (name) => name,
        formatNameWithNumberFor: (name) => name,
        countPointsForSkill: (counts) => counts["#"] || 0,
        normalizeSetNumber: Number,
        getEventPointValue: (event) => event.value,
        getPointDirectionFor: (scope, event) =>
          event.code === "#" ? "for" : null,
        computeRotationDeltasForEvents: (source, scope) => {
          rotationInputs.push({ source, scope });
          return [1, -1, 0, 2, -2, 0];
        },
        getSkillIdFromHeader: (element) =>
          skills.find((id) => element.classList.contains("skill-" + id)),
        getSkillLabel: (id) => id,
        openSetStartEditor: () => {},
        ensurePlayerAnalysisState: () => ({}),
        saveState: () => {},
        setActiveAggTab: () => {},
        renderPlayerAnalysis: () => {},
        aggregatedTableStore: {
          publish: (value) => {
            view = value;
          },
        },
      });
      vm.runInContext(
          read("../src/domain/analysis-columns.js") +
          read("../src/features/analysis/table-cells.js") +
          read("../src/features/analysis/statistic-model.js") +
          read("../src/features/analysis/aggregated-table.js") +
          extract(
            read("../src/features/analysis/filter-model.js"),
            "computeAttackSplitSummary",
            "formatPercentValueSafe",
          ) +
          read("../src/features/analysis/summary-model.js"),
        context,
      );

      const rows = (element) =>
          [...element.children].map((row) =>
            [...row.children].map((cell) => ({
              text: cell.textContent,
              span: cell.colSpan || 1,
            })),
          );
      context.renderAggregatedTable();
      const nativeRows = (rows) =>
        JSON.parse(
          JSON.stringify(
            rows.map((row) =>
              row.cells.map((cell) => ({
                text: String(cell.text ?? ""),
                span: cell.colspan || 1,
              })),
            ),
          ),
        );
      const attackHeader = view.headers[1].findIndex(cell => cell.text === "% Err");
      const blockErrorHeader = view.headers[1].findIndex(cell => cell.text === "Err" && cell.className === "skill-col skill-block");
      assert.ok(attackHeader > 0);
      const legacyRows = nativeRows(view.rows).map((row, index) => {
        if (view.rows[index].className === "agg-body-header") return row
          .filter((cell, cellIndex) => cell.text !== "Azioni" && cell.text !== "% Err" && cell.text !== "Ruolo" && !(cell.text === "Err" && view.rows[index].cells[cellIndex].className === "skill-col skill-block"))
          .map(cell => ["Attacco", "Muro"].includes(cell.text) ? { ...cell, span: cell.span - 1 } : cell);
        if (row.length === 1 && row[0].span > 1) return [{ ...row[0], span: row[0].span - 4 }];
        row = row.filter((cell, cellIndex) => cellIndex !== 1);
        row = row.filter((cell, cellIndex) => cellIndex !== blockErrorHeader + 2);
        row = row.filter((cell, cellIndex) => cellIndex !== attackHeader + 2);
        if (row.length > 4 && row[4].text !== "Azioni") return [...row.slice(0, 4), ...row.slice(5)];
        return row.filter(cell => cell.text !== "Azioni");
      });
      assert.ok(nativeRows(view.rows).some(row => row[5]?.text === "7"));
      assert.deepEqual(legacyRows, reference("react-aggregated-table:8060"));
      assert.deepEqual(nativeRows(view.extraRows), reference("react-aggregated-table:8119"));
      assert.deepEqual(
        JSON.parse(
          JSON.stringify(
            view.headers.map((cells) =>
              cells.filter(cell => cell.text !== "Azioni" && cell.text !== "% Err" && cell.text !== "Ruolo" && !(cell.text === "Err" && cell.className === "skill-col skill-block")).map((cell) => ({
                text: String(cell.text ?? ""),
                span: (cell.colspan || 1) - (["Attacco", "Muro"].includes(cell.text) ? 1 : 0),
              })),
            ),
          ),
        ),
        reference("react-aggregated-table:8184"),
      );

      events.forEach(event => { event.playerRole = event.team === 'our' ? 'S1' : 'C2'; });
      context.renderAggregatedTable();
      const names = view.rows.map(row => row.cells.map(cell => String(cell.text ?? '')));
      assert.ok(view.headers[0].some(cell => cell.text === 'Ruolo'));
      if (team !== 'opponent') assert.ok(names.some(row => row[0] === 'Casa Uno' && row[1] === 'S'));
      if (team === 'opponent' || (both && team === 'both')) assert.ok(names.some(row => row[0] === 'Ospite Due' && row[1] === 'C'));

      // Known receptions are split explicitly; missing and invalid values stay out.
      rotationInputs.length = 0;
      events.splice(0, events.length);
      for (const team of ["our", "opponent"]) {
        const attack = (code, receiveEvaluation, attackBp = false) => ({
          team, set: 1, playerIdx: 0, skillId: "attack", code,
          receiveEvaluation, attackBp, value: 1,
        });
        events.push(
          attack("#", "#"), attack("#", "+"), attack("=", "+"),
          attack("/", "#"), attack("+", "+"),
          attack("#", "!"), attack("=", "-"), attack("/", "!"),
          attack("-", "-"),
          ...[undefined, null, "", " ", "FB", "unknown", "/", "="].map(value => attack("#", value)),
          attack("#", undefined, true), attack("=", undefined, true),
          attack("/", undefined, true), attack("+", undefined, true),
        );
      }
      context.renderAggregatedTable();
      const extraRows = nativeRows(view.extraRows);
      assert.ok(!extraRows.flat().some(cell => ["Break Point", "BP punti"].includes(cell.text)));
      assert.ok(extraRows.flat().some(cell => cell.text === "Contrattacchi"));
      assert.ok(rotationInputs.length > 0);
      for (const input of rotationInputs) {
        assert.equal(input.source.length, events.length);
        assert.ok(input.source.some(event => event.team === "our"));
        assert.ok(input.source.some(event => event.team === "opponent"));
      }
      for (let start = 0; start < extraRows.length; start += 9) {
        assert.deepEqual(extraRows[start + 3].slice(3).map(cell => cell.text), [
          "1", "1", "2", "40%", "0%", "5",
          "1", "1", "1", "25%", "-25%", "4",
        ]);
        assert.deepEqual(extraRows[start + 7].slice(1, 7).map(cell => cell.text), [
          "1", "1", "1", "25%", "-25%", "4",
        ]);
      }
      for (const row of extraRows) {
        assert.equal(row.reduce((sum, cell) => sum + cell.span, 0), 15);
      }
      selectedSet = 1;
      events.push({ team: "opponent", set: 2, skillId: "attack", code: "#", value: 1 });
      rotationInputs.length = 0;
      context.renderAggregatedTable();
      for (const input of rotationInputs) {
        assert.equal(input.source.length, events.length - 1);
        assert.ok(input.source.every(event => event.set === 1));
        assert.ok(input.source.some(event => event.team === "opponent"));
      }
      events.splice(0, events.length);
      context.renderAggregatedTable();
      const emptyRows = nativeRows(view.extraRows);
      assert.equal(emptyRows[3][7].text, "0%");
      assert.equal(emptyRows[3][13].text, "0%");
      assert.equal(emptyRows[7][5].text, "0%");
      if (both && team === 'both') {
        selectedSet = null;
        events.push(...['#', '#', '='].map(code => ({ team: 'our', playerIdx: 0, skillId: 'attack', code, set: 1, value: 1 })));
        events.push(...['#', '=', '='].map(code => ({ team: 'opponent', playerIdx: 0, skillId: 'attack', code, set: 1, value: 1 })));
        context.renderAggregatedTable();
        assert.equal(view.showTeamComparisonControl, true);
        assert.equal(view.teamComparisonColors, true);
        for (const key of ['total', 'set:1']) {
          const ours = view.rows.find(row => row.scope === 'our' && row.comparisonKey === key);
          const theirs = view.rows.find(row => row.scope === 'opponent' && row.comparisonKey === key);
          const index = ours.cells.findIndex(cell => cell.comparisonSkill === 'attack');
          assert.equal(ours.cells[index].className.includes('is-better'), false); // Totale neutro.
          assert.match(ours.cells[index + 1].className, /is-better/);
          assert.match(theirs.cells[index + 1].className, /is-worse/);
          assert.match(ours.cells[index + 2].className, /is-better/);
          assert.match(theirs.cells[index + 2].className, /is-worse/);
          assert.match(ours.cells[index + 4].className, /is-better/);
          assert.match(theirs.cells[index + 4].className, /is-worse/);
        }
        const emptySet = view.rows.find(row => row.scope === 'our' && row.comparisonKey === 'set:2');
        assert.ok(emptySet.cells.every(cell => !cell.className?.includes('team-comparison-value')));
        state.uiTeamComparisonColors = false;
        context.renderAggregatedTable();
        assert.equal(view.teamComparisonColors, false);
        assert.ok(view.rows.flatMap(row => row.cells).every(cell => !cell.className?.includes('team-comparison-value')));
      }
    });
