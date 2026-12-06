import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

test('la preparazione iniziale si chiude e si riapre senza avviare il set', async ({ page }) => {
  await openApp(page);
  const match = JSON.parse(readFileSync('match_demo.json', 'utf8')).state;
  Object.assign(match, { events: [], currentSet: 1, setStarts: {}, setResults: {}, scoreOverrides: {}, matchFinished: false });
  await page.evaluate(async snapshot => {
    const app = window.VolleyEye.app;
    await app.invoke('applyImportedMatch', snapshot, { silent: true });
    await app.invoke('saveState', { persistLocal: true });
    await app.invoke('enterSelectedMatch');
    await app.invoke('flushStorage');
  }, match);
  const dialog = page.locator('#next-set-inline');
  await expect(dialog).toBeVisible();
  await dialog.locator('#next-set-close').click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('#btn-score-for-plus')).toBeDisabled();
  await expect(page.locator('#btn-open-live-team-editor')).toBeEnabled();
  await expect(page.locator('#court-area')).toBeHidden();
  await expect(page.locator('#btn-next-set')).toBeHidden();
  await page.getByRole('button', { name: 'Prepara set', exact: true }).click();
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('#next-set-title')).toHaveText('Preparazione set 1');
  await dialog.locator('#next-set-start').click();
  await expect(dialog).toBeHidden();
  expect((await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot())).setStarts[1]).toBeTruthy();
  await expect(page.locator('#court-area')).toBeVisible();
  await expect(page.locator('#btn-next-set')).toHaveText('Set successivo');
});

test('la formazione confermata a 0-0 sopravvive al ricaricamento', async ({ page }) => {
  await openApp(page);
  const match = JSON.parse(readFileSync('match_demo.json', 'utf8')).state;
  Object.assign(match, { events: [], currentSet: 1, setStarts: {}, setResults: {}, scoreOverrides: {}, matchFinished: false, videoScoutMode: true });
  await page.evaluate(async snapshot => {
    const app = window.VolleyEye.app;
    await app.invoke('applyImportedMatch', snapshot, { silent: true });
    await app.invoke('saveState', { persistLocal: true });
    await app.invoke('enterSelectedMatch');
    await app.invoke('flushStorage');
  }, match);
  const players = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot().players);
  await page.evaluate(async players => {
    const app = window.VolleyEye.app;
    for (let i = 0; i < 6; i++) await app.invoke('changeNextSetPlayer', 'our', i, players[i]);
    await app.invoke('applyNextSetDraft');
    await app.invoke('changeReactOpponentSkill', 'attack', false);
  }, players);
  const before = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(before.setStarts[1].our.court.filter(slot => slot.main)).toHaveLength(6);
  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.appReady === 'true');
  const after = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(after.setStarts[1]).toEqual(before.setStarts[1]);
  expect(after.court).toEqual(before.court);
  expect(after.opponentSkillConfig.attack).toBe(false);
});

test('video: la scorciatoia per il tipo di alzata mantiene visibile la vista', async ({ page }) => {
  const errors = await openApp(page);
  await page.locator('#btn-load-match').click();
  await page.evaluate(() => window.VolleyEye.app.invoke('setActiveTab', 'aggregated'));
  await page.locator('[data-agg-tab-target="player"]').click();
  await page.locator('#player-analysis-compare-enabled').check();
  await expect(page.locator('#player-analysis-compare-view .player-analysis-compare-card')).toHaveCount(2);
  await page.evaluate(() => window.VolleyEye.app.invoke('setActiveTab', 'video'));
  const rows = page.locator('#video-skills-container tbody tr.event-row');
  const rowCount = await rows.count();
  const attack = rows.filter({ hasText: 'Attacco' }).first();
  await expect(attack).toBeVisible();
  const key = await attack.getAttribute('data-event-key');
  await attack.locator('.row-select input').check();
  await page.locator('body').click({ position: { x: 1, y: 1 } });
  await page.keyboard.press('m');
  await expect.poll(async () => (await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot())).events.find(ev => String(ev.eventId) === key)?.setType).toBe('mezza');
  await expect(rows).toHaveCount(rowCount);
  await expect(page.locator('body')).toHaveAttribute('data-active-tab', 'video');
  expect(errors).toEqual([]);
});

const retiredSelectors = JSON.parse(readFileSync(new URL('../fixtures/retired-ui-selectors.json', import.meta.url), 'utf8'));

test.afterEach(async ({ page }) => {
  const matches = await page.evaluate(selectors => selectors.filter(selector => document.querySelector(selector)), retiredSelectors);
  expect(matches, 'Retired styles must not match any mounted React interface').toEqual([]);
});

async function openApp(page) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("dialog", (dialog) => dialog.accept());
  await page.route("https://www.googletagmanager.com/**", (route) =>
    route.abort(),
  );
  await page.goto("./");
  const demos = page.locator('[data-demo-choice="keep"]');
  await Promise.race([
    page
      .locator(".startup-error")
      .waitFor({ state: "visible" })
      .then(async () => {
        throw new Error(await page.locator(".startup-error").textContent());
      }),
    page.waitForFunction(
      () => document.documentElement.dataset.appReady === "true",
    ),
  ]);
  await page.waitForFunction(
    () => document.documentElement.dataset.appReady === "true",
  );
  await expect(page.locator(".startup-error")).toHaveCount(0);
  if (await demos.isVisible()) await demos.click();
  return errors;
}

test("React avvia archivio, navigazione e tema sul percorso GitHub Pages", async ({
  page,
}) => {
  const errors = await openApp(page);
  await expect(page.locator("#saved-matches-list")).toContainText("Aurora");
  await page.locator("#theme-light-lobby").click();
  await expect(page.locator("body")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await page.waitForFunction(
    () => document.documentElement.dataset.appReady === "true",
  );
  await expect(page.locator("body")).toHaveAttribute("data-theme", "light");
  await page.locator("#btn-load-match").click();
  await expect(page.locator("body")).toHaveAttribute(
    "data-active-tab",
    "scout",
  );
  await page.locator('.tabs-nav [data-tab-target="aggregated"]').click();
  await expect(page.locator("body")).toHaveAttribute(
    "data-active-tab",
    "aggregated",
  );
  await page.locator("#btn-exit-match").click();
  await expect(page.locator("body")).toHaveAttribute(
    "data-active-tab",
    "match",
  );
  expect(errors).toEqual([]);
});

test("l'apertura della partita mostra un indicatore fino al completamento", async ({ page }) => {
  await openApp(page);
  await page.evaluate(() => {
    const original = window.requestAnimationFrame.bind(window);
    let remaining = 2;
    window.requestAnimationFrame = callback => remaining-- > 0
      ? original(time => setTimeout(() => callback(time), 150))
      : original(callback);
  });
  await page.locator("#btn-load-match").click({ noWaitAfter: true });
  await expect(page.getByRole("status")).toHaveText("Caricamento partita…");
  await expect(page.locator("#btn-load-match")).toBeDisabled();
  await expect(page.locator("body")).toHaveAttribute("data-active-tab", "scout");
  await expect(page.getByRole("status")).toHaveCount(0);
});

test("il riquadro video iniziale ha le dimensioni della tabella eventi", async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 900 });
  await openApp(page);
  await page.evaluate(() => window.VolleyEye.app.invoke("flushStorage"));
  await page.evaluate(() => {
    const key = "volleyScoutV1";
    const stored = JSON.parse(localStorage.getItem(key));
    stored.uiVideoLayout = { analysisHeight: 320, scoutHeight: 300 };
    stored.lastSavedAt = Date.now() + 60000;
    localStorage.setItem(key, JSON.stringify(stored));
  });
  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.appReady === "true");
  await page.locator("#btn-load-match").click();
  await expect(page.locator("body")).toHaveAttribute("data-active-tab", "scout");
  await page.evaluate(() => window.VolleyEye.app.invoke("navigateToTab", "video"));
  await expect.poll(async () => page.evaluate(() => {
    const table = document.querySelector(".video-table-wrapper").getBoundingClientRect();
    const video = document.querySelector("#analysis-video").getBoundingClientRect();
    return Math.max(Math.abs(table.height - video.height), Math.abs(table.width - video.width));
  })).toBeLessThan(2);
});

test("i filtri video non si spostano quando la tabella viene filtrata", async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 850 });
  await openApp(page);
  await page.locator("#btn-load-match").click();
  await expect(page.locator("body")).toHaveAttribute("data-active-tab", "scout");
  await page.evaluate(() => window.VolleyEye.app.invoke("navigateToTab", "video"));
  const filter = page.locator('#video-filter-skills input[value="serve"]');
  await filter.scrollIntoViewIfNeeded();
  const before = await filter.evaluate(element => element.getBoundingClientRect().top);
  await filter.check();
  await expect.poll(() => filter.evaluate(element => element.getBoundingClientRect().top))
    .toBeGreaterThan(before - 3);
  await expect.poll(() => filter.evaluate(element => element.getBoundingClientRect().top))
    .toBeLessThan(before + 3);
});

test("in singola squadra si imposta la rotazione avversaria nella preparazione del set", async ({ page }) => {
  await openApp(page);
  await page.locator("#btn-load-match").click();
  await expect(page.locator("body")).toHaveAttribute("data-active-tab", "scout");
  await page.evaluate(async () => {
    const app = window.VolleyEye.app;
    const match = app.getMatchSnapshot();
    match.useOpponentTeam = false;
    match.matchFinished = false;
    match.currentSet = 1;
    await app.invoke("applyImportedMatch", match, { silent: true });
  });
  await page.locator("#btn-next-set").click();
  const dialog = page.locator("#next-set-inline");
  const rotation = dialog.getByLabel("Rotazione avversaria");
  await expect(rotation).toBeVisible();
  const initial = (await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot())).opponentRotation;
  await rotation.selectOption("4");
  await expect.poll(() => page.evaluate(() => window.VolleyEye.app.getMatchSnapshot().opponentRotation)).toBe(initial);
  await dialog.locator("#next-set-cancel").click();
  await page.locator("#btn-next-set").click();
  await rotation.selectOption("5");
  await dialog.locator("#next-set-start").click();
  const saved = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(saved.opponentRotation).toBe(5);
  expect(saved.setStarts[2].opponent.rotation).toBe(5);
});

test("il changelog è accessibile dal footer e mostra la versione corrente per prima", async ({ page }) => {
  await openApp(page);
  const link = page.getByRole("link", { name: "Changelog", exact: true });
  const [popup] = await Promise.all([page.waitForEvent("popup"), link.click()]);
  await expect(popup.locator("#doc-root h1")).toHaveText("Changelog di VolleyEye");
  const { baseVersion } = JSON.parse(readFileSync("version.config.json", "utf8"));
  await expect(popup.locator("#doc-root h2").first()).toContainText(baseVersion);
  await expect(popup.locator("#doc-root h2").last()).toContainText("0.1.0");
  await popup.locator("#doc-nav a").filter({ hasText: "0.1.0 —" }).click();
  await expect(popup).toHaveURL(/#0-1-0-/);
  await popup.getByRole("link", { name: "Torna all'app" }).click();
  await expect(popup.locator(".app-title")).toHaveText("VolleyEye");
});

test("contatori React: 8 cambi, 2 tempi, superamento limiti, annulla e persistenza", async ({
  page,
}) => {
  const errors = await openApp(page);
  const demo = JSON.parse(readFileSync("match_demo.json", "utf8"));
  const match = demo.state || demo;
  match.events = [];
  match.currentSet = 1;
  await page.evaluate(async (snapshot) => {
    await window.VolleyEye.app.invoke("applyImportedMatch", snapshot, {
      silent: true,
    });
    await window.VolleyEye.app.invoke("saveState", { persistLocal: true });
    await window.VolleyEye.app.invoke("enterSelectedMatch");
  }, match);
  await expect(page.locator("#substitution-remaining")).toHaveText("8");
  await expect(page.locator("#timeout-count")).toHaveText("2");
  await expect(page.locator("#substitution-remaining-opp")).toHaveText("8");
  await expect(page.locator("#timeout-opp-count")).toHaveText("2");
  await page.evaluate(async () => {
    const app = window.VolleyEye.app;
    for (const teamScope of ["our", "opponent"]) {
      for (let i = 0; i < 9; i++) {
        await app.invoke("recordSubstitutionEvent", {
          playerIn: "Ingresso",
          playerOut: "Uscita",
          teamScope,
        });
      }
      for (let i = 0; i < 3; i++)
        await app.invoke(
          teamScope === "our"
            ? "recordTimeoutEvent"
            : "recordOpponentTimeoutEvent",
        );
    }
  });
  for (const id of [
    "substitution-remaining",
    "substitution-remaining-opp",
    "timeout-count",
    "timeout-opp-count",
  ]) {
    await expect(page.locator("#" + id)).toHaveText("0");
  }
  const snapshot = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(
    snapshot.events.filter((event) => event.actionType === "substitution"),
  ).toHaveLength(18);
  expect(
    snapshot.events.filter((event) => event.actionType === "timeout"),
  ).toHaveLength(6);
  await page.evaluate(async () => {
    for (let i = 0; i < 3; i++)
      await window.VolleyEye.app.invoke("undoLastEvent");
  });
  await expect(page.locator("#timeout-opp-count")).toHaveText("2");
  await expect
    .poll(async () =>
      page.evaluate(async () => {
        await window.VolleyEye.app.invoke("flushStorage");
        return window.VolleyEye.app.getMatchSnapshot().events.length;
      }),
    )
    .toBe(21);
  await page.reload();
  await page.waitForFunction(
    () => document.documentElement.dataset.appReady === "true",
  );
  const reopened = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(reopened.events).toHaveLength(21);
  expect(errors).toEqual([]);
});

test("build PWA: manifest corretto e riapertura offline con chunk React in cache", async ({
  page,
  context,
}) => {
  const errors = await openApp(page);
  const manifestHref = await page
    .locator('link[rel="manifest"]')
    .getAttribute("href");
  expect(manifestHref).toBe("/manifest.json");
  const workerScope = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise((resolve) =>
        navigator.serviceWorker.addEventListener("controllerchange", resolve, {
          once: true,
        }),
      );
    }
    return registration.scope;
  });
  expect(workerScope).toBe(new URL("/", page.url()).href);
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(
    () => document.documentElement.dataset.appReady === "true",
  );
  await expect(page.locator("#saved-matches-list")).toContainText("Aurora");
  expect(errors).toEqual([]);
});

test("export autonomo riusa React e conserva analisi funzionante senza rete", async ({
  page,
  browser,
}) => {
  const errors = await openApp(page);
  await page.locator("#btn-load-match").click();
  await page.locator('.tabs-nav [data-tab-target="aggregated"]').click();
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#btn-export-html").click();
  const download = await downloadPromise;
  const html = readFileSync(await download.path(), "utf8");
  expect(html).toContain("__exportedAnalysisState");
  expect(html).not.toContain('type="module"');
  const offlineContext = await browser.newContext({ offline: true });
  const exported = await offlineContext.newPage();
  const exportErrors = [];
  exported.on("pageerror", (error) => exportErrors.push(error.message));
  await exported.setContent(html, { waitUntil: "load" });
  await expect(exported.locator("#aggregated-panel")).toBeVisible();
  await expect(exported.locator("body")).toHaveAttribute(
    "data-active-tab",
    "aggregated",
  );
  await expect(exported.locator("html")).toHaveAttribute("data-app-ready", "true");
  for (const target of ["trajectory", "serve", "second", "player", "set-trend", "play-by-play", "skill-charts", "match-sheet", "summary"]) {
    await exported.locator(`[data-agg-tab-target="${target}"]`).click();
    await expect(exported.locator("body")).toHaveAttribute("data-agg-tab", target);
    await expect(exported.locator(`.agg-subpanel.active[data-agg-tab="${target}"]`)).toBeVisible();
  }
  expect(exportErrors).toEqual([]);
  await offlineContext.close();
  expect(errors).toEqual([]);
});

