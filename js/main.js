/* ============================================================
   Regalo de cumpleaños — lógica
   ============================================================ */
(function () {
  "use strict";

  var CFG = window.REGALO;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------
     1) Pintar contenido desde la configuración
     ------------------------------------------------------------ */
  function renderContent() {
    document.title = "Para " + CFG.nombre + " 💗";
    $("#hero-name").textContent = CFG.nombre;

    // Foto principal (portada)
    var heroImg = $("#hero-photo img");
    heroImg.src = CFG.fotos[0].src;
    heroImg.alt = CFG.fotos[0].alt;
    heroImg.style.objectPosition = CFG.fotos[0].posicion || "50% 50%";

    // Mensaje
    $("#msg-title").textContent = CFG.titulo;
    var body = $("#msg-body");
    CFG.mensaje.forEach(function (txt, i) {
      var p = document.createElement("p");
      p.textContent = txt;
      p.style.transitionDelay = (0.5 + i * 0.7) + "s";
      body.appendChild(p);
    });
    var last = document.createElement("p");
    last.textContent = CFG.despedida;
    last.style.transitionDelay = (0.5 + CFG.mensaje.length * 0.7) + "s";
    last.style.fontWeight = "600";
    last.style.color = "var(--pink-dd)";
    body.appendChild(last);
    $("#msg-sign").textContent = "Con cariño ✨";

    // Álbum
    var grid = $("#album-grid");
    CFG.fotos.forEach(function (f, i) {
      var fig = document.createElement("figure");
      fig.className = "polaroid p" + (i + 1);
      fig.style.setProperty("--delay", (i * 0.25) + "s");

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pic";
      btn.setAttribute("aria-label", "Ver foto en grande");

      var img = document.createElement("img");
      img.src = f.src;
      img.alt = f.alt;
      img.loading = "lazy";
      img.decoding = "async";
      img.style.objectPosition = f.posicion || "50% 50%";
      btn.appendChild(img);

      var cap = document.createElement("figcaption");
      cap.textContent = f.leyenda || "";

      fig.appendChild(btn);
      fig.appendChild(cap);
      grid.appendChild(fig);

      btn.addEventListener("click", function () { openLightbox(f.src, f.alt); });
    });

    $("#final-phrase").textContent = CFG.fraseFinal;
  }

  /* ------------------------------------------------------------
     2) Partículas: confeti, corazones, pétalos y estrellas
     ------------------------------------------------------------ */
  var canvas = $("#fx");
  var ctx = canvas.getContext("2d");
  var W = 0, H = 0, DPR = 1;
  var parts = [];
  var ambientRate = 0;        // partículas por segundo
  var ambientAcc = 0;
  var lastT = 0;

  var COLORS = ["#ffb3d1", "#f48fb6", "#e4d6ff", "#c3a8f3", "#f5e3ac", "#d4af6a", "#ffffff", "#ffd3e4"];
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function makeParticle(x, y, burst) {
    var r = Math.random();
    var type = r < 0.30 ? "heart" : r < 0.55 ? "petal" : r < 0.82 ? "confetti" : "star";
    var p = {
      type: type, x: x, y: y,
      size: type === "confetti" ? rand(6, 11) : type === "star" ? rand(7, 13) : rand(9, 17),
      rot: rand(0, Math.PI * 2), vr: rand(-3, 3),
      color: pick(COLORS),
      sway: rand(0.6, 1.6), swayPh: rand(0, 6.28),
      life: 0, max: rand(6, 11), tilt: rand(0, 6.28)
    };
    if (type === "petal") p.color = pick(["#ffc2d9", "#ffb3d1", "#ffd9e8", "#f7a8c8", "#eadcff"]);
    if (type === "heart") p.color = pick(["#f48fb6", "#ff9ec4", "#e0709f", "#c9a6f2", "#ffc2d9"]);
    if (burst) {
      var a = rand(-Math.PI, 0) + rand(-0.4, 0.4);
      var sp = rand(260, 780);
      p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp;
      p.burst = true;
    } else {
      p.vx = rand(-18, 18); p.vy = rand(45, 120);
    }
    return p;
  }

  function burst(x, y, n) {
    if (reduceMotion) n = Math.round(n / 3);
    for (var i = 0; i < n; i++) parts.push(makeParticle(x, y, true));
  }

  function rainFromTop(n) {
    for (var i = 0; i < n; i++) {
      var p = makeParticle(rand(0, W), rand(-40, -10), false);
      p.vy = rand(70, 170);
      parts.push(p);
    }
  }

  function drawHeart(s) {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s * 0.9, -s * 0.2, -s * 0.5, -s * 0.9, 0, -s * 0.4);
    ctx.bezierCurveTo(s * 0.5, -s * 0.9, s * 0.9, -s * 0.2, 0, s * 0.35);
    ctx.closePath();
    ctx.fill();
  }
  function drawPetal(s) {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.9, -s * 0.5, s * 0.7, s * 0.7, 0, s);
    ctx.bezierCurveTo(-s * 0.7, s * 0.7, -s * 0.9, -s * 0.5, 0, -s);
    ctx.fill();
  }
  function drawStar(s) {
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var rr = i % 2 === 0 ? s : s * 0.28;
      var a = (Math.PI / 4) * i;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  }

  function frame(t) {
    var dt = Math.min((t - lastT) / 1000 || 0, 0.05);
    lastT = t;
    ctx.clearRect(0, 0, W, H);

    // lluvia suave continua
    ambientAcc += ambientRate * dt;
    while (ambientAcc >= 1) { ambientAcc -= 1; rainFromTop(1); }

    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life += dt;

      if (p.burst) {
        p.vx *= Math.pow(0.12, dt);          // frena
        p.vy = p.vy * Math.pow(0.12, dt) + 520 * dt * 0.55; // gravedad suave
        if (p.life > 0.9) { p.burst = false; p.vy = Math.max(p.vy, 60); }
      } else {
        p.vy += 6 * dt;
      }
      p.x += (p.vx + Math.sin(p.life * p.sway * 2 + p.swayPh) * 28) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;

      var fadeIn = Math.min(p.life / 0.25, 1);
      var alpha = fadeIn;
      if (p.y > H + 30 || p.life > p.max + 6) { parts.splice(i, 1); continue; }
      if (p.y > H - 120) alpha *= Math.max((H + 30 - p.y) / 150, 0);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.fillStyle = p.color;

      if (p.type === "confetti") {
        ctx.rotate(p.rot);
        ctx.scale(1, Math.abs(Math.cos(p.life * 4 + p.tilt)) * 0.9 + 0.15);
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else if (p.type === "heart") {
        ctx.rotate(Math.sin(p.life * 2 + p.swayPh) * 0.4);
        drawHeart(p.size);
      } else if (p.type === "petal") {
        ctx.rotate(p.rot);
        ctx.scale(0.55, Math.abs(Math.cos(p.life * 2 + p.tilt)) * 0.5 + 0.5);
        drawPetal(p.size);
      } else {
        ctx.rotate(p.rot);
        ctx.shadowColor = "rgba(245,227,172,.9)";
        ctx.shadowBlur = 8;
        ctx.globalAlpha = alpha * (0.55 + 0.45 * Math.sin(p.life * 6 + p.tilt));
        drawStar(p.size);
      }
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------
     3) Música (cajita de música instrumental o archivo propio)
     ------------------------------------------------------------ */
  var music = (function () {
    var actx = null, master = null, delay = null, timer = null, nextStart = 0;
    var el = null;      // <audio> si se usa archivo propio
    var playing = false;
    var BEAT = 0.72;

    // "Cumpleaños feliz" — (semitonos sobre G4, duración en tiempos)
    var BASE = 67;
    var MELODY = [
      [0,.75],[0,.25],[2,1],[0,1],[5,1],[4,2],
      [0,.75],[0,.25],[2,1],[0,1],[7,1],[5,2],
      [0,.75],[0,.25],[12,1],[9,1],[5,1],[4,1],[2,2],
      [10,.75],[10,.25],[9,1],[5,1],[7,1],[5,3]
    ];
    var TOTAL = MELODY.reduce(function (s, n) { return s + n[1]; }, 0);

    function freq(semi) { return 440 * Math.pow(2, (BASE + semi - 69) / 12); }

    function setup() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      actx = new AC();
      master = actx.createGain();
      master.gain.value = 0.5;
      master.connect(actx.destination);

      // eco suave para dar sensación de "cajita de música"
      delay = actx.createDelay(1.0);
      delay.delayTime.value = 0.36;
      var fb = actx.createGain(); fb.gain.value = 0.32;
      var wet = actx.createGain(); wet.gain.value = 0.35;
      delay.connect(fb); fb.connect(delay);
      delay.connect(wet); wet.connect(master);
      return true;
    }

    function bell(f, t, dur) {
      var g = actx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.32, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur * 1.9, 0.9));
      g.connect(master); g.connect(delay);

      [[1, "sine", 1], [2, "sine", 0.28], [3.01, "triangle", 0.07]].forEach(function (h) {
        var o = actx.createOscillator();
        var hg = actx.createGain();
        o.type = h[1]; o.frequency.value = f * h[0];
        hg.gain.value = h[2];
        o.connect(hg); hg.connect(g);
        o.start(t); o.stop(t + Math.max(dur * 1.9, 0.9) + 0.1);
      });
    }

    function pass() {
      var t = nextStart;
      MELODY.forEach(function (n) {
        bell(freq(n[0]), t, n[1] * BEAT);
        t += n[1] * BEAT;
      });
      // pequeño destello final
      bell(freq(12), t + 0.1, 1.2);
      bell(freq(16), t + 0.28, 1.2);
      nextStart = t + 3.2; // pausa antes de repetir
    }

    function tick() {
      if (actx && actx.state === "running" && actx.currentTime >= nextStart - 0.6) pass();
    }

    return {
      start: function () {
        if (playing) return;
        playing = true;
        if (CFG.musicaArchivo) {
          if (!el) { el = new Audio(CFG.musicaArchivo); el.loop = true; el.volume = 0.6; }
          var pr = el.play();
          if (pr && pr.catch) pr.catch(function () { playing = false; ui(false); });
          return;
        }
        if (!actx && !setup()) { playing = false; return; }
        var go = function () {
          if (nextStart < actx.currentTime) nextStart = actx.currentTime + 0.15;
          if (!timer) timer = setInterval(tick, 300);
          tick();
        };
        if (actx.state === "suspended") actx.resume().then(go); else go();
      },
      stop: function () {
        playing = false;
        if (el) el.pause();
        if (actx) actx.suspend();
      },
      isOn: function () { return playing; }
    };
  })();

  var musicBtn = $("#music-btn");
  function ui(on) {
    musicBtn.setAttribute("aria-pressed", on ? "true" : "false");
    musicBtn.setAttribute("aria-label", on ? "Silenciar música" : "Activar música");
  }
  musicBtn.addEventListener("click", function () {
    if (music.isOn()) { music.stop(); ui(false); }
    else { music.start(); ui(true); }
  });

  /* ------------------------------------------------------------
     4) Apertura del regalo
     ------------------------------------------------------------ */
  var intro = $("#intro");
  var openBtn = $("#open-btn");
  var giftPage = $("#gift");
  var opened = false;

  function observeReveals() {
    var items = document.querySelectorAll(".reveal, .polaroid");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (e) { e.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (e) { io.observe(e); });
  }

  function openGift() {
    if (opened) return;
    opened = true;
    openBtn.disabled = true;
    intro.classList.add("opening");

    // música (el clic es el permiso del navegador para sonar)
    music.start(); ui(true);

    // celebración inicial
    var r = openBtn.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    burst(cx, cy, 90);
    setTimeout(function () { burst(W * 0.2, H * 0.75, 50); burst(W * 0.8, H * 0.75, 50); }, 350);
    setTimeout(function () { burst(W / 2, H * 0.55, 70); }, 700);
    ambientRate = reduceMotion ? 3 : 16;

    setTimeout(function () {
      intro.classList.add("leaving");
      giftPage.hidden = false;
      musicBtn.hidden = false;
      document.body.classList.remove("locked");
      window.scrollTo(0, 0);
      // forzar reflow para que arranquen las animaciones de entrada
      void giftPage.offsetWidth;
      document.body.classList.add("opened");
      observeReveals();
    }, 1250);

    setTimeout(function () { intro.hidden = true; }, 2300);

    // la lluvia baja a un ritmo más tranquilo y se queda de fondo
    setTimeout(function () { ambientRate = reduceMotion ? 1 : 5; }, 7000);
  }
  openBtn.addEventListener("click", openGift);

  /* ------------------------------------------------------------
     5) Más confeti + foto ampliada
     ------------------------------------------------------------ */
  $("#more-confetti").addEventListener("click", function (e) {
    var r = e.currentTarget.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 80);
    burst(W * 0.15, H * 0.8, 40);
    burst(W * 0.85, H * 0.8, 40);
    rainFromTop(40);
  });

  var lb = $("#lightbox"), lbImg = $("img", lb);
  function openLightbox(src, alt) {
    lbImg.src = src; lbImg.alt = alt || "";
    lb.hidden = false;
    document.body.classList.add("locked");
    $(".lb-close", lb).focus();
  }
  function closeLightbox() {
    lb.hidden = true;
    document.body.classList.remove("locked");
  }
  lb.addEventListener("click", function (e) { if (e.target !== lbImg) closeLightbox(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !lb.hidden) closeLightbox(); });

  // Pausa la música si la pestaña queda en segundo plano y la retoma al volver
  var wasPlaying = false;
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { wasPlaying = music.isOn(); if (wasPlaying) music.stop(); }
    else if (wasPlaying) { music.start(); wasPlaying = false; ui(true); }
  });

  /* ------------------------------------------------------------
     Inicio
     ------------------------------------------------------------ */
  renderContent();
  resize();
  window.addEventListener("resize", resize);
  document.body.classList.add("locked");
  ambientRate = reduceMotion ? 1 : 4;   // pétalos y corazones suaves ya en la pantalla inicial
  requestAnimationFrame(function (t) { lastT = t; frame(t); });
})();
