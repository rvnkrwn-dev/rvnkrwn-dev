import { expect, test } from "@playwright/test";

test("current engineering highlights preserve the CV outcomes without invented demo links", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".availability")).toHaveText("R&D at BYRU HRIS Indonesia");
  await expect(page.locator(".hero-location")).toHaveText("Tangerang / Jakarta, Indonesia");
  const highlights = page.locator("[data-engineering-highlight]");
  await expect(highlights.locator("h3")).toHaveText(["AI-Powered Lead Generation", "RUKUN", "WebVR 360° E-Ticketing"]);
  await expect(highlights.nth(0)).toContainText("Leads scoring >70% are automatically forwarded.");
  await expect(highlights.nth(1)).toContainText("Up to 80% less letter processing time; contributed to 99.9% production uptime.");
  await expect(highlights.nth(2)).toContainText("100% functional test pass rate; a System Usability Scale score of 75.75.");
  await expect(highlights.locator("a, img")).toHaveCount(0);
  await expect(page.locator(".expertise-card h3")).toHaveText(["Full-stack engineering", "AI applications", "Research & development"]);
});

test("about page shows current employment, completed education, and source-backed career dates", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Full-Stack\s+Engineer/);
  await expect(page.locator(".story-intro")).toContainText("Research & Development at BYRU HRIS Indonesia");
  const timeline = page.locator(".experience-timeline > li");
  await expect(timeline.locator("time")).toHaveText([
    "May 2026 – Present", "May 2025 – November 2025", "July 2024 – July 2025",
    "July 2024 – July 2025", "March 2024 – December 2024", "July 2023 – July 2024",
  ]);
  await expect(timeline.locator("h3")).toHaveText([
    "Research & Development / Full-Stack Engineer", "Web Developer Intern",
    "Software Construction Laboratory Assistant", "Head of RPLM Division", "Curriculum Developer", "Secretary",
  ]);
  await expect(timeline.nth(0)).toContainText("BYRU HRIS Indonesia · Jakarta");
  await expect(timeline.nth(1)).toContainText("CAZH Academy · Purwokerto");
  await expect(page.locator(".education-grid")).toContainText("Bachelor of Computer Science (S.Kom.)");
  await expect(page.locator(".education-grid")).toContainText("October 2022 – January 2026");
  await expect(page.locator(".education-gpa")).toHaveText("GPA: 3.78 / 4.00");
  await expect(page.locator(".languages-list dd")).toHaveText(["Native / Professional Proficiency", "Basic Working Proficiency", "Conversational"]);
  await expect(page.locator("main")).not.toContainText(/Currently pursuing|Happy Clients|Available for.*full-time|BUILDING SINCE 2021/);
});

test("credentials retain verification links and explicitly mark the expired certification", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator(".credentials-grid > article")).toHaveCount(6);
  const alibaba = page.locator(".credential-card").filter({ has: page.getByRole("heading", { name: "Alibaba Cloud Certification", exact: true }) });
  await expect(alibaba).toContainText("Issued December 2023 · Expired December 2025");
  await expect(alibaba.locator("a")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "View JavaScript (Intermediate) Certificate credential", exact: true })).toHaveAttribute("href", "https://www.hackerrank.com/certificates/a26c32bf5ec8");
  await expect(page.getByRole("link", { name: "View official announcement" })).toHaveAttribute("href", "https://sevima.com/selamat-inilah-25-penerima-beasiswa-semesta-2023/");
  await expect(page.locator(".program-card").first()).toContainText("ranked 9th among 25 national recipients");
  for (const link of await page.locator('main a[target="_blank"]').all()) {
    await expect(link).toHaveAttribute("href", /^https:\/\//);
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
});

for (const path of ["/", "/about", "/projects/web-portfolio"]) {
  test(`metadata and GitHub profile agree with the current identity on ${path}`, async ({ page }) => {
    await page.goto(path);
    const githubLinks = page.getByRole("link", { name: /GitHub/i });
    expect(await githubLinks.count()).toBeGreaterThan(0);
    for (const link of await githubLinks.all()) {
      await expect(link).toHaveAttribute("href", "https://github.com/rvnkrwn-dev");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", await page.title());
    if (path === "/") {
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /AI applications.*Research & Development at BYRU/);
    }
  });
}
