/**
 * Utility for smooth, accessible scroll-to-top adhering to the ENVY DESIGN BTT-001 pattern.
 * - Hardware-accelerated / RAF easeInOutCubic animation curve
 * - Restores keyboard focus to top landmark (#page-top)
 * - Broadcasts screen-reader polite announcement
 */

export function scrollToPageTop(onCompleteCallback?: () => void): void {
  if (typeof window === "undefined") return;

  const startY =
    window.scrollY ||
    document.documentElement.scrollTop ||
    document.body.scrollTop ||
    0;

  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const finish = () => {
    // 1. Move keyboard focus to top anchor for complete accessibility
    const topAnchor = document.getElementById("page-top");
    if (topAnchor) {
      topAnchor.focus({ preventScroll: true });
    }

    // 2. Broadcast screen reader announcement event
    window.dispatchEvent(
      new CustomEvent("alumnex_sr_announce", {
        detail: { message: "Back at the top of the page" },
      })
    );

    if (onCompleteCallback) {
      onCompleteCallback();
    }
  };

  // If already at the top or reduced motion requested, snap immediately
  if (prefersReducedMotion || startY < 4) {
    window.scrollTo(0, 0);
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
    finish();
    return;
  }

  // Temporarily set scroll-behavior to auto to prevent CSS smooth-scroll fighting with RAF
  const htmlEl = document.documentElement;
  const previousScrollBehavior = htmlEl.style.scrollBehavior;
  htmlEl.style.scrollBehavior = "auto";

  // ENVY DESIGN duration calculation: Math.min(850, Math.max(380, 420 + y0 / 8))
  const duration = Math.min(850, Math.max(380, 420 + startY / 8));
  const startTime = performance.now();

  const step = (currentTime: number) => {
    const elapsed = currentTime - startTime;
    const t = Math.min(1, elapsed / duration);

    // ENVY DESIGN exact easeInOutCubic easing formula:
    // e = t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2
    const ease =
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const nextY = Math.round(startY * (1 - ease));

    window.scrollTo(0, nextY);
    if (document.documentElement && document.documentElement.scrollTop !== nextY) {
      document.documentElement.scrollTop = nextY;
    }
    if (document.body && document.body.scrollTop !== nextY) {
      document.body.scrollTop = nextY;
    }

    if (t < 1) {
      requestAnimationFrame(step);
    } else {
      window.scrollTo(0, 0);
      if (document.documentElement) document.documentElement.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;
      htmlEl.style.scrollBehavior = previousScrollBehavior;
      finish();
    }
  };

  requestAnimationFrame(step);
}

