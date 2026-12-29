import { expect, test } from "@playwright/test";

const projects = [
  { slug: "web-portfolio", title: "Portfolio Website" },
  { slug: "puson", title: "PUSON" },
  { slug: "kasir-leci", title: "Kasir Leci" },
  { slug: "naradev", title: "Naradev" },
  { slug: "prabu-maju-sukses", title: "Prabu Maju Sukses Mandiri" },
];

test("homepage exposes the personal identity, all projects, and correct statistics", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle("Revan Kurniawan — Full-Stack Engineer | AI Applications & R&D");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Engineering real-world systems.");
  await expect(page.locator(".stat-number")).toHaveText(["80%", "99.9%", "50+", "75.75"]);
  await expect(page.locator(".stat-context")).toHaveText(["Up to · RUKUN", "Contributed to · RUKUN", "Telkom University", "System Usability Scale (SUS)"]);
  await expect(page.locator("[data-engineering-highlight]")).toHaveCount(3);
  await expect(page.locator("[data-project-card]:visible")).toHaveCount(5);
  await expect(page.locator(".project-filters")).toBeVisible();
  expect(errors).toEqual([]);
});

test("project filters update visible cards, counts, and accessible pressed state", async ({ page }) => {
  await page.goto("/#projects");
  const mobile = page.getByRole("button", { name: "Mobile apps 01" });
  await mobile.click();
  await expect(mobile).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-project-card]:visible")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Kasir Leci", exact: true })).toBeVisible();
  await expect(page.locator("#visible-project-count")).toHaveText("1");

  await page.getByRole("button", { name: "Web development 04" }).click();
  await expect(page.locator("[data-project-card]:visible")).toHaveCount(4);
  await expect(page.getByRole("heading", { name: "Kasir Leci", exact: true })).toBeHidden();
  await expect(page.locator("#visible-project-count")).toHaveText("4");

  await page.getByRole("button", { name: "All case studies 05" }).click();
  await expect(page.locator("[data-project-card]:visible")).toHaveCount(5);
  await expect(page.locator("#visible-project-count")).toHaveText("5");
  await expect(page.locator("[data-engineering-highlight]:visible")).toHaveCount(3);
});

test("skip link moves keyboard focus past the header", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Explore my work" })).toBeFocused();
});

test("optimized gallery images load as visitors browse the projects", async ({ page }) => {
  await page.goto("/#projects");
  for (const card of await page.locator("[data-project-card]").all()) {
    await card.scrollIntoViewIfNeeded();
    const image = card.locator("img");
    await expect(image).toHaveAttribute("srcset", /w/);
    await expect.poll(async () => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
  }
});

test("hero and cross-page navigation use working native anchors", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Explore my work" }).click();
  await expect(page).toHaveURL(/\/#projects$/);
  await expect(page.locator("#projects-heading")).toBeInViewport();
  await page.getByRole("link", { name: "View PUSON project", exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/puson\/?$/);
  await page.getByRole("navigation", { name: "Main navigation", exact: true }).getByRole("link", { name: "Contact", exact: true }).click();
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page.locator("#contact-heading")).toBeInViewport();
});

test("mobile navigation supports keyboard focus, Escape, link close, and resizing", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.locator(".menu-toggle");
  const navigation = page.getByRole("navigation", { name: "Main navigation", exact: true });
  await expect(navigation).toBeHidden();
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Tab");
  await expect(navigation.getByRole("link", { name: "Work", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(navigation).toBeHidden();

  await toggle.click();
  await navigation.getByRole("link", { name: "Contact", exact: true }).click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#contact-heading")).toBeInViewport();
  await toggle.click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(navigation).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(navigation).toBeHidden();
});

test("email is valid and copy provides real clipboard feedback", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/#contact");
  const emailLinks = page.locator('a[href^="mailto:"]');
  for (const link of await emailLinks.all()) await expect(link).toHaveAttribute("href", "mailto:rvnkrwn@gmail.com");
  await page.getByRole("button", { name: "Copy email address" }).click();
  await expect(page.locator(".copy-status")).toHaveText("Email address copied to clipboard.");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("rvnkrwn@gmail.com");
});

test("clipboard denial leaves an actionable email fallback", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("Permission denied")) } });
  });
  await page.goto("/#contact");
  await page.getByRole("button", { name: "Copy email address" }).click();
  await expect(page.locator(".copy-status")).toHaveText("Unable to copy. Please use the email link to get in touch.");
  await expect(page.getByRole("link", { name: "rvnkrwn@gmail.com", exact: true })).toHaveAttribute("href", "mailto:rvnkrwn@gmail.com");
});

for (const project of projects) {
  test(`project detail preserves ${project.title} and its image`, async ({ page }) => {
    const response = await page.goto(`/projects/${project.slug}`);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.title);
    await expect(page.locator("main img").first()).toHaveAttribute("srcset", /w/);
    await expect.poll(async () => page.locator("main img").first().evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    await expect(page.locator('main a[href="/#projects"]').first()).toBeVisible();
    for (const link of await page.locator('body > :is(header, main, footer) a[target="_blank"]').all()) await expect(link).toHaveAttribute("rel", /noopener/);
  });
}

for (const width of [320, 390, 768, 1024, 1440]) {
  for (const path of ["/", "/about", ...projects.map((project) => `/projects/${project.slug}`)]) {
    test(`no horizontal overflow at ${width}px on ${path}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await page.getByRole("heading", { level: 1 }).evaluate((heading) => heading.scrollWidth <= heading.clientWidth + 1)).toBe(true);
      await expect(page.locator("#main-content")).toHaveCount(1);
    });
  }
}

test("content and navigation stay usable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:3000/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("[data-project-card]:visible")).toHaveCount(5);
  await expect(page.locator("[data-engineering-highlight]:visible")).toHaveCount(3);
  await expect(page.locator(".project-filters")).toBeHidden();
  await expect(page.getByRole("navigation", { name: "Main navigation", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Explore my work" }).click();
  await expect(page.locator("#projects-heading")).toBeInViewport();
  await page.getByRole("link", { name: "View PUSON project", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("PUSON");
  await page.getByRole("navigation", { name: "Main navigation", exact: true }).getByRole("link", { name: "About", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await context.close();
});

test("motion preference is respected while animated content remains readable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("opacity", "1");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".sculpture")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".expertise-card").first()).toHaveCSS("opacity", "1");
});
