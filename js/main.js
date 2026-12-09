(function () {
  const albums = window.ALBUMS || [];
  const html = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(hover: none)").matches;
  gsap.registerPlugin(ScrollTrigger);
  gsap.ticker.lagSmoothing(0);

  // Utilidades
  const pad2 = (n) => String(n).padStart(2, "0");
  const fmtTrack = (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${pad2(s % 60)}`; };
  const fmtTotal = (ms) => { const m = Math.round(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)} h ${pad2(m % 60)} min` : `${m} min`; };
  const fmtHour = (T) => {
    const h = ((T % 24) + 24) % 24;
    const H = Math.floor(h), M = Math.floor((h - H) * 60);
    const h12 = H % 12 === 0 ? 12 : H % 12;
    return `${h12}:${pad2(M)} ${H < 12 ? "a. m." : "p. m."}`;
  };
  const featuring = (a) => { const o = a.artist.split(/ & |, /).filter((x) => x !== "Bad Bunny"); return o.length ? ` Con ${o.join(" y ")}.` : ""; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

  // Construcción de capítulos
  const host = document.getElementById("capitulos");
  const indexList = document.getElementById("indexList");
  albums.forEach((a, i) => {
    const total = a.tracks.reduce((s, t) => s + (t.ms || 0), 0);
    const c = Sky.colorsAt(a.hour);
    const sec = document.createElement("section");
    sec.className = "chapter";
    sec.id = `era-${a.slug}`;
    sec.dataset.index = i;
    sec.style.setProperty("--sky-top", Sky.css(c.top));
    sec.style.setProperty("--sky-hor", Sky.css(c.hor));
    sec.innerHTML = `
      <div class="chapter__pin">
        <div class="stage">
          <figure class="sun"><img src="${a.cover}" alt="Portada de ${a.name}" width="1200" height="1200" ${i ? 'loading="lazy"' : ""}></figure>
          <div class="stage__text" style="--cols:${a.side === "left" ? "7 / 13" : "1 / 7"}">
            <p class="stage__hour line"><span>${fmtHour(a.hour)}</span></p>
            <h2 class="stage__title line"><span>${a.name}</span></h2>
            <p class="stage__note line"><span>${a.note}</span></p>
            <p class="stage__meta line"><span>${a.dateText}. ${a.tracks.length} canciones, ${fmtTotal(total)}.${featuring(a)}</span></p>
          </div>
        </div>
      </div>
      <div class="chapter__tracks"><div class="wrap">
        <div class="tracks__head"><img src="${a.thumb}" alt="" loading="lazy"><div><b>${a.name}</b><span>${a.tracks.length} canciones. Tocá una para escuchar 30 segundos.</span></div></div>
        <ol class="tracks">
        ${a.tracks.map((t, k) => { const at = a.hour + a.tracks.slice(0, k).reduce((s2, x) => s2 + (x.ms || 0), 0) / 3600000; return `
          <li class="track" data-album="${i}" data-track="${k}">
            <button class="track__play" type="button" aria-label="Escuchar adelanto de ${t.name.replace(/"/g, "&quot;")}">
              <span class="track__n">${pad2(t.n)}</span><span class="track__name">${t.name}</span><span class="track__at" title="Hora a la que suena si el disco arranca a las ${fmtHour(a.hour)}">${fmtHour(at)}</span><span class="track__time">${fmtTrack(t.ms)}</span>
            </button>
          </li>`; }).join("")}
      </ol></div></div>`;
    host.appendChild(sec);
    const li = document.createElement("li");
    li.innerHTML = `<button class="index__link" type="button" data-target="era-${a.slug}"><small>${fmtHour(a.hour)}</small><img src="${a.thumb}" alt="" loading="lazy" width="44" height="44"><span>${a.name}</span></button>`;
    indexList.appendChild(li);
  });
  const dayRow = document.getElementById("finaleDay");
  if (dayRow) dayRow.innerHTML = albums.map((a) => `<a class="day__item" href="#era-${a.slug}"><img src="${a.thumb}" alt="${a.name}" loading="lazy" width="64" height="64"><span>${fmtHour(a.hour)}</span></a>`).join("");
  const hero = document.querySelector(".hero");
  const finale = document.querySelector(".finale");
  const chapters = Array.from(document.querySelectorAll(".chapter"));
  const skyTop = Sky.colorsAt(5.2), skyEnd = Sky.colorsAt(29.5);
  hero.style.setProperty("--sky-top", Sky.css(skyTop.top)); hero.style.setProperty("--sky-hor", Sky.css(skyTop.hor));
  finale.style.setProperty("--sky-top", Sky.css(skyEnd.top)); finale.style.setProperty("--sky-hor", Sky.css(skyEnd.hor));

  // Scroll suave sobre el reloj de GSAP
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ autoRaf: false, lerp: 0.075, wheelMultiplier: 0.85 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
  }

  // El cielo: una variable (T) para todo
  const canvas = document.getElementById("sky");
  const glOn = !reduce && Sky.init(canvas);
  if (!glOn) html.classList.add("no-gl");
  const state = { T: 4.5, sun: { x: 0.9, y: 0 }, target: { x: 0.9, y: 0 }, glow: 0.34, wantGlow: 0.34, vis: 0, wantVis: 0, pulse: 0, time: 0,
    cov: { x: 0.5, y: 0.5 }, covGlow: 0, wantCov: 0 };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!touch) addEventListener("pointermove", (e) => { mouse.tx = e.clientX / innerWidth - 0.5; mouse.ty = e.clientY / innerHeight - 0.5; }, { passive: true });

  const clock = document.getElementById("clock");
  const clockWord = document.getElementById("clockWord");
  const periodOf = (T) => { const h = ((T % 24) + 24) % 24;
    return h < 5.5 ? "madrugada" : h < 7.5 ? "amanece" : h < 11.5 ? "mañana" : h < 14 ? "mediodía" : h < 17.5 ? "tarde" : h < 19.5 ? "atardece" : h < 23.5 ? "noche" : "medianoche"; };
  let clockText = "", wordText = "";
  let activeCover = null; // { el, stage, side, p }
  // Dónde se posa cada portada: su propia columna (nunca sobre el texto) y una altura
  // que sale del arco solar: baja al amanecer y al atardecer, alta al mediodía y a medianoche.
  // Distancia de un elemento al borde de arriba del escenario, ignorando transformaciones
  function offTop(el, stage, r) {
    let y = 0, n = el;
    while (n && n !== stage) { y += n.offsetTop; n = n.offsetParent; }
    return n === stage ? y : el.getBoundingClientRect().top - r.top;
  }
  function placeCover(T) {
    if (!activeCover) return;
    const { el, stage, side, p } = activeCover;
    // El fade de salida sigue el progreso REAL del scroll: se completa siempre,
    // a cualquier velocidad. El retraso suave (p) queda solo para la entrada.
    const pr = activeCover.st ? activeCover.st.progress : p;
    const W = stage.clientWidth, H = stage.clientHeight;
    const r = stage.getBoundingClientRect();
    const half = el.offsetWidth / 2;
    const pad = parseFloat(getComputedStyle(stage).paddingLeft) || 24;
    const narrow = innerWidth < 900;
    const horizonPx = H * (narrow ? 0.07 : 0.10);
    let cx, cyFinal;
    if (narrow) {
      cx = W / 2;
      const text = stage.querySelector(".stage__text");
      // Posición del texto sin sus animaciones: si no, la portada sube y baja siguiendo al texto
      const tTop = text ? offTop(text, stage, r) : H * 0.6;
      const top = 96 + half, bottom = tTop - 16 - half;
      cyFinal = Math.max(top, Math.min(bottom, H * 0.38));
    } else {
      cx = side === "left" ? pad + (W - 2 * pad) * 0.25 : pad + (W - 2 * pad) * 0.75;
      if (side === "left") {
        const clockEl = document.querySelector(".corner--bl");
        const clockRight = clockEl ? clockEl.getBoundingClientRect().right - r.left : 0;
        cx = Math.max(cx, clockRight + 28 + half);
      }
      // Centrada en vertical con el bloque de texto (hora, título, nota y ficha), sin salirse del escenario
      const text = stage.querySelector(".stage__text");
      const kids = text ? text.children : [];
      let mid = H / 2;
      if (kids.length) {
        const last = kids[kids.length - 1];
        mid = (offTop(kids[0], stage, r) + offTop(last, stage, r) + last.offsetHeight) / 2;
      }
      const top = half + 32, bottom = H - horizonPx - half - 20;
      cyFinal = Math.max(top, Math.min(bottom, mid));
    }
    const rise = smooth(p / 0.5);
    // Al final del tramo la portada y el texto se desvanecen: el escenario se suelta vacío, sin corte.
    // Sale del progreso real, así el desvanecido llega a su fin aunque el scroll sea rapidísimo.
    const out = reduce ? 0 : smooth((pr - 0.86) / 0.14);
    // En pantallas angostas la portada no cruza el texto: aparece en su sitio, de abajo a arriba apenas, y se aclara
    const cy = (narrow ? cyFinal + (1 - rise) * 70 : lerp(H + half + 24, cyFinal, rise)) - out * 20;
    const rot = (1 - rise) * (side === "left" ? -6 : 6) * (narrow ? 0.5 : 1);
    const blur = reduce ? 0 : Math.round((1 - rise) * 22 * 10) / 10;
    const alpha = (narrow ? smooth(rise * 1.6) : 1) * (1 - out);
    gsap.set(el, { x: cx, y: cy, xPercent: -50, yPercent: -50, rotate: rot, autoAlpha: alpha, filter: blur > 0.2 ? `blur(${blur}px)` : "none" });
    const textEl = stage.querySelector(".stage__text");
    if (textEl) gsap.set(textEl, { autoAlpha: 1 - out, y: -out * 24 });
    // La portada trae su propia luz, que nace y se apaga con ella. El sol sigue su camino en el cielo.
    state.cov.x = (r.left + cx) / innerWidth;
    state.cov.y = 1 - (r.top + cy) / innerHeight;
    state.wantCov = rise * (1 - out);
  }
  // Dónde está el sol o la luna a una hora: su arco real. En teléfonos el arco se aplana en la franja
  // de arriba, justo bajo la barra, para no quedar detrás de la lista de canciones.
  function celestial(T) {
    const s = Sky.sunPos(T);
    const vis = smooth(clamp(s.y / 0.16, 0, 1)); // 0 bajo el horizonte, 1 ya alto
    if (innerWidth < 900) {
      const alt = clamp(s.y / 0.79, 0, 1);
      return { x: clamp(s.x, 0.18, 0.86), y: 0.74 + 0.12 * alt, vis, night: s.night };
    }
    return { x: s.x, y: s.y, vis, night: s.night };
  }
  // El scroll solo fija la hora objetivo; la hora que se ve la persigue con un retraso suave en cada cuadro.
  // Así un deslizamiento rápido del dedo o de la rueda nunca hace saltar el cielo, el reloj ni la portada.
  let Tgoal = null;
  function setT(T) {
    Tgoal = T;
    if (reduce || html.classList.contains("is-loading")) applyT(T);
  }
  function applyT(T) {
    state.T = T;
    const txt = fmtHour(T);
    if (txt !== clockText) { clockText = txt; clock.textContent = txt; }
    const w = periodOf(T);
    if (w !== wordText) { wordText = w; clockWord.textContent = w; }
    html.classList.toggle("is-night", Sky.colorsAt(T).dark > 0.5);
    const c = celestial(T);
    state.target.x = c.x; state.target.y = c.y; state.wantVis = c.vis;
    state.wantGlow = c.night ? 0.34 : 0.62;
    if (activeCover) placeCover(T);
  }
  let lastTick = 0;
  gsap.ticker.add((t) => {
    const dt = Math.min(0.1, t - lastTick || 0.016); lastTick = t;
    state.time = t;
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    const kS = reduce ? 1 : 1 - Math.exp(-dt * 5);
    if (Tgoal !== null && Tgoal !== state.T) {
      // Cerca del objetivo encaja exacto, así el reloj no se queda en 11:29 cuando la hora es 11:30
      const d = Tgoal - state.T;
      applyT(Math.abs(d) < 0.01 ? Tgoal : state.T + d * kS);
    }
    if (activeCover && !reduce) {
      if (activeCover.st) activeCover.p += (activeCover.st.progress - activeCover.p) * kS;
      placeCover(state.T);
    }
    if (!activeCover) state.wantCov = 0;
    // Todo lo del cielo se acerca a su objetivo con el mismo retraso suave: nada salta
    const k = reduce ? 1 : 1 - Math.exp(-dt * 4);
    state.sun.x += (state.target.x - state.sun.x) * k;
    state.sun.y += (state.target.y - state.sun.y) * k;
    state.vis += (state.wantVis - state.vis) * k;
    state.glow += (state.wantGlow - state.glow) * k;
    state.covGlow += (state.wantCov * (Sky.sunPos(state.T).night ? 0.75 : 1) - state.covGlow) * k;
    // Con una portada en escena el sol se atenúa y manda la luz de la portada.
    // En teléfonos, durante las listas, también baja para no competir con el texto.
    const listDim = innerWidth < 900 && (!activeCover || !activeCover.inside) && scrollY > 80 ? 0.6 : 1;
    const sunMul = (1 - 0.7 * state.covGlow) * listDim;
    if (glOn) Sky.render({ T: state.T, sun: { x: state.sun.x + mouse.x * 0.02, y: state.sun.y - mouse.y * 0.02 }, glow: state.glow * sunMul, pulse: state.pulse, time: t, size: 0.3, disc: sunMul, vis: state.vis, cov: state.cov, covGlow: state.covGlow });
  });

  // Revelado de líneas
  const reveal = (root) => {
    if (reduce) return null;
    const lines = root.querySelectorAll(".line > span");
    gsap.set(lines, { autoAlpha: 0, y: 36 });
    return gsap.to(lines, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.09, paused: true });
  };

  // Portada: el sol sube de 5:00 a 6:00
  const heroTl = reveal(hero);
  const heroST = ScrollTrigger.create({
    trigger: hero, start: "top top", end: "bottom bottom",
    onUpdate: (s) => {
      setT(lerp(5.0, 6.0, s.progress));
      if (!reduce) gsap.set(".hero__in", { yPercent: -18 * smooth((s.progress - 0.45) / 0.5), autoAlpha: 1 - smooth((s.progress - 0.4) / 0.5) });
      if (!reduce) gsap.set("#heroPhoto", { opacity: 0.92 * (1 - smooth((s.progress - 0.3) / 0.5)), y: -60 * smooth((s.progress - 0.3) / 0.6) });
    },
  });

  // Capítulos: cada portada sube desde el horizonte hasta su lugar mientras avanza la hora
  let prevT = 6.0;
  const chapterSTs = [];
  const chapterCovers = [];
  chapters.forEach((sec, i) => {
    const a = albums[i];
    const pin = sec.querySelector(".chapter__pin");
    const stage = sec.querySelector(".stage");
    const sun = sec.querySelector(".sun");
    const side = a.side;
    const from = prevT, to = a.hour;
    prevT = a.hour;
    // Las líneas del texto entran y salen atadas al scroll (scrub): a cualquier velocidad
    // de scroll el texto se revela y se esfuma igual, nunca queda a medias.
    const tl = reveal(sec.querySelector(".stage__text"));
    if (tl) ScrollTrigger.create({ trigger: pin, start: "top 75%", end: "top 12%", animation: tl, scrub: 0.6 });
    const cover = { el: sun, stage, side, hour: to, p: 0, inside: false };
    const activate = (p) => { if (reduce) cover.p = p; activeCover = cover; cover.inside = true; };
    gsap.set(sun, { autoAlpha: 0 });
    // Antes del tramo (mientras la lista anterior pasa) la hora se queda quieta; la portada solo
    // existe mientras su tramo está activo, así el sol del cielo y la portada nunca se pisan.
    ScrollTrigger.create({
      trigger: pin, start: "top bottom", end: "top top",
      onEnter: () => setT(from), onEnterBack: () => setT(from),
      onUpdate: () => { if (activeCover !== cover) setT(from); },
    });
    cover.st = ScrollTrigger.create({
      trigger: pin, start: "top top", end: "bottom bottom",
      // Al entrar la portada arranca desde su extremo (abajo si se baja, posada si se sube) y el ticker la
      // lleva suave hasta el progreso real: aunque el scroll entre de golpe, nunca aparece ya ubicada.
      onEnter: (s) => { if (!reduce) cover.p = 0; activate(s.progress); },
      onEnterBack: (s) => { if (!reduce) cover.p = 1; activate(s.progress); },
      // Al salir del tramo la portada sigue activa un momento: el ticker termina de hundirla
      // (si se sube) o de apagar su luz. Nunca queda congelada a medias por un scroll veloz.
      onLeave: () => { cover.inside = false; setT(to); },
      onLeaveBack: () => { cover.inside = false; setT(from); },
      onUpdate: (s) => { activate(s.progress); setT(lerp(from, to, smooth(s.progress / 0.55))); },
    });
    chapterSTs.push({ st: cover.st, from, to });
    chapterCovers.push(cover);
    if (reduce) { activate(1); placeCover(to); activeCover = null; }
  });
  const finaleST = ScrollTrigger.create({
    trigger: finale, start: "top bottom", end: "top top",
    onUpdate: (s) => { activeCover = null; setT(lerp(27, 29.5, s.progress)); },
  });
  // La hora que corresponde a la posición actual del scroll (los disparadores ya saben su progreso tras un refresh).
  // Sirve al cargar con el scroll restaurado por el navegador: sin esto la página quedaba en 5:00 a. m. a mitad del día.
  function currentT() {
    let T = 5 + heroST.progress;
    chapterSTs.forEach((c) => { if (c.st.progress > 0) T = lerp(c.from, c.to, smooth(c.st.progress / 0.55)); });
    if (finaleST.progress > 0) T = lerp(27, 29.5, finaleST.progress);
    return T;
  }
  addEventListener("resize", () => { if (activeCover) placeCover(state.T); });
  ScrollTrigger.create({ start: 80, onEnter: () => html.classList.add("has-scrolled"), onLeaveBack: () => html.classList.remove("has-scrolled") });

  // Loader: el reloj cuenta de 4:30 a 5:00 mientras cargan la fuente y la primera portada
  const firstCover = document.querySelector(".sun img");
  const ready = Promise.all([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise((r) => { if (!firstCover || firstCover.complete) r(); else { firstCover.onload = r; firstCover.onerror = r; } }),
  ]);
  const prog = { p: 0 };
  const count = gsap.to(prog, { p: 1, duration: reduce ? 0.2 : 1.4, ease: "power1.inOut", onUpdate: () => setT(4.5 + 0.5 * prog.p) });
  Promise.all([ready, new Promise((r) => count.eventCallback("onComplete", r))]).then(() => {
    ScrollTrigger.refresh();
    const target = currentT();
    if (reduce) applyT(target); Tgoal = target; // el retraso suave del ticker la lleva hasta ahí
    // Si el navegador restauró el scroll en mitad de un tramo, activar su portada: sube desde abajo
    chapterCovers.forEach((c) => { if (!reduce && c.st.progress > 0 && c.st.progress < 1) { c.p = 0; activeCover = c; } });
    gsap.timeline()
      .to("#curtain", { autoAlpha: 0, duration: reduce ? 0.2 : 1.1, ease: "expo.inOut" })
      .add(() => { html.classList.remove("is-loading"); }, reduce ? 0 : "-=0.6")
      .add(() => { if (heroTl) heroTl.play(); }, reduce ? 0 : "-=0.7");
  });
  setTimeout(() => { if (html.classList.contains("is-loading")) { count.progress(1); } }, 5000);

  // Índice
  const indexBtn = document.getElementById("indexBtn");
  const indexMenu = document.getElementById("indexMenu");
  const indexClose = document.getElementById("indexClose");
  const indexLinks = () => Array.from(indexMenu.querySelectorAll("button"));
  function openIndex() {
    indexMenu.hidden = false;
    indexBtn.setAttribute("aria-expanded", "true");
    if (lenis) lenis.stop();
    const items = indexMenu.querySelectorAll(".index__link, .index__head, .index__close");
    if (!reduce) gsap.fromTo(items, { autoAlpha: 0, yPercent: 30 }, { autoAlpha: 1, yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.05 });
    indexLinks()[0].focus();
  }
  function closeIndex() {
    indexMenu.hidden = true;
    indexBtn.setAttribute("aria-expanded", "false");
    if (lenis) lenis.start();
    indexBtn.focus();
  }
  indexBtn.addEventListener("click", () => (indexMenu.hidden ? openIndex() : closeIndex()));
  indexClose.addEventListener("click", closeIndex);
  // Ir a un capítulo: no al borde de la sección (ahí la portada todavía no salió), sino al punto
  // del tramo donde la portada ya está posada y el texto a la vista.
  function chapterY(target) {
    const pin = target.querySelector(".chapter__pin");
    if (!pin) return target.getBoundingClientRect().top + scrollY;
    const top = pin.getBoundingClientRect().top + scrollY;
    return top + Math.max(0, pin.offsetHeight - innerHeight) * 0.62;
  }
  function goTo(target) {
    const y = chapterY(target);
    if (lenis) lenis.scrollTo(y, { duration: 1.6 }); else scrollTo(0, y);
  }
  indexMenu.addEventListener("click", (e) => {
    const b = e.target.closest(".index__link");
    if (!b) return;
    const target = document.getElementById(b.dataset.target);
    closeIndex();
    goTo(target);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !indexMenu.hidden) closeIndex();
    if (e.key === "Tab" && !indexMenu.hidden) {
      const f = indexLinks(); const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    }
  });
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const t = document.querySelector(a.getAttribute("href"));
    if (!t) return;
    e.preventDefault();
    if (t.classList.contains("chapter")) goTo(t);
    else if (lenis) lenis.scrollTo(t, { duration: 1.6 }); else t.scrollIntoView();
  }));

  // Reproductor de adelantos
  const audio = document.getElementById("audio");
  const player = document.getElementById("player");
  const bar = document.getElementById("playerBar");
  const thumb = document.getElementById("playerThumb");
  const pTrack = document.getElementById("playerTrack");
  const pAlbum = document.getElementById("playerAlbum");
  const toggle = document.getElementById("playerToggle");
  let playing = null;
  const setPulse = (v) => gsap.to(state, { pulse: v, duration: 0.8, ease: "power2.out", overwrite: true });
  function markRow() {
    document.querySelectorAll(".track.is-playing").forEach((el) => el.classList.remove("is-playing"));
    if (!playing) return;
    const row = document.querySelector(`.track[data-album="${playing.album}"][data-track="${playing.track}"]`);
    if (row) row.classList.add("is-playing");
  }
  function play(ai, ti) {
    const a = albums[ai], t = a.tracks[ti];
    if (!t || !t.preview) return;
    playing = { album: ai, track: ti };
    audio.src = t.preview;
    audio.play().catch(() => {});
    thumb.src = a.thumb;
    pTrack.textContent = t.name;
    pAlbum.textContent = `${a.name}. Adelanto de 30 segundos`;
    player.classList.add("is-open");
    player.classList.remove("is-paused");
    html.classList.add("has-player");
    markRow();
  }
  host.addEventListener("click", (e) => {
    const btn = e.target.closest(".track__play");
    if (!btn) return;
    const li = btn.closest(".track");
    const ai = Number(li.dataset.album), ti = Number(li.dataset.track);
    if (playing && playing.album === ai && playing.track === ti) { if (audio.paused) audio.play(); else audio.pause(); return; }
    play(ai, ti);
  });
  toggle.addEventListener("click", () => { if (audio.paused) audio.play(); else audio.pause(); });
  document.getElementById("playerClose").addEventListener("click", () => {
    audio.pause(); audio.removeAttribute("src"); audio.load();
    playing = null; markRow(); setPulse(0);
    player.classList.remove("is-open");
    html.classList.remove("has-player");
  });
  audio.addEventListener("pause", () => { player.classList.add("is-paused"); toggle.setAttribute("aria-label", "Reproducir"); setPulse(0); });
  audio.addEventListener("play", () => { player.classList.remove("is-paused"); toggle.setAttribute("aria-label", "Pausar"); setPulse(1); });
  audio.addEventListener("timeupdate", () => { if (audio.duration) bar.style.setProperty("--p", `${(audio.currentTime / audio.duration) * 100}%`); });
  audio.addEventListener("ended", () => {
    if (!playing) return;
    const next = playing.track + 1;
    if (albums[playing.album].tracks[next]) play(playing.album, next); else player.classList.add("is-paused");
  });
})();
