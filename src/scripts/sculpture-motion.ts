import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const sculptureSelector = '[data-sculpture-motion="torus"]';
const triggerId = "sculpture-home-to-projects";
const activeCleanups = new WeakMap<HTMLElement, () => void>();

type SculptureOrigin = {
  left: number;
  top: number;
  width: number;
  height: number;
};

const clamp = (value: number, minimum: number, maximum: number) => Math.min(Math.max(value, minimum), maximum);
const mix = (from: number, to: number, progress: number) => from + (to - from) * progress;
const easeOut = (progress: number) => 1 - (1 - progress) ** 2;

const clearMotionStyles = (sculpture: HTMLElement) => {
  sculpture.dataset.sculptureMotionState = "home";
  gsap.set(sculpture, {
    clearProps: "position,left,top,right,bottom,width,zIndex,pointerEvents,willChange,transform,transformOrigin,opacity,visibility",
  });
};

/** Creates the reversible, scroll-bound homepage sculpture motion. */
export function initSculptureMotion(): () => void {
  const sculpture = document.querySelector<HTMLElement>(sculptureSelector);
  const hero = document.querySelector<HTMLElement>("[data-sculpture-hero]");
  const projects = document.querySelector<HTMLElement>("#projects");

  if (!sculpture || !hero || !projects) return () => {};

  activeCleanups.get(sculpture)?.();

  const listeners = new AbortController();
  const media = gsap.matchMedia();
  let refreshFrame: number | undefined;
  let disposed = false;

  const requestRefresh = () => {
    if (disposed) return;
    if (refreshFrame !== undefined) cancelAnimationFrame(refreshFrame);
    refreshFrame = requestAnimationFrame(() => {
      if (disposed) return;
      refreshFrame = requestAnimationFrame(() => {
        refreshFrame = undefined;
        if (!disposed) ScrollTrigger.refresh(true);
      });
    });
  };

  const createMotion = (isMobile: boolean) => {
    let origin: SculptureOrigin | undefined;
    let isFixed = false;
    let atHome = false;
    let isDisposed = false;

    const measureOrigin = () => {
      clearMotionStyles(sculpture);
      isFixed = false;
      atHome = false;

      const bounds = sculpture.getBoundingClientRect();
      if (!bounds.width || !bounds.height) {
        origin = undefined;
        return;
      }

      origin = {
        left: bounds.left + window.scrollX,
        top: bounds.top + window.scrollY,
        width: bounds.width,
        height: bounds.height,
      };
    };

    const target = (currentOrigin: SculptureOrigin) => {
      const compact = window.innerWidth <= 1000;
      const scale = isMobile ? (window.innerWidth <= 360 ? 0.13 : 0.15) : compact ? 0.21 : 0.29;
      const centerY = isMobile
        ? clamp(window.innerHeight * 0.52, 260, 360)
        : clamp(window.innerHeight * 0.39, 238, 342);

      return {
        left: window.innerWidth - (isMobile ? 14 : compact ? 28 : 38) - currentOrigin.width,
        top: centerY - currentOrigin.height / 2,
        scale,
        rotation: isMobile ? 5 : compact ? 9 : 12,
        opacity: isMobile ? 0.13 : compact ? 0.16 : 0.2,
      };
    };

    const fixInViewport = (home = false) => {
      if (!origin) return;

      if (!isFixed) {
        isFixed = true;
        gsap.set(sculpture, {
          position: "fixed",
          left: origin.left - window.scrollX,
          top: origin.top - window.scrollY,
          right: "auto",
          bottom: "auto",
          width: origin.width,
          pointerEvents: "none",
          transformOrigin: "100% 50%",
        });
      }

      if (!home) {
        gsap.set(sculpture, {
          zIndex: 0,
          willChange: "left, top, transform, opacity",
        });
      }
    };

    const restoreHomePosition = () => {
      if (atHome) return;
      clearMotionStyles(sculpture);
      isFixed = false;
      fixInViewport(true);
      atHome = true;
    };

    const render = (rawProgress: number) => {
      if (isDisposed) return;
      if (!origin) measureOrigin();
      if (!origin) return;

      const progress = clamp(rawProgress, 0, 1);
      if (progress < 0.001) {
        restoreHomePosition();
        return;
      }

      atHome = false;
      fixInViewport();
      const destination = target(origin);
      const travel = easeOut(clamp(progress / 0.62, 0, 1));
      const fade = clamp((progress - 0.82) / 0.18, 0, 1);
      const opacity = mix(1, destination.opacity, travel) * (1 - fade);

      sculpture.dataset.sculptureMotionState = fade >= 1 ? "hidden" : travel >= 1 ? "tucked" : "following";
      gsap.set(sculpture, {
        left: mix(origin.left, destination.left, travel),
        top: mix(origin.top, destination.top, travel),
        scale: mix(1, destination.scale, travel),
        rotation: mix(0, destination.rotation, travel),
        opacity,
      });
    };

    measureOrigin();

    const grid = projects.querySelector<HTMLElement>("#projects-grid");
    const trigger = ScrollTrigger.create({
      id: triggerId,
      trigger: hero,
      start: 0,
      end: () => {
        const gridTop = grid?.getBoundingClientRect().top;
        const projectsTop = projects.getBoundingClientRect().top;
        const destination = (gridTop ?? projectsTop) + window.scrollY + Math.min(120, window.innerHeight * 0.14);
        return Math.max(2, destination);
      },
      invalidateOnRefresh: true,
      onRefreshInit: measureOrigin,
      onRefresh: (instance) => render(instance.progress),
      onUpdate: (instance) => render(instance.progress),
    });

    render(trigger.progress);

    const resizeObserver = "ResizeObserver" in window ? new ResizeObserver(requestRefresh) : undefined;
    resizeObserver?.observe(hero);
    resizeObserver?.observe(projects);
    if (grid) resizeObserver?.observe(grid);

    requestRefresh();

    return () => {
      isDisposed = true;
      resizeObserver?.disconnect();
      trigger.kill();
      clearMotionStyles(sculpture);
    };
  };

  media.add("(prefers-reduced-motion: no-preference) and (min-width: 701px)", () => createMotion(false));
  media.add("(prefers-reduced-motion: no-preference) and (max-width: 700px)", () => createMotion(true));

  window.addEventListener("resize", requestRefresh, { signal: listeners.signal });
  window.addEventListener("hashchange", requestRefresh, { signal: listeners.signal });
  window.addEventListener("load", requestRefresh, { signal: listeners.signal });
  window.addEventListener("pageshow", requestRefresh, { signal: listeners.signal });
  window.addEventListener("popstate", requestRefresh, { signal: listeners.signal });

  const cleanup = () => {
    disposed = true;
    listeners.abort();
    if (refreshFrame !== undefined) cancelAnimationFrame(refreshFrame);
    media.revert();
    clearMotionStyles(sculpture);
    if (activeCleanups.get(sculpture) === cleanup) activeCleanups.delete(sculpture);
  };

  activeCleanups.set(sculpture, cleanup);
  return cleanup;
}
