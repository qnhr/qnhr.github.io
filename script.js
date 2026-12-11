(() => {
  const logo = document.querySelector(".site-logo");
  const mobile = window.matchMedia("(width < 768px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const parts = [
    {
      element: logo.querySelector(".site-logo__identity"),
      initial: [-1.484, 96.928],
      compact: [-1.09, 36.4135],
      docked: [-178.5865, 142.092],
      direction: -1,
    },
    {
      element: logo.querySelector(".site-logo__drift"),
      initial: [27.937, 124.275],
      compact: [20.49, 56.473],
      docked: [-180.31, 63.5135],
      direction: 1,
    },
  ];
  // 390px幅の3フレームで本文の先頭は 217.725px → 115px → 48px。
  const compactAt = 102.725;
  const dockedAt = 169.725;
  function progress(value) {
    const t = Math.max(0, Math.min(value, 1));
    return t * t * (3 - 2 * t);
  }

  function updateLogo() {
    logo.toggleAttribute("data-scroll-linked", mobile.matches);
    if (!mobile.matches) return;

    // 現在のスクロール量をFigmaの390px幅に換算する。
    const distance = window.scrollY * 390 / document.documentElement.clientWidth;
    const shrink = reducedMotion.matches ? Number(distance >= compactAt) : progress(distance / compactAt);
    const dock = reducedMotion.matches
      ? Number(distance >= dockedAt)
      : progress((distance - compactAt) / (dockedAt - compactAt));

    logo.style.setProperty("--logo-scale", 0.75 - 0.2 * shrink);
    logo.style.setProperty("--logo-angle", `${-90 * dock}deg`);

    // 回転の途中で文字が交差しないよう、互いの横方向の間隔を広げる。
    const separation = 36 * Math.sin(Math.PI * dock);
    const lift = 10 * Math.sin(Math.PI * Math.min(dock / 0.3, 1));
    parts.forEach(({ element, initial, compact, docked, direction }) => {
      const [initialX, initialY] = initial;
      const x = initialX + (compact[0] - initialX) * shrink + (docked[0] - compact[0]) * dock;
      const y = initialY + (compact[1] - initialY) * shrink + (docked[1] - compact[1]) * dock;
      element.style.setProperty("--logo-x", x + separation * direction);
      element.style.setProperty("--logo-y", y + lift * Math.min(direction, 0));
    });
  }

  function onScroll() {
    if (mobile.matches) updateLogo();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", updateLogo);
  window.addEventListener("pageshow", updateLogo);
  mobile.addEventListener("change", updateLogo);
  reducedMotion.addEventListener("change", updateLogo);
  updateLogo();
})();
