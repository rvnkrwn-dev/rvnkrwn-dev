import { expect, test, type Page } from "@playwright/test";

test.use({ contextOptions: { reducedMotion: "no-preference" } });

const navigation = (page: Page) => page.getByRole("navigation", { name: "Main navigation", exact: true });

async function skipIntro(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem("rk:intro-seen", "1"));
}

async function ready(page: Page) {
  await expect(page.locator("#page-curtain")).toBeHidden({ timeout: 6500 });
  await expect(page.locator("#page-curtain")).toHaveAttribute("data-state", "idle");
  await expect(page.locator("body")).not.toHaveAttribute("aria-busy", "true");
  await expect(page.locator("main")).not.toHaveAttribute("inert");
}

test("first visit shows a bounded introduction, not another one on reload", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#page-curtain")).toBeVisible();
  await ready(page);
  expect(await page.evaluate(() => sessionStorage.getItem("rk:intro-seen"))).toBe("1");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.reload();
  await ready(page);
  await expect(page.locator("html")).not.toHaveAttribute("data-intro");
});

test("GSAP curtain persists across pages without reloading the document", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await skipIntro(page);
  await page.goto("/");
  await ready(page);
  const origin = await page.evaluate(() => performance.timeOrigin);
  const curtain = await page.locator("#page-curtain").elementHandle();
  await navigation(page).getByRole("link", { name: "About", exact: true }).click();
  await expect(page.locator("#page-curtain")).toBeVisible();
  await expect(page).toHaveURL(/\/about\/?$/);
  await ready(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Full-Stack\s+Engineer/);
  await expect(page.locator("main")).toBeFocused();
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(origin);
  expect(await curtain?.evaluate((element) => element.isConnected)).toBe(true);
  await expect(page.locator("#page-curtain")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("filters and clipboard reinitialize exactly once after repeated visits", async ({ page }) => {
  await skipIntro(page);
  await page.addInitScript(() => {
    Reflect.set(window, "clipboardWrites", 0);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async () => { Reflect.set(window, "clipboardWrites", Reflect.get(window, "clipboardWrites") + 1); } },
    });
  });
  await page.goto("/about");
  await ready(page);
  const origin = await page.evaluate(() => performance.timeOrigin);
  for (let visit = 1; visit <= 3; visit += 1) {
    await navigation(page).getByRole("link", { name: "Work", exact: true }).click();
    await expect(page).toHaveURL(/\/#projects$/);
    await ready(page);
    await expect(page.locator("#projects")).toBeFocused();
    await page.getByRole("button", { name: "Mobile apps 01" }).click();
    await expect(page.locator("[data-project-card]:visible")).toHaveCount(1);
    await page.getByRole("button", { name: "Copy email address" }).click();
    await expect(page.locator(".copy-status")).toHaveText("Email address copied to clipboard.");
    expect(await page.evaluate(() => Reflect.get(window, "clipboardWrites"))).toBe(visit);
    await navigation(page).getByRole("link", { name: "About", exact: true }).click();
    await expect(page).toHaveURL(/\/about\/?$/);
    await ready(page);
  }
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(origin);
});

test("mobile menu remains keyboard-operable after a client-side page swap", async ({ page }) => {
  await skipIntro(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await ready(page);
  await page.getByRole("button", { name: "Open navigation" }).click();
  await navigation(page).getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/\/about\/?$/);
  await ready(page);
  const toggle = page.locator(".menu-toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(navigation(page).getByRole("link", { name: "Work", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("same-page anchors do not open the curtain", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/");
  await ready(page);
  await page.evaluate(() => {
    const states: string[] = [];
    Reflect.set(window, "curtainStates", states);
    const curtain = document.querySelector("#page-curtain")!;
    new MutationObserver(() => states.push(curtain.getAttribute("data-state") || "")).observe(curtain, { attributes: true, attributeFilter: ["data-state"] });
  });
  await page.getByRole("link", { name: "Explore my work" }).click();
  await expect(page.locator("#projects-heading")).toBeInViewport();
  const contact = navigation(page).getByRole("link", { name: "Contact", exact: true });
  await expect(contact).toBeInViewport({ ratio: 1 });
  const bounds = (await contact.boundingBox())!;
  // Avoid Playwright auto-scrolling an already visible sticky link mid-scroll.
  await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page.locator("#contact-heading")).toBeInViewport();
  expect(await page.evaluate(() => Reflect.get(window, "curtainStates"))).toEqual([]);
  await ready(page);
});