test("archivio React: selezione separata dal caricamento, creazione e cancellazione", async ({
  page,
}) => {
  const errors = await openApp(page);
  const options = page.locator("#saved-matches-list [role=option]");
  const originalName = await options.first().getAttribute("data-match-name");
  await page.locator("#btn-load-match").click();
  const original = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  await page.locator("#btn-exit-match").click();
  await page.locator("#btn-new-match").click();
  await expect(page.locator("#new-match-modal")).toBeVisible();
  await page
    .locator('#new-match-modal input[name="new-match-mode"][value="single"]')
    .check();
  await page.locator("#new-match-opponent-name").fill("Avversaria test React");
  await page.locator("#new-match-confirm").click();
  await expect(options).toHaveCount(2);
  const created = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(created.events).toHaveLength(0);
  const newName = await page.evaluate(
    () => window.VolleyEye.app.getSnapshot().selectedMatch,
  );
  await options
    .filter({ hasText: "Aurora" })
    .filter({ hasNotText: "Avversaria test React" })
    .click();
  await expect(
    page.locator(`#saved-matches-list [data-match-name="${originalName}"]`),
  ).toHaveAttribute("aria-selected", "true");
  const stillCreated = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(stillCreated.loadedMatchName).toBe(created.loadedMatchName);
  expect(stillCreated.events).toEqual(created.events);
  const dialog = page.locator("#new-match-modal");
  await page.locator('[data-tab="match"] [data-edit-match]').click();
  await expect(dialog).toBeVisible();
  await expect(page.locator("#new-match-team")).toBeDisabled();
  await expect(page.locator("#new-match-opponent-team")).toBeDisabled();
  await expect(
    dialog.locator('input[name="new-match-mode"][value="double"]'),
  ).toBeChecked();
  await expect(
    dialog.locator('input[name="new-match-mode"][value="single"]'),
  ).toBeDisabled();
  await page.locator("#match-category").fill("Bozza annullata");
  await dialog.locator("button[data-close-new-match]").click();
  await expect(dialog).toBeHidden();
  await expect(page.locator("body")).not.toHaveClass(/modal-open/);
  await page.locator('[data-tab="match"] [data-edit-match]').click();
  await expect(page.locator("#match-category")).toHaveValue(
    original.match.category,
  );
  await page.locator("#match-category").fill("Under 18 React");
  await page.locator("#match-date").fill("2026-10-10");
  await page.locator("#match-type").selectOption("torneo");
  await page.locator("#match-leg").selectOption("gara-2");
  await page.locator("#new-match-confirm").click();
  await expect(dialog).toBeHidden();
  const untouchedActive = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(untouchedActive.match).toEqual(created.match);
  expect(untouchedActive.events).toEqual(created.events);
  await page.locator("#btn-load-match").click();
  await expect.poll(async () =>
    (await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot())).loadedMatchName,
  ).toBe(originalName);
  const loaded = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(loaded.loadedMatchName).toBe(originalName);
  expect(loaded.events).toEqual(original.events);
  expect(loaded.match.category).toBe("Under 18 React");
  expect(loaded.match.date).toBe("2026-10-10");
  expect(loaded.match.matchType).toBe("torneo");
  expect(loaded.match.leg).toBe("gara-2");
  await expect(page.locator("#active-match-name")).toContainText("Aurora");
  await page.locator("#btn-exit-match").click();
  await page
    .locator(`#saved-matches-list [data-match-name="${newName}"]`)
    .click();
  await page.locator("#btn-delete-match").click();
  await expect(options).toHaveCount(1);
  await expect(page.locator("#btn-load-match")).toBeDisabled();
  await expect(page.locator("#btn-delete-match")).toBeDisabled();
  const afterDelete = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(afterDelete.events).toEqual(original.events);
  await page.evaluate(() => window.VolleyEye.app.invoke("flushStorage"));
  await page.reload();
  await page.waitForFunction(
    () => document.documentElement.dataset.appReady === "true",
  );
  await expect(options).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("dialogo React: validazione, doppia squadra e annullamento", async ({
  page,
}) => {
  const errors = await openApp(page);
  const initial = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  await page.locator("#btn-new-match").click();
  const dialog = page.locator("#new-match-modal");
  await expect(dialog).toBeVisible();
  await expect(page.locator("#match-type")).toHaveValue("amichevole");
  const home = await page.locator("#new-match-team").inputValue();
  const opponent = await page.locator("#new-match-opponent-team").inputValue();
  expect(home).not.toBe(opponent);
  await page.locator("#new-match-team").selectOption(opponent);
  await expect(page.locator("#new-match-opponent-team")).toHaveValue(home);
  await dialog.locator('input[name="new-match-mode"][value="single"]').check();
  await page.locator("#new-match-opponent-name").fill("");
  const alert = page.waitForEvent("dialog");
  await page.locator("#new-match-confirm").click();
  expect((await alert).message()).toBe("Inserisci il nome dell'avversario.");
  await expect(dialog).toBeVisible();
  await expect(page.locator("#new-match-confirm")).toBeEnabled();
  const unchanged = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(unchanged.match).toEqual(initial.match);
  expect(unchanged.events).toEqual(initial.events);
  await dialog.locator('input[name="new-match-mode"][value="double"]').check();
  await page.locator("#new-match-confirm").click();
  await expect(dialog).toBeHidden();
  const created = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(created.useOpponentTeam).toBe(true);
  expect(created.selectedTeam).toBe(opponent);
  expect(created.selectedOpponentTeam).toBe(home);
  expect(created.players.length).toBeGreaterThan(6);
  expect(created.opponentPlayers.length).toBeGreaterThan(6);
  expect(created.events).toHaveLength(0);
  expect(errors).toEqual([]);
});

test("punteggio React: correzioni, pausa, preparazione set e annulla", async ({
  page,
}) => {
  const errors = await openApp(page);
  const demo = JSON.parse(readFileSync("match_demo.json", "utf8"));
  const match = demo.state || demo;
  Object.assign(match, {
    events: [],
    currentSet: 1,
    setResults: {},
    scoreOverrides: {},
    matchFinished: false,
    matchEndSetSnapshot: null,
    matchEndSetRecorded: null,
  });
  await page.evaluate(async (snapshot) => {
    const app = window.VolleyEye.app;
    await app.invoke("applyImportedMatch", snapshot, { silent: true });
    await app.invoke("saveState", { persistLocal: true });
    await app.invoke("enterSelectedMatch");
  }, match);
  await expect(page.locator("#live-score")).toHaveText("0 - 0");
  await expect(page.locator("#current-set-display")).toHaveText("Set 1");
  await page.locator("#btn-score-for-minus").click();
  await expect(page.locator("#live-score")).toHaveText("0 - 0");
  await page.locator("#btn-score-for-plus").click();
  await page.locator("#btn-score-against-plus").click();
  await expect(page.locator("#live-score")).toHaveText("1 - 1");
  await page.locator("#btn-score-against-minus").click();
  await page.locator("#btn-score-for-plus").click();
  await expect(page.locator("#live-score")).toHaveText("2 - 0");
  await page.locator("#btn-end-match").click();
  await expect(page.locator("#btn-end-match")).toHaveText("Riprendi partita");
  await expect(page.locator("#live-set-score")).toHaveText("1 - 0");
  await expect(page.locator("#btn-score-for-plus")).toBeDisabled();
  await expect(page.locator("#btn-next-set")).toBeDisabled();
  await page.locator("#btn-end-match").click();
  await expect(page.locator("#live-set-score")).toHaveText("0 - 0");
  await expect(page.locator("#btn-score-for-plus")).toBeEnabled();
  await page.locator("#btn-next-set").click();
  await expect(page.locator("#next-set-inline")).toBeVisible();
  await expect(page.locator("#btn-score-for-plus")).toBeDisabled();
  const beforeDraft = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  const originalRotation = Number(
    await page.locator("#next-set-rotation-select-our").inputValue(),
  );
  await page.locator("#next-set-rotate-cw-our").click();
  await expect(page.locator("#next-set-rotation-select-our")).toHaveValue(
    String((originalRotation % 6) + 1),
  );
  await page.locator("#next-set-rotation-select-our").selectOption("4");
  await expect(page.locator("#next-set-rotation-select-our")).toHaveValue("4");
  const slot = page
    .locator("#next-set-court-our .lineup-slot:not(.empty)")
    .first();
  const playerName = await slot.getAttribute("data-player-name");
  await slot.click();
  await expect(
    page
      .locator("#next-set-bench-our .lineup-chip")
      .filter({ has: page.locator("span") }),
  ).not.toHaveCount(0);
  await page
    .locator("#next-set-bench-our .lineup-chip")
    .filter({ hasText: "" })
    .evaluateAll((elements, name) => {
      const player = elements.find(
        (element) => element.dataset.playerName === name,
      );
      if (!player) throw new Error("Player not returned to bench");
      player.click();
    }, playerName);
  const duringDraft = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(duringDraft.court).toEqual(beforeDraft.court);
  expect(duringDraft.rotation).toEqual(beforeDraft.rotation);
  await page.locator("#next-set-cancel").click();
  await expect(page.locator("#btn-score-for-plus")).toBeEnabled();
  await expect(page.locator("#current-set-display")).toHaveText("Set 1");
  await page.locator("#btn-next-set").click();
  await page.locator("#next-set-start").click();
  await expect(page.locator("#current-set-display")).toHaveText("Set 2");
  await expect(page.locator("#current-set")).toHaveValue("2");
  await expect(page.locator("#live-score")).toHaveText("0 - 0");
  await expect(page.locator("#live-set-score")).toHaveText("1 - 0");
  let snapshot = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(snapshot.events).toHaveLength(1);
  expect(snapshot.events[0].actionType).toBe("set-change");
  await page.evaluate(() => window.VolleyEye.app.invoke("undoLastEvent"));
  await expect(page.locator("#current-set-display")).toHaveText("Set 1");
  await expect(page.locator("#live-score")).toHaveText("2 - 0");
  // Main's persistent receipt restores the state before preparing the next set.
  await expect(page.locator("#live-set-score")).toHaveText("0 - 0");
  await page.locator("#btn-next-set").click();
  await page.locator("#next-set-start").click();
  await page.locator("#btn-score-against-plus").click();
  await page.locator("#btn-end-match").click();
  await expect(page.locator("#live-set-score")).toHaveText("1 - 1");
  await page.locator('.tabs-nav [data-tab-target="aggregated"]').click();
  await expect(page.locator("#agg-set-score")).toHaveText("1 - 1");
  await page.evaluate(() => window.VolleyEye.app.invoke("flushStorage"));
  await page.reload();
  await page.waitForFunction(
    () => document.documentElement.dataset.appReady === "true",
  );
  snapshot = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(snapshot.currentSet).toBe(2);
  expect(snapshot.matchFinished).toBe(true);
  await page.locator('.tabs-nav [data-tab-target="scout"]').click();
  await expect(page.locator("#current-set-display")).toHaveText("Set 2");
  await expect(page.locator("#btn-end-match")).toHaveText("Riprendi partita");
  await expect(page.locator("#live-score")).toHaveText("0 - 1");
  await expect(page.locator("#live-set-score")).toHaveText("1 - 1");
  expect(errors).toEqual([]);
});

test("squadre React: selezione, duplicazione persistente e unione con abbinamenti", async ({
  page,
}) => {
  const errors = await openApp(page);
  const before = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("openTeamsManagerModal"),
  );
  const modal = page.locator("#teams-manager-modal");
  await expect(modal).toBeVisible();
  const first = modal.locator("[data-team-name]").first();
  const teamName = await first.getAttribute("data-team-name");
  await first.click();
  await expect(page.locator("#teams-manager-duplicate")).toBeEnabled();
  const selected = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(selected.selectedTeam).toBe(before.selectedTeam);
  expect(selected.events).toEqual(before.events);
  const copy = teamName + " React copia";
  page.removeAllListeners("dialog");
  page.on("dialog", (dialog) =>
    dialog.type() === "prompt" ? dialog.accept(copy) : dialog.accept(),
  );
  await page.locator("#teams-manager-duplicate").click();
  await expect(modal.locator(".teams-manager-item.selected")).toHaveText(copy);
  await page.evaluate(() => window.VolleyEye.app.invoke("flushStorage"));
  await page.reload();
  await page.waitForFunction(
    () => document.documentElement.dataset.appReady === "true",
  );
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("openTeamsManagerModal"),
  );
  await expect(
    modal.locator("[data-team-name]").filter({ hasText: copy }),
  ).toHaveCount(1);
  await modal
    .locator("[data-team-name]")
    .evaluateAll(
      (elements, name) =>
        elements.find((element) => element.dataset.teamName === name).click(),
      teamName,
    );
  await modal.getByLabel("Squadra da unire ed eliminare").selectOption(copy);
  const mappings = modal.locator(
    "#team-merge-panel select[aria-label^='Abbina ']",
  );
  expect(await mappings.count()).toBeGreaterThan(6);
  for (const mapping of await mappings.all())
    await expect(mapping).toBeDisabled();
  await modal
    .getByRole("button", { name: "Unisci squadre", exact: true })
    .click();
  await expect(
    modal.locator("[data-team-name]").filter({ hasText: copy }),
  ).toHaveCount(0);
  const after = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(after.events).toEqual(before.events);
  await page.locator("#teams-manager-close").click();
  await expect(modal).toBeHidden();
  expect(errors).toEqual([]);
});

test("dialoghi React: punti, errori e formazione di partenza con bozza annullabile", async ({
  page,
}) => {
  const errors = await openApp(page);
  const demo = JSON.parse(readFileSync("match_demo.json", "utf8"));
  const match = demo.state || demo;
  Object.assign(match, {
    events: [],
    currentSet: 1,
    setResults: {},
    scoreOverrides: {},
    matchFinished: false,
    matchEndSetSnapshot: null,
    matchEndSetRecorded: null,
  });
  await page.evaluate(async (snapshot) => {
    await window.VolleyEye.app.invoke("applyImportedMatch", snapshot, {
      silent: true,
    });
    await window.VolleyEye.app.invoke("saveState", { persistLocal: true });
    await window.VolleyEye.app.invoke("enterSelectedMatch");
    await window.VolleyEye.app.invoke("openPointModal");
  }, match);
  const point = page.locator("#point-modal");
  await expect(point).toBeVisible();
  await point
    .getByRole("button", { name: "Assegna alla squadra", exact: true })
    .click();
  await expect(point).toBeHidden();
  await expect(page.locator("#live-score")).toHaveText("1 - 0");
  await page.evaluate(() => window.VolleyEye.app.invoke("openErrorModal"));
  const error = page.locator("#error-modal");
  await expect(error).toBeVisible();
  await error.locator('[data-error-type="Invasion"]').click();
  await expect(error.locator('[data-error-type="Invasion"]')).toHaveClass(
    /active/,
  );
  await expect(page.locator("#live-score")).toHaveText("1 - 0");
  await error
    .getByRole("button", { name: "Assegna alla squadra", exact: true })
    .click();
  await expect(error).toBeHidden();
  await expect(page.locator("#live-score")).toHaveText("1 - 1");
  let snapshot = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(snapshot.events).toHaveLength(2);
  expect(snapshot.events[1].errorType).toBe("Invasion");
  const pickedName = snapshot.opponentPlayers[0];
  await page.evaluate(
    (name) =>
      window.VolleyEye.app.invoke("openErrorModal", {
        scope: "opponent",
        playerIdx: 0,
        playerName: name,
        fromPicker: true,
      }),
    pickedName,
  );
  await error.locator('[data-error-type="Double"]').click();
  await expect(error).toBeHidden();
  snapshot = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(snapshot.events).toHaveLength(3);
  expect(snapshot.events[2].team).toBe("opponent");
  expect(snapshot.events[2].playerName).toBe(pickedName);
  expect(snapshot.events[2].errorType).toBe("Double");
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("openSetStartEditor", 1, "our"),
  );
  const start = page.locator("#set-start-modal");
  await expect(start).toBeVisible();
  const originalStarts = await page.evaluate(
    () => window.VolleyEye.app.getMatchSnapshot().setStarts,
  );
  const selects = start.locator(".set-start-select");
  await selects.nth(0).selectOption("1");
  await selects.nth(1).selectOption("1");
  await expect(selects.nth(0)).toHaveValue("");
  await expect(selects.nth(1)).toHaveValue("1");
  expect(
    await page.evaluate(
      () => window.VolleyEye.app.getMatchSnapshot().setStarts,
    ),
  ).toEqual(originalStarts);
  await page.locator("#set-start-modal-cancel").click();
  await expect(start).toBeHidden();
  expect(
    await page.evaluate(
      () => window.VolleyEye.app.getMatchSnapshot().setStarts,
    ),
  ).toEqual(originalStarts);
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("openSetStartEditor", 1, "our"),
  );
  const secondPlayer = await start
    .locator(".set-start-name")
    .nth(1)
    .textContent();
  await selects.nth(1).selectOption("1");
  await page.locator("#set-start-modal-save").click();
  await expect(start).toBeHidden();
  snapshot = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(snapshot.setStarts[1].our.court[0].main).toBeTruthy();
  expect(snapshot.events).toHaveLength(3);
  expect(secondPlayer).toBeTruthy();
  expect(errors).toEqual([]);
});

