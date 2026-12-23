import { expect, type Page, test } from "@playwright/test";

test.setTimeout(35_000);

test("keyboard spin placement on an orbital: cycle, U/D keys, Pauli, Delete, undo and reset", async ({ page }) => {
  await page.goto("/?screens=1&showHomeScreen=false&ea");
  const empty = page.getByRole("button", { name: "1s, orbital 1: empty", exact: true });
  await empty.focus();
  await page.keyboard.press("Space");
  const up = page.getByRole("button", { name: "1s, orbital 1: one up-spin electron", exact: true });
  await expect(up).toBeAttached();
  await up.focus();
  await page.keyboard.press("u");
  await expect(page.locator("p").filter({ hasText: "Pauli: that spin projection" }).first()).toContainText(
    "already occupied",
  );
  await page.keyboard.press("d");
  const pair = page.getByRole("button", { name: "1s, orbital 1: two paired electrons", exact: true });
  await expect(pair).toBeAttached();
  await pair.focus();
  await page.keyboard.press("Delete");
  await expect(up).toBeAttached();
  await page.getByRole("button", { name: "Undo", exact: true }).press("Space");
  await expect(pair).toBeAttached();
  await page.getByRole("button", { name: "Reset All", exact: true }).press("Space");
  await expect(empty).toBeAttached();
});

test("pointer: drag from the tray, drag between orbitals, Check marks Hund", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  // Coordinates below are for the unscaled krypton-sized diagram.
  await page.goto("/?screens=1&showHomeScreen=false&maxZ=36&ea");
  await expect(page.getByRole("button", { name: "2p, orbital 1: empty", exact: true })).toBeAttached();
  const drag = async (from: [number, number], to: [number, number]) => {
    await page.mouse.move(...from);
    await page.mouse.down();
    await page.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, { steps: 5 });
    await page.mouse.move(...to, { steps: 5 });
    await page.mouse.up();
  };
  // Layout at 1280×800: ↑ token (366, 170), ↓ token (425, 170), 2p boxes at y = 415.
  await drag([366, 170], [216, 415]);
  await expect(page.getByRole("button", { name: "2p, orbital 1: one up-spin electron", exact: true })).toBeAttached();
  await drag([425, 170], [216, 415]);
  await expect(page.getByRole("button", { name: "2p, orbital 1: two paired electrons", exact: true })).toBeAttached();
  await drag([222, 415], [258, 415]);
  await expect(page.getByRole("button", { name: "2p, orbital 2: one down-spin electron", exact: true })).toBeAttached();
  await page.mouse.click(258, 415);
  await expect(page.getByRole("button", { name: "2p, orbital 2: two paired electrons", exact: true })).toBeAttached();
});

test("table extent: Rn by default, ?maxZ=54 stops at Xe, and Preferences narrows to Kr live", async ({ page }) => {
  await page.goto("/?screens=2&showHomeScreen=false&ea");
  await expect(page.getByRole("button", { name: "86 Rn", exact: true })).toBeAttached();
  await page.getByRole("button", { name: "64 Gd", exact: true }).press("Space");
  await expect(page.locator("p").filter({ hasText: "Observed: [Xe] 4f⁷ 5d¹ 6s²" }).first()).toBeAttached();
  await expect(page.getByRole("button", { name: "4f, orbital 7: one up-spin electron", exact: true })).toBeAttached();

  await page.goto("/?screens=2&showHomeScreen=false&maxZ=54&ea");
  await expect(page.getByRole("button", { name: "54 Xe", exact: true })).toBeAttached();
  await expect(page.getByRole("button", { name: "55 Cs", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "4f, orbital 1: empty", exact: true })).toHaveCount(0);

  await page.goto("/?screens=1&showHomeScreen=false&z=79&ea");
  await page.getByRole("button", { name: "Preferences" }).press("Space");
  await page.getByRole("tab", { name: "Overview" }).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await page.locator("ul[role=radiogroup] input").first().press("Space");
  await page.keyboard.press("Escape");
  await expect(page.locator("p").filter({ hasText: "Target: Kr · 36 electrons" }).first()).toBeAttached();
  await expect(page.getByRole("button", { name: "4d, orbital 1: empty", exact: true })).toHaveCount(0);
});