test("changing reduced motion during a transition releases the curtain and focus lock", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/");
  await ready(page);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/about", async (route) => { await gate; await route.continue().catch(() => {}); });
  try {
    await navigation(page).getByRole("link", { name: "About", exact: true }).click();
    await expect(page.locator("#page-curtain")).toHaveAttribute("data-state", "covered");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await ready(page);
  } finally { release(); }
  await expect(page).toHaveURL(/\/about\/?$/);
  await ready(page);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("back navigation cancels a pending page without an orphaned curtain", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/about");
  await ready(page);
  await navigation(page).getByRole("link", { name: "Work", exact: true }).click();
  await expect(page).toHaveURL(/\/#projects$/);
  await ready(page);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/projects/puson", async (route) => { await gate; await route.continue().catch(() => {}); });
  try {
    await page.getByRole("link", { name: "View PUSON project", exact: true }).click();
    await expect(page.locator("#page-curtain")).toHaveAttribute("data-state", "covered");
    await page.goBack();
    await expect(page).toHaveURL(/\/about\/?$/);
    await ready(page);
  } finally { release(); }
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Full-Stack\s+Engineer/);
  await page.goForward();
  await expect(page).toHaveURL(/\/#projects$/);
  await ready(page);
  await page.getByRole("button", { name: "Mobile apps 01" }).click();
  await expect(page.locator("[data-project-card]:visible")).toHaveCount(1);
});

test("a failed client fetch falls back to a usable full-page navigation", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/");
  await ready(page);
  const origin = await page.evaluate(() => performance.timeOrigin);
  await page.route("**/about", (route) => route.request().isNavigationRequest() ? route.continue() : route.abort());
  await navigation(page).getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/\/about\/?$/);
  await ready(page);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => performance.timeOrigin)).not.toBe(origin);
});

test("GSAP transitions also work without the native View Transition API", async ({ page }) => {
  await skipIntro(page);
  await page.addInitScript(() => Object.defineProperty(document, "startViewTransition", { value: undefined }));
  await page.goto("/");
  await ready(page);
  const origin = await page.evaluate(() => performance.timeOrigin);
  await navigation(page).getByRole("link", { name: "About", exact: true }).click();
  await expect(page.locator("#page-curtain")).toBeVisible();
  await expect(page).toHaveURL(/\/about\/?$/);
  await ready(page);
  await navigation(page).getByRole("link", { name: "Work", exact: true }).click();
  await expect(page).toHaveURL(/\/#projects$/);
  await ready(page);
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(origin);
});

test("blocked script bundles cannot leave the initial preloader covering content", async ({ page }) => {
  await page.route("**/*", (route) => route.request().resourceType() === "script" ? route.abort() : route.continue());
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#page-curtain")).toBeVisible();
  await ready(page);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(navigation(page)).toBeVisible();
  await expect(page.locator(".project-filters")).toBeHidden();
});

test("preloader remains optional when session storage is unavailable", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "sessionStorage", { get() { throw new DOMException("Unavailable", "SecurityError"); } }));
  await page.goto("/");
  await ready(page);
  await navigation(page).getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/\/about\/?$/);
  await ready(page);
});

test("a stalled page request cannot trap the current page behind the curtain", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/");
  await ready(page);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/about", async (route) => { await gate; await route.continue().catch(() => {}); });
  try {
    await navigation(page).getByRole("link", { name: "About", exact: true }).click();
    await expect(page.locator("#page-curtain")).toHaveAttribute("data-state", "covered");
    await ready(page);
    await expect(page).toHaveURL(/\/$/);
    await expect(navigation(page).getByRole("link", { name: "Work", exact: true })).toBeEnabled();
  } finally { release(); }
  await expect(page).toHaveURL(/\/about\/?$/);
  await ready(page);
});
