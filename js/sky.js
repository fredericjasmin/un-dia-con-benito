// El cielo: una sola variable (la hora, T) decide colores, sol o luna, estrellas y tinta.
// T va de 4.5 (madrugada) a 29.5 (5:30 a. m. del día siguiente).
window.Sky = (function () {
  const KEYS = [
    // hora, cielo arriba, horizonte, color del sol/luna, estrellas, oscuro
    [4.5, "#0a0c1f", "#2a2650", "#e9ecff", 1.0, 1],
    [5.5, "#1b1f45", "#d1704f", "#ffb27a", 0.5, 1],
    [6.5, "#7d9fd6", "#ffd9a3", "#fff0c2", 0.0, 0],
    [10.0, "#6fb0ec", "#e3f3fb", "#fff6d6", 0.0, 0],
    [12.5, "#4f9ee8", "#ffe66d", "#fffbe6", 0.0, 0],
    [16.0, "#6aa7e0", "#ffc98a", "#fff1c8", 0.0, 0],
    [18.5, "#5a2d7a", "#ff6a2a", "#ffb070", 0.0, 1],
    [21.0, "#0b1038", "#5a2a8a", "#dfe3ff", 0.8, 1],
    [23.5, "#06070f", "#2b2234", "#e9ecff", 1.0, 1],
    [24.0, "#030308", "#1a1a1f", "#e9ecff", 1.0, 1],
    [27.0, "#0c0507", "#4a1410", "#ff8a5c", 0.7, 1],
    [28.5, "#0a0c1f", "#2a2650", "#e9ecff", 1.0, 1],
    [29.5, "#1b1f45", "#d1704f", "#ffb27a", 0.5, 1],
  ].map((k) => [k[0], hex(k[1]), hex(k[2]), hex(k[3]), k[4], k[5]]);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const css = (c) => `rgb(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)})`;

  function colorsAt(T) {
    T = Math.max(KEYS[0][0], Math.min(KEYS[KEYS.length - 1][0], T));
    let i = 0;
    while (i < KEYS.length - 2 && T > KEYS[i + 1][0]) i++;
    const a = KEYS[i], b = KEYS[i + 1];
    const t = (T - a[0]) / (b[0] - a[0]);
    return {
      top: mix(a[1], b[1], t), hor: mix(a[2], b[2], t), sun: mix(a[3], b[3], t),
      stars: a[4] + (b[4] - a[4]) * t, dark: a[5] + (b[5] - a[5]) * t,
    };
  }

  // Posición del sol (de día) o la luna (de noche) en el cielo: x de izquierda a derecha,
  // y desde el horizonte (0) hasta arriba (1).
  function sunPos(T) {
    const h = ((T % 24) + 24) % 24;
    let f, night = false;
    if (h >= 6 && h <= 18.5) f = (h - 6) / 12.5;
    else { night = true; const hh = h < 6 ? h + 24 : h; f = Math.max(0, Math.min(1, (hh - 19) / 10)); }
    // De día el sol cruza de izquierda (este) a derecha (oeste), saliendo a la derecha del reloj.
    // De noche la luna se queda en la mitad derecha, lejos de las listas de canciones.
    // La altura empieza y termina un poco bajo el horizonte: el sol se pone y la luna sale sin verse,
    // así el cambio de uno a otro nunca aparece como un salto.
    const x = night ? 0.62 + 0.28 * f : 0.34 + 0.46 * f;
    return { x, y: -0.04 + 0.83 * Math.sin(Math.PI * f), night };
  }

  const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
  const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform vec2 uRes; uniform float uTime;
uniform vec3 uTop, uHor, uSunC; uniform vec2 uSun;
uniform float uStars, uGlow, uDark, uPulse, uSize, uDisc, uVis;
uniform vec2 uCov; uniform float uCovGlow;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a*noise(p); p = p * 2.03 + 17.0; a *= 0.5; } return v; }
void main(){
  vec2 uv = vUv; float ar = uRes.x / uRes.y;
  float g = pow(uv.y, 1.3);
  vec3 col = mix(uHor, uTop, g);
  float n = fbm(vec2(uv.x * ar * 3.2 + uTime * 0.02, uv.y * 3.6 - uTime * 0.005));
  col += (n - 0.5) * 0.04 * (1.0 - uDark * 0.6);
  vec2 d = (uv - uSun) * vec2(ar, 1.0);
  float r = length(d) / uSize;
  float glow = exp(-r * r * 6.0) * 0.9 + exp(-r * 4.0) * 0.35;
  glow *= uGlow * uVis * (1.0 + uPulse * 0.12 * sin(uTime * 5.5));
  // Luz propia de la portada: aparece con ella y se apaga con ella, independiente del sol
  vec2 dc = (uv - uCov) * vec2(ar, 1.0);
  float rc = length(dc);
  float cglow = (exp(-rc * rc * 6.0) * 0.9 + exp(-rc * 4.0) * 0.35) * uCovGlow * (1.0 + uPulse * 0.12 * sin(uTime * 5.5));
  col = mix(col, uSunC, clamp(glow + cglow, 0.0, 0.95));
  float disc = (1.0 - smoothstep(0.024, 0.03, length(d))) * uDisc * uVis;
  col = mix(col, min(uSunC + 0.12, vec3(1.0)), disc);
  if (uStars > 0.0) {
    vec2 sp = floor(uv * uRes / 2.2);
    float s = hash(sp);
    float tw = 0.55 + 0.45 * sin(uTime * 1.6 + s * 60.0);
    float star = step(0.9992, s) * tw;
    col += star * uStars * 0.85 * smoothstep(0.15, 0.8, uv.y);
  }
  col += (hash(uv * uRes + fract(uTime)) - 0.5) * 0.04;
  gl_FragColor = vec4(col, 1.0);
}`;

  let gl, prog, U = {}, canvas, w = 0, h = 0;
  function init(c) {
    canvas = c;
    try { gl = c.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" }); } catch (e) { gl = null; }
    if (!gl) return false;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ["uRes", "uTime", "uTop", "uHor", "uSunC", "uSun", "uStars", "uGlow", "uDark", "uPulse", "uSize", "uDisc", "uVis", "uCov", "uCovGlow"].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
    resize();
    addEventListener("resize", resize);
    return true;
  }
  function resize() {
    if (!gl) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = Math.floor(innerWidth * dpr); h = Math.floor(innerHeight * dpr);
    canvas.width = w; canvas.height = h;
    gl.viewport(0, 0, w, h);
  }
  // state: { T, sun: {x, y}, glow, pulse, time }
  function render(s) {
    if (!gl || document.hidden) return;
    const c = colorsAt(s.T);
    gl.uniform2f(U.uRes, w, h);
    gl.uniform1f(U.uTime, s.time);
    gl.uniform3fv(U.uTop, c.top);
    gl.uniform3fv(U.uHor, c.hor);
    gl.uniform3fv(U.uSunC, c.sun);
    gl.uniform2f(U.uSun, s.sun.x, s.sun.y);
    gl.uniform1f(U.uStars, c.stars);
    gl.uniform1f(U.uGlow, s.glow);
    gl.uniform1f(U.uDark, c.dark);
    gl.uniform1f(U.uPulse, s.pulse);
    gl.uniform1f(U.uSize, s.size || 1);
    gl.uniform1f(U.uDisc, s.disc == null ? 1 : s.disc);
    gl.uniform1f(U.uVis, s.vis == null ? 1 : s.vis);
    gl.uniform2f(U.uCov, s.cov ? s.cov.x : 0.5, s.cov ? s.cov.y : 0.5);
    gl.uniform1f(U.uCovGlow, s.covGlow || 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return { init, render, colorsAt, sunPos, css };
})();