test("formazione React: annullamento, numeri di maglia e sostituzione registrata", async ({
  page,
}) => {
  const errors = await openApp(page);
  const demo = JSON.parse(readFileSync("match_demo.json", "utf8"));
  const match = demo.state || demo;
  Object.assign(match, {
    events: [],
    currentSet: 1,
    setResults: {},
    scoreOverrides: {},
    matchFinished: false,
    matchEndSetSnapshot: null,
    matchEndSetRecorded: null,
  });
  await page.evaluate(async (snapshot) => {
    const app = window.VolleyEye.app;
    await app.invoke("applyImportedMatch", snapshot, { silent: true });
    await app.invoke("saveState", { persistLocal: true });
    await app.invoke("enterSelectedMatch");
    await app.invoke("openMobileLineupModal", "our");
  }, match);
  const modal = page.locator("#lineup-modal");
  await expect(modal).toBeVisible();
  const doubleChange = modal.getByRole("checkbox", { name: "Doppio cambio" });
  await expect(doubleChange).not.toBeChecked();
  await doubleChange.check();
  const before = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  await modal.locator(".lineup-slot").first().click();
  await expect(modal.locator(".lineup-slot").first()).toHaveClass(/empty/);
  expect(
    await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot().court),
  ).toEqual(before.court);
  await page.locator("#lineup-modal-cancel").click();
  await expect(modal).toBeHidden();
  expect(
    await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot().court),
  ).toEqual(before.court);
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("openMobileLineupModal", "our"),
  );
  await expect(doubleChange).not.toBeChecked();
  await page.locator("#lineup-modal-toggle-numbers").click();
  const inputs = modal.locator(".lineup-number-input");
  await expect(inputs).toHaveCount(6);
  await inputs.first().fill(await inputs.nth(1).inputValue());
  await inputs.first().press("Tab");
  await expect(inputs.nth(1)).toBeFocused();
  await inputs.nth(1).press("Enter");
  await expect(inputs).toHaveCount(0);
  await page.locator("#lineup-modal-cancel").click();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("openMobileLineupModal", "opponent"),
  );
  await expect(page.locator("#lineup-modal-title")).toHaveText(
    "Imposta formazione avversaria",
  );
  await page.locator("#lineup-modal-cancel").click();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("openMobileLineupModal", "our"),
  );
  const bench = modal.locator(".lineup-chip").first();
  const incoming = await bench.getAttribute("data-player-name");
  await bench.click();
  await page.locator("#lineup-modal-save-substitution").click();
  await expect(modal).toBeHidden();
  const after = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(
    after.court.some(
      (slot) => slot.main === incoming || slot.replaced === incoming,
    ),
  ).toBe(true);
  expect(after.events.length).toBeGreaterThan(before.events.length);
  expect(
    after.events.some((event) => event.actionType === "substitution"),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test("campo React: valutazione di ricezione su entrambe le squadre e dialogo fondamentali", async ({
  page,
}) => {
  const errors = await openApp(page);
  const demo = JSON.parse(readFileSync("match_demo.json", "utf8"));
  const match = demo.state || demo;
  Object.assign(match, {
    events: [],
    currentSet: 1,
    setResults: {},
    scoreOverrides: {},
    matchFinished: false,
    matchEndSetSnapshot: null,
    matchEndSetRecorded: null,
    predictiveSkillFlow: false,
    autoRotate: false,
    useOpponentTeam: true,
    skillFlowOverride: null,
    opponentSkillFlowOverride: null,
    pendingServe: null,
  });
  await page.evaluate(async (snapshot) => {
    const app = window.VolleyEye.app;
    await app.invoke("applyImportedMatch", snapshot, { silent: true });
    await app.invoke("saveState", { persistLocal: true });
    await app.invoke("enterSelectedMatch");
  }, match);
  for (const scope of ["our", "opponent"]) {
    const container = page.locator(
      scope === "our" ? "#players-container" : "#opponent-players-container",
    );
    await expect(container.locator(".court-card")).toHaveCount(6);
    const card = container.locator(".court-card:not(.empty)").first();
    const name = await card.getAttribute("data-player-name");
    await card.locator(".skill-picker-btn.skill-pass").click();
    const selectedCard = container.locator(
      ".court-card[data-player-name=" + JSON.stringify(name) + "]",
    );
    await expect(selectedCard.locator(".skill-title.skill-pass")).toHaveText(
      "Ricezione",
    );
    await selectedCard
      .locator('.event-btn[data-skill-id="pass"][data-code="+"]')
      .click();
    await expect
      .poll(async () => {
        const snapshot = await page.evaluate(() =>
          window.VolleyEye.app.getMatchSnapshot(),
        );
        return snapshot.events.filter(
          (event) =>
            event.skillId === "pass" &&
            event.team === scope &&
            event.playerName === name,
        ).length;
      })
      .toBe(1);
  }
  const snapshot = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  const name = snapshot.players[0];
  await page.evaluate(
    (playerName) =>
      window.VolleyEye.app.invoke("openSkillModal", 0, playerName, "our"),
    name,
  );
  const modal = page.locator("#skill-modal");
  await expect(modal).toBeVisible();
  await modal.getByRole("button", { name: "Ricezione R", exact: true }).click();
  await expect(page.locator("#skill-modal-cancel")).toBeVisible();
  await modal
    .locator('.event-btn[data-skill-id="pass"][data-code="!"]')
    .click();
  await expect(modal).toBeHidden();
  const after = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(after.events).toHaveLength(3);
  expect(after.events[2].skillId).toBe("pass");
  expect(after.events[2].code).toBe("!");
  await page.evaluate(() => window.VolleyEye.app.invoke("undoLastEvent"));
  expect(
    (await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot())).events,
  ).toHaveLength(2);
  expect(errors).toEqual([]);
});

test('modifica rapida: fuori rosa solo senza eventi, per entrambe le squadre', async ({ page }) => {
  const errors = await openApp(page);
  const match = JSON.parse(readFileSync('match_demo.json', 'utf8')).state;
  Object.assign(match, { currentSet: 1, matchFinished: false, matchEndSetSnapshot: null,
    matchEndSetRecorded: null, useOpponentTeam: true, predictiveSkillFlow: false, autoRotate: false });
  match.events = ['our', 'opponent'].map((scope, i) => ({ eventId: i + 1, set: 1, team: scope,
    playerIdx: 1, playerName: (scope === 'our' ? match.players : match.opponentPlayers)[1], skillId: 'pass', code: '+' }));
  await page.evaluate(async snapshot => {
    const app = window.VolleyEye.app;
    await app.invoke('applyImportedMatch', snapshot, { silent: true });
    await app.invoke('saveState', { persistLocal: true });
    await app.invoke('enterSelectedMatch');
  }, match);
  const removedByKey = {};
  for (const [scope, key] of [['our', 'players'], ['opponent', 'opponentPlayers']]) {
    const before = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
    const removed = before[key][0], protectedName = before[key][1];
    removedByKey[key] = removed;
    await page.evaluate(scope => window.VolleyEye.app.invoke('openTeamManagerModal', { scope, liveEdit: true }), scope);
    const modal = page.locator('#team-manager-modal');
    const rowFor = async name => {
      for (const row of await modal.locator('.team-manager-row').all()) {
        const last = await row.getByPlaceholder('Cognome').inputValue();
        const first = await row.getByPlaceholder('Nome', { exact: true }).inputValue();
        if ([last, first].filter(Boolean).join(' ') === name) return row;
      }
      throw new Error('Giocatrice non trovata: ' + name);
    };
    const protectedRow = await rowFor(protectedName);
    const protectedCheckbox = protectedRow.locator('td').nth(6).locator('input');
    await expect(protectedCheckbox).toBeDisabled();
    await expect(protectedCheckbox).toHaveAttribute('title', /collegata a eventi/);
    await (await rowFor(removed)).locator('td').nth(6).locator('input').check();
    await page.locator('#team-manager-save').click();
    await expect(modal).toBeHidden();
    const after = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
    expect(after[key]).not.toContain(removed);
    const event = after.events.find(entry => entry.team === scope);
    expect(event.playerName).toBe(protectedName);
    expect(event.playerIdx).toBe(0);
    expect(after[scope === 'our' ? 'court' : 'opponentCourt'].some(slot => slot.main === removed || slot.replaced === removed)).toBe(false);
  }
  await page.evaluate(() => window.VolleyEye.app.invoke('flushStorage'));
  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.appReady === 'true');
  const reopened = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(reopened.players).not.toContain(removedByKey.players);
  expect(reopened.opponentPlayers).not.toContain(removedByKey.opponentPlayers);
  expect(reopened.events.map(event => event.playerIdx)).toEqual([0, 0]);
  expect(errors).toEqual([]);
});

test("editor squadra React: bozza, salvataggio archivio e creazione senza modificare la partita", async ({
  page,
}) => {
  const errors = await openApp(page);
  const before = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  await page.evaluate(async () => {
    const app = window.VolleyEye.app;
    await app.invoke("openTeamsManagerModal");
    await app.invoke("openSelectedManagedTeam");
  });
  const modal = page.locator("#team-manager-modal");
  await expect(modal).toBeVisible();
  await expect(page.locator("#team-meta-name")).toBeDisabled();
  const originalCoach = await page.locator("#team-meta-head").inputValue();
  await page.locator("#team-meta-head").fill("Coach bozza");
  await page.locator("#team-manager-cancel").click();
  await expect(modal).toBeHidden();
  await page.evaluate(async () => {
    await window.VolleyEye.app.invoke("openTeamsManagerModal");
    await window.VolleyEye.app.invoke("openSelectedManagedTeam");
  });
  await expect(page.locator("#team-meta-head")).toHaveValue(originalCoach);
  await page.locator("#team-meta-head").fill("Coach React");
  const row = modal.locator(".team-manager-row").first();
  const identity = await row.getAttribute("data-player-id");
  await row.getByPlaceholder("Cognome").fill("Cognome React");
  await row.getByPlaceholder("Nome", { exact: true }).fill("Nome React");
  await page.locator("#default-lineup-rotation").selectOption("3");
  await page.locator("#default-lineup-rotate-cw").click();
  await expect(page.locator("#default-lineup-rotation")).toHaveValue("4");
  await page.locator("#team-manager-save").click();
  await expect(modal).toBeHidden();
  const unchanged = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(unchanged.events).toEqual(before.events);
  expect(unchanged.court).toEqual(before.court);
  expect(unchanged.players).toEqual(before.players);
  await page.evaluate(async () => {
    await window.VolleyEye.app.invoke("openTeamsManagerModal");
    await window.VolleyEye.app.invoke("openSelectedManagedTeam");
  });
  await expect(page.locator("#team-meta-head")).toHaveValue("Coach React");
  await expect(page.locator("#default-lineup-rotation")).toHaveValue("4");
  const savedRow = modal.locator(
    '.team-manager-row[data-player-id="' + identity + '"]',
  );
  await expect(savedRow.getByPlaceholder("Cognome")).toHaveValue(
    "Cognome React",
  );
  await expect(savedRow.getByPlaceholder("Nome", { exact: true })).toHaveValue(
    "Nome React",
  );
  await page.locator("#team-manager-close").click();
  await page.evaluate(() => window.VolleyEye.app.invoke("openNewTeamManager"));
  await expect(page.locator("#team-meta-name")).toBeEnabled();
  await page.locator("#team-meta-name").fill("Squadra React nuova");
  await page.locator("#team-manager-add").click();
  const newRow = modal.locator(".team-manager-row").first();
  await newRow.getByPlaceholder("Cognome").fill("Giocatrice");
  await newRow.getByPlaceholder("Nome", { exact: true }).fill("Nuova");
  await page.locator("#team-manager-save").click();
  await expect(modal).toBeHidden();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("openTeamsManagerModal"),
  );
  await expect(
    page.locator('#teams-manager-list [data-team-name="Squadra React nuova"]'),
  ).toHaveText("Squadra React nuova");
  const after = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(after.events).toEqual(before.events);
  expect(after.selectedTeam).toBe(before.selectedTeam);
  expect(errors).toEqual([]);
});

test("attacco React: base, tipo, alzatrice e muro con scorciatoie conservate", async ({
  page,
}) => {
  const errors = await openApp(page);
  const demo = JSON.parse(readFileSync("match_demo.json", "utf8"));
  const match = demo.state || demo;
  match.events = match.events
    .filter((event) => event.skillId === "attack")
    .slice(-1);
  Object.assign(match, {
    currentSet: match.events[0].set,
    matchFinished: false,
    matchEndSetSnapshot: null,
    matchEndSetRecorded: null,
  });
  await page.evaluate(async (snapshot) => {
    const app = window.VolleyEye.app;
    await app.invoke("applyImportedMatch", snapshot, { silent: true });
    await app.invoke("saveState", { persistLocal: true });
    await app.invoke("enterSelectedMatch");
  }, match);
  await page.keyboard.press("k");
  await expect(page.locator("#base-modal")).toBeVisible();
  await page.keyboard.press("2");
  await expect(page.locator("#base-modal")).toBeHidden();
  expect(
    (await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot()))
      .events[0].base,
  ).toBe("K2");
  await page.evaluate(() => window.VolleyEye.app.invoke("openAttackTypeModal"));
  await page
    .locator('#attack-type-modal [data-attack-type="Pallonetto"]')
    .click();
  await expect(page.locator("#attack-type-modal")).toBeHidden();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("openBlockNumberModal"),
  );
  await page.locator('#block-number-modal [data-block-number="3"]').click();
  await expect(page.locator("#block-number-modal")).toBeHidden();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("openAttackSetterModal"),
  );
  await expect(page.locator("#attack-setter-modal")).toBeVisible();
  await page.locator('#attack-setter-modal [data-setter-index=""]').click();
  await expect(page.locator("#attack-setter-modal")).toBeHidden();
  const after = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(after.events).toHaveLength(1);
  expect(after.events[0].base).toBe("K2");
  expect(after.events[0].attackType).toBe("Pallonetto");
  expect(after.events[0].blockNumber).toBe(3);
  expect(after.events[0].dv.numPlayersNumeric).toBe(3);
  expect(after.events[0].setterIdx).toBeNull();
  expect(errors).toEqual([]);
});

test("import React: CAMP3 modificabile, annullamento e ritaglio foto", async ({
  page,
}) => {
  const errors = await openApp(page);
  await page.evaluate(() => window.VolleyEye.app.invoke("openNewTeamManager"));
  await page.evaluate(() => {
    window.camp3Result = "pending";
    window.VolleyEye.app
      .invoke("showCamp3ImportConfirm", {
        rows: [
          {
            id: "camp3-one",
            enabled: true,
            lastName: "Rossi",
            firstName: "Sara",
            number: "12",
            role: "",
            isCaptain: false,
          },
          {
            id: "camp3-two",
            enabled: true,
            lastName: "Verdi",
            firstName: "Anna",
            number: "8",
            role: "",
            isCaptain: false,
          },
        ],
        outRows: [{ id: "camp3-out", enabled: true, name: "Fuori rosa" }],
      })
      .then((result) => (window.camp3Result = result));
  });
  const modal = page.locator("#camp3-confirm-modal");
  await expect(modal).toBeVisible();
  const rows = modal.locator("tbody tr");
  await expect(rows).toHaveCount(2);
  await rows.first().locator('input[type="text"]').first().fill("Bianchi");
  await rows.first().locator('input[type="checkbox"]').last().check();
  await rows.last().locator('input[type="checkbox"]').last().check();
  await expect(
    rows.first().locator('input[type="checkbox"]').last(),
  ).not.toBeChecked();
  await rows.first().getByRole("button", { name: "Elimina modifica" }).click();
  await modal.getByRole("button", { name: "Non mettere fuori rosa" }).click();
  await expect(rows).toHaveCount(1);
  await page.locator("#camp3-confirm-apply").click();
  await page.waitForFunction(() => window.camp3Result !== "pending");
  const result = await page.evaluate(() => window.camp3Result);
  expect(result.rows[0].lastName).toBe("Bianchi");
  expect(result.rows[0].enabled).toBe(false);
  expect(result.rows[1].isCaptain).toBe(true);
  expect(result.outRows[0].enabled).toBe(false);
  await page.evaluate(() => {
    window.camp3Result = "pending";
    window.VolleyEye.app
      .invoke("showCamp3ImportConfirm", { rows: [], outRows: [] })
      .then((result) => (window.camp3Result = result));
  });
  await expect(modal).toBeVisible();
  await page.locator("#camp3-confirm-cancel").click();
  await page.waitForFunction(() => window.camp3Result === null);
  await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "red";
    ctx.fillRect(0, 0, 640, 480);
    window.photoResult = "pending";
    window.VolleyEye.app
      .invoke("openPlayerPhotoEditor", canvas.toDataURL(), {
        allowRemove: true,
        maxZoom: 4,
      })
      .then((result) => (window.photoResult = result));
  });
  await expect(page.locator("#player-photo-modal")).toBeVisible();
  await expect(page.locator("#player-photo-zoom")).toHaveAttribute("max", "4");
  await page.locator("#player-photo-zoom").fill("2");
  await expect(page.locator("#player-photo-image")).toHaveAttribute(
    "style",
    /scale\(/,
  );
  await page.locator("#player-photo-save").click();
  await page.waitForFunction(() => window.photoResult !== "pending");
  expect(await page.evaluate(() => window.photoResult)).toMatch(
    /^data:image\/jpeg;base64,/,
  );
  await expect(page.locator("#player-photo-modal")).toBeHidden();
  expect(errors).toEqual([]);
});

