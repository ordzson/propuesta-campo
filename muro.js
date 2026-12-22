/* Propuesta 3 · Muro en flor
   Cada flor es un disco con resorte: se aparta del puntero, gira con la caricia y voltea al cambiar de color. */
{
const { $, $$, puntero: P, escena, lienzo, limita, reducido, ramo } = D;
const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const GAMAS = {
  todos: ['lirio-rosa', 'girasol', 'lirio-morado', 'rosa', 'margarita', 'lirio', 'gerbera', 'lirio-fucsia', 'tulipan', 'lirio-palo', 'lirio-amarillo', 'cerezo-3', 'clavel-azul', 'lirio-durazno', 'cerezo-1'],
  rojo: ['lirio', 'lirio-fucsia', 'lirio', 'tulipan'], rosado: ['rosa', 'lirio-rosa', 'lirio-palo', 'rosa', 'tulipan'],
  amarillo: ['girasol', 'gerbera', 'lirio-amarillo', 'girasol', 'lirio-durazno'], blanco: ['margarita', 'cerezo-3', 'margarita', 'cerezo-1', 'cerezo-4'], morado: ['lirio-morado', 'lirio-morado', 'clavel-azul'],
};
const FONDO = { todos: [121, 33, 71], rojo: [84, 14, 34], rosado: [146, 44, 89], amarillo: [203, 137, 12], blanco: [208, 180, 162], morado: [54, 24, 84] };
// el claro es una superelipse: deja sitio a las esquinas del texto
const EXP = 2.7, borde = (t, a, b) => { const c = Math.cos(t), s = Math.sin(t); return [Math.sign(c) * Math.pow(Math.abs(c), 2 / EXP) * a, Math.sign(s) * Math.pow(Math.abs(s), 2 / EXP) * b]; };
const datos = f => D.flores[f] || D.extras[f];

/* Hoja de recortes: todas las flores del muro en un solo lienzo y en tres tamaños. Se arma una vez, por partes, y cada cuadro solo copia. */
const TALLAS = [1.38, 1, .68], ancho = f => 2.12 * (f.e < .6 ? .62 : f.e < .8 ? .72 : 1), FLORES = [...new Set(Object.values(GAMAS).flat())];
async function hojaMuro(R, sigue) { // R = radio base en píxeles reales
  const ps = []; let X = 0, Y = 0, alto = 0; const W = 2048;
  for (const t of TALLAS) for (const n of FLORES) {
    const im = D.lista('brote:' + n); if (!im) continue; const f = datos(n), w = ancho(f) * R * t, a = im.width / 1.2, k = w / a, sw = Math.ceil(im.width * k), sh = Math.ceil(im.height * k);
    if (X + sw > W) { X = 0; Y += alto + 2; alto = 0; } ps.push({ n, t, im, x: X, y: Y, w: sw, h: sh, ox: w * (.1 + f.c[0]), oy: w * .1 + (im.height * k - w * .2) * f.c[1] }); X += sw + 2; alto = Math.max(alto, sh);
  }
  const c = document.createElement('canvas'); c.width = W; c.height = Y + alto; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; const o = {}; let t0 = performance.now();
  for (const p of ps) { x.drawImage(p.im, p.x, p.y, p.w, p.h); (o[p.n] ||= {})[p.t] = p; if (performance.now() - t0 > 5) { await new Promise(requestAnimationFrame); if (!sigue()) return null; t0 = performance.now(); } }
  return { c, o, R };
}
const roce = v => limita(v, -20, 20); // pasar rápido no sacude más que pasar normal

function Muro(lona, claro, { base = 1, abre = false } = {}) {
  const x = lona.getContext('2d', { alpha: false }); x.fillStyle = '#faf2eb'; x.fillRect(0, 0, 300, 150);
  let fs = [], clave = '', gama = 'todos', onda = null, golpe = null, nace = null, fondo = [...FONDO.todos], hoja = null, pideHoja = 0, activo = 0, pintado = 0, pAntes = -1, tope = innerWidth < 760 ? 2 : 1.6, lentos = 0, vistos = 0;
  const radioBase = (w, h) => limita(Math.sqrt(w * h) * .066, 47, 84) * base;
  function planta(w, h) {
    const rnd = azar(23), R = radioBase(w, h), { a, b } = claro(w, h), g = []; const cabe = (px, py, r, k) => g.every(q => { const u = q.x - px, v = q.y - py, m = (q.r + r) * k; return u * u + v * v > m * m; });
    const mete = (px, py, r) => g.push({ x: px, y: py, r, t: TALLAS.findLast(t => R * t >= r * .97) || TALLAS[0], u: rnd(), giro: rnd() * 6.28, dx: 0, dy: 0, vx: 0, vy: 0, vg: 0, s: 0, vs: 0, f: null, sig: null, v: 1, z: rnd() });
    // corona: borde del claro bien cubierto
    const M = 720; let largo = 0, [ax, ay] = borde(0, a, b), falta = 0; for (let i = 1; i <= M; i++) { const [bx, by] = borde(i / M * 6.2832, a, b); largo = Math.hypot(bx - ax, by - ay); ax = bx; ay = by; falta -= largo; if (falta <= 0) { const r = R * (.82 + rnd() * .34), l = Math.hypot(bx, by); mete(w / 2 + bx + bx / l * r * .55, h / 2 + by + by / l * r * .55, r); g.at(-1).z += .6; falta = r * 1.12; } }
    for (const [k, veces, r0, r1] of [[.68, 900, 1, 1.38], [.6, 1500, .72, 1], [.52, 2200, .46, .68]]) for (let i = 0; i < veces; i++) { const px = -R * .4 + rnd() * (w + R * .8), py = -R * .4 + rnd() * (h + R * .8), r = R * (r0 + rnd() * (r1 - r0)), e = Math.pow(Math.abs(px - w / 2) / (a + r * .7), EXP) + Math.pow(Math.abs(py - h / 2) / (b + r * .7), EXP); if (e > 1 && cabe(px, py, r, k)) { mete(px, py, r); g.at(-1).z += r0 < .5 ? -.8 : 0; } }
    let antes = ''; for (const q of g.sort((p, q) => p.z - q.z)) { const o = GAMAS[gama]; let i = q.u * o.length | 0; if (o[i] === antes) i = (i + 1) % o.length; antes = q.f = o[i]; q.d = Math.hypot(q.x - w / 2, q.y - h / 2) / Math.hypot(w, h) * 2; } return g;
  }
  const { despierta } = D; let mov0 = false;
  escena(lona, (t, dt, real) => {
    const W0 = lona.width, H0 = lona.height, { w, h, d, r } = lienzo(lona, tope), Rd = radioBase(w, h) * d; let mov = W0 !== lona.width || H0 !== lona.height;
    if (!hoja || Math.abs(hoja.R / Rd - 1) > .12) { if (pideHoja !== Rd) { pideHoja = Rd; hojaMuro(Rd, () => pideHoja === Rd).then(o => { if (o) { if (hoja) hoja.c.width = 0; hoja = o; mov0 = true; despierta(); } }); } if (!hoja) return Infinity; }
    if (mov0) { mov = true; mov0 = false; }
    const k = Math.round(w / 30) + '|' + Math.round(h / 70); if (k !== clave) { clave = k; fs = planta(w, h); if (nace !== null) fs.forEach(q => q.s = 1); mov = true; } nace ??= t;
    const px = P.x - r.left, py = P.y - r.top, p = abre ? limita(scrollY / (innerHeight * .74), 0, 1) : 0, sep = Math.pow(p, 1.7), c = claro(w, h), RR = P.dedo ? 105 : 150, lejos = RR * RR * 7, cerca = P.activo && py > -80 && py < h + 80, pvx = roce(P.vx), pvy = roce(P.vy);
    if (p !== pAntes) { pAntes = p; mov = true; }
    for (let i = 0; i < 3; i++) { const u = FONDO[gama][i] - fondo[i]; if (Math.abs(u) < .5) fondo[i] = FONDO[gama][i]; else { fondo[i] += u * Math.min(1, dt * 3.2); mov = true; } }
    if (reducido) golpe = onda = null; if (golpe) { mov = true; golpe.r += dt * 1150; if (golpe.r > Math.hypot(w, h)) golpe = null; } if (onda) { mov = true; onda.r += dt * 1.35; if (onda.r > 2.4) onda = null; }
    // vaivén en reposo: en celular se apaga a los pocos segundos y el muro duerme
    const vaiven = reducido ? 0 : (tactil ? limita((6 - t + activo) / 2, 0, 1) : 1) * Math.min(real, .06) * .054;
    for (const q of fs) {
      if (reducido) { q.s = 1; if (q.sig) { q.f = q.sig; q.sig = null; mov = true; } continue; }
      const X0 = q.x + q.dx, Y0 = q.y + q.dy; let fx = 0, fy = 0, ob = 1; q.ix = q.iy = 0;
      if (cerca) { const dx = X0 - px, dy = Y0 - py, d2 = dx * dx + dy * dy; if (d2 < lejos) { const dd = Math.sqrt(d2) + .01, g = Math.exp(-d2 / (RR * RR)); fx += dx / dd * g * 3300 + pvx * g * 130; fy += dy / dd * g * 3300 + pvy * g * 130; q.vg += (pvx * -dy + pvy * dx) / dd * g * .035; ob = 1 + g * .1; q.ix = dx / dd * g; q.iy = dy / dd * g; } }
      if (golpe) { const dx = X0 - golpe.x, dy = Y0 - golpe.y, dd = Math.hypot(dx, dy) + .01, g = Math.exp(-Math.pow((dd - golpe.r) / 90, 2)); fx += dx / dd * g * 5200; fy += dy / dd * g * 5200; q.vg += g * .5 * (q.u > .5 ? 1 : -1); ob += g * .22; }
      q.giro += Math.sin(t * .5 + q.u * 20) * vaiven;
      const nacida = t - nace > .1 + q.d * .6; if (!nacida) mov = true;
      if (q.quieta && !fx && !fy && ob === 1 && !(onda && q.sig)) continue;
      q.vx += (fx - q.dx * 74 - q.vx * 8.5) * dt; q.vy += (fy - q.dy * 74 - q.vy * 8.5) * dt; q.dx += q.vx * dt; q.dy += q.vy * dt; q.vg *= Math.exp(-dt * 2.4); q.giro += q.vg * dt;
      if (nacida) { q.vs += ((ob - q.s) * 130 - q.vs * 17) * dt; q.s += q.vs * dt; }
      if (onda && q.sig && onda.r > q.d) { q.v -= dt * 5; if (q.v <= -1) { q.v = 1; q.sig = null; } else if (q.v <= 0 && q.f !== q.sig) q.f = q.sig; }
      const viva = q.vx * q.vx + q.vy * q.vy > 4 || Math.abs(q.vg) > .02 || Math.abs(q.vs) > .01 || Math.abs(ob - q.s) > .01 || q.v < 1; if (viva) mov = true;
      q.quieta = nacida && !viva && !fx && !fy && Math.abs(q.dx) + Math.abs(q.dy) < .3; if (q.quieta) { q.dx = q.dy = q.vx = q.vy = q.vg = q.vs = 0; q.s = 1; }
    }
    if (mov) activo = t; else { if (!vaiven && pintado) return Infinity; const falta = pintado + .05 - t; if (falta > .008) return falta * 1000; }
    // si el equipo no alcanza, baja la nitidez del lienzo antes que la fluidez
    if (mov && t - pintado < .2) { vistos++; if (real > .024) lentos++; if (vistos >= 40) { if (lentos > 24 && tope > 1) tope = Math.max(1, Math.min(tope, d) * .8); vistos = lentos = 0; } }
    pintado = t;
    x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = `rgb(${fondo.map(Math.round)})`; x.fillRect(0, 0, w, h); x.fillStyle = '#faf2eb'; x.beginPath(); const K = 1 + sep * 2.2; for (let i = 0; i < 90; i++) { const [u, v] = borde(i / 90 * 6.2832, c.a * K, c.b * K); x.lineTo(w / 2 + u, h / 2 + v); } x.fill();
    const lado = Math.max(w, h) * .6 * sep, eje = h > w ? 1.25 : .9;
    for (const q of fs) {
      if (q.s <= .01) continue; const ux = (q.x - w / 2) / (w / 2), uy = (q.y - h / 2) / (h / 2), m = Math.hypot(ux, uy) || 1, X = q.x + q.dx + ux / m * lado, Y = q.y + q.dy + uy / m * lado * eje, e = q.s * (1 + sep * .25), S = q.r * 2.12 * e; if (X < -S || X > w + S || Y < -S || Y > h + S) continue;
      const s = hoja.o[q.f]?.[q.t]; if (!s) continue; const z = q.r * e * d / (hoja.R * q.t), zx = z * Math.max(.03, Math.abs(q.v)), gi = q.giro + sep * (q.u - .5) * 2, co = Math.cos(gi), se = Math.sin(gi); let a = co * zx, b = se * zx, cc = -se * z, dd = co * z;
      const ix = q.ix || 0, iy = q.iy || 0, inc = Math.hypot(ix, iy); if (inc > .02) { const k = .3 / inc, xx = 1 - k * ix * ix, xy = -k * ix * iy, yy = 1 - k * iy * iy; [a, b, cc, dd] = [xx * a + xy * b, xy * a + yy * b, xx * cc + xy * dd, xy * cc + yy * dd]; }
      x.setTransform(a, b, cc, dd, X * d, Y * d); x.drawImage(hoja.c, s.x, s.y, s.w, s.h, -s.ox, -s.oy, s.w, s.h);
    }
    if (!mov) return 50;
  });
  return { golpe: (cx, cy) => { const r = lona.getBoundingClientRect(); golpe = { x: cx - r.left, y: cy - r.top, r: 0 }; despierta(); }, pinta(g) { if (g === gama) return; gama = g; const o = GAMAS[g]; let ant = ''; for (const q of fs) { let i = Math.random() * o.length | 0; if (o[i] === ant) i = (i + 1) % o.length; ant = q.sig = o[i]; if (q.v < 1) q.v = 1; } onda = { r: 0 }; despierta(); } };
}

/* — Ramo redondo: las flores se empujan entre sí hasta caber — */
const PAPEL = { rosa: ['#edc3c9', '#dba3ad', '#f8dde0'], blanco: ['#f6f3ec', '#ddd6ca', '#fffefb'], vino: ['#7a2749', '#561632', '#96415f'] };
function hojaPapel(x, R, papel) {
  const [a, b, c] = PAPEL[papel]; x.save(); x.shadowColor = 'rgba(77,13,31,.26)'; x.shadowBlur = R * .12; x.shadowOffsetY = R * .06;
  for (const [n, r, giro, tono] of [[13, 1, 0, .9], [11, .88, .22, 1]]) {
    x.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n * 6.283 + giro, u = t - 3.1416 / n, rr = R * r * (1 + Math.sin(i * 2.4 + giro * 9) * .035), v = R * r * .87; i ? (x.lineTo(Math.cos(u) * v, Math.sin(u) * v), x.lineTo(Math.cos(t) * rr, Math.sin(t) * rr)) : x.moveTo(Math.cos(t) * rr, Math.sin(t) * rr); } x.closePath(); x.fillStyle = tono < 1 ? b : a; x.fill(); x.shadowColor = 'transparent';
    for (let i = 0; i < n; i++) { const t = i / n * 6.283 + giro, u = t - 3.1416 / n, u2 = t + 3.1416 / n, rr = R * r * (1 + Math.sin(i * 2.4 + giro * 9) * .035), v = R * r * .87; const g = (e, k, o) => { x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(t) * rr, Math.sin(t) * rr); x.lineTo(Math.cos(e) * v, Math.sin(e) * v); x.closePath(); x.globalAlpha = o; x.fillStyle = k; x.fill(); }; const luz = Math.cos(t + 2.2); g(u, luz > 0 ? c : b, .55); g(u2, luz > 0 ? b : c, .3); x.globalAlpha = 1; }
  } const s = x.createRadialGradient(0, 0, R * .1, 0, 0, R * .8); s.addColorStop(0, 'rgba(60,14,32,.5)'); s.addColorStop(1, 'rgba(60,14,32,0)'); x.fillStyle = s; x.beginPath(); x.arc(0, 0, R * .8, 0, 7); x.fill(); x.restore();
}
const radio = (f, R, n) => R * [0, .6, .47, .42, .385, .36, .335, .315][n] * (.88 + datos(f).e * .12);
function asienta(ds, R, n, pasos, toma) {
  for (let k = 0; k < pasos; k++) { for (const q of ds) { if (q === toma) continue; q.x *= .985; q.y *= .985; } for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) { const a = ds[i], b = ds[j], dx = b.x - a.x || .01, dy = b.y - a.y || .02, dd = Math.hypot(dx, dy), m = (a.r + b.r) * .84 - dd; if (m > 0) { const u = dx / dd * m * .5, v = dy / dd * m * .5; if (a !== toma) { a.x -= u; a.y -= v; } if (b !== toma) { b.x += u; b.y += v; } } } for (const q of ds) { const l = Math.hypot(q.x, q.y), M = R * .74; if (l > M) { q.x *= M / l; q.y *= M / l; } } }
}
const nuevo = (f, i, n) => ({ f, x: Math.cos(i * 2.4) * 40 * (i ? 1 : 0) + 1, y: Math.sin(i * 2.4) * 40 * (i ? 1 : 0), g: i * 1.9 + .3, r: 10, e: 0, ve: 0, vg: 0 });
D.miniRamo = (x, S, fs, papel) => { const R = S * .46, ds = fs.map((f, i) => ({ ...nuevo(f, i), r: radio(f, R, fs.length) })); asienta(ds, R, fs.length, 160); x.save(); x.translate(S / 2, S / 2); hojaPapel(x, R, papel); ds.forEach(q => D.cabeza(x, q.f, q.x, q.y, q.r * 2.1, q.g, 1, 1, 1)); x.restore(); };
function Redondo(lona, toca) {
  const x = lona.getContext('2d'); let ds = ramo.flores.map(nuevo), R = 100, toma = null, giro = 0, vgiro = 0, W = 0, H = 0, visto = ''; const papel = {};
  D.oye('ramo', o => {
    if (o?.tipo === 'suma') { const q = nuevo(ramo.flores[o.i], o.i); q.a = o.desde ? .5 : 0; if (o.desde) { const a = Math.random() * 6.28; q.x = Math.cos(a) * R * .3; q.y = Math.sin(a) * R * .3; } ds.splice(o.i, 0, q); } else if (o?.tipo === 'quita') ds.splice(o.i, 1); else if (o?.tipo === 'pon') ds = ramo.flores.map((f, i) => ({ ...nuevo(f, i), a: i * .08 })); vgiro += .5;
  });
  const local = e => { const r = lona.getBoundingClientRect(), a = e.clientX - r.left - W / 2, b = e.clientY - r.top - H / 2, c = Math.cos(-giro), s = Math.sin(-giro); return [a * c - b * s, a * s + b * c]; };
  const cual = e => { const [a, b] = local(e); for (let i = ds.length - 1; i >= 0; i--) if (Math.hypot(ds[i].x - a, ds[i].y - b) < ds[i].r * .92) return ds[i]; };
  lona.addEventListener('pointerdown', e => { const q = cual(e); if (!q) return; const [a, b] = local(e); toma = { q, ox: q.x - a, oy: q.y - b, x: e.clientX, y: e.clientY, d: 0 }; if (e.pointerType === 'mouse') lona.setPointerCapture(e.pointerId); lona.classList.add('agarra'); });
  lona.addEventListener('touchstart', e => { const t = e.touches[0]; if (toca && cual(t)) e.preventDefault(); }, { passive: false });
  lona.addEventListener('pointermove', e => { if (!toma) return; toma.d = Math.max(toma.d, Math.hypot(e.clientX - toma.x, e.clientY - toma.y)); if (toma.d > 6) { const [a, b] = local(e); toma.q.x = a + toma.ox; toma.q.y = b + toma.oy; } });
  for (const n of ['pointerup', 'pointercancel']) lona.addEventListener(n, e => { if (toma && n === 'pointerup' && toma.d <= 6 && toca) { const i = ds.indexOf(toma.q); i >= 0 && toca(i); } toma = null; lona.classList.remove('agarra'); });
  escena(lona, (t, dt) => {
    const W0 = lona.width, H0 = lona.height, { w, h, d, r } = lienzo(lona); let mov = W0 !== lona.width || H0 !== lona.height || !!toma; W = w; H = h; R = Math.min(w, h) * .45; const n = ds.length;
    for (const q of ds) { q.r += (radio(q.f, R, n) - q.r) * (reducido ? 1 : Math.min(1, dt * 9)); if (q.a > 0) { q.a -= dt; continue; } if (reducido) q.e = 1; else { q.ve += (((toma?.q === q && toma.d > 6 ? 1.12 : 1) - q.e) * 170 - q.ve * 12) * dt; q.e += q.ve * dt; } }
    for (const q of ds) { q.px = q.x; q.py = q.y; if (q.a > 0 || Math.abs(q.ve) > .01 || Math.abs(radio(q.f, R, n) - q.r) > .2) mov = true; }
    asienta(ds, R, n, reducido ? 60 : 3, toma?.d > 6 ? toma.q : null); for (const q of ds) if (Math.abs(q.x - q.px) + Math.abs(q.y - q.py) > .06) mov = true;
    if (!reducido) { const px = P.x - r.left - w / 2, py = P.y - r.top - h / 2; if (P.activo && !toma && Math.hypot(px, py) < R) { vgiro += (px * P.vy - py * P.vx) / (R * R) * .5; for (const q of ds) { const g = Math.exp(-Math.pow(Math.hypot(q.x - px, q.y - py) / (q.r * 1.1), 2)); q.vg += g * (P.vx + P.vy) * .012; } } vgiro *= Math.exp(-dt * 2.2); if (Math.abs(vgiro) > .004 || Math.abs(giro) > .03) mov = true; giro += vgiro * dt; giro *= Math.exp(-dt * .25); for (const q of ds) { q.vg *= Math.exp(-dt * 2.5); q.g += q.vg * dt; if (Math.abs(q.vg) > .01) mov = true; } }
    const k = ramo.papel + Math.round(R) + d; if (papel.k !== k) { mov = true; papel.k = k; const c = papel.c = document.createElement('canvas'); c.width = c.height = R * 2.4 * d; const y = c.getContext('2d'); y.scale(d, d); y.translate(R * 1.2, R * 1.2); hojaPapel(y, R, ramo.papel); }
    const v = ds.map(q => q.f + (D.lista(q.f) ? 1 : 0) + (D.lista('brote:' + q.f) ? 1 : 0)).join() + !!D.lista('hoja-der'); if (v !== visto) { visto = v; mov = true; } if (!mov) return Infinity;
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.translate(w / 2, h / 2); x.rotate(giro); x.imageSmoothingQuality = 'high'; x.drawImage(papel.c, -R * 1.2, -R * 1.2, R * 2.4, R * 2.4);
    if (n && n < 7) for (let i = 0; i < 9; i++) D.hoja(x, [Math.cos(i * .7) * R * .3, Math.sin(i * .7) * R * .3, i * .7 + 2.1], 1, R * .34);
    const ord = toma?.d > 6 ? [...ds.filter(q => q !== toma.q), toma.q] : ds; for (const q of ord) q.e > .01 && !(q.a > 0) && D.cabeza(x, q.f, q.x, q.y, q.r * 2.1 * q.e, q.g, 1, 1, d);
  });
  return { pos: i => { const r = lona.getBoundingClientRect(), q = ds[i]; if (!q) return null; const c = Math.cos(giro), s = Math.sin(giro); return { x: r.left + W / 2 + q.x * c - q.y * s, y: r.top + H / 2 + q.x * s + q.y * c, s: q.r * 2.1 }; } };
}

