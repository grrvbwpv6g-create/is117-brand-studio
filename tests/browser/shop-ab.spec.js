import { test, expect } from "@playwright/test";

for (const version of ["a", "b"]) {
  test(`Version ${version.toUpperCase()}: purchase and order recovery`, async ({
    page,
  }) => {
    await page.goto(`/shop-${version}.html`);

    await expect(page.locator("#product-price")).toHaveText("$28.00");
    await expect(page.locator("#place-order")).toBeDisabled();

    const add = page.getByRole("button", {
      name: "Add to demo bag",
      exact: true,
    });

    // Invalid size
    await add.click();
    await expect(page.locator("#size-error")).toBeVisible();
    await expect(page.locator("#bag-count")).toHaveText("0");

    // Invalid quantity
    await page.locator('input[name="size"][value="M"]').check();
    await page.locator("#quantity").fill("0");
    await add.click();
    await expect(page.locator("#quantity-error")).toBeVisible();
    await expect(page.locator("#bag-count")).toHaveText("0");

    // Valid purchase
    await page.locator("#quantity").fill("2");
    await add.click();
    await expect(page.locator("#bag-count")).toHaveText("2");
    await expect(page.locator("#bag-total")).toHaveText("$56.00");
    await expect(page.locator("#bag-items")).toContainText("Size M");
    await expect(page.locator("#bag-items")).toContainText("Quantity 2");

    // Invalid checkout
    await page.locator("#place-order").click();
    await expect(page.locator("#checkout-error")).toBeVisible();

    // Demo checkout
    await page.locator("#demo-name").fill("Demo Shopper");
    await page.locator("#place-order").click();

    const confirmation = page.locator("#order-confirmation");
    await expect(confirmation).toContainText("EDIT-");
    await expect(confirmation).toContainText("$56.00");

    const reference = (await confirmation.textContent()).match(
      /EDIT-[A-Z0-9-]+/,
    )[0];

    // Recover the same order after refreshing
    await page.reload();
    await expect(page.locator("#order-history")).toContainText(reference);
    await expect(page.locator("#order-history")).toContainText("$56.00");

    // Clear saved orders
    await page.locator("#clear-history").click();
    await page.reload();
    await expect(page.locator("#history-status")).toContainText(
      "No saved demo orders found",
    );
    await expect(page.locator("#order-history")).toBeEmpty();
  });

  test(`Version ${version.toUpperCase()}: mobile layout`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`/shop-${version}.html`);
    await expect(page.locator("#product-form")).toBeVisible();

    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBeTruthy();
  });
}
