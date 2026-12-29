export function initNavigation() {
  const header = document.querySelector<HTMLElement>(".site-header");
  const toggle = header?.querySelector<HTMLButtonElement>(".menu-toggle");
  const navigation = header?.querySelector<HTMLElement>("#site-navigation");
  if (!header || !toggle || !navigation) return () => {};

  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const compact = window.matchMedia("(max-width: 960px)");
  const locked = new Set<HTMLElement>();
  let open = false;
  let lastFocused = document.activeElement;

  const setMenu = (next: boolean, restoreFocus = false) => {
    if (next && compact.matches && !open) {
      document.documentElement.style.setProperty("--navigation-scrollbar", `${window.innerWidth - document.documentElement.clientWidth}px`);
    }
    open = next && compact.matches;
    header.toggleAttribute("data-menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    navigation.inert = compact.matches && !open;
    document.documentElement.toggleAttribute("data-navigation-open", open);

    if (open) {
      navigation.scrollTop = 0;
      header.setAttribute("role", "dialog");
      header.setAttribute("aria-modal", "true");
      header.setAttribute("aria-label", "Navigation menu");
      document.querySelectorAll<HTMLElement>("body > main, body > .site-footer, body > .skip-link").forEach((element) => {
        if (!element.inert) {
          element.inert = true;
          locked.add(element);
        }
      });
    } else {
      header.removeAttribute("role");
      header.removeAttribute("aria-modal");
      header.removeAttribute("aria-label");
      locked.forEach((element) => { element.inert = false; });
      locked.clear();
      document.documentElement.style.removeProperty("--navigation-scrollbar");
    }
    if (restoreFocus) toggle.focus({ preventScroll: true });
  };

  header.dataset.enhanced = "true";
  toggle.hidden = false;
  setMenu(false);
  toggle.addEventListener("click", () => setMenu(!open), options);

  header.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a") : null;
    if (!open || !link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    setMenu(false, true);
    const url = new URL(link.href);
    if (url.origin === location.origin && url.pathname === location.pathname && url.search === location.search && url.hash) {
      let target: HTMLElement | null = null;
      try { target = document.getElementById(decodeURIComponent(url.hash.slice(1))); } catch {}
      if (target) {
        if (!target.hasAttribute("tabindex")) {
          target.setAttribute("tabindex", "-1");
          target.addEventListener("blur", () => target?.removeAttribute("tabindex"), { once: true, ...options });
        }
        target.focus({ preventScroll: true });
      }
    }
  }, options);

  document.addEventListener("keydown", (event) => {
    if (!open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setMenu(false, true);
    } else if (event.key === "Tab") {
      const focusable = Array.from(header.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)")).filter((element) =>
        !element.closest("[inert]") && element.getClientRects().length > 0 && getComputedStyle(element).visibility !== "hidden",
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  }, options);

  document.addEventListener("focusin", (event) => {
    if (open && event.target instanceof Node && !header.contains(event.target)) toggle.focus({ preventScroll: true });
    else lastFocused = document.activeElement;
  }, options);

  compact.addEventListener("change", () => {
    // CSS can blur a hidden control before the media-query change event arrives.
    const focused = document.activeElement === document.body ? lastFocused : document.activeElement;
    const focusWillHide = compact.matches
      ? navigation.contains(focused) || focused === header.querySelector(".header-cta")
      : focused === toggle || Boolean(header.querySelector(".mobile-nav-footer")?.contains(focused));
    setMenu(false);
    if (focusWillHide) (compact.matches ? toggle : navigation.querySelector<HTMLAnchorElement>("a"))?.focus({ preventScroll: true });
  }, options);

  // Release our locks before the page-transition curtain takes ownership.
  document.addEventListener("astro:before-preparation", () => setMenu(false), { capture: true, ...options });

  return () => {
    listeners.abort();
    setMenu(false);
    navigation.inert = false;
    toggle.hidden = true;
    delete header.dataset.enhanced;
  };
}