/* — Vuelo de la bandeja al ramo — */
const aire = $('#aire'), vuelos = []; let va = 0; aire.hidden = true;
function vuela(ms) { aire.hidden = false; const { w, h, d } = lienzo(aire), x = aire.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); for (const v of [...vuelos]) { v.t0 ??= ms; const t = limita((ms - v.t0) / 500, 0, 1), e = t * t * (3 - 2 * t), b = v.a(); D.cabeza(x, v.f, v.x + (b.x - v.x) * e, v.y + (b.y - v.y) * e - Math.sin(Math.PI * t) * 60, v.s + (b.s - v.s) * e, e * 2, 1, 1, d); if (t >= 1) vuelos.splice(vuelos.indexOf(v), 1); } va = 0; if (vuelos.length) va = requestAnimationFrame(vuela); else { aire.width = aire.height = 0; aire.hidden = true; } }

/* — Nichos: tarjetas de los arreglos — */
function nichos(caja, l) {
  caja.innerHTML = l.map(p => `<article class="nicho" data-id="${p.id}"><button type="button" class="nicho__foto" data-ficha="${p.id}" aria-label="Ver ${p.nombre}"><img src="${p.src}" srcset="${p.set}" sizes="(max-width: 40rem) 92vw, 30rem" alt="${p.nombre}. ${p.texto}" loading="lazy" decoding="async" draggable="false"></button><div class="nicho__datos"><h3>${p.nombre}</h3><span>${D.q(p.precio)}</span><button type="button" class="enlace" data-agrega="${p.id}" aria-label="Agregar ${p.nombre} al carrito">Agregar</button></div></article>`).join('');
}
const tactil = matchMedia('(hover: none)').matches;

