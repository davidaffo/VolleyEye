import assert from "node:assert/strict";
import test from "node:test";
import { session as match } from "../js/globals.js";
import { normalizeTeamPayload, extractRosterFromTeam } from "../src/features/teams/storage/team-repository.js";
import { applyDefaultLineup } from "../src/features/teams/lineup-commands.js";

test("una giocatrice fuori rosa lascia vuota la sua posizione senza perdere le successive", () => {
  const team = { version: 3, name: "Test", playersDetailed: [
    { lastName: "Una" }, { lastName: "Due", out: true }, { lastName: "Tre" },
  ], defaultLineup: ["Una", "Due", "Tre"] };
  const saved = normalizeTeamPayload(team);
  assert.deepEqual(saved.defaultLineup, ["Una", "Due", "Tre"]);
  const roster = extractRosterFromTeam(saved);
  assert.deepEqual(roster.defaultLineup, ["Una", "", "Tre"]);
  const previous = match.state;
  try {
    match.state = { players: roster.players, opponentPlayers: roster.players, court: [], opponentCourt: [] };
    applyDefaultLineup(roster.defaultLineup);
    assert.deepEqual(match.state.court.map(slot => slot.main), ["Una", "", "Tre", "", "", ""]);
  } finally {
    match.state = previous;
  }
});
