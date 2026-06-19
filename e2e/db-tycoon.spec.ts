import { expect, test, type Page } from "@playwright/test";

async function submitReadyMission(page: Page, successText = "Mission Complete") {
  const submit = page.getByRole("button", { name: /submit/i });
  await expect(submit).toBeEnabled({ timeout: 20_000 });
  await submit.click();
  await expect(page.getByRole("dialog")).toContainText(successText, {
    timeout: 20_000,
  });
}

test("first-run dashboard opens the current mission", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /command the data floor/i }),
  ).toBeVisible();
  await expect(page.getByText("Mastery Tracks")).toBeVisible();
  await expect(page.getByText("Daily Data Dispatch")).toBeVisible();
  await expect(page.getByText("Weekly Incident")).toBeVisible();
  await expect(page.getByText("Office Upgrades")).toBeVisible();
  await expect(page.getByText("Variant Lab")).toBeVisible();
  await expect(
    page.getByRole("link", { name: /open base mission/i }).first(),
  ).toBeVisible();
  await page.getByRole("link", { name: /continue mission/i }).click();
  await expect(page.getByRole("heading", { name: "Catalog Scout" })).toBeVisible();
});

test("level map shows district exploration status", async ({ page }) => {
  await page.goto("/levels");
  await expect(page.getByRole("heading", { name: "District Map" })).toBeVisible();
  await expect(page.getByText("Catalog Row").first()).toBeVisible();
  await expect(page.getByText("Hidden Signal").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Schema Yard" })).toBeVisible();
  await expect(page.getByText(/Unlock by completing Catalog Scout/i)).toBeVisible();
});

test("complete the first three SQL levels with starter answers", async ({ page }) => {
  for (const levelId of ["level-001", "level-002", "level-003"]) {
    await page.goto(`/play/${levelId}`);
    await submitReadyMission(page);
  }

  await page.goto("/levels");
  await expect(page.getByText("Night Market Ledger")).toBeVisible();
  await expect(page.getByText("Revealed").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /secure signal/i })).toBeVisible();
});

test("complete a side contract with mastery constraints", async ({ page }) => {
  await page.goto("/play/level-001?contract=catalog-window-sprint");
  await expect(page.getByText("Window Display Sprint")).toBeVisible();
  await expect(page.getByText("0 hint max")).toBeVisible();
  await submitReadyMission(page, "Contract Mastered");

  await page.goto("/levels");
  await expect(page.getByText("Window Display Sprint").first()).toBeVisible();
  await expect(page.getByText("Mastered").first()).toBeVisible();
});

test("complete an early schema mission", async ({ page }) => {
  await page.goto("/play/level-004");

  await page.getByLabel("New table").fill("customers");
  await page.getByLabel("Add table").click();
  await page.getByLabel("Column name").fill("name");
  await page.getByRole("button", { name: /add column/i }).click();

  await page.getByLabel("New table").fill("orders");
  await page.getByLabel("Add table").click();
  await page.getByLabel("Column name").fill("created_at");
  await page.getByRole("button", { name: /add column/i }).click();

  await page.getByRole("button", { name: /check schema/i }).click();
  await expect(page.getByRole("dialog")).toContainText("Mission Complete");
});

test("persists mission wallet rewards on the dashboard", async ({ page }) => {
  await page.goto("/play/level-001");
  await submitReadyMission(page);

  await page.goto("/");
  await expect(page.getByRole("group", { name: /Credits: (?!0\b)\d+/ })).toBeVisible();
  await expect(page.getByRole("group", { name: /Reputation: (?!0\b)\d+/ })).toBeVisible();
  await expect(page.getByRole("group", { name: /Insight: (?!0\b)\d+/ })).toBeVisible();
  await expect(page.getByRole("group", { name: /Badges: (?!0\b)\d+/ })).toBeVisible();
  await page.getByRole("button", { name: "Install Query Wall" }).click();
  await expect(page.getByText("1 of 3 installed from local rewards")).toBeVisible();
  await expect(page.getByText("Owned").first()).toBeVisible();
});

test("complete an index mission with starter SQL", async ({ page }) => {
  await page.goto("/play/level-014");
  await submitReadyMission(page);
  await expect(page.getByText("Access Path", { exact: true })).toBeVisible();
  await expect(page.getByText("Indexed route secured")).toBeVisible();
});

test("offline fallback route renders", async ({ page }) => {
  await page.goto("/~offline");
  await expect(page.getByRole("heading", { name: /offline console/i })).toBeVisible();
});