/* — Color: una sola elección pinta el muro y filtra la tienda — */
let color = 'todos', muro, friso; const oy = $('#ver span');
const botones = () => [['todos', ['Todos']], ...Object.entries(D.colores)].map(([k, [n, c]]) => `<button type="button" class="tono tono--${k}" data-c="${k}" style="--c:${c || ''}" aria-pressed="${k === color}"><i></i>${n}</button>`).join('');
function elige(c, desde) {
  color = c; for (const g of ['#tonos', '#filtros']) $$('[data-c]', $(g)).forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); muro?.pinta(c); friso?.pinta(c);
  oy.textContent = c === 'todos' ? 'Ver arreglos' : { rojo: 'Ver los rojos', rosado: 'Ver los rosados', amarillo: 'Ver los amarillos', blanco: 'Ver los blancos', morado: 'Ver los morados' }[c];
  const l = D.productos.filter(p => c === 'todos' || p.colores.includes(c)); $('#hallados').textContent = `${l.length} ${l.length === 1 ? 'arreglo' : 'arreglos'}`; nichos($('#catalogo'), l);
}
for (const g of ['#tonos', '#filtros']) { $(g).innerHTML = botones(); $(g).addEventListener('click', e => { const b = e.target.closest('[data-c]'); b && elige(b.dataset.c); }); }
nichos($('#destacados'), ['lirios-carmesi', 'arreglo-silvestre', 'arreglo-soleado'].map(D.producto)); elige('todos');