test("tempi video React: bozza annullabile, durata e unificazione dei collegamenti", async ({
  page,
}) => {
  const errors = await openApp(page);
  const before = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  const serve = before.events.find((ev) => ev.skillId === "serve");
  const pass = before.events.find((ev) => ev.skillId === "pass");
  const match = {
    ...before,
    currentSet: 1,
    matchFinished: false,
    matchEndSetSnapshot: null,
    matchEndSetRecorded: null,
    events: [
      {
        ...serve,
        eventId: 88001,
        set: 1,
        videoTime: 2,
        relatedLinks: [{ type: "serve-pass", eventId: 88002 }],
      },
      {
        ...pass,
        eventId: 88002,
        set: 1,
        videoTime: 9,
        relatedLinks: [{ type: "serve-pass", eventId: 88001 }],
      },
    ],
  };
  await page.evaluate(async (snapshot) => {
    await window.VolleyEye.app.invoke("applyImportedMatch", snapshot, {
      silent: true,
    });
    await window.VolleyEye.app.invoke("saveState", { persistLocal: true });
    await window.VolleyEye.app.invoke("enterSelectedMatch");
  }, match);
  await page.evaluate(async () => {
    await window.VolleyEye.app.invoke("setActiveTab", "video");
    return window.VolleyEye.app.invoke("openSkillDurationModal");
  });
  const duration = page.locator(
    '#skill-duration-grid input[data-skill-id="serve"]',
  );
  await expect(duration).toHaveValue("5000");
  await duration.fill("2750");
  await page.locator("#skill-duration-close").click();
  expect(
    (await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot())).events,
  ).toEqual(match.events);
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("openSkillDurationModal"),
  );
  await expect(duration).toHaveValue("5000");
  await duration.fill("2750");
  await page.locator("#skill-duration-apply").click();
  await expect(page.locator("#skill-duration-modal")).toBeHidden();
  const changed = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(changed.events[0].durationMs).toBe(2750);
  expect(changed.events[1].durationMs).toBe(5000);
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("openSkillDurationModal"),
  );
  await expect(duration).toHaveValue("2750");
  await page.locator("#skill-duration-close").click();
  await page.evaluate(() => window.VolleyEye.app.invoke("openUnifyTimesModal"));
  for (const checkbox of await page
    .locator("#unify-times-grid input[data-link-type]")
    .all())
    await checkbox.uncheck();
  const link = page
    .locator(".unify-times-row")
    .filter({ has: page.locator('[data-link-type="serve-pass"]') });
  await link.locator('input[type="checkbox"]').check();
  await link.locator('input[value="pass"]').check();
  await page.locator("#unify-times-apply").click();
  await expect(page.locator("#unify-times-modal")).toBeHidden();
  const unified = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(unified.events.map((ev) => ev.videoTime)).toEqual([9, 9]);
  await page.evaluate(() => window.VolleyEye.app.invoke("openOffsetModal"));
  const offset = page.locator(
    '#offset-skill-grid input[data-skill-id="serve"]',
  );
  await expect(offset).toHaveValue("0");
  await offset.fill("-2");
  await page.locator("#offset-close").click();
  expect(
    (await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot())).events,
  ).toEqual(unified.events);
  expect(errors).toEqual([]);
});

test("archivio giocatrici React: selezione e unione ID aggiornano il roster", async ({
  page,
}) => {
  const errors = await openApp(page);
  await page.evaluate(() => window.VolleyEye.app.invoke("openPlayersDbModal"));
  const modal = page.locator("#players-db-modal");
  await expect(modal).toBeVisible();
  const rows = modal.locator("#players-db-body tr");
  const total = await rows.count();
  expect(total).toBeGreaterThan(2);
  const ids = await rows.evaluateAll((elements) =>
    elements.slice(0, 2).map((el) => el.dataset.playerId),
  );
  await page.locator("#players-db-merge-primary").selectOption(ids[1]);
  await page.locator("#players-db-merge-secondary").selectOption(ids[0]);
  await page.locator("#btn-merge-players").click();
  await expect(rows).toHaveCount(total - 1);
  await expect(modal.locator('[data-player-id="' + ids[0] + '"]')).toHaveCount(
    0,
  );
  await expect(modal.locator('[data-player-id="' + ids[1] + '"]')).toHaveCount(
    1,
  );
  await page.locator("#players-db-close").click();
  await expect(modal).toBeHidden();
  await page.evaluate(() => window.VolleyEye.app.invoke("openPlayersDbModal"));
  await expect(rows).toHaveCount(total - 1);
  expect(errors).toEqual([]);
});

test("analisi React: grafici SVG, dettaglio codici e metrica interattiva", async ({
  page,
}) => {
  const errors = await openApp(page);
  await page.locator("#btn-load-match").click();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("setActiveTab", "aggregated"),
  );
  await page.locator('[data-agg-tab-target="skill-charts"]').click();
  const charts = page.locator("#analysis-skill-chart-grid .skill-chart-card");
  await expect(charts).toHaveCount(7);
  await page.locator("#analysis-skill-chart-metric").selectOption("code");
  await expect(page.locator("#analysis-skill-chart-metric")).toHaveValue(
    "code",
  );
  const plot = page
    .locator("#analysis-skill-chart-grid .skill-chart-card__plot")
    .first();
  await plot.hover();
  await expect(plot.locator(".skill-chart-tooltip")).toBeVisible();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("openAggSkillModal", "serve", "team"),
  );
  const modal = page.locator("#agg-skill-modal");
  await expect(modal).toBeVisible();
  await expect(modal.locator(".agg-skill-summary-card").first()).toContainText(
    "Totale",
  );
  const total = Number(
    await modal.locator(".agg-skill-summary-value").first().textContent(),
  );
  const counts = await modal
    .locator(".agg-skill-codes tbody tr td:nth-child(2)")
    .allTextContents();
  expect(counts.reduce((sum, count) => sum + Number(count), 0)).toBe(total);
  await modal.locator("select").selectOption("prf");
  await expect(modal.locator("select")).toHaveValue("prf");
  await expect(modal.locator("svg")).toHaveCount(1);
  await page.locator("#agg-skill-modal-close").click();
  await expect(modal).toBeHidden();
  expect(errors).toEqual([]);
});

test("eventi React: selezione, modifica singola e multipla, punteggio video e undo", async ({
  page,
}) => {
  const errors = await openApp(page);
  await page.locator("#btn-load-match").click();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("setActiveTab", "video"),
  );
  const table = page.locator("#video-skills-container table"),
    rows = table.locator("tbody tr.event-row");
  expect(await rows.count()).toBeGreaterThan(2);
  const identities = await rows.evaluateAll((elements) =>
    elements.slice(0, 2).map((el) => el.dataset.eventKey),
  );
  const first = rows.first();
  await first.locator(".row-select input").check();
  const heading = await table.locator("thead th").allTextContents(),
    combinationIndex = heading.findIndex((text) =>
      text.startsWith("Combinazione"),
    );
  await first.locator("td").nth(combinationIndex).dblclick();
  const input = first.locator("td").nth(combinationIndex).locator("input");
  await input.fill("K9 React");
  await input.press("Tab");
  await expect(first.locator("td").nth(combinationIndex)).toHaveText(
    "K9 React",
  );
  await rows.nth(1).locator(".row-select input").check();
  await expect(table).toHaveClass(/bulk-edit-active/);
  await table.locator('th[data-bulk-key="durationMs"]').click();
  await expect(page.locator("#bulk-edit-modal")).toBeVisible();
  await page.locator("#bulk-edit-body input").fill("3250");
  await page.locator("#bulk-edit-apply").click();
  await expect(page.locator("#bulk-edit-modal")).toBeHidden();
  let snapshot = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(
    snapshot.events
      .filter((ev) => identities.includes(String(ev.eventId)))
      .map((ev) => ev.durationMs),
  ).toEqual([3250, 3250]);
  await page.evaluate(() => window.VolleyEye.app.invoke("openVideoScoreModal"));
  await page.locator("#video-score-home").fill("11");
  await page.locator("#video-score-away").fill("9");
  await page.locator("#video-score-cancel").click();
  const unchanged = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(unchanged.events).toEqual(snapshot.events);
  await page.evaluate(() => window.VolleyEye.app.invoke("openVideoScoreModal"));
  await page.locator("#video-score-home").fill("11");
  await page.locator("#video-score-away").fill("9");
  await page.locator("#video-score-apply").click();
  await expect(page.locator("#video-score-modal")).toBeHidden();
  snapshot = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  const corrected = snapshot.events.filter((ev) =>
    identities.includes(String(ev.eventId)),
  );
  expect(corrected[0].homeScore).toBe(11);
  expect(corrected[0].visitorScore).toBe(9);
  await page.evaluate(() => window.VolleyEye.app.invoke("undoLastVideoEdit"));
  const undone = await page.evaluate(() =>
    window.VolleyEye.app.getMatchSnapshot(),
  );
  expect(undone.events).toEqual(unchanged.events);
  expect(errors).toEqual([]);
});

test("filtri e preset React: applicazione, rinomina, reset e selezione multiscout", async ({
  page,
}) => {
  const errors = await openApp(page);
  await page.locator("#btn-load-match").click();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("setActiveTab", "video"),
  );
  const serve = page.locator('#video-filter-skills input[value="serve"]');
  await serve.check();
  await expect(serve).toBeChecked();
  const includedEventKeys = await page.locator('#video-skills-container tr[data-event-key]').evaluateAll(rows => rows.map(row => row.dataset.eventKey));
  expect(includedEventKeys.length).toBeGreaterThan(0);
  await page.locator("#video-filter-preset-name").fill("Servizio React");
  await page.locator("#video-filter-preset-save").click();
  const saved = page
    .locator(".video-filter-preset-card")
    .filter({ hasText: "Servizio React" });
  await expect(saved).toBeVisible();
  const presetId = await saved.getAttribute("data-video-filter-preset-id"),
    preset = page.locator(`[data-video-filter-preset-id="${presetId}"]`);
  await expect(preset).toBeVisible();
  await page.locator("#video-filter-reset").click();
  await expect(serve).not.toBeChecked();
  await preset.click();
  await expect(serve).toBeChecked();
  await serve.locator('..').click();
  await expect(serve).toHaveAttribute('aria-checked', 'mixed');
  await expect(serve.locator('..')).toHaveClass(/filter-option--excluded/);
  const excludedEventKeys = await page.locator('#video-skills-container tr[data-event-key]').evaluateAll(rows => rows.map(row => row.dataset.eventKey));
  expect(excludedEventKeys.length).toBeGreaterThan(0);
  expect(excludedEventKeys.some(key => includedEventKeys.includes(key))).toBe(false);
  await page.locator('#video-filter-preset-name').fill('Senza servizio');
  await page.locator('#video-filter-preset-save').click();
  const excludedPreset = page.locator('.video-filter-preset-card').filter({ hasText: 'Senza servizio' });
  await expect(excludedPreset).toBeVisible();
  await page.locator('#video-filter-reset').click();
  await excludedPreset.click();
  await expect(serve).toHaveAttribute('aria-checked', 'mixed');
  await serve.locator('..').click();
  await expect(serve.locator('..')).toHaveClass(/filter-option--neutral/);
  await preset.click();
  await expect(serve).toBeChecked();
  await preset.locator(".video-filter-preset-rename").click();
  await preset.locator("input").fill("Battute React");
  await preset.locator("input").press("Enter");
  const renamed = preset;
  await expect(renamed).toContainText("Battute React");
  await expect(renamed).toBeVisible();
  await renamed.locator(".video-filter-preset-rename").click();
  await renamed.locator("input").fill("Da annullare");
  await renamed.locator("input").press("Escape");
  await expect(renamed).toBeVisible();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("setActiveTab", "aggregated"),
  );
  await page.locator("#btn-open-multiscout").click();
  await expect(page.locator("#multiscout-modal")).toBeVisible();
  await expect(page.locator("#multiscout-team-select option")).toHaveCount(2);
  await page.locator("#multiscout-team-select").selectOption("opponent");
  await expect(page.locator("#multiscout-team-select")).toHaveValue("opponent");
  await page.locator("#multiscout-reset").click();
  await page.locator("#multiscout-cancel").click();
  await expect(page.locator("#multiscout-modal")).toBeHidden();
  expect(errors).toEqual([]);
});

test("scheda partita React: campi SVG, filtri e note dopo aggiornamento", async ({
  page,
}) => {
  const errors = await openApp(page);
  await page.locator("#btn-load-match").click();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("setActiveTab", "aggregated"),
  );
  await page.locator('[data-agg-tab-target="match-sheet"]').click();
  const sheet = page.locator("#match-sheet-page");
  await expect(sheet).toBeVisible();
  expect(await sheet.locator("svg").count()).toBeGreaterThan(10);
  const note = sheet.locator("textarea").first(),
    key = await note.getAttribute("data-match-sheet-note");
  await note.fill("Nota React\nSeconda riga");
  await expect(
    note.locator("..").locator(".match-sheet-notes-print"),
  ).toContainText("Seconda riga");
  await page.locator('[data-match-sheet-filter="includeAttackErrors"]').check();
  await expect(note).toHaveValue("Nota React\nSeconda riga");
  await page.locator(".match-sheet-sideout-filters summary").click();
  const set = page.locator('[data-sideout-filter="sets"]').first();
  await set.check();
  await expect(set).toBeChecked();
  await set.locator('..').click();
  await expect(set).toHaveAttribute('aria-checked', 'mixed');
  await expect(set.locator('..')).toHaveClass(/filter-option--excluded/);
  await set.locator('..').click();
  await expect(set.locator('..')).toHaveClass(/filter-option--neutral/);
  await expect(page.locator(".match-sheet-sideout-filters")).toHaveAttribute(
    "open",
    "",
  );
  await expect(page.locator(`[data-match-sheet-note="${key}"]`)).toHaveValue(
    "Nota React\nSeconda riga",
  );
  await expect(
    page.locator('[data-match-sheet-filter="includeAttackErrors"]'),
  ).toBeChecked();
  expect(errors).toEqual([]);
});

test("statistiche React: tabellino, dettaglio, play by play, andamento e metriche", async ({
  page,
}) => {
  const errors = await openApp(page);
  await page.locator("#btn-load-match").click();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("setActiveTab", "aggregated"),
  );
  const body = page.locator("#agg-table-body");
  await expect(body).toBeVisible();
  await expect(body).toContainText("Totale squadra");
  await body.locator(".agg-body-header .skill-attack").first().click();
  await expect(page.locator(".agg-table-back")).toContainText("Attacco");
  await expect(
    page.locator("#agg-summary-extra-body .skill-chart-card"),
  ).toHaveCount(4);
  await page.locator(".agg-table-back").click();
  await expect(body).toContainText("Totale squadra");
  await page.locator('[data-agg-tab-target="play-by-play"]').click();
  await expect(page.locator("#analysis-play-by-play")).toBeVisible();
  await expect(page.locator(".play-by-play-row").first()).toBeVisible();
  await page.locator(".play-by-play-token").first().hover();
  await expect(page.locator(".play-by-play-tooltip")).toBeVisible();
  await page.locator("#analysis-play-by-play-set").selectOption("2");
  await expect(page.locator("#analysis-play-by-play-set")).toHaveValue("2");
  await page.locator('[data-agg-tab-target="set-trend"]').click();
  const hit = page.locator(".set-trend__hit").first(),
    key = await hit.getAttribute("data-point-key");
  await hit.click();
  await expect(
    page.locator(`.set-trend__dot[data-point-key="${key}"]`),
  ).toHaveClass(/is-selected/);
  await expect(
    page.locator("#set-trend-detail .set-trend-detail__head"),
  ).toBeVisible();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("setActiveTab", "info"),
  );
  await expect(page.locator("#metrics-config")).toBeVisible();
  const toggle = page.locator(".metric-block.skill-attack .toggle-skill");
  await expect(toggle).toHaveText("ON");
  await toggle.click();
  await expect(toggle).toHaveText("OFF");
  await toggle.click();
  await expect(toggle).toHaveText("ON");
  await expect(
    page
      .locator(".metric-block.skill-block .metric-row")
      .filter({ hasText: "Codici abilitati" })
      .getByRole("button", { name: "!", exact: true }),
  ).toBeDisabled();
  expect(errors).toEqual([]);
});

test("analisi giocatrici React: traiettorie, selezioni, distribuzione e confronto", async ({
  page,
}) => {
  const errors = await openApp(page);
  await page.locator("#btn-load-match").click();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("setActiveTab", "aggregated"),
  );
  await page.locator('[data-agg-tab-target="trajectory"]').click();
  await expect(page.locator("#trajectory-grid")).toBeVisible();
  await expect(page.locator("#trajectory-grid canvas")).toHaveCount(6);
  await page.locator('[data-agg-tab-target="second"]').click();
  await expect(page.locator("#agg-second-attack-body")).toBeVisible();
  await expect(
    page.locator("#second-distribution .distribution-card"),
  ).toHaveCount(7);
  await page.locator('[data-agg-tab-target="player"]').click();
  await expect(page.locator("#player-analysis-body")).toBeVisible();
  await expect(page.locator("#player-analysis-hero")).toBeVisible();
  const options = await page
    .locator("#player-analysis-select option")
    .evaluateAll((options) =>
      options.map((option) => ({
        value: option.value,
        label: option.textContent,
      })),
    );
  await page.locator("#player-analysis-select").selectOption(options[1].value);
  await expect(page.locator("#player-analysis-hero")).toContainText(
    options[1].label,
  );
  await page.locator("#player-analysis-show-second").check();
  await expect(
    page.locator("#player-second-distribution .distribution-card"),
  ).toHaveCount(7);
  await page.locator("#player-analysis-compare-enabled").check();
  const compare = page.locator("#player-analysis-compare-view");
  await expect(compare).toBeVisible();
  await expect(compare.locator(".player-analysis-compare-card")).toHaveCount(2);
  await expect(page.locator("#player-analysis-hero")).toBeHidden();
  await expect(compare.locator(".distribution-card")).toHaveCount(14);
  await expect(compare.locator(".skill-chart-card")).toHaveCount(14);
  const next = await page
    .locator("#player-analysis-compare-select option")
    .nth(1)
    .getAttribute("value");
  await page.locator("#player-analysis-compare-select").selectOption(next);
  await expect(page.locator("#player-analysis-compare-select")).toHaveValue(
    next,
  );
  await page.locator("#player-analysis-compare-enabled").uncheck();
  await expect(compare).toBeHidden();
  await expect(page.locator("#player-analysis-hero")).toBeVisible();
  expect(errors).toEqual([]);
});

