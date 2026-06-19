import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const path of ["/", "/levels", "/play/level-001"]) {
  test(`axe scan ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("main")).toBeVisible();
    const results = await new AxeBuilder({ page })
      .exclude(".cm-editor")
      .exclude(".react-flow")
      .analyze();
    expect(results.violations).toEqual([]);
  });
}
