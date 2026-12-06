import { isTeamReadyForScout } from "../teams/selectors.js";
import { session as applicationState } from "../../app/lifecycle.js";
import { session as matchState, MAX_TIMEOUTS_PER_SET, MAX_SUBSTITUTIONS_PER_SET } from "../../../js/globals.js";
import { buildMatchDisplayName } from "../teams/match-details.js";
import { getMatchArchiveLabel } from "../teams/archive-labels.js";
import { computePointsSummary } from "../analysis/scores.js";
import { computeSetWinScore } from "../analysis/set-results.js";
import { runtimeStore } from "../../state/runtime-store.mjs";
import { getTimeoutCountForSet, getTimeoutOppCountForSet, getSubstitutionCountForSet } from "../analysis/counters.js";
import { session as rosterLineupState } from "../state/roster-lineup.js";
import { session as scoutUiState } from "../state/scout-ui.js";

export function needsInitialSetPreparation() {
  const set = matchState.state.currentSet || 1;
  return !(matchState.state.events?.length) && !matchState.state.setStarts?.[set];
}

export function publishScoutControlState(disabled) {
  applicationState.scoutControlsDisabled = !!disabled;
  publishRuntimeView();
}

export function publishRuntimeView() {
  const names = Object.keys(matchState.state.savedMatches || {});
  // Avoid resolving duplicate archive labels on every point/counter update.
  const signature = JSON.stringify(
    names.map((name) => {
      const payload = matchState.state.savedMatches[name];
      return [
        name,
        payload?.state?.match?.date || "",
        payload && payload.state && payload.state.match
          ? buildMatchDisplayName(payload.state.match)
          : name,
      ];
    }),
  );
  if (signature !== applicationState.archiveSignature) {
    applicationState.archiveSignature = signature;
    const matchDate = (name) => {
      const date = Date.parse(matchState.state.savedMatches[name]?.state?.match?.date);
      return Number.isFinite(date) ? date : -Infinity;
    };
    const sortedNames = names.slice().sort((a, b) => {
      const dateA = matchDate(a);
      const dateB = matchDate(b);
      return dateA === dateB ? 0 : dateB - dateA;
    });
    applicationState.archiveRows = Object.freeze(
      sortedNames.map((name) =>
        Object.freeze({
          name,
          label:
            getMatchArchiveLabel(name, matchState.state.savedMatches[name], names) || name,
        }),
      ),
    );
  }
  const set = matchState.state.currentSet || 1;
  const score = computePointsSummary(set);
  const setScore = computeSetWinScore();
  runtimeStore.publish({
    ready: true,
    currentSet: set,
    theme: matchState.state.theme,
    activeTab: matchState.state.uiActiveTab,
    activeAggTab: matchState.state.uiAggTab,
    topbarHidden: !!matchState.state.uiTopBarHidden,
    selectedMatch: matchState.state.selectedMatch,
    archivedMatches: applicationState.archiveRows,
    matchLabel:
      buildMatchDisplayName(matchState.state.match || {}) ||
      matchState.state.loadedMatchName ||
      matchState.state.selectedMatch ||
      "Partita",
    scoreLabel: score.totalFor + " - " + score.totalAgainst,
    setWinLabel: setScore.for + " - " + setScore.against,
    matchFinished: !!matchState.state.matchFinished,
    needsInitialSetPreparation: needsInitialSetPreparation(),
    scoutControlsDisabled: applicationState.scoutControlsDisabled,
    timeoutsOur: Math.max(0, MAX_TIMEOUTS_PER_SET - getTimeoutCountForSet(set)),
    timeoutsOpponent: Math.max(
      0,
      MAX_TIMEOUTS_PER_SET - getTimeoutOppCountForSet(set),
    ),
    substitutionsOur: Math.max(
      0,
      MAX_SUBSTITUTIONS_PER_SET - getSubstitutionCountForSet(set, "our"),
    ),
    substitutionsOpponent: Math.max(
      0,
      MAX_SUBSTITUTIONS_PER_SET - getSubstitutionCountForSet(set, "opponent"),
    ),
  });
}

export function renderLiveScore() {
  publishRuntimeView();
  updateMatchStatusUI();
  publishRuntimeView();
}

export function updateMatchStatusUI() {
  const finished = !!matchState.state.matchFinished;
  const teamReady = isTeamReadyForScout();

  if (!scoutUiState.nextSetModalOpen) {
    setScoutControlsDisabled(finished || !teamReady || needsInitialSetPreparation());
  }
  document.body.dataset.teamReady = teamReady ? "true" : "false";
  document.body.dataset.matchFinished = finished ? "true" : "false";
}

export function setScoutControlsDisabled(disabled) {
  publishScoutControlState(disabled);
}

export function updateMatchButtonsState() {
  if (!rosterLineupState.elSavedMatchesSelect && !rosterLineupState.elSavedMatchesList) return;
  publishRuntimeView();

}

export function selectArchivedMatch(name) {
  if (name && !Object.hasOwn(matchState.state.savedMatches || {}, name)) return;
  matchState.state.selectedMatch = name || "";

  renderMatchesList(Object.keys(matchState.state.savedMatches || {}), matchState.state.selectedMatch);
  updateMatchButtonsState();
}

export function renderMatchesList(names, selected) {
  if (!rosterLineupState.elSavedMatchesList) return;

    publishRuntimeView();
    return;

}

export function renderMatchSummary() {
  if (!rosterLineupState.elMatchSummary) return;
  const label = buildMatchDisplayName(matchState.state.match);
  rosterLineupState.elMatchSummary.textContent = label || "—";
}