test("dialoghi React: coordinate battuta, traiettoria attacco e sorgente mobile", async ({
  page,
}) => {
  const errors = await openApp(page);
  await page.locator("#btn-load-match").click();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("setActiveTab", "video"),
  );
  await page.evaluate(() => {
    window.trajectoryResult = undefined;
    window.VolleyEye.app
      .invoke("openAttackTrajectoryModal", {
        mode: "serve-start",
        forcePopup: true,
        scope: "our",
      })
      .then((value) => (window.trajectoryResult = value));
  });
  await expect(page.locator("#attack-trajectory-modal")).toBeVisible();
  await page.locator('[data-serve-type="F"]').click();
  const canvas = page.locator("#attack-trajectory-canvas");
  await expect(canvas).toBeVisible();
  await expect.poll(() => canvas.evaluate((el) => el.width)).toBeGreaterThan(0);
  await canvas.click({ position: { x: 100, y: 80 } });
  await expect(page.locator("#attack-trajectory-modal")).toBeHidden();
  let result = await page.evaluate(() => window.trajectoryResult);
  expect(result.serveType).toBe("F");
  expect(result.point.x).toBeGreaterThanOrEqual(0);
  expect(result.point.x).toBeLessThanOrEqual(1);
  await page.evaluate(() => {
    window.trajectoryResult = undefined;
    window.VolleyEye.app.invoke(
      "changeReactSetting",
      "attackTrajectorySimplified",
      true,
    );
    window.VolleyEye.app
      .invoke("openAttackTrajectoryModal", {
        mode: "attack",
        forcePopup: true,
        scope: "our",
        baseZone: 4,
      })
      .then((value) => (window.trajectoryResult = value));
  });
  await expect(page.locator("#attack-trajectory-modal")).toBeVisible();
  await page.locator('[data-net-point="3"]').click();
  await expect(page.locator('[data-net-point="3"]')).toHaveClass("active");
  await canvas.click({ position: { x: 130, y: 70 } });
  await expect(page.locator("#attack-trajectory-modal")).toBeHidden();
  result = await page.evaluate(() => window.trajectoryResult);
  expect(result.start).toBeTruthy();
  expect(result.end).toBeTruthy();
  expect(Number.isFinite(result.directionDeg)).toBe(true);
  await expect(page.locator("#ffmpeg-encoder-modal")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("openVideoMobileSourceModal"),
  );
  await expect(page.locator("#video-mobile-source-modal")).toBeVisible();
  await page.locator("#video-mobile-youtube-url").fill("link invalido");
  await page.locator("#video-mobile-youtube-load").click();
  await expect(page.locator("#video-mobile-source-modal")).toBeVisible();
  await page.locator("#video-mobile-source-later").click();
  await expect(page.locator("#video-mobile-source-modal")).toBeHidden();
  expect(errors).toEqual([]);
});

test("video React: sorgente locale condivisa, frame, sincronizzazione e rimozione", async ({
  page,
}) => {
  const errors = await openApp(page);
  const demo = JSON.parse(readFileSync("match_demo.json", "utf8"));
  const snapshot = demo.state || demo;
  snapshot.events = snapshot.events
    .filter((event) => event.skillId)
    .slice(0, 3)
    .map((event, index) => ({
      ...event,
      id: "video-react-" + index,
      videoTime: index + 1,
    }));
  snapshot.video = {
    offsetSeconds: 0,
    fileName: "",
    youtubeId: "",
    youtubeUrl: "",
    lastPlaybackSeconds: 0,
  };
  snapshot.videoPlayByPlay = false;
  await page.evaluate(async (match) => {
    await window.VolleyEye.app.invoke("applyImportedMatch", match, {
      silent: true,
    });
    await window.VolleyEye.app.invoke("enterSelectedMatch");
    await window.VolleyEye.app.invoke("setActiveTab", "video");
  }, snapshot);
  await page
    .locator("#video-file-input")
    .setInputFiles("tests/fixtures/video/blank.webm");
  await expect
    .poll(() =>
      page.locator("#analysis-video").evaluate((video) => video.duration),
    )
    .toBe(10);
  const source = await page.locator("#analysis-video").getAttribute("src");
  expect(source).toMatch(/^blob:/);
  await expect(page.locator("#analysis-video-scout")).toHaveAttribute(
    "src",
    source,
  );
  await expect(page.locator("#video-file-input")).toHaveValue("");
  await page
    .locator("#video-skills-container tbody input[type=checkbox]")
    .first()
    .check();
  await expect(page.locator("#video-selection-count")).toHaveText(
    "Selezionati: 1",
  );
  await page.locator("#analysis-video").evaluate((video) => {
    video.pause();
    video.currentTime = 4;
  });
  await expect
    .poll(() =>
      page.locator("#analysis-video").evaluate((video) => video.currentTime),
    )
    .toBe(4);
  await page.locator("#btn-video-frame-next").click();
  await expect
    .poll(() =>
      page.locator("#analysis-video").evaluate((video) => video.currentTime),
    )
    .toBeCloseTo(4 + 1 / 30, 3);
  await page.locator("#btn-video-frame-prev").click();
  const beforeSync = await page.evaluate(
    () => window.VolleyEye.app.getMatchSnapshot().events[0].videoTime,
  );
  await page.locator("#btn-sync-first-skill").click();
  await expect
    .poll(() =>
      page.evaluate(
        () => window.VolleyEye.app.getMatchSnapshot().events[0].videoTime,
      ),
    )
    .toBeCloseTo(4, 3);
  await page.locator("#btn-video-undo").click();
  await expect
    .poll(() =>
      page.evaluate(
        () => window.VolleyEye.app.getMatchSnapshot().events[0].videoTime,
      ),
    )
    .toBe(beforeSync);
  await page.locator("#video-playbyplay-toggle").check();
  await expect(page.locator("#video-analysis-overlay")).toBeVisible();
  await expect(page.locator("#video-overlay-set")).toContainText("Set");
  await page.locator("#video-playbyplay-toggle").uncheck();
  await expect(page.locator("#video-analysis-overlay")).toBeHidden();
  await page.locator("#btn-clear-video").click();
  await expect(page.locator("#analysis-video")).not.toHaveAttribute("src");
  await expect(page.locator("#analysis-video-scout")).not.toHaveAttribute(
    "src",
  );
  expect(errors).toEqual([]);
});

test("video React mobile: filtri, navigazione e scelta sorgente aggiornano la vista", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openApp(page);
  await page.locator("#btn-load-match").click();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("setActiveTab", "video"),
  );
  await page.locator("#video-mobile-source-later").click();
  await expect(page.locator("#video-mobile-prev")).toBeDisabled();
  await expect(page.locator("#video-mobile-next")).toBeEnabled();
  await page.locator("#video-mobile-next").click();
  await expect(page.locator("#video-selection-count")).toHaveText(
    "Selezionati: 1",
  );
  await page.locator("#video-mobile-next").click();
  await expect(page.locator("#video-mobile-prev")).toBeEnabled();
  await page.locator("#video-mobile-filter-open").click();
  await expect(page.locator("body")).toHaveClass(/video-mobile-filters-open/);
  await page.locator("#video-filter-skills input").first().check();
  await expect(page.locator("#video-mobile-filter-count")).not.toHaveText("0");
  await expect(page.locator("#video-mobile-results-count")).toContainText(
    "azion",
  );
  await page.locator("#video-mobile-filter-apply").click();
  await expect(page.locator("body")).not.toHaveClass(
    /video-mobile-filters-open/,
  );
  await page
    .locator("#video-file-input")
    .setInputFiles("tests/fixtures/video/blank.webm");
  await expect(page.locator("#video-mobile-source-open")).toHaveText(
    "Cambia video",
  );
  await page.locator("#video-mobile-source-open").click();
  await expect(page.locator("#video-mobile-source-modal")).toBeVisible();
  await page.locator("#video-mobile-source-later").click();
  await page.evaluate(() => window.VolleyEye.app.invoke("clearLoadedVideo"));
  await expect(page.locator("#video-mobile-source-open")).toHaveText(
    "Scegli video",
  );
  expect(errors).toEqual([]);
});

test("video React: YouTube sincronizza le sorgenti e conserva le bozze locali", async ({
  page,
}) => {
  await page.route("https://www.youtube.com/**", (route) => route.abort());
  await page.addInitScript(() => {
    window.YT = {
      Player: class {
        constructor(id, options) {
          this.time = 0;
          this.options = options;
          queueMicrotask(() => options.events.onReady());
        }
        loadVideoById(id, start) {
          this.time = start;
        }
        seekTo(time) {
          this.time = time;
        }
        getCurrentTime() {
          return this.time;
        }
        stopVideo() {}
        playVideo() {}
        getPlayerState() {
          return 2;
        }
      },
    };
  });
  const errors = await openApp(page);
  await page.locator("#btn-load-match").click();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke("setActiveTab", "video"),
  );
  await page.locator("#youtube-url-input").fill("https://youtu.be/abcdefghi01");
  await page.locator("#youtube-url-input").press("Enter");
  await expect(page.locator("#analysis-video")).toBeHidden();
  await expect(page.locator("#youtube-frame")).toBeVisible();
  await expect(page.locator("#youtube-url-input-scout")).toHaveValue(
    "https://youtu.be/abcdefghi01",
  );
  await page.locator("#youtube-url-input").fill("bozza non valida");
  await page
    .locator("#video-skills-container tbody input[type=checkbox]")
    .first()
    .check();
  await expect(page.locator("#youtube-url-input")).toHaveValue(
    "bozza non valida",
  );
  await page.locator("#btn-load-youtube").click();
  await expect(page.locator("#youtube-url-input")).toHaveValue(
    "bozza non valida",
  );
  await expect
    .poll(() =>
      page.evaluate(
        () => window.VolleyEye.app.getMatchSnapshot().video.youtubeId,
      ),
    )
    .toBe("abcdefghi01");
  await page.locator("#btn-clear-video").click();
  await expect(page.locator("#youtube-url-input")).toHaveValue("");
  await expect(page.locator("#youtube-url-input-scout")).toHaveValue("");
  await expect(page.locator("#analysis-video")).toBeVisible();
  expect(errors).toEqual([]);
});

test("opzioni scout React: squadre indipendenti, rotazione, libero e impostazioni sincronizzate", async ({
  page,
}) => {
  test.setTimeout(30000);
  const errors = await openApp(page);
  // The compact desktop layout keeps these legacy inline options behind the
  // scout panel; their native React change handlers also serve the settings UI.
  const toggleInline = async (id, checked) => {
    const input = page.locator(id);
    if ((await input.isChecked()) !== checked)
      await input.evaluate((element) => element.click());
  };
  await page.locator("#btn-load-match").click();
  if (
    (await page.locator("#btn-end-match").textContent()) === "Riprendi partita"
  )
    await page.locator("#btn-end-match").click();
  await page.evaluate(() => window.VolleyEye.app.invoke("closeNextSetModal"));
  await toggleInline("#auto-rotate-toggle", false);
  await page.evaluate(() => window.VolleyEye.app.invoke("openSettingsModal"));
  await expect(page.locator("#auto-rotate-toggle-settings")).not.toBeChecked();
  await page.locator("#auto-rotate-toggle-settings").check();
  await page.locator("#settings-close").click();
  await expect(page.locator("#auto-rotate-toggle")).toBeChecked();
  await page.locator("#rotation-select").selectOption("3");
  await expect
    .poll(() =>
      page.evaluate(() => window.VolleyEye.app.getMatchSnapshot().rotation),
    )
    .toBe(3);
  await page.locator("#btn-rotate-cw").click();
  await expect(page.locator("#rotation-select")).not.toHaveValue("3");
  await page.locator("#auto-libero-select").selectOption("S");
  await expect
    .poll(() =>
      page.evaluate(
        () => window.VolleyEye.app.getMatchSnapshot().autoLiberoRole,
      ),
    )
    .toBe("S");
  await toggleInline("#attack-trajectory-toggle-opp", false);
  await toggleInline("#attack-trajectory-toggle", true);
  await expect(page.locator("#attack-trajectory-toggle-opp")).not.toBeChecked();
  await toggleInline("#video-scout-toggle", true);
  await expect(page.locator("#video-scout-controls")).toBeVisible();
  await toggleInline("#video-scout-toggle", false);
  await expect(page.locator("#video-scout-controls")).toBeHidden();
  await page
    .locator('#skill-flow-buttons [data-force-skill="pass"]')
    .evaluate((button) => button.click());
  await expect(page.locator("#predictive-skill-toggle")).toBeChecked();
  await expect
    .poll(() =>
      page.evaluate(
        () => window.VolleyEye.app.getMatchSnapshot().skillFlowOverride,
      ),
    )
    .toBe("pass");
  await page.reload();
  await page.waitForFunction(
    () => document.documentElement.dataset.appReady === "true",
  );
  await expect(page.locator("#auto-libero-select")).toHaveValue("S");
  await expect(page.locator("#attack-trajectory-toggle-opp")).not.toBeChecked();
  expect(errors).toEqual([]);
});

test("portal React: traiettoria passa dal campo al popup mantenendo canvas e comandi", async ({
  page,
}) => {
  const errors = await openApp(page);
  await page.locator("#btn-load-match").click();
  await page.evaluate(() => {
    window.portalResult = undefined;
    window.VolleyEye.app
      .invoke("openAttackTrajectoryModal", {
        mode: "serve-start",
        scope: "our",
      })
      .then((result) => (window.portalResult = result));
    window.portalCanvas = document.getElementById("attack-trajectory-canvas");
  });
  await expect(
    page.locator("#court-overlay #attack-trajectory-modal"),
  ).toBeVisible();
  await page.evaluate(() =>
    window.VolleyEye.app.invoke(
      "changeReactSetting",
      "forceMobileLayout",
      true,
    ),
  );
  await expect(page.locator("#attack-trajectory-modal")).not.toHaveClass(
    /court-modal/,
  );
  expect(
    await page.evaluate(
      () =>
        window.portalCanvas ===
        document.getElementById("attack-trajectory-canvas"),
    ),
  ).toBe(true);
  await page.locator('#serve-type-buttons [data-serve-type="F"]').click();
  await page
    .locator("#attack-trajectory-canvas")
    .click({ position: { x: 100, y: 80 } });
  await expect(page.locator("#attack-trajectory-modal")).toBeHidden();
  expect(await page.evaluate(() => window.portalResult.serveType)).toBe("F");
  expect(errors).toEqual([]);
});

test("DataVolley React: anteprima, coda, rimozione e tempi oltre il limite", async ({
  page,
}) => {
  test.setTimeout(30000);
  const errors = await openApp(page);
  const demo = JSON.parse(readFileSync("match_demo.json", "utf8"));
  const match = demo.state || demo;
  Object.assign(match, {
    events: [],
    currentSet: 1,
    setResults: {},
    scoreOverrides: {},
    matchFinished: false,
    matchEndSetSnapshot: null,
    matchEndSetRecorded: null,
  });
  await page.evaluate(async (snapshot) => {
    await window.VolleyEye.app.invoke("applyImportedMatch", snapshot, {
      silent: true,
    });
    await window.VolleyEye.app.invoke("saveState", { persistLocal: true });
    await window.VolleyEye.app.invoke("enterSelectedMatch");
    await window.VolleyEye.app.invoke("closeNextSetModal");
  }, match);
  const input = page.locator("#dvw-scout-input");
  await input.fill("*T");
  await expect(page.locator("#dvw-scout-breakdown")).toContainText("Timeout");
  await input.press("Space");
  await expect(input).toHaveValue("");
  await expect(page.locator(".scout-dvw-chip:not(.is-draft)")).toHaveCount(1);
  await page.locator(".scout-dvw-chip__remove").click();
  await expect(page.locator(".scout-dvw-chip")).toHaveCount(0);
  for (let i = 0; i < 3; i++) {
    await input.fill("*T");
    await input.press("Enter");
    await expect(input).toHaveValue("");
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            window.VolleyEye.app
              .getMatchSnapshot()
              .events.filter((event) => event.actionType === "timeout").length,
        ),
      )
      .toBe(i + 1);
  }
  await expect(page.locator("#timeout-count")).toHaveText("0");
  await input.fill("codice-errato");
  await input.press("Enter");
  await expect(page.locator("#dvw-scout-status")).toHaveClass(/is-error/);
  await page.locator("#btn-dvw-scout-clear").click();
  await expect(input).toHaveValue("");
  await expect(page.locator(".scout-dvw-chip")).toHaveCount(0);
  await expect(
    page.locator('[data-scout-widget="serve-trajectories"]'),
  ).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("database React: selettore file conserva il gesto e backup esportabile", async ({
  page,
}) => {
  test.setTimeout(30000);
  const errors = await openApp(page);
  const chooser = page.waitForEvent("filechooser");
  await page.locator("#btn-import-db").click();
  await chooser;
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#btn-export-db").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.json$/);
  await page.locator("#btn-open-teams-manager").click();
  await expect(page.locator("#teams-manager-modal")).toBeVisible();
  expect(errors).toEqual([]);
});