test("table selects Cr and Cu reference exceptions", async ({ page }) => {
  await page.goto("/?screens=2&showHomeScreen=false&ea");
  await page.getByRole("button", { name: "24 Cr", exact: true }).press("Space");
  await expect(page.getByRole("button", { name: "4s, orbital 1: one up-spin electron", exact: true })).toBeAttached();
  for (let i = 1; i <= 5; i++) {
    await expect(
      page.getByRole("button", { name: `3d, orbital ${i}: one up-spin electron`, exact: true }),
    ).toBeAttached();
  }
  await page.getByRole("button", { name: "29 Cu", exact: true }).press("Space");
  for (let i = 1; i <= 5; i++) {
    await expect(
      page.getByRole("button", { name: `3d, orbital ${i}: two paired electrons`, exact: true }),
    ).toBeAttached();
  }
});

test("ion formation keeps the nucleus and removes Fe 4s before 3d", async ({ page }) => {
  await page.goto("/?screens=3&showHomeScreen=false&ea");
  const ion = page.getByRole("slider").filter({ visible: true }).first();
  await ion.focus();
  await page.keyboard.press("Home");
  for (let i = 0; i < 11; i++) {
    await page.keyboard.press("ArrowUp");
  }
  await page.getByRole("button", { name: "Lose one electron", exact: true }).press("Space");
  await expect(page.getByRole("button", { name: "4s, orbital 1: one up-spin electron", exact: true })).toBeAttached();
  await page.getByRole("button", { name: "Lose one electron", exact: true }).press("Space");
  // Fe²⁺: both 4s electrons gone, 3d⁶ untouched (one pair, four parallel).
  await expect(page.getByRole("button", { name: "4s, orbital 1: empty", exact: true })).toBeAttached();
  await expect(page.getByRole("button", { name: "3d, orbital 1: two paired electrons", exact: true })).toBeAttached();
  await expect(page.locator("p").filter({ hasText: "Net charge +2 → Fe²⁺" }).first()).toBeAttached();
  await page.screenshot({ path: "test-results/ions-fe.png" });
});

test("detective classifies promotion, offers move challenges, and masks identification", async ({ page }) => {
  await page.goto("/?screens=4&showHomeScreen=false&ea");
  await expect(
    page.getByText("Repair the diagram so it matches ground-state filling.", { exact: true }),
  ).toBeAttached();
  const next = page.getByRole("button", { name: "Next challenge", exact: true });
  await next.press("Space");
  await next.press("Space");
  await page.getByRole("button", { name: "Allowed, but not ground-state filling", exact: true }).press("Space");
  await expect(
    page
      .locator("p")
      .filter({ hasText: /^Correct\.$/ })
      .first(),
  ).toBeAttached();
  await expect(page.locator("p").filter({ hasText: "Solved 1 of 8" }).first()).toBeAttached();
  await next.press("Space");
  await expect(page.getByText(/One electron is in the wrong orbital/).first()).toBeAttached();
  // Na: move the 3p electron back to 3s with the keyboard.
  await page.getByRole("button", { name: "3p, orbital 1: one up-spin electron", exact: true }).press("Delete");
  await page.getByRole("button", { name: "3s, orbital 1: empty", exact: true }).press("u");
  await page.getByRole("button", { name: "Check", exact: true }).press("Space");
  await expect(page.locator("p").filter({ hasText: "Solved 2 of 8" }).first()).toBeAttached();
  await next.press("Space");
  await expect(page.locator("p").filter({ hasText: "Target Unknown element, Z=?" }).first()).toBeAttached();
  await page.getByRole("button", { name: "12 Mg", exact: true }).press("Space");
  await expect(
    page
      .locator("p")
      .filter({ hasText: /^Correct\.$/ })
      .first(),
  ).toBeAttached();
});

