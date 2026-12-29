import { expect, test } from "@playwright/test";

for (const width of [320, 390, 700, 701, 768, 900, 960, 961, 1000, 1001, 1280, 1440]) {
  test(`header keeps its identity and controls usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const header = page.locator(".site-header");
    const brand = header.locator(".brand");
    const toggle = header.locator(".menu-toggle");
    const navigation = page.getByRole("navigation", { name: "Main navigation", exact: true });
    await expect(brand.locator(".brand-name")).toBeVisible();
    await expect(brand).toContainText("full-stack engineer");
    const brandBounds = (await brand.boundingBox())!;
    const beforeHeader = (await header.boundingBox())!;
    const beforeMain = (await page.locator("main").boundingBox())!;
    expect(brandBounds.x).toBeGreaterThanOrEqual(0);

    if (width <= 960) {
      await expect(toggle).toBeVisible();
      await expect(navigation).toBeHidden();
      await expect(header.locator(".header-cta")).toBeHidden();
      const toggleBounds = (await toggle.boundingBox())!;
      expect(toggleBounds.width).toBeGreaterThanOrEqual(44);
      expect(toggleBounds.height).toBeGreaterThanOrEqual(44);
      expect(brandBounds.x + brandBounds.width).toBeLessThanOrEqual(toggleBounds.x - 8);
      expect(toggleBounds.x + toggleBounds.width).toBeLessThanOrEqual(width);
      await toggle.click();
      await expect(navigation).toBeVisible();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      const afterHeader = (await header.boundingBox())!;
      const afterMain = (await page.locator("main").boundingBox())!;
      expect(afterHeader.height).toBe(beforeHeader.height);
      expect(afterMain.y).toBe(beforeMain.y);
      const menuBounds = (await navigation.boundingBox())!;
      expect(menuBounds.y).toBeCloseTo(afterHeader.y + afterHeader.height, 0);
      expect(menuBounds.x).toBe(0);
      expect(menuBounds.width).toBe(width);
      expect(menuBounds.y + menuBounds.height).toBeCloseTo(900, 0);
      await expect(header).toHaveAttribute("role", "dialog");
      await expect(header).toHaveAttribute("aria-modal", "true");
      await expect(page.locator("main")).toHaveAttribute("inert");
      expect(await navigation.locator(".nav-link").first().evaluate((element) => parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(52);
      for (const link of await navigation.locator("a").all()) {
        const bounds = (await link.boundingBox())!;
        expect(bounds.height).toBeGreaterThanOrEqual(44);
        expect(bounds.width).toBeGreaterThan(width * 0.75);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
      }
      await toggle.click();
      await expect(navigation).toBeHidden();
      await expect(page.locator("main")).not.toHaveAttribute("inert");
      await expect(page.locator("html")).not.toHaveAttribute("data-navigation-open");
    } else {
      await expect(toggle).toBeHidden();
      await expect(navigation).toBeVisible();
      await expect(header.locator(".header-cta")).toBeVisible();
      const menuBounds = (await navigation.boundingBox())!;
      const ctaBounds = (await header.locator(".header-cta").boundingBox())!;
      expect(brandBounds.x + brandBounds.width).toBeLessThan(menuBounds.x);
      expect(menuBounds.x + menuBounds.width).toBeLessThan(ctaBounds.x);
      expect(menuBounds.x + menuBounds.width / 2).toBeCloseTo(width / 2, 0);
      expect(ctaBounds.x + ctaBounds.width).toBeLessThanOrEqual(width);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

for (const viewport of [{ width: 320, height: 240 }, { width: 667, height: 320 }, { width: 844, height: 390 }]) {
  test(`short-screen menu scrolls internally at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Open navigation" });
    const navigation = page.getByRole("navigation", { name: "Main navigation", exact: true });
    const mainTop = await page.locator("main").evaluate((element) => element.getBoundingClientRect().top);
    await toggle.click();
    await expect(navigation).toHaveCSS("overflow-y", "auto");
    const bounds = (await navigation.boundingBox())!;
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(viewport.height);
    if (viewport.height < 320) {
      expect(await navigation.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
    }
    await page.keyboard.press("Tab");
    await expect(navigation.getByRole("link", { name: "Work", exact: true })).toBeFocused();
    for (let index = 0; index < 3; index += 1) await page.keyboard.press("Tab");
    const contact = navigation.getByRole("link", { name: "rvnkrwn@gmail.com", exact: true });
    await expect(contact).toBeFocused();
    await expect(contact).toBeInViewport({ ratio: 1 });
    const contactBounds = (await contact.boundingBox())!;
    expect(contactBounds.y).toBeGreaterThanOrEqual(bounds.y);
    expect(contactBounds.y + contactBounds.height).toBeLessThanOrEqual(viewport.height);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    expect(await page.locator("main").evaluate((element) => element.getBoundingClientRect().top)).toBe(mainTop);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Open navigation" })).toBeFocused();
    await expect(navigation).toBeHidden();
    await page.getByRole("button", { name: "Open navigation" }).click();
    expect(await navigation.evaluate((element) => element.scrollTop)).toBe(0);
  });
}

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`crossing the tablet breakpoint preserves visible focus with ${reducedMotion} motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.addInitScript(() => sessionStorage.setItem("rk:intro-seen", "1"));
    await page.setViewportSize({ width: 960, height: 900 });
    await page.goto("/");
    const toggle = page.locator(".menu-toggle");
    const navigation = page.getByRole("navigation", { name: "Main navigation", exact: true });
    const work = navigation.getByRole("link", { name: "Work", exact: true });
    await toggle.click();
    await page.setViewportSize({ width: 961, height: 900 });
    await expect(work).toBeFocused();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await page.setViewportSize({ width: 960, height: 900 });
    await expect(toggle).toBeFocused();
    await expect(navigation).toBeHidden();
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.locator(".header-cta").focus();
    await page.setViewportSize({ width: 768, height: 900 });
    await expect(toggle).toBeFocused();
    await toggle.click();
    await expect(navigation).toBeVisible();
    await navigation.getByRole("link", { name: "rvnkrwn@gmail.com", exact: true }).focus();
    await page.setViewportSize({ width: 961, height: 900 });
    await expect(work).toBeFocused();
    await expect(page.locator("main")).not.toHaveAttribute("inert");
  });
}

test("opening the fullscreen menu after scrolling preserves the page position and visible close button", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#projects");
  await expect(page.locator("#projects-heading")).toBeInViewport();
  const scroll = await page.evaluate(() => window.scrollY);
  expect(scroll).toBeGreaterThan(500);
  const mainTop = await page.locator("main").evaluate((element) => element.getBoundingClientRect().top);
  const toggle = page.locator(".menu-toggle");
  await expect(toggle).toBeInViewport({ ratio: 1 });
  const button = (await toggle.boundingBox())!;
  // Locator clicks auto-scroll sticky controls before dispatching the pointer event.
  await page.mouse.click(button.x + button.width / 2, button.y + button.height / 2);
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect((await page.locator(".site-header").boundingBox())!.y).toBe(0);
  const panel = (await page.locator("#site-navigation").boundingBox())!;
  expect(panel.y + panel.height).toBe(844);
  expect(await page.locator("main").evaluate((element) => element.getBoundingClientRect().top)).toBe(mainTop);
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  await expect(toggle).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  expect(await page.locator("main").evaluate((element) => element.getBoundingClientRect().top)).toBe(mainTop);
  await page.mouse.click(button.x + button.width / 2, button.y + button.height / 2);
  await page.locator(".site-header .brand").click();
  await expect(page.locator("html")).not.toHaveAttribute("data-navigation-open");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
});

test("fullscreen navigation traps focus and background scroll until it closes", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/");
  const toggle = page.locator(".menu-toggle");
  const navigation = page.getByRole("navigation", { name: "Main navigation", exact: true });
  await toggle.click();
  await page.mouse.click(750, 850);
  await expect(navigation).toBeVisible();
  await expect(page.locator("main")).toHaveAttribute("inert");
  await expect(page.locator(".site-footer")).toHaveAttribute("inert");
  await expect(page.locator("html")).toHaveCSS("overflow-y", "hidden");
  await page.mouse.wheel(0, 900);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  const email = navigation.getByRole("link", { name: "rvnkrwn@gmail.com", exact: true });
  await email.focus();
  await page.keyboard.press("Tab");
  await expect(page.locator(".site-header .brand")).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(email).toBeFocused();
  await page.locator(".hero-actions a").first().focus();
  await expect(email).toBeFocused();
  await toggle.click();
  await expect(page.locator("main")).not.toHaveAttribute("inert");
  await toggle.click();
  await navigation.getByRole("link", { name: "Contact", exact: true }).click();
  await expect(navigation).toBeHidden();
  await expect(page.locator("#contact")).toBeFocused();
  await expect(page.locator("#contact-heading")).toBeInViewport();
  expect((await page.locator("#contact-heading").boundingBox())!.y).toBeGreaterThan(76);
});

test("hamburger, panel, and menu links transition together and honor reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => sessionStorage.setItem("rk:intro-seen", "1"));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("#page-curtain")).toBeHidden();
  const toggle = page.locator(".menu-toggle");
  const panel = page.locator("#site-navigation");
  const line = toggle.locator(".menu-icon > span").first();
  const hamburger = await line.evaluate((element) => getComputedStyle(element).transform);
  await toggle.click();
  const animatedTargets = await page.locator(".site-header").evaluate((header) => header.getAnimations({ subtree: true }).map((animation) => {
    const target = (animation.effect as KeyframeEffect).target as HTMLElement;
    return { panel: target.id === "site-navigation", line: target.parentElement?.classList.contains("menu-icon"), item: target.parentElement?.classList.contains("nav-links") };
  }));
  expect(animatedTargets.some((target) => target.panel)).toBe(true);
  expect(animatedTargets.some((target) => target.line)).toBe(true);
  expect(animatedTargets.some((target) => target.item)).toBe(true);
  await expect(panel).toHaveCSS("opacity", "1");
  await expect(line).not.toHaveCSS("transform", hamburger);
  await toggle.click();
  await expect(panel).toHaveCSS("visibility", "hidden");
  await expect(line).toHaveCSS("transform", hamburger);
  await toggle.click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(panel).toHaveCSS("opacity", "1");
  expect(await panel.evaluate((element) => getComputedStyle(element).transitionDelay.split(",").every((delay) => parseFloat(delay) === 0))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCSS("visibility", "hidden");
  await expect(toggle).toBeFocused();
});

for (const width of [320, 768]) {
  test(`header has accessible navigation without JavaScript at ${width}px`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width, height: 900 } });
    try {
      const page = await context.newPage();
      await page.goto(`${baseURL}/`);
      const navigation = page.getByRole("navigation", { name: "Main navigation", exact: true });
      await expect(page.locator(".brand-name")).toBeVisible();
      await expect(page.locator(".menu-toggle")).toBeHidden();
      await expect(navigation).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await navigation.getByRole("link", { name: "About", exact: true }).click();
      await expect(page).toHaveURL(/\/about\/?$/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Full-Stack\s+Engineer/);
    } finally {
      await context.close();
    }
  });
}