test("azioni database React: cancellazione demo aggiorna visibilità e archivio", async ({
  page,
}) => {
  test.setTimeout(30000);
  const errors = await openApp(page);
  const button = page.locator("#btn-delete-demo-data");
  await expect(button).toBeVisible();
  await button.click();
  await expect(button).toBeHidden();
  await expect(page.locator("#saved-matches-list")).not.toContainText("Aurora");
  await page.reload();
  await page.waitForFunction(
    () => document.documentElement.dataset.appReady === "true",
  );
  await expect(button).toBeHidden();
  expect(errors).toEqual([]);
});

test('formazioni condivise: drag conserva la bozza e impedisce trasferimenti tra squadre', async ({ page }) => {
  const errors = await openApp(page);
  const demo = JSON.parse(readFileSync('match_demo.json', 'utf8'));
  const match = demo.state || demo;
  Object.assign(match, { events: [], currentSet: 1, setResults: {}, scoreOverrides: {},
    matchFinished: false, matchEndSetSnapshot: null, matchEndSetRecorded: null });
  await page.evaluate(async snapshot => {
    const app = window.VolleyEye.app;
    await app.invoke('applyImportedMatch', snapshot, { silent: true });
    await app.invoke('saveState', { persistLocal: true });
    await app.invoke('enterSelectedMatch');
    await app.invoke('openMobileLineupModal', 'our');
  }, match);
  const court = page.locator('#lineup-modal-court .lineup-slot');
  const first = await court.nth(0).getAttribute('data-player-name');
  const second = await court.nth(1).getAttribute('data-player-name');
  const before = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  await court.nth(0).dragTo(court.nth(1));
  await expect(court.nth(1)).toHaveAttribute('data-player-name', first);
  await expect(court.nth(0)).toHaveAttribute('data-player-name', second);
  const bench = page.locator('#lineup-modal-bench .lineup-chip').first();
  const incoming = await bench.getAttribute('data-player-name');
  await bench.dragTo(court.nth(0));
  await expect(court.nth(0)).toHaveAttribute('data-player-name', incoming);
  expect(await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot().court)).toEqual(before.court);
  await page.locator('#lineup-modal-cancel').click();
  await page.locator('#btn-next-set').click();
  const own = page.locator('#next-set-court-our .lineup-slot');
  const opponent = page.locator('#next-set-court-opp .lineup-slot');
  const ownName = await own.nth(0).getAttribute('data-player-name');
  const otherName = await opponent.nth(0).getAttribute('data-player-name');
  await own.nth(0).dragTo(opponent.nth(0));
  await expect(own.nth(0)).toHaveAttribute('data-player-name', ownName);
  await expect(opponent.nth(0)).toHaveAttribute('data-player-name', otherName);
  await own.nth(0).dragTo(own.nth(1));
  await expect(own.nth(1)).toHaveAttribute('data-player-name', ownName);
  expect(errors).toEqual([]);
});

test('formazione default: drag e rilascio touch modificano solo il draft', async ({ page }) => {
  const errors = await openApp(page);
  const before = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  await page.evaluate(async () => {
    await window.VolleyEye.app.invoke('openTeamsManagerModal');
    await window.VolleyEye.app.invoke('openSelectedManagedTeam');
  });
  const slots = page.locator('#default-lineup-grid .default-lineup-slot');
  const bench = page.locator('#default-lineup-bench .default-lineup-chip').first();
  const name = await bench.getAttribute('data-player-name');
  await bench.dragTo(slots.nth(0));
  await expect(slots.nth(0)).toHaveAttribute('data-player-name', name);
  await page.evaluate(() => {
    const source = document.querySelector('#default-lineup-grid .default-lineup-slot');
    const target = document.querySelectorAll('#default-lineup-grid .default-lineup-slot')[1];
    const sourceBox = source.getBoundingClientRect(), targetBox = target.getBoundingClientRect();
    const point = box => ({ identifier: 1, target: source, clientX: box.x + box.width / 2, clientY: box.y + box.height / 2 });
    const start = new Touch(point(sourceBox)), end = new Touch(point(targetBox));
    source.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [start] }));
    target.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, changedTouches: [end] }));
  });
  await expect(slots.nth(1)).toHaveAttribute('data-player-name', name);
  await expect(page.locator('.touch-drag-ghost')).toHaveCount(0);
  await page.locator('#team-manager-cancel').click();
  expect(await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot().court)).toEqual(before.court);
  expect(errors).toEqual([]);
});

test('registro sotto il campo mantiene altezza e ridimensionamento verticale', async ({ page }) => {
  const errors = await openApp(page);
  await page.locator('#btn-load-match').click();
  const widget = page.locator('[data-scout-widget="events"]');
  const handle = widget.locator('.scout-widget-handle');
  await handle.focus();
  await handle.press('ArrowLeft');
  await handle.press('ArrowDown');
  await handle.press('ArrowDown');
  await expect(page.locator('[data-scout-widget-zone="center-bottom"] > [data-scout-widget="events"]')).toHaveCount(1);
  const log = page.locator('#events-log');
  expect(await log.evaluate(el => ({ height: el.getBoundingClientRect().height, resize: getComputedStyle(el).resize }))).toEqual({ height: 220, resize: 'vertical' });
  await log.evaluate(el => { el.style.height = '340px'; });
  expect(await log.evaluate(el => el.getBoundingClientRect().height)).toBe(340);
  expect(errors).toEqual([]);
});

test('widget React: tastiera conserva nodi, focus e ordine dopo il reload', async ({ page }) => {
  const errors = await openApp(page);
  await page.locator('#btn-load-match').click();
  await page.locator('#btn-end-match').click();
  const widget = page.locator('[data-scout-widget="dvw"]');
  const handle = widget.locator('.scout-widget-handle');
  await page.evaluate(() => {
    window.__widgetNode = document.querySelector('[data-scout-widget="dvw"]');
    window.__widgetInput = window.__widgetNode.querySelector('input');
    window.__videoNode = document.querySelector('#analysis-video-scout');
  });
  await handle.focus();
  await handle.press('ArrowLeft');
  await expect(page.locator('[data-scout-widget-zone="center-top"] > [data-scout-widget="dvw"]')).toHaveCount(1);
  await expect(handle).toBeFocused();
  await handle.press('ArrowDown');
  await expect(page.locator('[data-scout-widget-zone="center-court"] > [data-scout-widget="dvw"]')).toHaveCount(1);
  expect(await page.evaluate(() => window.__widgetNode === document.querySelector('[data-scout-widget="dvw"]')
    && window.__widgetInput === window.__widgetNode.querySelector('input')
    && window.__videoNode === document.querySelector('#analysis-video-scout'))).toBe(true);
  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.appReady === 'true');
  await expect(page.locator('[data-scout-widget-zone="center-court"] > [data-scout-widget="dvw"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('widget React: trascinamento annullato e confermato conserva i pannelli', async ({ page }) => {
  const errors = await openApp(page);
  await page.locator('#btn-load-match').click();
  await page.locator('#btn-end-match').click();
  const handle = page.locator('[data-scout-widget="dvw"] .scout-widget-handle');
  const previous = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot().uiScoutWidgetLayout);
  await handle.hover({ timeout: 10000 });
  const box = await handle.boundingBox();
  await page.mouse.down();
  await page.mouse.move(box.x - 60, box.y + 30, { steps: 5 });
  await expect(page.locator('.scout-widget-drag-ghost')).toHaveCount(1);
  await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1 })));
  await page.mouse.up();
  await expect(page.locator('.scout-widget-drag-ghost')).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveClass(/scout-widget-dragging/);
  expect(await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot().uiScoutWidgetLayout)).toEqual(previous);
  await handle.hover({ timeout: 10000 });
  const origin = await handle.boundingBox();
  await page.evaluate(() => { window.__draggedWidget = document.querySelector('[data-scout-widget="dvw"]'); });
  await page.mouse.down();
  await page.mouse.move(origin.x - 40, origin.y + 30, { steps: 5 });
  await expect(page.locator('.scout-widget-drag-ghost')).toHaveCount(1);
  const target = await page.locator('[data-scout-widget-zone="center-top"]').boundingBox();
  await page.mouse.move(target.x + 20, target.y + 20, { steps: 5 });
  await page.mouse.up();
  await expect(page.locator('[data-scout-widget-zone="center-top"] > [data-scout-widget="dvw"]')).toHaveCount(1);
  await expect(page.locator('.scout-widget-drag-ghost')).toHaveCount(0);
  expect(await page.evaluate(() => window.__draggedWidget === document.querySelector('[data-scout-widget="dvw"]'))).toBe(true);
  expect(errors).toEqual([]);
});

test("dialogo fondamentali React: tipi di battuta e attacco riusano i comandi del campo", async ({page}) => {
  test.setTimeout(30000);
  const errors = await openApp(page);
  const demo = JSON.parse(readFileSync('match_demo.json', 'utf8'));
  const match = demo.state || demo;
  Object.assign(match, {
    events: [], currentSet: 1, setResults: {}, scoreOverrides: {}, matchFinished: false,
    matchEndSetSnapshot: null, matchEndSetRecorded: null, predictiveSkillFlow: false,
    autoRotate: false, autoRolePositioning: false, isServing: true, useOpponentTeam: false,
    skillFlowOverride: null, opponentSkillFlowOverride: null, pendingServe: null,
    serveTrajectoryEnabled: false, attackTrajectoryEnabled: false, setTypePromptEnabled: true,
  });
  const player = await page.evaluate(async snapshot => {
    const app = window.VolleyEye.app;
    await app.invoke('applyImportedMatch', snapshot, {silent: true});
    await app.invoke('saveState', {persistLocal: true});
    await app.invoke('enterSelectedMatch');
    const state = app.getMatchSnapshot();
    const name = state.court[0].main;
    return {name, index: state.players.indexOf(name)};
  }, match);
  expect(player.index).toBeGreaterThanOrEqual(0);
  const modal = page.locator('#skill-modal');
  await page.evaluate(info => window.VolleyEye.app.invoke('openSkillCodesModal', info.index, info.name, 'serve', 'our'), player);
  await modal.getByRole('button', {name: 'Float (F)', exact: true}).click();
  await modal.locator('.event-btn[data-skill-id="serve"][data-code="="]').click();
  await expect(modal).toBeHidden();
  await page.evaluate(info => window.VolleyEye.app.invoke('openSkillCodesModal', info.index, info.name, 'attack', 'our'), player);
  await modal.locator('.modal-skill-codes .event-btn').first().click();
  await modal.locator('.event-btn[data-skill-id="attack"][data-code="+"]').click();
  await expect(modal).toBeHidden();
  const after = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(after.events).toHaveLength(2);
  expect(after.events[0]).toMatchObject({skillId: 'serve', serveType: 'F'});
  expect(after.events[1].skillId).toBe('attack');
  expect(after.events[1].setType).toBeTruthy();
  expect(errors).toEqual([]);
});

test('filtri React: comandi di traiettorie, lato campo e selettori video', async ({ page }) => {
  test.setTimeout(30000);
  const errors = await openApp(page);
  await page.locator('#btn-load-match').click();
  await page.evaluate(() => window.VolleyEye.app.invoke('setActiveTab', 'aggregated'));
  await page.locator('[data-agg-tab-target="trajectory"]').click();
  const previous = page.locator('#traj-filter-prev');
  await previous.selectOption('receive-positive');
  const attackSide = page.locator('#traj-court-side');
  const attackValue = await attackSide.locator('input:checked').getAttribute('value') === 'far' ? 'near' : 'far';
  await attackSide.locator(`input[value="${attackValue}"]`).check();
  await expect(previous).toHaveValue('receive-positive');
  await page.locator('[data-agg-tab-target="serve"]').click();
  const serveSide = page.locator('#serve-traj-court-side');
  const serveValue = await serveSide.locator('input:checked').getAttribute('value') === 'far' ? 'near' : 'far';
  await serveSide.locator(`input[value="${serveValue}"]`).check();
  await page.locator('[data-agg-tab-target="trajectory"]').click();
  await expect(attackSide.locator(`input[value="${attackValue}"]`)).toBeChecked();
  await expect(previous).toHaveValue('receive-positive');
  await page.locator('[data-agg-tab-target="serve"]').click();
  await expect(serveSide.locator(`input[value="${serveValue}"]`)).toBeChecked();
  await page.evaluate(() => window.VolleyEye.app.invoke('setActiveTab', 'video'));
  await expect(page.locator('#video-filter-players .filter-scope-group')).toHaveCount(2);
  const player = page.locator('#video-filter-players input').first();
  await player.check();
  await page.locator('#video-filter-prev').selectOption('receive-positive');
  await page.locator('#video-filter-skills input[value="serve"]').check();
  await expect(player).toBeChecked();
  await expect(page.locator('#video-filter-prev')).toHaveValue('receive-positive');
  await page.locator('#video-filter-reset').click();
  await expect(player).not.toBeChecked();
  await expect(page.locator('#video-filter-prev')).toHaveValue('any');
  expect(errors).toEqual([]);
});

test('archivio giocatrici React: foto da gesto nativo, annullamento e rimozione', async ({ page }) => {
  test.setTimeout(30000);
  const errors = await openApp(page);
  await page.evaluate(() => window.VolleyEye.app.invoke('openPlayersDbModal'));
  const empty = page.locator('#players-db-body .players-db-photo-preview.empty').first();
  const id = await empty.locator('xpath=ancestor::tr').getAttribute('data-player-id');
  const preview = page.locator(`#players-db-body tr[data-player-id="${id}"] .players-db-photo-preview`);
  for (const accept of [false, true]) {
    const chooser = page.waitForEvent('filechooser');
    await preview.click();
    await (await chooser).setFiles(new URL('../../icons/icon-192.png', import.meta.url).pathname);
    await expect(page.locator('#player-photo-modal')).toBeVisible();
    await page.locator(accept ? '#player-photo-save' : '#player-photo-cancel').click();
    await expect(page.locator('#player-photo-modal')).toBeHidden();
    if (accept) await expect(preview).not.toHaveClass(/empty/);
    else await expect(preview).toHaveClass(/empty/);
  }
  await preview.focus();
  await preview.press('Enter');
  await expect(page.locator('#player-photo-modal')).toBeVisible();
  await page.locator('#player-photo-remove').click();
  await expect(page.locator('#player-photo-modal')).toBeHidden();
  await expect(preview).toHaveClass(/empty/);
  await page.locator('#players-db-close').click();
  await page.evaluate(() => window.VolleyEye.app.invoke('openPlayersDbModal'));
  await expect(preview).toHaveClass(/empty/);
  expect(errors).toEqual([]);
});

test('integrazione main: nome in digitazione aggiorna panchina e formazione conservando input e focus', async ({ page }) => {
  test.setTimeout(45000);
  const errors = await openApp(page);
  await page.evaluate(() => window.VolleyEye.app.invoke('openNewTeamManager'));
  await page.locator('#team-manager-add').click();
  const playerId = await page.locator('.team-manager-row').first().getAttribute('data-player-id');
  const row = page.locator(`.team-manager-row[data-player-id="${playerId}"]`);
  const last = row.getByPlaceholder('Cognome');
  const first = row.getByPlaceholder('Nome', { exact: true });
  await last.fill('Rossi');
  await first.fill('Anna');
  await expect(first).toBeFocused();
  await expect(page.locator('#default-lineup-bench [data-player-name="Rossi Anna"]')).toHaveCount(1);
  await page.evaluate(() => { window.__nameInput = document.querySelector('.team-manager-row input[placeholder="Nome"]'); });
  await page.locator('#default-lineup-bench [data-player-name="Rossi Anna"]').click();
  await first.fill('Ada');
  await expect(first).toBeFocused();
  await expect(page.locator('#default-lineup-grid [data-player-name="Rossi Ada"]')).toHaveCount(1);
  expect(await first.evaluate(input => input === window.__nameInput)).toBe(true);
  await last.fill('Verdi');
  await expect(page.locator('#default-lineup-grid [data-player-name="Verdi Ada"]')).toHaveCount(1);
  const number = row.locator('input[inputmode="numeric"]');
  await number.fill('a1');
  await expect(number).toHaveValue('1');
  await number.fill('123');
  await expect(number).toHaveValue('12');
  await first.focus();
  await number.click();
  expect(await number.evaluate(input => [input.selectionStart, input.selectionEnd])).toEqual([0, 2]);
  expect(errors).toEqual([]);
});

