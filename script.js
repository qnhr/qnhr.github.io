(() => {
  // 年別に移した記事と月見出しへの旧リンクを、年メニューにあるページへ引き継ぐ。
  function redirectArchiveLink() {
    const id = location.hash.slice(1);
    if (!id || document.getElementById(id)) return;

    const match = id.match(/^entry-(\d{4})-\d{2}-\d{2}-\d{4}(?:-\d+)?$/)
      || id.match(/^(\d{4})-\d{2}$/);
    if (!match) return;

    const link = document.querySelector(`.year-menu a[href="./${match[1]}.html"]`);
    if (link) location.replace(link.href + location.search + location.hash);
  }

  if (location.pathname.endsWith("/") || location.pathname.endsWith("/index.html")) {
    redirectArchiveLink();
    window.addEventListener("hashchange", redirectArchiveLink);
  }

  const header = document.querySelector(".site-header");
  const logo = header.querySelector(".site-logo a");
  const identity = logo.querySelector(".site-logo__identity");
  const drift = logo.querySelector(".site-logo__drift");
  const back = header.querySelector(".back-link");
  const mobile = window.matchMedia("(width < 768px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // 幅390pxの画面上端中央を原点とする。固定後は矢印を identity の真下に揃える。
  const dockedAt = 160;
  const dockedX = -178.5865;
  const menuTravel = 310;
  if (back) back.style.setProperty("--docked-x", dockedX);

  function bezier(t, start, control1, control2, end) {
    const u = 1 - t;
    return u ** 3 * start + 3 * u ** 2 * t * control1
      + 3 * u * t ** 2 * control2 + t ** 3 * end;
  }

  let lastDistance;
  function updateLogo() {
    if (!mobile.matches) return;

    const scroll = window.scrollY * 390 / document.documentElement.clientWidth;
    let distance = Math.max(0, Math.min(scroll, menuTravel));
    // アニメーションを省くときは、左揃えの矢印に年号が重なる前に固定する。
    if (reducedMotion.matches) {
      const threshold = back ? 8 : 40;
      distance = scroll < threshold ? 0 : menuTravel;
    }
    if (distance === lastDistance) return;
    lastDistance = distance;

    // ロゴと矢印が左端へ移る間は年号の上昇を緩め、月見出しが届く前に元の間隔に戻す。
    const offset = distance < menuTravel ? 98 * Math.sin(Math.PI * distance / menuTravel) : 0;
    header.style.setProperty("--year-offset", offset);

    // 移動・縮小・回転を同時に進め、動き始めと終わりを緩やかにする。
    const progress = Math.min(distance / dockedAt, 1);
    const t = progress * progress * (3 - 2 * progress);
    logo.style.setProperty("--logo-scale", 0.75 - 0.2 * t);
    logo.style.setProperty("--logo-angle", `${-90 * t}deg`);

    // drift は外側の弧を通り、回転中に identity と交差しないようにする。
    identity.style.setProperty("--logo-x", bezier(t, -1.484, -20, -151, dockedX));
    identity.style.setProperty("--logo-y", bezier(t, 96.928, 15, 89, 142.092));
    drift.style.setProperty("--logo-x", bezier(t, 27.937, 7, -27, -180.31));
    drift.style.setProperty("--logo-y", bezier(t, 124.275, 58, 22, 63.5135));

    if (back) {
      // 先に年号の左へ抜けてから、ロゴの下へ緩やかに降りる。
      back.style.setProperty("--arrow-progress", t);
      back.style.setProperty("--arrow-slide", bezier(t, 0, 0.7, 1, 1));
      back.style.setProperty("--arrow-y", bezier(t, 0, -20, 12, 46.5));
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
