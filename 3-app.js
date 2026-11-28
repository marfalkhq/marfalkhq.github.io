/* MARFALK flagship site — 3D twin-spiral hero, bilingual toggle, reveals */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ============ LANGUAGE TOGGLE ============ */
  var html = document.documentElement;
  var toggle = document.getElementById("langToggle");

  function setLang(lang) {
    html.lang = lang;
    html.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = lang === "ar"
      ? "مارفالك | MARFALK — استوديو رقمي"
      : "MARFALK — Digital studio";
    var nodes = document.querySelectorAll("[data-ar][data-en]");
    for (var i = 0; i < nodes.length; i++) {
      var v = nodes[i].getAttribute("data-" + lang);
      if (v !== null) nodes[i].textContent = v;
    }
    toggle.textContent = lang === "ar" ? "EN" : "عربي";
    try { localStorage.setItem("marfalk-lang", lang); } catch (e) {}
  }

  var saved = null;
  try { saved = localStorage.getItem("marfalk-lang"); } catch (e) {}
  var params = new URLSearchParams(location.search);
  var forced = params.get("lang");
  if (forced === "en" || forced === "ar") setLang(forced);
  else if (saved === "en") setLang("en");
  toggle.addEventListener("click", function () {
    setLang(html.lang === "ar" ? "en" : "ar");
  });

  /* ============ NAV SCROLL STATE ============ */
  var nav = document.getElementById("nav");
  function onScroll() { nav.classList.toggle("scrolled", window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ============ REVEALS ============ */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  /* ============ MARQUEE DUPLICATE ============ */
  var track = document.getElementById("marqueeTrack");
  track.innerHTML += track.innerHTML;

  /* ============ TILT ============ */
  if (!reduced && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".tilt").forEach(function (card) {
      card.addEventListener("mousemove", function (ev) {
        var r = card.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width - 0.5;
        var y = (ev.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "perspective(900px) rotateX(" + (-y * 5).toFixed(2) + "deg) rotateY(" +
          (x * 5).toFixed(2) + "deg) translateY(-3px)";
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });
  }

  /* ============ 3D TWIN-SPIRAL COSMOS ============ */
  var canvas = document.getElementById("cosmos");
  if (!window.THREE) { canvas.style.display = "none"; return; }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  } catch (e) { canvas.style.display = "none"; return; }

  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(DPR);
  renderer.setSize(window.innerWidth, window.innerHeight);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 120);
  camera.position.set(0, 3.4, 10.5);
  camera.lookAt(0, 0, 0);

  var galaxy = new THREE.Group();
  scene.add(galaxy);

  /* soft round sprite */
  function makeSprite() {
    var c = document.createElement("canvas");
    c.width = c.height = 64;
    var g = c.getContext("2d");
    var grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,255,255,.7)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    var tex = new THREE.CanvasTexture(c);
    return tex;
  }
  var sprite = makeSprite();

  var CYAN = new THREE.Color("#38e1ff");
  var VIOLET = new THREE.Color("#8b5cf6");
  var WHITE = new THREE.Color("#eaf6ff");

  /* twin spiral arms: particles along two logarithmic spirals (the MARFALK mark) */
  var COUNT = reduced ? 3500 : 15000;
  var pos = new Float32Array(COUNT * 3);
  var col = new Float32Array(COUNT * 3);
  for (var i = 0; i < COUNT; i++) {
    var arm = i % 2;                       // two intertwined arms
    var t = Math.pow(Math.random(), 0.72); // denser toward center
    var angle = t * Math.PI * 4.4 + arm * Math.PI;
    var radius = 0.55 + t * 6.6;
    var jitterA = (Math.random() - 0.5) * 0.34 * (0.3 + t);
    var jitterR = (Math.random() - 0.5) * 0.5 * (0.3 + t);
    var a = angle + jitterA;
    var r = radius + jitterR;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = (Math.random() - 0.5) * (0.16 + t * 0.9);
    pos[i * 3 + 2] = Math.sin(a) * r;
    var mix = t;
    var c = (arm === 0 ? CYAN : VIOLET).clone();
    c.lerp(WHITE, Math.max(0, 0.75 - mix) * 0.9); // hot white core
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  var mat = new THREE.PointsMaterial({
    size: 0.085, map: sprite, vertexColors: true, transparent: true,
    opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  galaxy.add(new THREE.Points(geo, mat));

  /* faint spiral guide lines echoing the logo strokes */
  function spiralLine(phase, color, opacity) {
    var pts = [];
    for (var k = 0; k <= 260; k++) {
      var tt = k / 260;
      var ang = tt * Math.PI * 4.4 + phase;
      var rr = 0.55 + tt * 6.6;
      pts.push(new THREE.Vector3(Math.cos(ang) * rr, 0.02, Math.sin(ang) * rr));
    }
    var lg = new THREE.BufferGeometry().setFromPoints(pts);
    var lm = new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: opacity });
    return new THREE.Line(lg, lm);
  }
  galaxy.add(spiralLine(0, 0x38e1ff, 0.16));
  galaxy.add(spiralLine(Math.PI, 0x8b5cf6, 0.16));

  /* starfield */
  var SCOUNT = reduced ? 250 : 900;
  var spos = new Float32Array(SCOUNT * 3);
  for (var s = 0; s < SCOUNT; s++) {
    var th = Math.random() * Math.PI * 2;
    var ph = Math.acos(2 * Math.random() - 1);
    var rad = 18 + Math.random() * 34;
    spos[s * 3] = rad * Math.sin(ph) * Math.cos(th);
    spos[s * 3 + 1] = rad * Math.cos(ph) * 0.6;
    spos[s * 3 + 2] = rad * Math.sin(ph) * Math.sin(th);
  }
  var sgeo = new THREE.BufferGeometry();
  sgeo.setAttribute("position", new THREE.BufferAttribute(spos, 3));
  var smat = new THREE.PointsMaterial({
    size: 0.14, map: sprite, color: 0xbcd2ff, transparent: true,
    opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending
  });
  scene.add(new THREE.Points(sgeo, smat));

  galaxy.rotation.x = 0.42; // tilted, seen from above at an angle

  /* pointer parallax */
  var tx = 0, ty = 0, mx = 0, my = 0;
  window.addEventListener("pointermove", function (e) {
    tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ty = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  /* pause when hero out of view or tab hidden */
  var running = true, heroVisible = true;
  new IntersectionObserver(function (entries) {
    heroVisible = entries[0].isIntersecting;
  }, { threshold: 0 }).observe(document.querySelector(".hero"));
  document.addEventListener("visibilitychange", function () {
    running = !document.hidden;
  });

  var clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    if (!running || !heroVisible) return;
    var dt = clock.getDelta();
    if (!reduced) {
      galaxy.rotation.y += dt * 0.12;
      mx += (tx - mx) * 0.04;
      my += (ty - my) * 0.04;
      camera.position.x = mx * 1.1;
      camera.position.y = 3.4 - my * 0.7;
      camera.lookAt(0, 0, 0);
    }
    renderer.render(scene, camera);
  }
  frame();

  window.addEventListener("resize", function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
