import { gsap } from "gsap";
import type { TransitionBeforePreparationEvent, TransitionBeforeSwapEvent } from "astro:transitions/client";

interface PageLifecycle {
  initialize: (revealDelay: number) => void;
  cleanup: () => void;
}

interface PageVisit {
  operation: number;
  body: HTMLElement;
  signal?: AbortSignal;
  navigationType: "initial" | "push" | "replace" | "traverse";
  scroll?: { left: number; top: number };
}

export function initPageTransitions(lifecycle: PageLifecycle) {
  const listeners = new AbortController();
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const curtain = document.querySelector<HTMLElement>("#page-curtain");
  if (!curtain) return () => {};

  const content = curtain.querySelector<HTMLElement>(".curtain-content");
  const progress = curtain.querySelector<HTMLElement>(".curtain-progress > span");
  const label = curtain.querySelector<HTMLElement>(".curtain-label");
  const caption = curtain.querySelector<HTMLElement>(".curtain-caption");
  const locked = new Set<HTMLElement>();
  let animation: gsap.core.Timeline | undefined;
  let deadline: ReturnType<typeof setTimeout> | undefined;
  let removeAbortListener: (() => void) | undefined;
  let operation = 0;
  const operations = new WeakMap<AbortSignal, number>();
  const visits: PageVisit[] = [{ operation: 0, body: document.body, navigationType: "initial" }];
  let swapping: PageVisit | undefined;

  const lockPage = () => {
    document.querySelectorAll<HTMLElement>("body > .site-header, body > main, body > .site-footer, .skip-link").forEach((element) => {
      if (!element.inert) {
        locked.add(element);
        element.inert = true;
      }
    });
    document.body.setAttribute("aria-busy", "true");
  };

  const reset = () => {
    clearTimeout(deadline);
    animation?.kill();
    animation = undefined;
    delete document.documentElement.dataset.intro;
    document.querySelectorAll<HTMLElement>("[data-intro-lock]").forEach((element) => {
      element.inert = false;
      delete element.dataset.introLock;
    });
    gsap.set([curtain, content, progress].filter(Boolean), { clearProps: "transform,opacity,visibility" });
    curtain.dataset.state = "idle";
    locked.forEach((element) => { element.inert = false; });
    locked.clear();
    document.body.removeAttribute("aria-busy");
  };

  const play = (timeline: gsap.core.Timeline) => new Promise<void>((resolve) => {
    animation?.kill();
    animation = timeline;
    timeline.eventCallback("onComplete", resolve);
    timeline.eventCallback("onInterrupt", resolve);
    timeline.play();
  });

  const begin = (state: "intro" | "covering", title: string) => {
    reset();
    curtain.dataset.state = state;
    if (label) label.textContent = title;
    if (caption) caption.textContent = state === "intro" ? "Getting things ready" : "On to the next chapter";
    lockPage();
    // A slow request or interrupted animation must never leave a blocking curtain.
    deadline = setTimeout(reset, 4000);
  };

  const cover = async (title: string, current: number) => {
    if (motion.matches) return;
    begin("covering", title);
    gsap.set(curtain, { yPercent: 100, autoAlpha: 1 });
    gsap.set(content, { y: 22, opacity: 0 });
    gsap.set(progress, { scaleX: 0 });
    await play(gsap.timeline({ paused: true })
      .to(curtain, { yPercent: 0, duration: .44, ease: "power3.inOut" })
      .to(content, { y: 0, opacity: 1, duration: .25, ease: "power2.out" }, .17)
      .to(progress, { scaleX: .65, duration: .35, ease: "power1.out" }, .12));
    if (current === operation && curtain.dataset.state === "covering") curtain.dataset.state = "covered";
  };

  const intro = async () => {
    begin("intro", "Welcome.");
    try { sessionStorage.setItem("rk:intro-seen", "1"); } catch {}
    gsap.set(curtain, { yPercent: 0, autoAlpha: 1 });
    gsap.set(progress, { scaleX: 0 });
    await play(gsap.timeline({ paused: true })
      .fromTo(content, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .45, ease: "power2.out" })
      .to(progress, { scaleX: 1, duration: .65, ease: "power2.inOut" }, .12));
  };

  const uncover = async () => {
    if (motion.matches || curtain.dataset.state === "idle") return;
    curtain.dataset.state = "revealing";
    await play(gsap.timeline({ paused: true })
      .to(progress, { scaleX: 1, duration: .14 }, 0)
      .to(content, { y: -18, opacity: 0, duration: .24, ease: "power2.in" }, .04)
      .to(curtain, { yPercent: -100, duration: .56, ease: "power3.inOut" }, .08));
  };

  const destination = () => {
    let target = document.querySelector<HTMLElement>("#main-content");
    if (location.hash) {
      try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))) || target; } catch {}
    }
    return target;
  };

  const focusDestination = () => {
    const target = destination();
    if (!target) return;
    if (!target.hasAttribute("tabindex")) {
      target.setAttribute("tabindex", "-1");
      target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true, signal: listeners.signal });
    }
    target.focus({ preventScroll: true });
  };

  const beforePreparation = (event: Event) => {
    const preparation = event as TransitionBeforePreparationEvent;
    const current = ++operation;
    operations.set(preparation.signal, current);
    const load = preparation.loader;
    preparation.loader = async () => {
      removeAbortListener?.();
      const abort = () => { if (current === operation) reset(); };
      preparation.signal.addEventListener("abort", abort, { once: true });
      removeAbortListener = () => preparation.signal.removeEventListener("abort", abort);
      const title = preparation.to.pathname.startsWith("/about") ? "About me." : preparation.to.pathname.startsWith("/projects/") ? "Selected work." : "Back to the studio.";
      const samePage = preparation.from.pathname === preparation.to.pathname && preparation.from.search === preparation.to.search;
      try {
        await Promise.all([load(), preparation.signal.aborted || samePage ? Promise.resolve() : cover(title, current)]);
        if (current === operation && (preparation.defaultPrevented || preparation.signal.aborted)) reset();
      } catch (error) {
        if (current === operation) reset();
        throw error;
      }
    };
  };

  const beforeSwap = (event: Event) => {
    const swap = event as TransitionBeforeSwapEvent;
    // Skipping native motion rejects ready; GSAP owns the animation instead.
    void swap.viewTransition.ready.catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError")) throw error;
    });
    swap.viewTransition.skipTransition();
    lifecycle.cleanup();
    swapping = {
      operation: operations.get(swap.signal) ?? operation,
      body: swap.newDocument.body,
      signal: swap.signal,
      navigationType: swap.navigationType,
    };
    visits.push(swapping);
  };

  const pageLoad = async () => {
    // Page-load can arrive after a newer request has already started.
    const visit = visits.shift();
    if (!visit) return;
    const isCurrent = () => visit.operation === operation && visit.body === document.body && !visit.signal?.aborted;
    if (!isCurrent()) return;
    const first = visit.navigationType === "initial";
    const showIntro = first && document.documentElement.dataset.intro === "pending" && !motion.matches;
    if (first) document.dispatchEvent(new Event("portfolio:intro-start"));
    try {
      lifecycle.initialize(showIntro ? .8 : .12);
      if (visit.navigationType === "traverse" && visit.scroll) {
        window.scrollTo({ ...visit.scroll, behavior: "instant" });
      } else if (location.hash) {
        destination()?.scrollIntoView({ behavior: "instant", block: "start" });
      }
      if (showIntro) await intro();
      if (!isCurrent()) return;
      await uncover();
      if (!isCurrent()) return;
      reset();
      removeAbortListener?.();
      removeAbortListener = undefined;
      if (!first) focusDestination();
    } finally {
      if (isCurrent()) reset();
    }
  };

  document.addEventListener("astro:before-preparation", beforePreparation, { signal: listeners.signal });
  document.addEventListener("astro:before-swap", beforeSwap, { signal: listeners.signal });
  document.addEventListener("astro:after-swap", () => {
    if (swapping) swapping.scroll = { left: window.scrollX, top: window.scrollY };
    if (curtain.dataset.state !== "idle" && !motion.matches) lockPage();
  }, { signal: listeners.signal });
  document.addEventListener("astro:page-load", pageLoad, { signal: listeners.signal });
  motion.addEventListener("change", () => { if (motion.matches) reset(); }, { signal: listeners.signal });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      reset();
      lifecycle.initialize(0);
    }
  }, { signal: listeners.signal });

  return () => {
    operation += 1;
    listeners.abort();
    removeAbortListener?.();
    reset();
    lifecycle.cleanup();
  };
}