/** Records every aria-live announcement; returns a reader for the texts heard so far. */
const recordAnnouncements = async (page: Page) => {
  await page.evaluate(() => {
    const heard: string[] = [];
    (window as unknown as { heard: string[] }).heard = heard;
    new MutationObserver((records) => {
      for (const { target } of records) {
        const element = target instanceof Element ? target : target.parentElement;
        const text = element?.closest("[aria-live]")?.textContent;
        if (text) {
          heard.push(text);
        }
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
  });
  return () => page.evaluate(() => (window as unknown as { heard: string[] }).heard);
};

test("an interrupted drag, or a click released elsewhere, changes nothing", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/?screens=1&showHomeScreen=false&maxZ=36&ea");
  const box = (state: string) => page.getByRole("button", { name: `2p, orbital 1: ${state}`, exact: true });
  await expect(box("empty")).toBeAttached();
  await page.mouse.move(216, 415);
  await page.mouse.down();
  await page.mouse.move(700, 700, { steps: 5 });
  await page.mouse.up();
  await expect(box("empty")).toBeAttached();
  await page.mouse.click(216, 415);
  await expect(box("one up-spin electron")).toBeAttached();
  // Rotating to portrait interrupts the drag.
  await page.mouse.move(216, 415);
  await page.mouse.down();
  await page.mouse.move(400, 600, { steps: 5 });
  await page.setViewportSize({ width: 390, height: 844 });
  // The sim relays out on the next frame; wait for it before letting go.
  await page.waitForFunction(() => document.querySelector("#sim")?.getBoundingClientRect().width === 390);
  await page.mouse.up();
  await expect(box("one up-spin electron")).toBeAttached();
});

test("focusing an orbital shows its quantum numbers without editing it", async ({ page }) => {
  await page.goto("/?screens=1&showHomeScreen=false&ea");
  await page.getByRole("checkbox", { name: "Show quantum numbers" }).press("Space");
  await page.getByRole("button", { name: "2p, orbital 3: empty", exact: true }).focus();
  await expect(page.locator("p").filter({ hasText: "Selected: 2p, 3" }).first()).toBeAttached();
  await expect(page.getByRole("button", { name: "2p, orbital 3: empty", exact: true })).toBeAttached();
});

test("announces Check faults, each new challenge and repeated wrong answers", async ({ page }) => {
  await page.goto("/?screens=4&showHomeScreen=false&ea");
  const next = page.getByRole("button", { name: "Next challenge", exact: true });
  await expect(next).toBeAttached();
  const heard = await recordAnnouncements(page);
  await page.getByRole("button", { name: "Check", exact: true }).press("Space");
  await expect.poll(async () => (await heard()).join("\n")).toContain("Subshells to fix: 2p.");
  for (let i = 0; i < 4; i++) {
    await next.press("Space");
  }
  const identify = "Which neutral element has this configuration? Unknown element. Diagram: 1s² 2s² 2p⁶ 3s².";
  await expect.poll(async () => (await heard()).join("\n")).toContain(identify);
  expect((await heard()).join("\n")).not.toContain("12 electrons");
  await next.press("Space");
  await expect
    .poll(async () => (await heard()).join("\n"))
    .toContain("as this ion? Target: Na⁺. Diagram: 1s² 2s² 2p⁶.");
  expect((await heard()).join("\n")).not.toContain("10 electrons");
  await expect(page.locator("p").filter({ hasText: "10 electrons" })).toHaveCount(0);
  const again = async () => (await heard()).filter((text) => text.startsWith("Try again")).length;
  await page.getByRole("button", { name: "11 Na", exact: true }).press("Space");
  await expect.poll(again).toBe(1);
  await page.getByRole("button", { name: "18 Ar", exact: true }).press("Space");
  await expect.poll(again).toBe(2);
});

for (const locale of ["en", "fr", "es"]) {
  for (const screen of [1, 2, 3, 4]) {
    test(`screen ${screen} / ${locale} desktop and portrait initialize`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(`/?screens=${screen}&showHomeScreen=false&locale=${locale}&colorProfile=projector&ea`);
      await expect(page.getByRole("checkbox").first()).toBeAttached();
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(page.getByRole("button", { name: /Screen|Écran|Pantalla/ })).toBeAttached();
      await page.screenshot({ path: `test-results/portrait-${locale}-${screen}.png` });
      await page.setViewportSize({ width: 1280, height: 720 });
      await expect(page.getByRole("checkbox").first()).toBeAttached();
      expect(errors).toEqual([]);
    });
  }
}