D.logo($('#logo'));
D.carga(['hoja-der', 'hoja-izq']);
Promise.all(FLORES.map(D.brote)).then(() => {
  const cl = $('#claro'); muro = Muro($('#muro'), (w, h) => ({ a: w < 640 ? w * .58 : Math.min(cl.offsetWidth * .5 + 26, w * .47), b: Math.min(cl.offsetHeight * .5 + (w < 640 ? 76 : 66), h * .455) }), { abre: true });
  friso = Muro($('#friso'), (w, h) => ({ a: limita(w * .24, 130, 320), b: h * .27 }), { base: 1.16 }); if (color !== 'todos') { muro.pinta(color); friso.pinta(color); }
  for (const [s, m] of [['.muro__fijo', muro], ['.friso', friso]]) $(s).addEventListener('click', e => { if (!e.target.closest('a, button')) m.golpe(e.clientX, e.clientY); });
  addEventListener('scroll', () => { const p = limita((scrollY / innerHeight - .16) / .42, 0, 1); cl.style.opacity = 1 - p * p; cl.style.transform = `scale(${1 - p * .06})`; cl.style.visibility = p >= 1 ? 'hidden' : ''; }, { passive: true });
  Redondo($('#redondo')); const mesa = Redondo($('#mesa'), i => ramo.quita(i));
  D.oye('ramo', o => { if (reducido || o?.tipo !== 'suma' || !o.desde) return; const r = o.desde, s = Math.min(r.width, 84); vuelos.push({ f: ramo.flores[o.i], x: r.left + r.width / 2, y: r.top + r.height * .4, s, a: () => mesa.pos(o.i) || { x: innerWidth * .3, y: 300, s } }); if (!va) va = requestAnimationFrame(vuela); });
});
D.opcionesRamo($('.mesa'));
const pista = () => { $('#pista').style.visibility = ramo.flores.length ? '' : 'hidden'; }; D.oye('ramo', pista); pista();
D.inicia();
}
