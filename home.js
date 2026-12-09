// quietlamp.app ana sayfa: lamba, yağmur ve kaydırınca beliren bölümler.
(function () {
  var doc = document.documentElement;
  doc.classList.add("js");
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Lamba: açılışta kendiliğinden yanar; dokununca açılıp kapanır.
  var hero = document.querySelector(".hero"), outro = document.querySelector(".outro");
  setTimeout(function () { hero && hero.classList.add("on"); }, still ? 0 : 450);
  Array.prototype.forEach.call(document.querySelectorAll(".scene .lamp"), function (lamp) {
    lamp.addEventListener("click", function () {
      var scene = lamp.closest(".scene"), lit = scene.classList.toggle("on");
      lamp.setAttribute("aria-pressed", lit ? "true" : "false");
    });
  });

  // Kaydırınca beliren bölümler ve kapanıştaki ikinci lamba.
  var seen = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add(en.target === outro ? "on" : "in");
      seen.unobserve(en.target);
    });
  }, { threshold: 0.22 }) : null;
  Array.prototype.forEach.call(document.querySelectorAll(".reveal"), function (el) { seen ? seen.observe(el) : el.classList.add("in"); });
  if (outro) seen ? seen.observe(outro) : outro.classList.add("on");

  // Dil menüsü: seçimi hatırla; dışarı dokununca ya da Esc ile kapan.
  var menu = document.querySelector("details.lang");
  if (menu) {
    menu.addEventListener("click", function (ev) {
      var a = ev.target.closest && ev.target.closest("a[data-lang]");
      if (a) { try { localStorage.setItem("lang", a.getAttribute("data-lang")); } catch (e) {} }
    });
    document.addEventListener("click", function (ev) { if (menu.open && !menu.contains(ev.target)) menu.open = false; });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") menu.open = false; });
  }

  // Canlı seans videosu: yalnızca görünen telefonda yüklenir ve oynar.
  Array.prototype.forEach.call(document.querySelectorAll("video[data-src]"), function (v) {
    if (still || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting && v.offsetParent !== null) {
        if (!v.src) v.src = v.getAttribute("data-src");
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else if (v.src) { v.pause(); }
    }, { threshold: 0.2 }).observe(v);
  });

  // Tarz kartı: temalar sırayla belirir.
  Array.prototype.forEach.call(document.querySelectorAll(".cycle"), function (box) {
    var imgs = box.querySelectorAll("img"), i = 0;
    if (still || imgs.length < 2) return;
    imgs[0].classList.add("show");
    setInterval(function () {
      if (document.hidden) return;
      imgs[i].classList.remove("show"); i = (i + 1) % imgs.length; imgs[i].classList.add("show");
    }, 2600);
  });

  // Yağmur: her sahnenin kendi tuvali; görünmüyorken çizilmez.
  function rain(canvas) {
    var ctx = canvas.getContext("2d"), drops = [], w = 0, h = 0, dpr = 1, visible = true, raf = 0, last = 0;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      var n = Math.max(40, Math.min(170, Math.round(w * h / 9000)));
      drops = [];
      for (var i = 0; i < n; i++) drops.push({ x: Math.random() * (w + 120), y: Math.random() * h, l: 14 + Math.random() * 34, v: 420 + Math.random() * 520, a: 0.07 + Math.random() * 0.17 });
    }
    function draw(dt) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round"; ctx.lineWidth = 1.15;
      for (var i = 0; i < drops.length; i++) {
        var d = drops[i];
        d.y += d.v * dt; d.x -= d.v * dt * 0.2;
        if (d.y - d.l > h) { d.y = -d.l; d.x = Math.random() * (w + 120); }
        ctx.strokeStyle = "rgba(255,255,255," + d.a + ")";
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * 0.2, d.y + d.l); ctx.stroke();
      }
    }
    function tick(now) {
      raf = 0;
      if (!visible || document.hidden) return;
      var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      draw(dt);
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf && !still) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    size(); draw(0);
    if (still) return;
    var t;
    window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(function () { size(); draw(0); }, 150); });
    document.addEventListener("visibilitychange", start);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); }).observe(canvas);
    start();
  }
  Array.prototype.forEach.call(document.querySelectorAll("canvas.rain"), rain);
})();
