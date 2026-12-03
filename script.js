(() => {
  const logo = document.querySelector(".site-logo");
  const mobile = window.matchMedia("(width < 768px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let pendingFrame = 0;

  function progress(value) {
    const t = Math.max(0, Math.min(value, 1));
    return t * t * (3 - 2 * t);
  }

  function updateLogo() {
    pendingFrame = 0;
    logo.toggleAttribute("data-scroll-linked", mobile.matches);
    if (!mobile.matches) {
      logo.style.removeProperty("--shrink");
      logo.style.removeProperty("--turn");
      return;
    }

    // 現在のスクロール量をFigmaの390px幅に換算する。
    const distance = window.scrollY * 390 / document.documentElement.clientWidth;
    const compactAt = 134.56;
    const dockedAt = 271.56;
    let shrink = progress(distance / compactAt);
    let turn = progress((distance - compactAt) / (dockedAt - compactAt));

    if (reducedMotion.matches) {
      shrink = Number(distance >= compactAt);
      turn = Number(distance >= dockedAt);
    }

    logo.style.setProperty("--shrink", shrink);
    logo.style.setProperty("--turn", turn);
  }

  function scheduleUpdate() {
    if (!pendingFrame) {
      pendingFrame = window.requestAnimationFrame(updateLogo);
    }
  }

  function onScroll() {
    if (mobile.matches) scheduleUpdate();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("pageshow", scheduleUpdate);
  mobile.addEventListener("change", scheduleUpdate);
  reducedMotion.addEventListener("change", scheduleUpdate);
  updateLogo();
})();
