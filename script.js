(() => {
  const header = document.querySelector(".site-header");
  const logo = header.querySelector(".site-logo a");
  const back = header.querySelector(".back-link");
  const menu = header.querySelector(".year-menu");
  const mobile = window.matchMedia("(width < 768px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // 390px幅を基準に、年メニューや月見出しが届く前に回転を始める。
  const compactAt = back ? 102.725 : (menu ? 48 : 64);
  const rotateAt = compactAt + 42;
  const dockedAt = rotateAt + 24;
  const parts = [
    {
      element: logo.querySelector(".site-logo__identity"),
      initial: [-1.484, 96.928],
      compact: [-1.09, 36.4135],
      rotated: [-178.5865, 54],
      docked: [-178.5865, 142.092],
    },
    {
      element: logo.querySelector(".site-logo__drift"),
      initial: [27.937, 124.275],
      compact: [20.49, 59.473],
      rotated: [-105, 56.473],
      docked: [-180.31, 63.5135],
    },
  ];

  function progress(distance, start, end) {
    const t = Math.max(0, Math.min((distance - start) / (end - start), 1));
    return t * t * (3 - 2 * t);
  }

  function between(start, end, t) {
    return start + (end - start) * t;
  }

  let lastDistance;
  function updateLogo() {
    if (!mobile.matches) return;

    const scroll = window.scrollY * 390 / document.documentElement.clientWidth;
    let distance = Math.max(0, Math.min(scroll, dockedAt));
    // アニメーションを省くときは、矢印に年メニューが届く前に切り替える。
    if (reducedMotion.matches) distance = scroll < 40 ? 0 : dockedAt;
    if (distance === lastDistance) return;
    lastDistance = distance;

    const shrink = progress(distance, 0, compactAt);
    const rotate = progress(distance, compactAt, rotateAt);
    const dock = progress(distance, rotateAt, dockedAt);
    logo.style.setProperty("--logo-scale", between(0.75, 0.55, shrink));
    logo.style.setProperty("--logo-angle", `${-90 * rotate}deg`);

    // identity を下げてから drift を左に寄せ、回転中の文字の交差を避ける。
    for (const { element, initial, compact, rotated, docked } of parts) {
      const x = between(between(initial[0], compact[0], shrink), rotated[0], rotate);
      const y = between(between(initial[1], compact[1], shrink), rotated[1], rotate);
      element.style.setProperty("--logo-x", between(x, docked[0], dock ** 3));
      element.style.setProperty("--logo-y", between(y, docked[1], dock));
    }

    if (back) {
      // 年メニューが届く前に左へ移し、ロゴの下端から24px空けて固定する。
      const move = progress(distance, 0, compactAt + 16);
      const lower = progress(distance, compactAt, dockedAt);
      back.style.setProperty("--arrow-progress", move);
      back.style.setProperty("--arrow-x", parts[0].docked[0] * move);
      back.style.setProperty("--arrow-y", -76 * shrink + 88 * lower);
    }
  }

  function syncLayout() {
    header.toggleAttribute("data-scroll-linked", mobile.matches);
    updateLogo();
  }

  window.addEventListener("scroll", updateLogo, { passive: true });
  window.addEventListener("resize", syncLayout);
  window.addEventListener("pageshow", syncLayout);
  mobile.addEventListener("change", syncLayout);
  reducedMotion.addEventListener("change", updateLogo);
  syncLayout();
})();