test('integrazione main: download clip originale e fotogramma JPEG dalla UI React', async ({ page }) => {
  test.setTimeout(45000);
  const errors = await openApp(page);
  page.removeAllListeners('dialog');
  page.on('dialog', dialog => dialog.accept(dialog.defaultValue()));
  const demo = JSON.parse(readFileSync('match_demo.json', 'utf8'));
  const match = demo.state || demo;
  match.events = match.events.filter(event => event.skillId).slice(0, 2).map((event, index) => ({
    ...event, eventId: index + 1, videoTime: index ? 4.4 : 0.7, durationMs: index ? 700 : 400,
  }));
  match.video = { offsetSeconds: 0, fileName: '', youtubeId: '', youtubeUrl: '', lastPlaybackSeconds: 0 };
  match.videoPlayByPlay = false;
  await page.evaluate(async match => {
    const app = window.VolleyEye.app;
    await app.invoke('enterSelectedMatch');
    await app.invoke('applyImportedMatch', match, { silent: true });
    await app.invoke('setActiveTab', 'video');
  }, match);
  await page.locator('#video-file-input').setInputFiles('tests/fixtures/clip-source.mp4');
  await expect.poll(() => page.locator('#analysis-video').evaluate(video => video.readyState)).toBeGreaterThanOrEqual(2);
  for (const checkbox of await page.locator('#video-skills-container tbody input[type=checkbox]').all()) await checkbox.check();
  const clipPromise = page.waitForEvent('download', { timeout: 15000 });
  await page.locator('#btn-download-video-clip').click();
  const clip = await clipPromise;
  expect(clip.suggestedFilename()).toBe('clip-source.mp4');
  const bytes = readFileSync(await clip.path());
  const { Input, ALL_FORMATS, BlobSource } = await import('../../js/vendor/mediabunny-1.62.1.min.mjs');
  const input = new Input({ source: new BlobSource(new Blob([bytes])), formats: ALL_FORMATS });
  try {
    expect(await input.getPrimaryAudioTrack()).toBe(null);
    expect(await input.computeDuration()).toBeCloseTo(4, 2);
  } finally { input.dispose(); }
  await expect(page.locator('#btn-download-video-clip')).toBeEnabled();
  await expect(page.locator('#btn-download-video-clip')).toHaveText('Scarica taglio');
  await page.locator('#analysis-video').evaluate(video => { video.pause(); video.currentTime = 1; });
  await expect.poll(() => page.locator('#analysis-video').evaluate(video => video.seeking)).toBe(false);
  const framePromise = page.waitForEvent('download', { timeout: 15000 });
  await page.locator('#btn-save-video-frame').click();
  const frame = await framePromise;
  expect(frame.suggestedFilename()).toMatch(/_fotogramma_1-000s\.jpg$/);
  expect([...readFileSync(await frame.path()).subarray(0, 3)]).toEqual([255, 216, 255]);
  expect(errors).toEqual([]);
});

test('integrazione main: pannello avversaria singola, difesa dopo muro e annulla persistente', async ({ page }) => {
  test.setTimeout(45000);
  const errors = await openApp(page);
  const demo = JSON.parse(readFileSync('match_demo.json', 'utf8'));
  const match = demo.state || demo;
  match.useOpponentTeam = false;
  match.events = [];
  match.currentSet = 1;
  match.matchFinished = false;
  match.setStarts = { 1: match.setStarts?.[1] || { our: { court: match.court, rotation: match.rotation }, isServing: true, swapCourt: false } };
  match.setResults = {};
  match.scoreOverrides = {};
  match.isServing = true;
  match.pendingServe = null;
  await page.evaluate(async match => {
    const app = window.VolleyEye.app;
    await app.invoke('enterSelectedMatch');
    await app.invoke('applyImportedMatch', match, { silent: true });
    await app.invoke('setActiveTab', 'scout');
  }, match);
  await expect(page.locator('#single-team-opponent-panel')).toBeVisible();
  await expect(page.locator('[data-team-panel="opponent"]')).toBeHidden();
  await expect(page.locator('#single-team-opponent-panel #rotation-select-opp')).toHaveCount(1);
  await page.locator('#evaluate-defense-after-block').check();
  await page.locator('#btn-score-opp-point-single').click();
  await page.evaluate(() => window.VolleyEye.app.invoke('recordTimeoutEvent'));
  let snapshot = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(snapshot.events).toHaveLength(2);
  expect(snapshot.events[1].undoState.version).toBe(1);
  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.appReady === 'true');
  await expect(page.locator('#evaluate-defense-after-block')).toBeChecked();
  await page.locator('#btn-undo').click();
  snapshot = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(snapshot.events).toHaveLength(1);
  expect(snapshot.events[0].value).toBe(1);
  await page.locator('#btn-undo').click();
  expect((await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot())).events).toHaveLength(0);
  expect(errors).toEqual([]);
});

test('integrazione main: export partita da navigazione desktop e mobile chiude il menu', async ({ page }) => {
  const errors = await openApp(page);
  await page.locator('#btn-load-match').click();
  let pending = page.waitForEvent('download');
  await page.locator('.tabs-nav [data-export-match]').click();
  let download = await pending;
  expect(JSON.parse(readFileSync(await download.path(), 'utf8')).state.events.length).toBeGreaterThan(0);
  await page.setViewportSize({ width: 390, height: 844 });
  const navigationButton = page.locator('#btn-open-navigation-mobile');
  await expect(navigationButton).toHaveAccessibleName('Navigazione');
  const bounds = await navigationButton.boundingBox();
  expect(bounds.width).toBe(36);
  expect(bounds.height).toBe(36);
  expect(bounds.x).toBeLessThan(20);
  for (const selector of ['#btn-open-navigation-mobile', '#btn-open-menu-mobile', '#btn-open-log-mobile']) {
    await expect(page.locator(selector)).toHaveClass(/mobile-toolbar-button/);
  }
  for (const theme of ['dark', 'light']) {
    await page.evaluate(theme => document.body.dataset.theme = theme, theme);
    const appearance = await page.evaluate(() => {
      const nav = document.querySelector('#btn-open-navigation-mobile');
      const settings = document.querySelector('#btn-open-menu-mobile');
      const log = document.querySelector('#btn-open-log-mobile');
      const properties = ['backgroundColor', 'color', 'border', 'borderRadius', 'boxShadow', 'padding', 'width', 'height', 'fontSize'];
      const style = element => Object.fromEntries(properties.map(key => [key, getComputedStyle(element)[key]]));
      const box = element => element.getBoundingClientRect();
      return {
        nav: style(nav), settings: style(settings),
        tag: nav.tagName,
        sameBar: nav.closest('.scout-mobile-bar') === settings.closest('.scout-mobile-bar') &&
          nav.closest('.scout-mobile-bar') === log.closest('.scout-mobile-bar'),
        centers: [settings, log].map(element => box(element).top + box(element).height / 2),
        navTop: box(nav).top,
        bottomGap: innerHeight - box(settings).bottom,
      };
    });
    expect(appearance.tag).toBe('BUTTON');
    expect(appearance.nav).toEqual(appearance.settings);
    expect(appearance.sameBar).toBe(true);
    expect(Math.max(...appearance.centers) - Math.min(...appearance.centers)).toBeLessThan(1);
    expect(appearance.bottomGap).toBeLessThan(20);
    expect(appearance.navTop).toBeLessThan(20);
  }
  await navigationButton.click();
  await expect(navigationButton).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#mobile-navigation')).toBeVisible();
  const button = page.locator('#mobile-navigation .mobile-match-export');
  expect(await button.evaluate(element => element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  pending = page.waitForEvent('download');
  await button.click();
  download = await pending;
  expect(JSON.parse(readFileSync(await download.path(), 'utf8')).state.events.length).toBeGreaterThan(0);
  await expect(navigationButton).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#mobile-navigation')).toBeHidden();
  expect(errors).toEqual([]);
});

test('popup responsive: campi e controlli restano visibili con poca altezza', async ({ page }) => {
  const errors = await openApp(page);
  await page.locator('#btn-load-match').click();
  const assertBounds = async (locator) => {
    await expect(locator).toBeVisible();
    await expect.poll(() => locator.evaluate(element => {
      const box = element.getBoundingClientRect();
      return {
        fits: box.left >= -1 && box.top >= -1 &&
          box.right <= innerWidth + 1 && box.bottom <= innerHeight + 1,
        element: element.className, box: box.toJSON(),
        viewport: { width: innerWidth, height: innerHeight },
      };
    })).toMatchObject({ fits: true });
  };
  for (const size of [
    { width: 1024, height: 600 },
    { width: 800, height: 400 },
    { width: 568, height: 320 },
    { width: 320, height: 568 },
  ]) {
    await page.setViewportSize(size);
    for (const mode of ['attack', 'serve-start', 'serve-end']) {
      await page.evaluate(mode => {
        window.VolleyEye.app.invoke('openAttackTrajectoryModal', { mode, forcePopup: true });
      }, mode);
      const modal = page.locator('#attack-trajectory-modal');
      await assertBounds(modal.locator('[data-modal-content]'));
      await assertBounds(modal.locator('.attack-trajectory-stage'));
      await assertBounds(modal.locator('.attack-trajectory-actions'));
      const canvas = modal.locator('canvas');
      await expect.poll(() => canvas.evaluate(el =>
        Math.abs(el.width - el.getBoundingClientRect().width) < 1 &&
        Math.abs(el.height - el.getBoundingClientRect().height) < 1
      )).toBe(true);
      expect((await canvas.boundingBox()).height).toBeGreaterThan(40);
      await modal.locator('#attack-trajectory-close-btn').click();
      await expect(modal).toBeHidden();
    }
    // Lineup dialogs normally use the embedded court on desktop.
    await page.evaluate(() => window.VolleyEye.app.invoke('changeReactSetting', 'forceMobileLayout', true));
    for (const [open, close, selector] of [
      ['openSettingsModal', 'closeSettingsModal', '#settings-modal'],
      ['openMobileLineupModal', 'closeLineupModal', '#lineup-modal'],
      ['openTeamManagerModal', 'closeTeamManagerModal', '#team-manager-modal'],
    ]) {
      await page.evaluate(command => window.VolleyEye.app.invoke(command, 'our'), open);
      await assertBounds(page.locator(selector).locator('[data-modal-content]'));
      await page.evaluate(command => window.VolleyEye.app.invoke(command), close);
      await expect(page.locator(selector)).toBeHidden();
    }
    await page.evaluate(() => window.VolleyEye.app.invoke('changeReactSetting', 'forceMobileLayout', false));
  }
  expect(errors).toEqual([]);
});

test("annotazioni separate tra eventi e revisione video anche su mobile", async ({ page }) => {
  const errors = await openApp(page);
  const demo = JSON.parse(readFileSync("match_demo.json", "utf8"));
  const snapshot = demo.state || demo;
  snapshot.events = snapshot.events.slice(0, 4).map((event, index) => ({ ...event, eventId: index + 1, set: 1 }));
  snapshot.notes = [];
  snapshot.currentSet = 1;
  snapshot.matchFinished = false;
  snapshot.setResults = {};
  snapshot.setStarts = {};
  await page.evaluate(async state => {
    const app = window.VolleyEye.app;
    await app.invoke("applyImportedMatch", state, { silent: true });
    await app.invoke("saveState", { persistLocal: true });
    await app.invoke("enterSelectedMatch");
  }, snapshot);
  await expect(page.locator("#events-log tr[data-event-key]")).toHaveCount(4);
  const addNote = page.locator(".court-net-divider #btn-add-match-note");
  await expect(addNote).toHaveCSS("background-color", "rgb(37, 99, 235)");
  await addNote.click();
  const noteDialog = page.getByRole("dialog", { name: "Aggiungi nota", exact: true });
  await expect(noteDialog).toBeVisible();
  await expect(page.locator("#match-note-text")).toBeFocused();
  await noteDialog.getByRole("button", { name: "Annulla", exact: true }).click();
  await expect(noteDialog).not.toBeVisible();
  await addNote.click();
  await page.keyboard.press("Escape");
  await expect(noteDialog).not.toBeVisible();
  await addNote.click();
  await page.locator("#match-note-text").fill("Rivedere il tocco a muro");
  await noteDialog.getByRole("button", { name: "Salva nota", exact: true }).click();
  await expect(noteDialog).not.toBeVisible();
  const marker = page.locator("#events-log .match-note-marker");
  await expect(marker).toContainText("Rivedere il tocco a muro");
  await expect(page.locator("#events-log article,#events-log input[type=checkbox]:checked")).toHaveCount(0);
  await marker.click();
  const singleNote = page.getByRole("dialog", { name: "Annotazione", exact: true });
  await expect(singleNote).toContainText("Dopo evento 4");
  await singleNote.getByRole("button", { name: "Modifica", exact: true }).click();
  await singleNote.getByRole("textbox", { name: "Testo della nota" }).fill("Nota corretta dal registro");
  await singleNote.getByRole("button", { name: "Salva modifica" }).click();
  await expect(marker).toContainText("Nota corretta dal registro");
  await singleNote.getByRole("button", { name: "Chiudi annotazioni" }).click();
  await page.evaluate(() => window.VolleyEye.app.invoke("recordTimeoutEvent"));
  await expect(page.locator("#events-log tbody > tr")).toHaveCount(6);
  const order = await page.locator("#events-log tbody > tr").evaluateAll(rows => rows.map(row => row.dataset.eventKey || "note"));
  expect(order).toEqual(["1", "2", "3", "4", "note", "5"]);
  const saved = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(saved.notes).toHaveLength(1);
  expect(saved.events).toHaveLength(5);
  expect(saved.events.every(event => !("text" in event) && !("resolved" in event))).toBe(true);
  await page.evaluate(() => window.VolleyEye.app.invoke("setActiveTab", "video"));
  const desktopNotes = page.locator(".video-analysis__actions .video-notes-button");
  await expect(desktopNotes).toBeVisible();
  await desktopNotes.click();
  await expect(page.getByRole("dialog", { name: "Annotazioni partita", exact: true })).toContainText("Nota corretta dal registro");
  const desktopReview = page.getByRole("dialog", { name: "Annotazioni partita", exact: true });
  await desktopReview.getByRole("button", { name: "Modifica", exact: true }).click();
  await desktopReview.getByRole("textbox", { name: "Testo della nota" }).fill("Nota corretta dal video");
  await desktopReview.getByRole("button", { name: "Salva modifica" }).click();
  await expect(desktopReview).toContainText("Nota corretta dal video");
  await page.getByRole("dialog", { name: "Annotazioni partita", exact: true }).getByRole("button", { name: "Chiudi annotazioni" }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.VolleyEye.app.invoke("closeVideoMobileSourceModal"));
  const notesButton = page.getByRole("button", { name: "Annotazioni: 1 da risolvere su 1", exact: true }).filter({ visible: true });
  await expect(notesButton).toBeVisible();
  await notesButton.click();
  const review = page.getByRole("dialog", { name: "Annotazioni partita", exact: true });
  await expect(review).toBeVisible();
  await expect(review).toContainText("Note da risolvere: 1");
  await review.getByRole("checkbox", { name: "Risolta", exact: true }).check();
  await expect(review).toContainText("Tutte le note sono risolte");
  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.appReady === "true");
  await page.evaluate(() => window.VolleyEye.app.invoke("closeVideoMobileSourceModal"));
  await page.getByRole("button", { name: "Annotazioni: 0 da risolvere su 1", exact: true }).filter({ visible: true }).click();
  await expect(review).toContainText("Tutte le note sono risolte");
  await expect(review).toContainText("Nota corretta dal video");
  await review.getByRole("button", { name: "Elimina nota" }).click();
  await expect(review).toContainText("Nessuna annotazione per questa partita.");
  await review.getByRole("button", { name: "Chiudi annotazioni" }).click();
  await page.evaluate(() => window.VolleyEye.app.invoke("setActiveTab", "scout"));
  await addNote.click();
  await expect(noteDialog).toBeVisible();
  await page.locator("#match-note-text").fill("Nota da telefono");
  await noteDialog.getByRole("button", { name: "Salva nota", exact: true }).click();
  await expect(noteDialog).not.toBeVisible();
  expect(await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot().notes[0].text)).toBe("Nota da telefono");
  expect(errors).toEqual([]);
});


