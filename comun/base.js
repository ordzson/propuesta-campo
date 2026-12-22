/* Dumish Blooms · base compartida: catálogo, ramo, carrito, rutas, puntero y logo articulado.
   Scripts clásicos (sin compilación) para que la propuesta abra con doble clic. */
window.D = (() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clave = document.documentElement.dataset.propuesta;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flecha = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M14 7l5 5-5 5"/></svg>';
  const equis = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg>';
  const q = v => 'Q' + v;
  const limita = (v, a, b) => Math.min(b, Math.max(a, v));

  /* — Catálogo: mismos productos y precios de ejemplo que Lirios/src/app/pages/catalog — */
  const F = 'comun/img/fotos/';
  const productos = [
    ['lirios-carmesi', 'Lirios carmesí', 'arreglo', ['rojo'], 145, 'arreglo_tier1', 'Tres lirios rojos con estambres dorados, envueltos en papel blanco.', ['lirio']],
    ['lirios-rosados', 'Lirios rosados', 'arreglo', ['rosado'], 145, 'arreglo_tier1_2', 'Tres lirios de pétalo largo en rosa claro y papel blanco.', ['lirio-palo', 'lirio-rosa']],
    ['gerberas-doradas', 'Gerberas doradas', 'arreglo', ['amarillo'], 120, 'arreglo_tier1_3', 'Tres gerberas de pétalo doble y centro oscuro.', ['gerbera', 'girasol']],
    ['arreglo-silvestre', 'Arreglo silvestre', 'arreglo', ['rosado', 'morado', 'blanco'], 260, 'arreglo_tier3_3', 'Lirios, lavanda y margaritas a distintas alturas, en florero.', ['lirio-fucsia', 'lirio-morado', 'clavel-azul']],
    ['flor-de-cerezo', 'Flor de cerezo', 'flor', ['blanco'], 45, 'flor_individual_1', 'Una rama con cinco flores pequeñas.', ['cerezo-1', 'cerezo-3', 'cerezo-4']],
    ['arreglo-soleado', 'Arreglo soleado', 'arreglo', ['amarillo', 'blanco'], 185, 'flores1', 'Lirios amarillos y margaritas blancas en papel beige.', ['lirio-amarillo', 'lirio-durazno', 'margarita']],
    ['lirios-y-margaritas', 'Lirios y margaritas', 'arreglo', ['rosado', 'amarillo', 'blanco'], 210, 'arreglo_tier2', 'Lirios rosados con gerberas y margaritas de tallo alto.', ['lirio-rosa', 'gerbera', 'margarita']],
  ].map(([id, nombre, tipo, colores, precio, foto, texto, flores]) => ({ id, nombre, tipo, colores, precio, foto, texto, flores, src: `${F}${foto}-full.webp`, set: `${F}${foto}-640.webp 640w, ${F}${foto}-full.webp 1086w` }));
  const producto = id => productos.find(p => p.id === id);
  const colores = { rojo: ['Rojo', '#a3122f'], rosado: ['Rosado', '#e58bab'], amarillo: ['Amarillo', '#f2b600'], blanco: ['Blanco', '#fffdf8'], morado: ['Morado', '#5b2a86'] };

  /* — Flores del ramo. c = centro de la flor en el recorte (0–1), e = escala visual — */
  const flores = {
    'lirio': { n: 'Lirio carmesí', c: [.5, .6], e: 1.08, t: 'rojo' },
    'rosa': { n: 'Rosa', c: [.5, .5], e: .96, t: 'rosado' },
    'girasol': { n: 'Girasol', c: [.5, .5], e: 1.04, t: 'amarillo' },
    'margarita': { n: 'Margarita', c: [.5, .5], e: .94, t: 'blanco' },
    'tulipan': { n: 'Tulipán', c: [.5, .62], e: .8, t: 'rosado' },
    'gerbera': { n: 'Gerbera', c: [.5, .47], e: .98, t: 'amarillo' },
    'lirio-rosa': { n: 'Lirio rosado', c: [.45, .45], e: 1.12, t: 'rosado' },
    'lirio-palo': { n: 'Lirio palo rosa', c: [.47, .47], e: 1.04, t: 'rosado' },
    'lirio-fucsia': { n: 'Lirio fucsia', c: [.56, .45], e: 1, t: 'rojo' },
    'lirio-morado': { n: 'Lirio morado', c: [.5, .4], e: 1.08, t: 'morado' },
    'lirio-amarillo': { n: 'Lirio amarillo', c: [.46, .4], e: 1.12, t: 'amarillo' },
    'lirio-durazno': { n: 'Lirio durazno', c: [.43, .45], e: 1.1, t: 'amarillo' },
  };
  const extras = {
    'clavel-azul': { c: [.45, .5], e: .72, t: 'morado' }, 'lavanda': { c: [.5, .5], e: .42, t: 'morado' },
    'cerezo-1': { c: [.5, .5], e: .5, t: 'blanco' }, 'cerezo-2': { c: [.5, .5], e: .5, t: 'blanco' },
    'cerezo-3': { c: [.5, .5], e: .5, t: 'blanco' }, 'cerezo-4': { c: [.5, .5], e: .54, t: 'blanco' },
  };
  const papeles = { rosa: ['Rosa', '#e2b3b8'], blanco: ['Blanco', '#f3f1ea'], vino: ['Vino', '#6b2140'] };
  const MAX = 7, PRECIO = 25;
  const conjuntos = [['Un detalle', ['rosa', 'margarita', 'lirio-palo']], ['Una ocasión', ['girasol', 'lirio-rosa', 'margarita', 'tulipan', 'rosa']], ['Una historia', ['lirio-morado', 'lirio-fucsia', 'gerbera', 'margarita', 'lirio-durazno', 'rosa', 'lirio-rosa']]];

  /* — Imágenes: window.INCRUSTADAS permite leer píxeles también desde file:// — */
  const cache = {};
  const ruta = n => (window.INCRUSTADAS && INCRUSTADAS[n]) || `comun/img/flores/${n}.webp`;
  // decode() descomprime fuera del hilo principal, para que el primer dibujo no trabe la página
  const trae = (n, url) => cache[n] ||= new Promise(ok => { const i = new Image(), listo = () => { cache[n].img = i; ok(i); despierta(); }; i.onload = () => i.decode().then(listo, listo); i.onerror = () => ok(null); i.src = url; });
  const imagen = n => trae(n, ruta(n));
  /* Brotes: las mismas flores a tamaño de uso y con la sombra ya incluida (margen de 10% del ancho por lado) */
  const rutaBrote = n => `comun/img/brotes/${n}.webp`, brote = n => trae('brote:' + n, rutaBrote(n));
  const carga = ns => Promise.all(ns.map(imagen));
  const lista = n => cache[n]?.img;

  /* — Memoria local, tolerante a navegadores sin almacenamiento — */
  const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(`dumish-${clave}-${k}`)) ?? d; } catch { return d; } };
  const guarda = (k, v) => { try { localStorage.setItem(`dumish-${clave}-${k}`, JSON.stringify(v)); } catch { /* sin persistencia */ } };
  const emite = (n, detail) => document.dispatchEvent(new CustomEvent(n, { detail }));
  const oye = (n, f) => document.addEventListener(n, e => f(e.detail));

  /* — Aviso — */
  let reloj;
  function aviso(texto, accion, alPulsar) {
    const a = $('.aviso'); a.replaceChildren(Object.assign(document.createElement('span'), { textContent: texto }));
    a.style.paddingRight = accion ? '' : '1.25rem';
    if (accion) { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: accion }); b.onclick = () => { a.classList.remove('ve'); alPulsar(); }; a.append(b); }
    a.classList.add('ve'); clearTimeout(reloj); reloj = setTimeout(() => a.classList.remove('ve'), 4200);
  }

  /* — Ramo en curso — */
  const guardado = lee('ramo', null);
  const ramo = {
    flores: (guardado?.flores || conjuntos[0][1]).filter(f => flores[f]).slice(0, MAX), papel: papeles[guardado?.papel] ? guardado.papel : 'rosa',
    get precio() { return this.flores.length * PRECIO; },
    cambia(origen) { guarda('ramo', { flores: this.flores, papel: this.papel }); emite('ramo', origen); },
    suma(f, origen) {
      if (this.flores.length >= MAX) { aviso('Tu ramo ya tiene siete flores.', location.hash === '#ramo' ? 'Vaciar' : 'Ver ramo', () => location.hash === '#ramo' ? this.pon([]) : ve('ramo')); return false; }
      this.flores.push(f); this.cambia({ tipo: 'suma', i: this.flores.length - 1, ...origen }); return true;
    },
    quita(i) {
      const [f] = this.flores.splice(i, 1); this.cambia({ tipo: 'quita', i });
      aviso(`Quitaste ${flores[f].n.toLowerCase()}.`, 'Deshacer', () => { this.flores.splice(i, 0, f); this.cambia({ tipo: 'suma', i }); });
    },
    pon(fs, papel) { this.flores = [...fs]; if (papel) this.papel = papel; this.cambia({ tipo: 'pon' }); },
  };
  const resumen = fs => Object.entries(fs.reduce((a, f) => (a[f] = (a[f] || 0) + 1, a), {})).map(([f, n]) => `${n} ${flores[f].n.toLowerCase()}`).join(', ');

  /* — Carrito — */
  let carro = lee('carro', []).filter(l => l.ramo ? l.ramo.every(f => flores[f]) : producto(l.id));
  const lineaPrecio = l => (l.ramo ? l.ramo.length * PRECIO : producto(l.id).precio) * l.n;
  const total = () => carro.reduce((s, l) => s + lineaPrecio(l), 0);
  const cuenta = () => carro.reduce((s, l) => s + l.n, 0);
  function cambiaCarro() { guarda('carro', carro); pintaCarro(); const n = $('.barra__n'); n.textContent = cuenta(); n.classList.remove('pulso'); void n.offsetWidth; n.classList.add('pulso'); }
  function agrega(id, n = 1) {
    const l = carro.find(x => x.id === id); l ? l.n = Math.min(9, l.n + n) : carro.push({ id, n });
    cambiaCarro(); aviso(`${producto(id).nombre}, en tu carrito.`, 'Ver carrito', abreCarro);
  }
  function agregaRamo() {
    if (!ramo.flores.length) return; carro.push({ ramo: [...ramo.flores], papel: ramo.papel, n: 1 });
    cambiaCarro(); aviso('Tu ramo está en el carrito.', 'Ver carrito', abreCarro);
  }
  function mensaje() {
    return 'https://wa.me/50250746766?text=' + encodeURIComponent('Hola, me gustaría pedir:\n' + carro.map(l => `• ${l.n} × ${l.ramo ? `Ramo de ${l.ramo.length} flores (${resumen(l.ramo)}; papel ${papeles[l.papel][0].toLowerCase()})` : producto(l.id).nombre}`).join('\n') + '\n¿Me confirman disponibilidad, precio y entrega?');
  }
  function pintaCarro() {
    const c = $('.carrito'); if (!c) return;
    const vacio = !carro.length;
    $('.carrito__lista', c).innerHTML = vacio ? `<div class="vacio"><p>Todavía no hay nada aquí. Elige un arreglo o arma tu propio ramo.</p><a class="enlace" href="#tienda">Ver la tienda ${flecha}</a></div>` : carro.map((l, i) => {
      const p = !l.ramo && producto(l.id);
      return `<article class="linea">${p ? `<img src="${F}${p.foto}-640.webp" alt="">` : `<canvas width="264" height="336" data-ramo="${i}" role="img" aria-label="Vista de tu ramo"></canvas>`}<div><h3>${p ? p.nombre : `Ramo de ${l.ramo.length} ${l.ramo.length === 1 ? 'flor' : 'flores'}`}</h3><small>${p ? (p.tipo === 'flor' ? 'Flor individual' : 'Arreglo listo') : `${resumen(l.ramo)}. Papel ${papeles[l.papel][0].toLowerCase()}.`}</small><div class="linea__pie"><span class="contador"><button type="button" data-n="${i},-1" aria-label="${l.n === 1 ? 'Quitar del carrito' : 'Quitar uno'}">−</button><output>${l.n}</output><button type="button" data-n="${i},1" aria-label="Agregar uno">+</button></span>${q(lineaPrecio(l))}</div></div></article>`;
    }).join('');
    $$('canvas[data-ramo]', c).forEach(k => { const l = carro[k.dataset.ramo]; carga([...l.ramo, 'tallo', 'hoja-izq', 'hoja-der', `papel-${l.papel}`, `papel-${l.papel}-frente`]).then(() => { const x = k.getContext('2d'); x.translate(-12, 18); (D.miniRamo || api.miniRamo)(x, 288, l.ramo, l.papel); }); });
    const pie = $('footer', c); pie.hidden = vacio; $('b', pie).textContent = q(total()); $('a', pie).href = mensaje();
  }
  const abreCarro = () => { pintaCarro(); $('.carrito').showModal(); };

  /* — Ficha de producto — */
  function ficha(id) {
    const p = producto(id), d = $('.ficha'); let n = 1;
    d.innerHTML = `<button class="cierra" type="button" aria-label="Cerrar">${equis}</button><div class="ficha__cuerpo"><div class="ficha__foto"><img src="${p.src}" srcset="${p.set}" sizes="(max-width: 44rem) 100vw, 34rem" alt="${p.nombre}. ${p.texto}"></div><div class="ficha__datos"><h2 id="ficha-t">${p.nombre}</h2><p>${p.texto}</p><span class="precio">${q(p.precio)}</span><span class="contador"><button type="button" aria-label="Quitar uno">−</button><output aria-live="polite">1</output><button type="button" aria-label="Agregar uno">+</button></span><button class="boton" type="button">Agregar al carrito</button><p class="nota">Precio de ejemplo. La disponibilidad se confirma por WhatsApp.</p></div></div>`;
    const [a, b] = $$('.contador button', d), o = $('output', d);
    a.onclick = () => o.textContent = n = Math.max(1, n - 1); b.onclick = () => o.textContent = n = Math.min(9, n + 1);
    $('.boton', d).onclick = () => { agrega(id, n); d.close(); }; $('.cierra', d).onclick = () => d.close();
    const f = $('.ficha__foto', d); f.onpointermove = e => { const r = f.getBoundingClientRect(); f.style.setProperty('--px', (e.clientX - r.left) / r.width * 2 - 1); f.style.setProperty('--py', (e.clientY - r.top) / r.height * 2 - 1); };
    d.showModal();
  }

  /* — Rutas: #inicio, #tienda, #ramo — */
  let actual;
  const ve = v => { location.hash = v; };
  function ruteo() {
    const pide = location.hash.slice(1), v = $(`[data-vista="${pide}"]`) ? pide : 'inicio'; if (v === actual) return;
    const primera = !actual; actual = v; $$('dialog[open]').forEach(d => d.close());
    $$('[data-vista]').forEach(s => { s.hidden = s.dataset.vista !== v; s.classList.toggle('vista-entra', !primera && !s.hidden); });
    $$('.barra nav a').forEach(a => a.getAttribute('href') === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.body.dataset.en = v; scrollTo({ top: 0, behavior: 'instant' }); alBajar(); emite('vista', v);
    if (!primera) { const h = $(`[data-vista="${v}"] h1`); h.tabIndex = -1; h.focus({ preventScroll: true }); h.style.outline = 'none'; }
  }
  function alBajar() {
    const y = scrollY; $('.barra').classList.toggle('firme', y > (actual === 'inicio' ? innerHeight * .72 : 8));
    document.body.classList.toggle('en-portada', actual === 'inicio' && y < innerHeight * .55);
  }

  /* — Puntero único: ratón y dedo. El dedo sigue activo mientras la página se desplaza — */
  const puntero = { x: -9999, y: -9999, vx: 0, vy: 0, activo: false, t: 0, dedo: false };
  let frena = 0; const amaina = () => { const p = puntero; p.vx *= .86; p.vy *= .86; frena = Math.abs(p.vx) + Math.abs(p.vy) > .02 ? requestAnimationFrame(amaina) : (p.vx = p.vy = 0); };
  const mueve = (x, y, dedo) => {
    const p = puntero, ahora = performance.now(), dt = Math.max(8, ahora - p.t);
    if (p.activo && dt < 120) { p.vx += ((x - p.x) / dt * 16 - p.vx) * .5; p.vy += ((y - p.y) / dt * 16 - p.vy) * .5; }
    p.x = x; p.y = y; p.t = ahora; p.activo = true; p.dedo = dedo; frena ||= requestAnimationFrame(amaina);
  };
  const suelta = () => { puntero.activo = false; puntero.x = puntero.y = -9999; puntero.vx = puntero.vy = 0; };
  addEventListener('pointermove', e => e.pointerType === 'mouse' && mueve(e.clientX, e.clientY, false), { passive: true });
  for (const n of ['touchstart', 'touchmove']) addEventListener(n, e => mueve(e.touches[0].clientX, e.touches[0].clientY, true), { passive: true });
  for (const n of ['touchend', 'touchcancel']) addEventListener(n, suelta, { passive: true });
  document.documentElement.addEventListener('pointerleave', suelta);

  /* — Bucle: cada escena corre solo cuando se ve y mientras algo se mueve.
     cuadro devuelve nada = seguir; un número = volver en esos ms; Infinity = dormir hasta que alguien toque, mueva o desplace — */
  const escenas = [], despierta = () => { for (const f of escenas) f(); };
  function escena(el, cuadro) {
    let ve_ = false, id = 0, reloj = 0, antes = 0;
    const pide = () => { reloj = 0; id ||= requestAnimationFrame(tic); };
    const tic = t => { id = 0; if (!ve_ || document.hidden || !el.offsetWidth) { antes = 0; return; } const real = (t - (antes || t - 16)) / 1000; antes = t; const pausa = cuadro(t / 1000, Math.min(.034, real), real); if (id) return; if (!pausa) pide(); else if (pausa < Infinity) reloj = setTimeout(pide, pausa); else antes = 0; };
    const arranca = () => { if (!ve_ || document.hidden || id) return; clearTimeout(reloj); pide(); };
    new IntersectionObserver(es => { ve_ = es.at(-1).isIntersecting; if (!ve_) { clearTimeout(reloj); antes = 0; } arranca(); }, { rootMargin: '60px' }).observe(el);
    escenas.push(arranca);
  }
  for (const n of ['pointermove', 'pointerdown', 'pointerup', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'scroll', 'resize']) addEventListener(n, despierta, { passive: true });
  for (const n of ['visibilitychange', 'ramo', 'vista']) document.addEventListener(n, despierta);
  document.documentElement.addEventListener('pointerleave', despierta);
  function lienzo(c, tope = 2) {
    const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, tope), w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return { w: r.width, h: r.height, d, r };
  }

  /* — Logo articulado — */
  const PIEZAS = {"dumish": [1.011, 17.909, 67.606, 31.364], "flor": [65.957, 2.545, 32.447, 47.364], "b": [4.574, 50.364, 14.681, 26.545], "l": [18.989, 50.364, 12.766, 26.545], "o1": [30.957, 49.818, 15.957, 27.636], "o2": [46.649, 49.818, 15.957, 27.636], "m": [61.596, 50.364, 17.979, 26.545], "s": [78.777, 49.818, 15.0, 27.636], "lema": [26.702, 81.455, 44.84, 16.455]};
  function logo(el, { fuerza = 1 } = {}) {
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Dumish Blooms, flores de limpiapipas');
    const ps = Object.entries(PIEZAS).map(([n, [l, t, w, h]], i) => {
      const im = new Image(); im.src = `comun/img/marca/${n}.webp`; im.alt = ''; im.draggable = false;
      Object.assign(im.style, { left: l + '%', top: t + '%', width: w + '%', transformOrigin: n === 'flor' ? '72% 100%' : '50% 100%' }); el.append(im);
      return { n, im, cx: (l + w / 2) / 100, cy: (t + h / 2) / 100, x: 0, y: 0, r: 0, s: reducido ? 1 : 0, vx: 0, vy: 0, vr: 0, vs: 0, espera: .15 + ({ dumish: 0, flor: 8, lema: 7 }[n] ?? i - 1) * .07 };
    });
    let nace = null, activo = 0; const tactil = matchMedia('(hover: none)').matches;
    el.addEventListener('click', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      for (const p of ps) { const d = Math.hypot((p.cx - x) * 1.7, p.cy - y), g = Math.exp(-d * d * 14); p.vy -= g * 900; p.vr += (p.cx - x) * g * 900 + (p.n === 'flor' ? g * 220 : 0); p.vs += g * 5; }
    });
    if (reducido) return;
    escena(el, (t, dt) => {
      nace ??= t; let mov = t - nace < 1.2; const r = el.getBoundingClientRect(), k = r.width / 640;
      for (const p of ps) {
        if (t - nace < p.espera) { p.im.style.transform = 'scale(0)'; continue; }
        let fx = 0, fy = 0, fr = 0, obj = 1;
        if (puntero.activo) {
          const dx = r.left + p.cx * r.width - puntero.x, dy = r.top + p.cy * r.height - puntero.y, R = 120 * k + 40, g = Math.exp(-(dx * dx + dy * dy) / (R * R)) * fuerza;
          fx = g * (puntero.vx * 90 + Math.sign(dx) * 260); fy = g * (puntero.vy * 70 - 420); fr = g * (puntero.vx * 34 + dx * .8); obj = 1 + g * .07;
        }
        const suave = p.n === 'flor' ? Math.sin(t * 1.3) * 26 * (tactil ? limita(8 - t + activo, 0, 1) : 1) : 0;
        p.vx += (fx - p.x * 190 - p.vx * 11) * dt; p.vy += (fy - p.y * 190 - p.vy * 11) * dt;
        p.vr += (fr + suave - p.r * 120 - p.vr * 7) * dt; p.vs += ((obj - p.s) * 210 - p.vs * 15) * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.s += p.vs * dt;
        if (Math.abs(p.vx) + Math.abs(p.vy) > 1.5 || Math.abs(p.vr) > .8 || Math.abs(p.vs) > .01) mov = true;
        const tr = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.r.toFixed(2)}deg) scale(${Math.max(0, p.s).toFixed(3)})`; if (tr !== p.tr) p.im.style.transform = p.tr = tr;
      }
      if (mov) activo = t; else return tactil && t - activo > 9 ? Infinity : 33;
    });
  }

  /* — Ramo de perfil. dobla(i) devuelve la flexión de cada tallo; así sirve quieto o con física — */
  const PLAN = { 1: [[50, 24, 33]], 2: [[37, 25, 31], [63, 25, 31]], 3: [[50, 17, 30], [31, 33, 30], [69, 33, 30]], 4: [[37, 18, 28], [63, 18, 28], [25, 38, 27], [57, 40, 29]], 5: [[50, 14, 27], [27, 24, 27], [73, 24, 27], [38, 41, 26], [63, 41, 26]], 6: [[38, 14, 26], [63, 14, 26], [20, 31, 25], [80, 31, 25], [40, 40, 26], [62, 41, 26]], 7: [[50, 12, 25], [29, 18, 25], [71, 18, 25], [18, 36, 24], [82, 36, 24], [39, 40, 26], [62, 40, 26]] };
  function curva(x0, y0, ang, largo, dobla, n = 14) {
    const ps = [[x0, y0, ang]]; let x = x0, y = y0; const h = largo / n;
    for (let i = 1; i <= n; i++) { const s = i / n, a = ang + dobla * Math.pow(s, 1.4); x += Math.sin(a) * h; y -= Math.cos(a) * h; ps.push([x, y, a]); } return ps;
  }
  function tallo(ctx, ps, ancho) {
    const im = lista('tallo'); if (!im) return; const n = ps.length - 1, sh = im.height / n;
    for (let i = 0; i < n; i++) {
      const [x, y] = ps[i], [u, v] = ps[i + 1], l = Math.hypot(u - x, v - y); if (l < .05) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(u - x, y - v)); ctx.drawImage(im, 0, im.height - (i + 1) * sh, im.width, sh, -ancho / 2, -l - .8, ancho, l + 1.6); ctx.restore();
    }
  }
  function hoja(ctx, [x, y, a], lado, tam) {
    const im = lista(lado < 0 ? 'hoja-izq' : 'hoja-der'); if (!im) return; const w = tam, h = w * im.height / im.width;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.drawImage(im, lado < 0 ? -w : 0, -h * .93, w, h); ctx.restore();
  }
  /* Recortes en pocos tamaños fijos (96, 192, 384, 768): una flor que crece reutiliza el mismo en vez de crear uno por cuadro */
  const sprites = new Map();
  function sprite(n, w) {
    let tam = 96; while (tam < w * .92 && tam < 768) tam *= 2;
    let im = lista('brote:' + n), listo = true; if (tam > 384 || !im) { const g = lista(n); if (g) { im = g; listo = false; } else { imagen(n); tam = 384; } } if (!im) return null;
    const k = n + tam + listo; let s = sprites.get(k); if (s) return s;
    const a = listo ? im.width / 1.2 : im.width, h = tam * (listo ? im.height / a - .2 : im.height / im.width), m = tam * .1, c = document.createElement('canvas'); c.width = Math.ceil(tam + m * 2); c.height = Math.ceil(h + m * 2);
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    if (listo) x.drawImage(im, 0, 0, tam + m * 2, h + m * 2); else { x.shadowColor = 'rgba(60,18,34,.34)'; x.shadowBlur = tam * .055; x.shadowOffsetY = tam * .03; x.drawImage(im, m, m, tam, h); }
    if (sprites.size > 60) sprites.delete(sprites.keys().next().value); s = { c, m, w: tam, h }; sprites.set(k, s); return s;
  }
  function cabeza(ctx, n, x, y, w, rot = 0, ex = 1, ey = ex, d = 2) {
    const f = flores[n] || extras[n], s = sprite(n, w * f.e * d); if (!s) return; const W = w * f.e, k = W / s.w;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k * ex, k * ey); ctx.drawImage(s.c, -s.m - s.w * f.c[0], -s.m - s.h * f.c[1]); ctx.restore();
  }
  function ramoPerfil(ctx, S, fs, papel, { dobla = () => 0, escala = () => 1, gira = () => 0, d = 2, ancla } = {}) {
    const P = S * .62, px = S * .5 - P * .5, py = S * .985 - P, ax = S * .505, ay = py + P * .82;
    const dib = n => { const im = lista(n); im && ctx.drawImage(im, px, py, P, P); };
    ctx.imageSmoothingQuality = 'high'; dib(`papel-${papel}`);
    const plan = PLAN[fs.length] || [], out = [];
    fs.forEach((f, i) => {
      const [hx, hy, hw] = plan[i].map(v => v / 100 * S), dx = hx - ax, dy = ay - hy, ang = Math.atan2(dx, dy), e = escala(i);
      if (e <= .01) { out.push([hx, hy, hw]); return; }
      const ps = curva(ax, ay, ang * .55, Math.hypot(dx, dy) * (.6 + .4 * Math.min(1, e)), ang * .92 + dobla(i)); const p = ps.at(-1);
      out.push([p[0], p[1], hw]); ps.w = hw; tallo(ctx, ps, S * .026); hoja(ctx, ps[9], i % 2 ? 1 : -1, hw * .36 * Math.min(1, e));
    });
    const orden = fs.map((_, i) => i).sort((a, b) => (plan[a][1] - plan[b][1]));
    orden.forEach(i => { const [x, y, w] = out[i], e = escala(i); e > .01 && cabeza(ctx, fs[i], x, y, w * e, (plan[i][0] - 50) / 100 * .7 + gira(i), 1, 1, d); });
    dib(`papel-${papel}-frente`); return out;
  }

  /* — Opciones del ramo (accesibles por teclado), comunes a las tres propuestas — */
  function opcionesRamo(raiz) {
    const flor = $('[data-flores]', raiz), papel = $('[data-papeles]', raiz), pre = $('[data-conjuntos]', raiz);
    flor.innerHTML = Object.entries(flores).map(([id, f]) => `<li><button type="button" data-flor="${id}" aria-label="Agregar ${f.n.toLowerCase()}"><span><img src="${rutaBrote(id)}" alt="" loading="lazy" decoding="async" draggable="false"></span>${f.n}<b hidden></b></button></li>`).join('');
    papel.innerHTML = Object.entries(papeles).map(([id, [n, c]]) => `<button type="button" class="ficha-filtro" data-papel="${id}" style="--c:${c}"><i></i>${n}</button>`).join('');
    pre.innerHTML = conjuntos.map(([n, f], i) => `<button type="button" class="ficha-filtro" data-conjunto="${i}">${n}, ${f.length}</button>`).join('');
    flor.onclick = e => { const b = e.target.closest('[data-flor]'); b && ramo.suma(b.dataset.flor, { desde: b.getBoundingClientRect() }); };
    papel.onclick = e => { const b = e.target.closest('[data-papel]'); if (b) { ramo.papel = b.dataset.papel; ramo.cambia({ tipo: 'papel' }); } };
    pre.onclick = e => { const b = e.target.closest('[data-conjunto]'); b && ramo.pon(conjuntos[b.dataset.conjunto][1]); };
    $('[data-agrega-ramo]', raiz).onclick = agregaRamo;
    const vacia = $('[data-vacia]', raiz); vacia.onclick = () => { const antes = [...ramo.flores]; ramo.pon([]); aviso('Vaciaste el ramo.', 'Deshacer', () => ramo.pon(antes)); };
    const pinta = () => {
      const fs = ramo.flores; $$('[data-flor]', flor).forEach(b => { const n = fs.filter(f => f === b.dataset.flor).length, m = $('b', b); m.hidden = !n; m.textContent = n; });
      $$('[data-papel]', papel).forEach(b => b.setAttribute('aria-pressed', b.dataset.papel === ramo.papel)); $$('[data-conjunto]', pre).forEach((b, i) => b.setAttribute('aria-pressed', String(conjuntos[i][1]) === String(fs)));
      $('[data-total]', raiz).textContent = q(ramo.precio); $('[data-cuenta]', raiz).textContent = fs.length ? `${fs.length} de ${MAX} flores: ${resumen(fs)}` : 'Elige una flor para empezar.';
      $('[data-agrega-ramo]', raiz).disabled = vacia.disabled = !fs.length;
    };
    oye('ramo', pinta); pinta();
  }

  function inicia() {
    document.body.insertAdjacentHTML('beforeend', `<dialog class="ficha" aria-labelledby="ficha-t"></dialog><dialog class="carrito" aria-labelledby="carro-t"><button class="cierra" type="button" aria-label="Cerrar carrito">${equis}</button><header><h2 id="carro-t">Tu carrito</h2></header><div class="carrito__lista"></div><footer><div><span>Total de ejemplo</span><b class="precio"></b></div><a class="boton" target="_blank" rel="noopener">Pedir por WhatsApp ${flecha}</a><p class="nota">El precio y la entrega se confirman por WhatsApp. Puedes pagar por transferencia o contraentrega.</p></footer></dialog><div class="aviso" role="status"></div>`);
    const c = $('.carrito'); $('.cierra', c).onclick = () => c.close();
    $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
    c.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { const [i, n] = b.dataset.n.split(',').map(Number); carro[i].n = Math.min(9, carro[i].n + n); if (!carro[i].n) carro.splice(i, 1); cambiaCarro(); } if (e.target.closest('a[href="#tienda"]')) c.close(); });
    document.addEventListener('click', e => { const f = e.target.closest('[data-ficha]'), a = e.target.closest('[data-agrega]'); if (a) agrega(a.dataset.agrega); else if (f) ficha(f.dataset.ficha); if (e.target.closest('[data-carrito]')) abreCarro(); });
    $('.barra__n').textContent = cuenta(); addEventListener('hashchange', ruteo); addEventListener('scroll', alBajar, { passive: true }); ruteo();
  }

  const api = { $, $$, q, limita, flecha, reducido, productos, producto, colores, flores, extras, papeles, MAX, PRECIO, conjuntos, resumen, imagen, carga, lista, ruta, brote, rutaBrote, despierta, emite, oye, aviso, ramo, agrega, ficha, ve, puntero, escena, lienzo, logo, PLAN, curva, tallo, hoja, cabeza, sprite, ramoPerfil, opcionesRamo, inicia, get vista() { return actual; } };
  api.miniRamo = (x, S, fs, p) => ramoPerfil(x, S, fs, p, { d: 1 });
  return api;
})();
