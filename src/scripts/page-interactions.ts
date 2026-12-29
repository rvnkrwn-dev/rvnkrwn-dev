import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initSculptureMotion } from "./sculpture-motion";
import { initNavigation } from "./navigation";

gsap.registerPlugin(ScrollTrigger);

export function initPageInteractions(revealDelay = 0) {
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const motion = gsap.matchMedia();
  const cleanupNavigation = initNavigation();

  let observer: IntersectionObserver | undefined;
  const sections = document.querySelectorAll<HTMLElement>("main > section[id]");
  if (sections.length && "IntersectionObserver" in window) {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const link = document.querySelector<HTMLAnchorElement>(`.nav-link[data-section="${entry.target.id}"]`);
        if (!link) return;
        link.classList.toggle("is-active", entry.isIntersecting);
        if (entry.isIntersecting) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-20% 0px -55% 0px", threshold: 0 });
    sections.forEach((section) => observer?.observe(section));
  }

  const filters = document.querySelector<HTMLElement>(".project-filters");
  const grid = document.querySelector<HTMLElement>("#projects-grid");
  const count = document.querySelector<HTMLElement>("#visible-project-count");
  const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-project-card]"));
  if (filters && grid && count) {
    filters.hidden = false;
    filters.querySelectorAll<HTMLButtonElement>("[data-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        const selected = button.dataset.filter;
        let visible = 0;
        cards.forEach((card) => {
          card.hidden = selected !== "all" && card.dataset.category !== selected;
          if (!card.hidden) visible += 1;
        });
        filters.querySelectorAll<HTMLButtonElement>("[data-filter]").forEach((filter) => {
          filter.setAttribute("aria-pressed", String(filter === button));
          filter.classList.toggle("is-active", filter === button);
        });
        grid.dataset.activeFilter = selected;
        count.textContent = String(visible);
        ScrollTrigger.refresh();
      }, options);
    });
  }

  const copyButton = document.querySelector<HTMLButtonElement>(".copy-email");
  const status = document.querySelector<HTMLElement>(".copy-status");
  let copyReset: ReturnType<typeof setTimeout> | undefined;
  if (copyButton && status && navigator.clipboard?.writeText) {
    copyButton.hidden = false;
    const label = copyButton.querySelector("span");
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(copyButton.dataset.email || "");
        if (listeners.signal.aborted) return;
        status.textContent = "Email address copied to clipboard.";
        if (label) label.textContent = "Copied!";
        clearTimeout(copyReset);
        copyReset = setTimeout(() => { if (label) label.textContent = "Copy email"; }, 2500);
      } catch {
        if (listeners.signal.aborted) return;
        status.textContent = "Unable to copy. Please use the email link to get in touch.";
        if (label) label.textContent = "Please use the email link";
      }
    }, options);
  }

  motion.add("(prefers-reduced-motion: no-preference)", () => {
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
      const bounds = element.getBoundingClientRect();
      gsap.from(element, {
        y: 24,
        opacity: 0,
        duration: .7,
        delay: bounds.top < innerHeight && bounds.bottom > 0 ? revealDelay : 0,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: element, start: "top 94%", once: true },
      });
    });
  });
  const cleanupSculpture = initSculptureMotion();
  ScrollTrigger.refresh();

  return () => {
    listeners.abort();
    observer?.disconnect();
    clearTimeout(copyReset);
    cleanupNavigation();
    cleanupSculpture();
    motion.revert();
  };
}