test('footer mobile: nascosto dentro una partita anche con Modalità mobile test', async ({ page }) => {
  const errors = await openApp(page);
  const footer = page.locator('.app-footer');
  await expect(footer).toBeVisible();
  await page.locator('#btn-load-match').click();
  await expect(footer).toBeVisible();
  for (const tab of ['scout', 'aggregated', 'video', 'info']) {
    await page.evaluate(tab => window.VolleyEye.app.invoke('setActiveTab', tab), tab);
    await footer.scrollIntoViewIfNeeded();
    await expect(footer).toBeInViewport();
  }
  await page.evaluate(() => window.VolleyEye.app.invoke('setActiveTab', 'scout'));
  await page.evaluate(async () => {
    const app = window.VolleyEye.app;
    const snapshot = app.getMatchSnapshot();
    snapshot.matchFinished = false;
    await app.invoke('applyImportedMatch', snapshot, { silent: true });
  });
  // Activate the actual setting, rather than adding its CSS class by hand.
  await page.locator('#force-mobile-toggle').check({ timeout: 10000 });
  await expect(page.locator('body')).toHaveClass(/force-mobile/);
  await expect(footer).toBeHidden();
  await page.locator('#btn-open-menu-mobile').click({ timeout: 10000 });
  await page.locator('#force-mobile-toggle').uncheck({ timeout: 10000 });
  await expect(footer).toBeVisible();
  await page.locator('[data-close-drawer="menu"]').evaluate(button => button.click());
  for (const size of [{ width: 390, height: 844 }, { width: 568, height: 320 }]) {
    await page.setViewportSize(size);
    for (const tab of ['scout', 'aggregated', 'video', 'info']) {
      await page.evaluate(tab => window.VolleyEye.app.invoke('setActiveTab', tab), tab);
      await expect(footer).toBeHidden();
      await expect(page.locator('#btn-open-navigation-mobile')).toBeVisible();
    }
  }
  await page.evaluate(() => window.VolleyEye.app.invoke('exitCurrentMatch'));
  await expect(footer).toBeVisible();
  expect(errors).toEqual([]);
});

test('doppia squadra: punto ed errore si attribuiscono alle giocatrici di entrambi i campi', async ({ page }) => {
  const errors = await openApp(page);
  const match = JSON.parse(readFileSync('match_demo.json', 'utf8')).state;
  Object.assign(match, { events: [], currentSet: 1, setResults: {}, scoreOverrides: {},
    matchFinished: false, matchEndSetSnapshot: null, matchEndSetRecorded: null,
    predictiveSkillFlow: false, autoRotate: false, useOpponentTeam: true });
  await page.evaluate(async snapshot => {
    const app = window.VolleyEye.app;
    await app.invoke('applyImportedMatch', snapshot, { silent: true });
    await app.invoke('saveState', { persistLocal: true });
    await app.invoke('enterSelectedMatch');
  }, match);
  for (const [scope, buttonPrefix, container] of [
    ['our', 'team', '#players-container'], ['opponent', 'opp', '#opponent-players-container'],
  ]) {
    const name = await page.locator(`${container} .court-card:not(.empty)`).first().getAttribute('data-player-name');
    const card = page.locator(`${container} .court-card[data-player-name=${JSON.stringify(name)}]`);
    await page.locator(`#btn-score-${buttonPrefix}-point`).click();
    await card.locator('.error-pick-row button').click();
    await page.locator(`#btn-score-${buttonPrefix}-error`).click();
    await card.locator('.error-pick-row button').click();
    await page.locator('#error-modal [data-error-type="Double"]').click();
    const events = (await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot())).events;
    expect(events.slice(-2).map(event => [event.team, event.code, event.playerName, event.errorType || null]))
      .toEqual([[scope, 'for', name, null], [scope, 'error', name, 'Double']]);
  }
  expect(errors).toEqual([]);
});

test('doppia squadra: attacco slash richiede il muro della squadra opposta', async ({ page }) => {
  const errors = await openApp(page);
  const match = JSON.parse(readFileSync('match_demo.json', 'utf8')).state;
  Object.assign(match, { events: [], currentSet: 1, setResults: {}, scoreOverrides: {},
    matchFinished: false, matchEndSetSnapshot: null, matchEndSetRecorded: null,
    predictiveSkillFlow: true, autoRotate: false, useOpponentTeam: true,
    attackTrajectoryEnabled: false, opponentAttackTrajectoryEnabled: false,
    setTypePromptEnabled: false, opponentSetTypePromptEnabled: false,
    opponentSkillConfig: { ...(match.opponentSkillConfig || {}), block: true },
    metricsConfig: { ...match.metricsConfig, block: { ...match.metricsConfig?.block, enabled: true } },
    pendingServe: null, skillFlowOverride: null, opponentSkillFlowOverride: null });
  await page.evaluate(async snapshot => {
    const app = window.VolleyEye.app;
    await app.invoke('applyImportedMatch', snapshot, { silent: true });
    await app.invoke('saveState', { persistLocal: true });
    await app.invoke('enterSelectedMatch');
  }, match);
  for (const [scope, attacking, defending] of [
    ['opponent', '#opponent-players-container', '#players-container'],
    ['our', '#players-container', '#opponent-players-container'],
  ]) {
    await page.evaluate(scope => window.VolleyEye.app.invoke('forceNextSkill', 'attack', scope), scope);
    const attacker = page.locator(`${attacking} .court-card:not(.empty)`).first();
    const attackName = await attacker.getAttribute('data-player-name');
    const active = page.locator(`${attacking} .court-card[data-player-name=${JSON.stringify(attackName)}]`);
    await active.locator('.attack-select-grid button').first().click();
    await active.locator('.event-btn[data-skill-id="attack"][data-code="/"]').click();
    await expect(page.locator(`${defending} .court-card .event-btn[data-skill-id="block"]`).first()).toBeVisible({ timeout: 5000 });
    await page.locator(`${defending} .court-card .event-btn[data-skill-id="block"][data-code="#"]`).first().click();
    const events = (await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot())).events;
    expect(events.at(-2)).toMatchObject({ team: scope, skillId: 'attack', derivedFromBlock: true });
    expect(events.at(-1)).toMatchObject({ team: scope === 'our' ? 'opponent' : 'our', skillId: 'block', code: '#' });
  }
  expect(errors).toEqual([]);
});

test('attacco slash avversario attende il muro nostro anche senza flusso automatico', async ({ page }) => {
  const errors = await openApp(page);
  const match = JSON.parse(readFileSync('match_demo.json', 'utf8')).state;
  Object.assign(match, { events: [], currentSet: 1, setResults: {}, scoreOverrides: {},
    matchFinished: false, matchEndSetSnapshot: null, matchEndSetRecorded: null,
    predictiveSkillFlow: false, autoRotate: false, useOpponentTeam: true,
    attackTrajectoryEnabled: false, opponentAttackTrajectoryEnabled: false,
    setTypePromptEnabled: false, opponentSetTypePromptEnabled: false,
    metricsConfig: { ...match.metricsConfig, block: { ...match.metricsConfig?.block, enabled: true } },
    pendingServe: null, skillFlowOverride: null, opponentSkillFlowOverride: null });
  await page.evaluate(async snapshot => {
    const app = window.VolleyEye.app;
    await app.invoke('applyImportedMatch', snapshot, { silent: true });
    await app.invoke('saveState', { persistLocal: true });
    await app.invoke('enterSelectedMatch');
  }, match);
  const attacker = page.locator('#opponent-players-container .court-card:not(.empty)').first();
  const name = await attacker.getAttribute('data-player-name');
  await attacker.locator('.skill-picker-btn.skill-attack').click();
  const active = page.locator(`#opponent-players-container .court-card[data-player-name=${JSON.stringify(name)}]`);
  await active.locator('.attack-select-grid button').first().click();
  await active.locator('.event-btn[data-skill-id="attack"][data-code="/"]').click();
  let snapshot = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(snapshot.events.at(-1)).toMatchObject({ team: 'opponent', skillId: 'attack', pendingBlockEval: true });
  await expect(page.locator('#players-container .event-btn[data-skill-id="block"][data-code="#"]').first()).toBeVisible({ timeout: 5000 });
  await page.locator('#players-container .event-btn[data-skill-id="block"][data-code="#"]').first().click();
  snapshot = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(snapshot.events.at(-2)).toMatchObject({ team: 'opponent', skillId: 'attack', derivedFromBlock: true });
  expect(snapshot.events.at(-1)).toMatchObject({ team: 'our', skillId: 'block', code: '#' });
  expect(snapshot.predictiveSkillFlow).toBe(false);
  expect(errors).toEqual([]);
});

test('scout live: le analisi differite mostrano subito le skill registrate', async ({ page }) => {
  const errors = await openApp(page);
  const match = JSON.parse(readFileSync('match_demo.json', 'utf8')).state;
  Object.assign(match, { events: [], currentSet: 1, setResults: {}, scoreOverrides: {},
    matchFinished: false, matchEndSetSnapshot: null, matchEndSetRecorded: null,
    predictiveSkillFlow: false, autoRotate: false, useOpponentTeam: true,
    skillFlowOverride: null, opponentSkillFlowOverride: null, pendingServe: null });
  await page.evaluate(async snapshot => {
    const app = window.VolleyEye.app;
    await app.invoke('applyImportedMatch', snapshot, { silent: true });
    await app.invoke('saveState', { persistLocal: true });
    await app.invoke('enterSelectedMatch');
  }, match);
  const card = page.locator('#players-container .court-card:not(.empty)').first();
  const name = await card.getAttribute('data-player-name');
  await page.evaluate(() => window.VolleyEye.app.invoke('setActiveTab', 'aggregated'));
  const playerRow = page.locator('#agg-table-body tr').filter({ hasText: name.split(' ')[0] }).first();
  await expect(playerRow).toBeVisible();
  const before = await playerRow.textContent();
  await page.evaluate(() => window.VolleyEye.app.invoke('setActiveTab', 'scout'));
  await card.locator('.skill-picker-btn.skill-pass').click();
  await page.locator('#players-container .court-card[data-player-name=' + JSON.stringify(name) + '] .event-btn[data-skill-id="pass"][data-code="+"]').click();
  await expect.poll(async () => (await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot())).events.length).toBe(1);
  await page.evaluate(() => window.VolleyEye.app.invoke('setActiveTab', 'aggregated'));
  await expect(playerRow).toBeVisible();
  await expect.poll(() => playerRow.textContent()).not.toBe(before);
  await page.evaluate(() => window.VolleyEye.app.invoke('setActiveTab', 'video'));
  await expect(page.locator('#video-skills-container tbody tr.event-row')).toHaveCount(1);
  await expect(page.locator('#video-skills-container tbody tr.event-row')).toContainText('Ricezione');
  expect(errors).toEqual([]);
});

test('scout live: traiettoria e valutazione di attacco restano registrabili', async ({ page }) => {
  const errors = await openApp(page);
  const match = JSON.parse(readFileSync('match_demo.json', 'utf8')).state;
  Object.assign(match, { events: [], currentSet: 1, setResults: {}, scoreOverrides: {},
    matchFinished: false, matchEndSetSnapshot: null, matchEndSetRecorded: null,
    predictiveSkillFlow: false, autoRotate: false, useOpponentTeam: true,
    skillFlowOverride: null, opponentSkillFlowOverride: null, pendingServe: null,
    attackTrajectoryEnabled: true, attackTrajectorySimplified: true, setTypePromptEnabled: false });
  await page.evaluate(async snapshot => {
    const app = window.VolleyEye.app;
    await app.invoke('applyImportedMatch', snapshot, { silent: true });
    await app.invoke('saveState', { persistLocal: true });
    await app.invoke('enterSelectedMatch');
  }, match);
  const card = page.locator('#players-container .court-card:not(.empty)').first();
  const name = await card.getAttribute('data-player-name');
  const selectedCard = page.locator('#players-container .court-card[data-player-name=' + JSON.stringify(name) + ']');
  await card.locator('.skill-picker-btn.skill-attack').click();
  await selectedCard.locator('.attack-select-grid button').first().click();
  const modal = page.locator('#attack-trajectory-modal');
  await expect(modal).toBeVisible();
  const canvas = page.locator('#attack-trajectory-canvas');
  await expect.poll(() => canvas.evaluate(el => el.width)).toBeGreaterThan(0);
  await canvas.click({ position: { x: 130, y: 70 } });
  await expect(modal).toBeHidden();
  // Il blocco evita il clic residuo del gesto touch sulla traiettoria.
  await page.waitForTimeout(400);
  await selectedCard.locator('.event-btn[data-skill-id="attack"][data-code="+"]').click();
  await expect.poll(async () => (await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot())).events.length).toBe(1);
  const event = (await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot())).events[0];
  expect(event.attackTrajectory?.start).toBeTruthy();
  expect(event.attackTrajectory?.end).toBeTruthy();
  expect(errors).toEqual([]);
});

test('scout live: i dati restano recuperabili con archivio ottimizzato', async ({ page }) => {
  const errors = await openApp(page);
  const match = JSON.parse(readFileSync('match_demo.json', 'utf8')).state;
  Object.assign(match, { events: [], currentSet: 1, setResults: {}, scoreOverrides: {},
    matchFinished: false, matchEndSetSnapshot: null, matchEndSetRecorded: null,
    predictiveSkillFlow: false, autoRotate: true, useOpponentTeam: true,
    skillFlowOverride: null, opponentSkillFlowOverride: null, pendingServe: null });
  await page.evaluate(async snapshot => {
    const app = window.VolleyEye.app;
    await app.invoke('applyImportedMatch', snapshot, { silent: true });
    await app.invoke('saveState', { persistLocal: true });
    await app.invoke('enterSelectedMatch');
    await app.invoke('optimizeReactArchiveSpace');
    await app.invoke('flushStorage');
  }, match);
  const card = page.locator('#players-container .court-card:not(.empty)').first();
  const name = await card.getAttribute('data-player-name');
  await card.locator('.skill-picker-btn.skill-pass').click();
  const selectedCard = page.locator('#players-container .court-card[data-player-name=' + JSON.stringify(name) + ']');
  await selectedCard.locator('.event-btn[data-skill-id="pass"][data-code="+"]').click();
  await expect.poll(async () => (await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot())).events.length).toBe(1);
  await selectedCard.locator('.skill-picker-btn.skill-pass').click();
  await selectedCard.locator('.event-btn[data-skill-id="pass"][data-code="-"]').click();
  await expect.poll(async () => (await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot())).events.length).toBe(2);
  await page.evaluate(() => window.VolleyEye.app.invoke('flushStorage'));
  const stored = await page.evaluate(async () => {
    const selected = window.VolleyEye.app.getMatchSnapshot().selectedMatch;
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('volleyScoutStateDb');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const read = key => new Promise((resolve, reject) => {
      const request = db.transaction('archive', 'readonly').objectStore('archive').get(key);
      request.onsuccess = () => resolve(JSON.parse(request.result));
      request.onerror = () => reject(request.error);
    });
    const keys = await new Promise((resolve, reject) => {
      const request = db.transaction('archive', 'readonly').objectStore('archive').getAllKeys();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const result = { session: await read('volleyScoutV1'), match: await read('Data/Matches/' + selected), keys };
    db.close();
    return result;
  });
  expect(stored.keys.filter(key => String(key).startsWith('__scoutJournal/')).length).toBe(2);
  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.appReady === 'true');
  const reopened = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(reopened.events).toHaveLength(2);
  expect(reopened.events[0].skillId).toBe('pass');
  expect(reopened.events[0].undoState).toBeTruthy();
  await page.evaluate(async () => {
    await window.VolleyEye.app.invoke('undoLastEvent');
    await window.VolleyEye.app.invoke('flushStorage');
  });
  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.appReady === 'true');
  const afterUndo = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(afterUndo.events).toHaveLength(1);
  expect(afterUndo.events[0].code).toBe('+');
  expect(errors).toEqual([]);
});

test('scout live: uscita dalla partita consolida le skill prima del ricaricamento', async ({ page }) => {
  const errors = await openApp(page);
  const match = JSON.parse(readFileSync('match_demo.json', 'utf8')).state;
  Object.assign(match, { events: [], currentSet: 1, setResults: {}, scoreOverrides: {},
    matchFinished: false, predictiveSkillFlow: false, autoRotate: true, useOpponentTeam: true,
    skillFlowOverride: null, opponentSkillFlowOverride: null, pendingServe: null });
  await page.evaluate(async snapshot => {
    const app = window.VolleyEye.app;
    await app.invoke('applyImportedMatch', snapshot, { silent: true });
    await app.invoke('saveState', { persistLocal: true });
    await app.invoke('enterSelectedMatch');
    await app.invoke('flushStorage');
  }, match);
  const card = page.locator('#players-container .court-card:not(.empty)').first();
  const name = await card.getAttribute('data-player-name');
  await card.locator('.skill-picker-btn.skill-pass').click();
  await page.locator('#players-container .court-card[data-player-name=' + JSON.stringify(name) + '] .event-btn[data-skill-id="pass"][data-code="+"]').click();
  await page.evaluate(async () => {
    await window.VolleyEye.app.invoke('exitCurrentMatch');
    await window.VolleyEye.app.invoke('flushStorage');
  });
  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.appReady === 'true');
  await page.evaluate(() => window.VolleyEye.app.invoke('enterSelectedMatch'));
  const reopened = await page.evaluate(() => window.VolleyEye.app.getMatchSnapshot());
  expect(reopened.events).toHaveLength(1);
  expect(reopened.events[0].code).toBe('+');
  expect(errors).toEqual([]);
});
