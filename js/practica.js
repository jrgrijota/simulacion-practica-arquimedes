// Práctica «Principio de Arquímedes» · simulaciencia.es
// Banco de laboratorio en SVG a una sola escala (2 px/mm), vista frontal ortográfica.
// Un cilindro cuelga de un dinamómetro de tubo (muelle de k = 25,0 N/m a la vista) y se sumerge
// en un vaso de rebose lleno hasta el pico: el líquido que aparta cae a un vasito sobre una balanza.
// El empuje E = P − P′ (dinamómetro) se compara con el peso m · g del líquido desalojado (balanza).
// Sin ruido oculto: cada desviación tiene una causa visible (paralaje, leer mientras oscila o gotea,
// tocar el fondo, sumergir de golpe y derramar por el borde, tarar sin el vaso lleno…).
(function () {
  'use strict';

  // ===== Geometría (la del boceto aprobado) =====
  var NS = 'http://www.w3.org/2000/svg', FAM = 'system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif';
  var W = 946, H = 692, APOYO = 552, CANTO = APOYO + 12, K = 2;
  var PXN = 80;                           // dinamómetro: k = 25,0 N/m → 1 N = 40 mm = 80 px
  var SX = 330, TUBO = 72, TW = TUBO / 2, RUL = SX + 8, RX = 600, EX = SX + 36 + 40;
  var CX = SX - 10;                       // eje del muelle, de la varilla y del cilindro colgado
  var BASEH = 20, VX = SX - 10, RI = 60, RO = 64, RIM = APOYO - BASEH - 166, LV = RIM + 10, FONDO = APOYO - BASEH - 8;
  var CW = 72;                            // cilindros de Ø 36 mm
  var BX0 = 40, BW = 220, BCX = 150, BT = APOYO - 50, PT = BT - 21, VCX = 180;
  var BASE_Y = APOYO - 20;                // cara de arriba de la base del soporte
  var LISTO_X = 452;                      // sitio del cilindro elegido, sobre la base del soporte
  var BEA_X = 535;                        // vaso de precipitados con el líquido, sobre la base
  var TACO = [716, 806, 896];             // cilindros de práctica en su taco de haya
  var PRB = { x: 690, y0: APOYO - 24, rIn: 21, cap: 50 };   // probeta de 50 mL (solo en Libre)
  PRB.ml = 1000 / (Math.PI * 10.5 * 10.5) * K;            // px por mL
  PRB.yTope = PRB.y0 - PRB.cap * PRB.ml; PRB.yBoca = PRB.yTope - 40;
  var A_MIN = -90, A_MAX = 170;           // recorrido de la nuez por la varilla
  var G = 9.80;
  var AC = Math.PI * 1.8 * 1.8;           // cm²: base de los cilindros (Ø 36 mm)
  var AV = Math.PI * 3 * 3;               // cm²: interior del vaso de rebose (Ø 60 mm)
  var LS = (FONDO - LV) / K;              // mm: altura del pico sobre el fondo interior
  var BORDE = (FONDO - RIM) / K;          // mm: altura del borde
  var VASITO_VIDRIO = 28.6, VASITO_CAP = 52, AVAS = Math.PI * 2 * 2;   // g, mL, cm²
  var DIST_LECTURA = 150, SEP_INDICE = 3; // mm: el índice está 3 mm por dentro de la banda impresa
  var GOTA = 0.05;                        // mL por gota
  var ESTRECHO = false;
  var LUPA = { x: 818, y: 236, r: 108 }, ZOOM = 5;

  // ===== Utilidades =====
  function el(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y, 'font-family': FAM }, a || {}), p); t.textContent = s; return t; }
  function vaciar(g) { while (g.firstChild) g.removeChild(g.firstChild); }
  function coma(v, d) { var x = v.toFixed(d).replace('-', '−'); if (x === '−' + (0).toFixed(d)) x = (0).toFixed(d); return i18n.lang === 'en' ? x : x.replace('.', ','); }
  var _t = i18n.t;
  function num(s) {
    if (s == null) return NaN;
    s = String(s).trim().replace(/\s/g, '').replace('−', '-').replace(',', '.');
    if (!/^-?\d*\.?\d+$/.test(s) && !/^-?\d+\.?$/.test(s)) return NaN;
    return parseFloat(s);
  }
  function decimales(s) { s = String(s).trim().replace('.', ','); var i = s.indexOf(','); return i < 0 ? 0 : s.length - i - 1; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function trazo(p) { return p.map(function (q, i) { return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' '); }
  var $ = function (s) { return document.querySelector(s); };

  // ===== Estado =====
  var P = new URLSearchParams(location.search);
  var st = {
    nivel: P.get('nivel') === 'libre' ? 'libre' : 'guiada',
    curso: P.get('curso') === 'bach' ? 'bach' : 'eso',
    cil: null, liq: LIQUIDOS[P.get('liquido')] ? P.get('liquido') : 'agua', ojo: 0.55
  };
  (function () {
    var c = (P.get('cilindro') || '').toUpperCase();
    if (/^\d+$/.test(c) && !P.get('nivel')) st.nivel = 'libre';
    if (st.nivel === 'guiada') st.cil = CILINDROS.guiada[c] ? c : 'A';
    else st.cil = CILINDROS.libre[+c] ? String(+c) : '1';
    if (st.nivel === 'guiada' && LIQUIDOS[st.liq].libre) st.liq = 'agua';
  })();

  function datosCil(id, nivel) {
    var d = (nivel || st.nivel) === 'guiada' ? CILINDROS.guiada[id] : CILINDROS.libre[id];
    var rho = MATERIALES[d.mat].rho, V = AC * d.h / 10, m = rho * V;
    return { id: id, mat: d.mat, h: d.h, hp: d.h * K, rho: rho, V: V, m: m, P: m * G / 1000, M: m / 1000 + 0.004, rp: d.rp };
  }
  function cil() { return datosCil(st.cil); }
  function liq() {
    var l = LIQUIDOS[st.liq];
    return { key: st.liq, nombre: l.nombre, corto: l.corto, visc: l.visc, rho: l.rho == null ? (cil().rp || 1.1) : l.rho };
  }
  function nombreCil(id, nivel) { return (nivel || st.nivel) === 'guiada' ? _t('Cilindro {id} · práctica', { id: id }) : _t('Cilindro n.º {id}', { id: id }); }
  function etiquetaCil(id) { return st.nivel === 'guiada' ? id : id; }

  var lab;                                // estado físico del banco
  function reiniciarLab() {
    lab = {
      A: st.nivel === 'libre' ? -60 : -32, colgado: false, ya: 0, va: 0, sujetar: 0, quietoT: 0, movidoA: false,
      W: AV / 10 * (LS - 4),            // cm³ en el vaso: 4 mm por debajo del pico
      cola: 0, flujo: 0, ultGota: -10, derrame: 0, derrameT: -10, gotas: [], t: 0,
      vasito: { vol: 0, en: 'plato', x: VCX, y: PT, giro: 0, anim: null },
      tara: 0, on: true,
      bea: { vol: 70, x: 0, y: 0, giro: 0, en: 'base', vierte: false },
      prob: 0, lupaEn: 'din', sumMax: 0
    };
    lab.ya = lab.A + 205;
  }

  // ===== Física del vaso de rebose =====
  // Nivel (mm sobre el fondo interior) con W cm³ de líquido y el cilindro con su base a zb mm del fondo
  function nivelCon(Wv, zb, h) {
    var a = AV / 10, c = AC / 10, l0 = Wv / a;
    if (h == null || l0 <= zb) return l0;
    var l1 = (Wv - c * zb) / (a - c);
    if (l1 <= zb + h) return l1;
    return (Wv + c * h) / a;
  }
  function baseCil() { return lab.ya + 16 + cil().hp; }      // y de la base del cilindro colgado
  function zb() { return (FONDO - baseCil()) / K; }
  function nivel() { return lab.colgado ? nivelCon(lab.W, zb(), cil().h) : nivelCon(lab.W, 0, null); }
  function sumergido() { if (!lab.colgado) return 0; return clamp(nivel() - zb(), 0, cil().h); }
  function hondura() { return lab.colgado ? nivel() - zb() : -99; }   // mm de la base bajo la superficie
  function yNivel() { return FONDO - nivel() * K; }
  function s() { return lab.ya - (lab.A + 205); }                     // estiramiento del muelle (px)
  function sIndice() { var x = s(); return x >= 0 ? Math.min(x, 104) : (x < -12 ? x + 12 : 0); }
  function lecturaReal() { return sIndice() / PXN; }
  function yIndice() { return lab.A + 86 + sIndice(); }
  function yOjo() { return lab.A + 86 + st.ojo * PXN; }
  function lecturaAparente() { var yi = yIndice(); return (yi + (yi - yOjo()) * SEP_INDICE / DIST_LECTURA - lab.A - 86) / PXN; }
  function ojoBien() { return Math.abs(yOjo() - yIndice()) <= 4 * K; }
  function goteando() { return lab.t - lab.ultGota < 0.7 || lab.flujo > 0; }
  function tocaFondo() { return lab.colgado && baseCil() >= FONDO - 0.01; }
  function flota() { return lab.colgado && s() < -0.5; }
  function quieto() { return lab.colgado && lab.quietoT > 0.35; }
  function vasoLleno() { return sumergido() === 0 && nivel() >= LS - 0.08 && !goteando(); }
  function enPlato() { return lab.vasito.en === 'plato' && !lab.vasito.anim; }
  function masaPlato() { return enPlato() ? VASITO_VIDRIO + lab.vasito.vol * liq().rho : 0; }
  function pantalla() { return Math.round((masaPlato() - lab.tara) * 10) / 10; }

  function paso(dt) {
    lab.t += dt;
    var n = Math.max(1, Math.ceil(dt / 0.002)), h = dt / n, i, L = liq(), mueve = false;
    for (i = 0; i < n; i++) {
      var lv = 0;
      if (lab.colgado) {
        var c = cil(), x = s(), Fs;
        if (x >= 0) Fs = x / PXN + (x > 104 ? (x - 104) * 2 : 0);
        else if (x < -12) Fs = (x + 12) / PXN + (x < -28 ? (x + 28) * 2 : 0);
        else Fs = 0;
        var zbv = (FONDO - (lab.ya + 16 + c.hp)) / K, lv0 = nivelCon(lab.W, zbv, c.h), sub = clamp(lv0 - zbv, 0, c.h);
        var E = L.rho * AC / 10 * sub * G / 1000;
        var b = 1.5 + 9 * (sub / c.h) * Math.sqrt(L.visc) + (lab.sujetar > 0 ? 40 : 0);
        var a = 2000 * (c.P - E - Fs) / c.M - b * lab.va;
        lab.va += a * h; lab.ya += lab.va * h;
        var tope = FONDO - 16 - c.hp;
        if (lab.ya > tope) { lab.ya = tope; if (lab.va > 0) lab.va = 0; }
        lv = nivelCon(lab.W, (FONDO - (lab.ya + 16 + c.hp)) / K, c.h);
      } else lv = nivelCon(lab.W, 0, null);
      // Rebose: por el pico sale más cuanto más alto queda el líquido; por debajo de 0,05 mm la tensión superficial lo retiene.
      // Si el nivel llega al borde, se derrama por fuera (se pierde).
      var dl = lv - LS, q = 0;
      if (dl > 0.05) q = 3 * dl / Math.sqrt(L.visc);
      if (lv > BORDE) { var qr = 25 * (lv - BORDE); lab.W -= qr * h; lab.derrame += qr * h; lab.derrameT = lab.t; }
      if (q > 0) {
        lab.W -= q * h; lab.cola += q * h;
        if (q >= 0.5) { caeAlVasito(lab.cola); lab.cola = 0; lab.ultGota = lab.t; }
        else if (lab.cola >= GOTA) { lab.cola -= GOTA; lab.gotas.push({ x: VCX + 10, y: LV + 16, v: 20, vol: GOTA }); lab.ultGota = lab.t; }
      }
      lab.flujo = q >= 0.5 ? q : 0;
      // El vaso de precipitados vierte cuando está bien inclinado sobre la boca
      if (lab.bea.vierte && lab.bea.vol > 0) { var qv = Math.min(4 * h, lab.bea.vol); lab.bea.vol -= qv; lab.W += qv; }
    }
    if (lab.sujetar > 0) lab.sujetar -= dt;
    if (lab.colgado) {
      lab.quietoT = Math.abs(lab.va) < 6 ? lab.quietoT + dt : 0;
      lab.sumMax = Math.max(lab.sumMax, sumergido());
      if (Math.abs(lab.va) > 0.05) mueve = true;
    }
    // Gotas que caen del pico al vasito
    var top = PT - 86;
    lab.gotas = lab.gotas.filter(function (g) {
      g.v += 2000 * dt; g.y += g.v * dt;
      var fin = enPlato() ? PT - 4 - lab.vasito.vol / AVAS * 10 * K : APOYO;
      if (g.y >= fin || (g.y > top && !enPlato())) { caeAlVasito(g.vol); return false; }
      return true;
    });
    // Inclinación del vaso de precipitados
    var b2 = lab.bea, objetivo = b2.en === 'mano' && sobreBoca(b2) ? 58 : 0;
    if (Math.abs(b2.giro - objetivo) > .1) { b2.giro += clamp(objetivo - b2.giro, -150 * dt, 150 * dt); mueve = true; }
    b2.vierte = b2.giro > 46 && b2.vol > 0;
    if (b2.vierte) mueve = true;
    // Animación del vasito (verter y volver)
    var vs = lab.vasito;
    if (vs.anim) { mueve = true; animarVasito(dt); }
    return mueve || lab.gotas.length || goteando() || lab.t - lab.derrameT < 6 || nivel() > LS + 0.05;
  }
  function caeAlVasito(v) {
    if (enPlato()) { lab.vasito.vol = Math.min(VASITO_CAP, lab.vasito.vol + v); if (lab.vasito.vol >= VASITO_CAP) { lab.derrame += v; lab.derrameT = lab.t; } }
    else { lab.derrame += v; lab.derrameT = lab.t; }
  }

  // ===== Cuaderno (Guiada) =====
  function filasBach() {
    var h = cil().h, f = [], i;
    for (i = 0; i <= h; i += 10) f.push({ h: i });
    f.push({ h: h + 20, hondo: true });
    return f;
  }
  var cu;
  function celda() { return { v: '', ok: false }; }
  function reiniciarCuaderno() {
    cu = {
      lleno: false, tarado: false, colgado: false,
      P: celda(), Pp: celda(), m: celda(), E: celda(), mg: celda(), pred: null, hondo0: null, mas: null,
      filas: [], rho: celda(), tecnico: null, guionAbierto: true, guionTocado: false, grafGrande: false, tara: null
    };
    filasBach().forEach(function () { cu.filas.push({ F: celda(), m: celda() }); });
  }

  // ===== SVG: definiciones y capas =====
  // Luz desde arriba a la izquierda. Cada objeto lleva su material (cromo, aluminio fundido, hierro
  // esmaltado, vidrio, metacrilato, PVC, madera), su sombra de contacto y su sombra sobre la pared.
  var svg = $('#svg');
  var defs = el('defs', {}, svg);
  function grad(id, horizontal, stops) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (horizontal ? 1 : 0) + '" y2="' + (horizontal ? 0 : 1) + '">' +
      stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join('') + '</linearGradient>';
  }
  var CROMO = [[0, '#56626c'], [.07, '#a9b3bb'], [.2, '#eef2f4'], [.3, '#ffffff'], [.4, '#c2cbd2'], [.5, '#87939d'], [.6, '#6b7781'], [.72, '#b4bdc5'], [.86, '#e6ebee'], [.95, '#a3adb6'], [1, '#5c6872']];
  var LATON = [[0, '#63490f'], [.08, '#a8832f'], [.2, '#e9cf80'], [.3, '#fff5c9'], [.4, '#e0bf62'], [.55, '#a9842e'], [.68, '#8f6c1f'], [.8, '#d2b25c'], [.92, '#b8943c'], [1, '#664c12']];
  var ACERO = [[0, '#454f57'], [.08, '#8a96a0'], [.2, '#dfe5e9'], [.29, '#ffffff'], [.4, '#b3bdc4'], [.54, '#77838d'], [.66, '#5f6b75'], [.8, '#b0bac1'], [.92, '#d9dfe3'], [1, '#48525a']];
  defs.innerHTML =
    grad('gPared', false, [[0, '#f4f6f8'], [.6, '#e8edf0'], [1, '#dbe2e7']]) +
    '<radialGradient id="gLuz" cx=".3" cy="-.25" r="1.05"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".7" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="gVin" cx=".45" cy=".4" r=".8"><stop offset=".6" stop-color="#16222c" stop-opacity="0"/><stop offset="1" stop-color="#16222c" stop-opacity=".13"/></radialGradient>' +
    grad('gAzulejo', false, [[0, '#fbfcfd'], [.5, '#f1f4f6'], [1, '#e3e8ec']]) +
    grad('gEnc', false, [[0, '#f3f5f6'], [.5, '#dfe4e8'], [1, '#c3cbd2']]) +
    grad('gCanto', false, [[0, '#86939e'], [.12, '#5d6a75'], [.5, '#4a5661'], [.9, '#36414a'], [1, '#262f37']]) +
    grad('gMueble', false, [[0, '#cfd6dc'], [.2, '#d9dfe4'], [1, '#c2cad1']]) +
    grad('gCromo', true, CROMO) + grad('gCromoH', false, CROMO) +
    grad('gAlu', false, [[0, '#eef1f3'], [.1, '#d3d9de'], [.55, '#aab3bb'], [.9, '#838e98'], [1, '#69747e']]) +
    grad('gAluH', true, [[0, '#dfe4e8'], [.5, '#b3bcc4'], [1, '#8a959f']]) +
    grad('gHierro', false, [[0, '#566370'], [.1, '#3a4652'], [.6, '#28313a'], [1, '#151b20']]) +
    grad('gPomo', false, [[0, '#1b2228'], [.2, '#4d5964'], [.35, '#7a8690'], [.5, '#414c56'], [1, '#14191e']]) +
    grad('gReglaZ', true, [[0, '#ffffff'], [.04, '#fbfbf6'], [1, '#f1f1e8']]) +
    grad('gMadera', false, [[0, '#ecd0a2'], [.12, '#d9b47e'], [.7, '#c0935a'], [1, '#96693a']]) +
    grad('gHaya', true, [[0, '#9b6a3c'], [.12, '#c99a64'], [.3, '#ecc995'], [.42, '#e2bb85'], [.7, '#c79660'], [.9, '#b0814e'], [1, '#86592f']]) +
    grad('gIndice', false, [[0, '#e8665d'], [.35, '#c42a20'], [1, '#86170f']]) +
    grad('gAlC', true, [[0, '#6f7a84'], [.08, '#a7b1b9'], [.22, '#e9edf0'], [.31, '#fbfcfd'], [.42, '#d5dbe0'], [.62, '#a3adb5'], [.82, '#c4ccd2'], [.93, '#9ba5ae'], [1, '#68737d']]) +
    grad('gPVC', true, [[0, '#1d2226'], [.12, '#3a4248'], [.27, '#68717a'], [.36, '#59626a'], [.6, '#3a4148'], [.88, '#2e343a'], [1, '#191d21']]) +
    grad('gPOM', true, [[0, '#a9a69a'], [.1, '#d9d6cb'], [.27, '#f8f7f1'], [.36, '#fffffb'], [.5, '#ecebe3'], [.8, '#d3d0c4'], [1, '#9e9b8f']]) +
    grad('gPTFE', true, [[0, '#b3b8bb'], [.1, '#dfe3e4'], [.28, '#fbfcfc'], [.4, '#f1f3f3'], [.7, '#e2e6e7'], [.9, '#cfd4d6'], [1, '#a7adb1']]) +
    grad('gLaton', true, LATON) + grad('gAceroC', true, ACERO) +
    grad('gVidrio', true, [[0, '#48657a', .7], [.04, '#8fa9ba', .4], [.09, '#ffffff', .1], [.14, '#ffffff', .75], [.2, '#ffffff', .08], [.8, '#eaf2f7', .05], [.89, '#ffffff', .32], [.95, '#93abbb', .35], [1, '#405d72', .75]]) +
    '<linearGradient id="gLiq" x1="0" y1="0" x2="1" y2="0"></linearGradient>' +
    grad('gCarc', false, [[0, '#ffffff'], [.15, '#f1f4f6'], [.7, '#e2e7eb'], [1, '#c2cbd2']]) +
    grad('gPanel', false, [[0, '#3b4651'], [1, '#252d35']]) +
    grad('gLCD', false, [[0, '#d6dfd1'], [1, '#bcc8b7']]) +
    grad('gAcero', true, [[0, '#9eaab4'], [.18, '#e9eef1'], [.34, '#fbfcfd'], [.6, '#cfd7dd'], [.85, '#e3e8ec'], [1, '#96a2ad']]) +
    grad('gTecla', false, [[0, '#fbfcfd'], [1, '#d5dce2']]) +
    '<linearGradient id="gBisel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#c3ccd3"/><stop offset=".5" stop-color="#eef1f3"/><stop offset=".75" stop-color="#8f9ba5"/><stop offset="1" stop-color="#5f6b75"/></linearGradient>' +
    '<radialGradient id="gCristal" cx=".5" cy=".5" r=".5"><stop offset=".82" stop-color="#14202b" stop-opacity="0"/><stop offset="1" stop-color="#14202b" stop-opacity=".2"/></radialGradient>' +
    '<filter id="fS" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="6"/></filter>' +
    '<filter id="fS2" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="1.6"/></filter>' +
    '<filter id="fHoja" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="2" dy="4" stdDeviation="3.5" flood-color="#1b2f40" flood-opacity=".22"/></filter>' +
    '<filter id="fMuro" filterUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + APOYO + '"><feDropShadow dx="9" dy="11" stdDeviation="6" flood-color="#1c2b38" flood-opacity=".2"/></filter>' +
    '<filter id="fLupa" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="3" dy="8" stdDeviation="9" flood-color="#1b2f40" flood-opacity=".3"/></filter>' +
    '<filter id="fMano" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#1b2f40" flood-opacity=".3"/></filter>' +
    '<clipPath id="cInt"><rect x="' + (VX - RI) + '" y="' + (RIM - 40) + '" width="' + (2 * RI) + '" height="' + (FONDO - RIM + 40) + '"/></clipPath>' +
    '<clipPath id="cSobre"><rect id="cSobreR" x="0" y="-200" width="' + W + '" height="' + (LV + 200) + '"/></clipPath>' +
    '<clipPath id="cBajo"><rect id="cBajoR" x="' + (VX - RI) + '" y="' + LV + '" width="' + (2 * RI) + '" height="' + (FONDO - LV) + '"/></clipPath>' +
    '<clipPath id="cBea"><path id="cBeaP" d=""/></clipPath>' +
    '<clipPath id="cVas"><rect x="' + (-41.5) + '" y="-90" width="83" height="86"/></clipPath>' +
    '<clipPath id="cPrb"><rect x="' + (PRB.x - PRB.rIn) + '" y="' + (PRB.yBoca) + '" width="' + (2 * PRB.rIn) + '" height="' + (PRB.y0 - PRB.yBoca) + '"/></clipPath>' +
    '<clipPath id="cL"><circle id="cLc" cx="' + LUPA.x + '" cy="' + LUPA.y + '" r="' + LUPA.r + '"/></clipPath>';

  // Color de cada líquido (visto a través del vidrio)
  var TINTES = {
    agua: [['#1f67a8', .55], ['#5aa9e0', .34], ['#8ccbf2', .24], ['#4f9fd8', .34], ['#1c5f9c', .58], '#4f86b4'],
    alcohol: [['#4f7896', .42], ['#9cc3dc', .22], ['#cfe4f1', .16], ['#94bfdb', .22], ['#4a7392', .44], '#7898b0'],
    aceite: [['#9c720e', .62], ['#dcb33a', .46], ['#f3d873', .36], ['#d9a92a', .46], ['#946b0d', .64], '#a98420'],
    salada: [['#256c9c', .55], ['#66b0dc', .34], ['#9dd2f0', .25], ['#5aa6d6', .34], ['#20628f', .58], '#4d88ad'],
    glicerina: [['#5d7486', .5], ['#b6cad6', .3], ['#dfe9ef', .26], ['#aec3d0', .3], ['#566d7f', .52], '#71889a'],
    problema: [['#2f7d5a', .52], ['#6cc29a', .32], ['#a7dcc0', .24], ['#62b78e', .32], ['#2a7352', .55], '#4e9473']
  };
  function pintarTinte() {
    var t = TINTES[st.liq], g = defs.querySelector('#gLiq');
    g.innerHTML = [0, .1, .5, .9, 1].map(function (o, i) { return '<stop offset="' + o + '" stop-color="' + t[i][0] + '" stop-opacity="' + t[i][1] + '"/>'; }).join('');
  }
  function colorSuperficie() { return TINTES[st.liq][5]; }

  var capa = {};
  ['fondo', 'tabla', 'soporte', 'balanza', 'pantalla', 'vasito', 'vasoTras', 'din', 'vasoDel', 'charco', 'chorro', 'piezas', 'probeta', 'bea', 'ojo', 'lupa', 'pista', 'mano'].forEach(function (n) { capa[n] = el('g', {}, svg); });
  capa.tabla.setAttribute('filter', 'url(#fHoja)');

  // ===== Utilidades de dibujo =====
  function sombra(p, cx, w, op, y) {
    op = op == null ? .3 : op; y = y == null ? APOYO : y;
    el('ellipse', { cx: cx + 5, cy: y + 6, rx: w / 2 + 6, ry: 6, fill: '#1f2e3a', opacity: op, filter: 'url(#fS)' }, p);
    el('ellipse', { cx: cx + 1, cy: y + 1.2, rx: w / 2 * .96, ry: 1.9, fill: '#141d25', opacity: op * 1.5, filter: 'url(#fS2)' }, p);
  }
  function placa(p, cx, s) {
    var w = s.length * 8.6 + 28, y = CANTO + 34;
    el('rect', { x: cx - w / 2 + 1, y: y + 2, width: w, height: 28, rx: 3, fill: '#1d2a35', opacity: .22, filter: 'url(#fS2)' }, p);
    el('rect', { x: cx - w / 2, y: y, width: w, height: 28, rx: 3, fill: '#f6f8f9', stroke: '#8f9ca7' }, p);
    el('rect', { x: cx - w / 2 + 1, y: y + 1, width: w - 2, height: 6, rx: 2, fill: '#fff' }, p);
    el('rect', { x: cx - w / 2 + 1, y: y + 22, width: w - 2, height: 5, rx: 2, fill: '#dfe5e9' }, p);
    [cx - w / 2 + 8, cx + w / 2 - 8].forEach(function (x) {
      el('circle', { cx: x, cy: y + 14, r: 2.6, fill: 'url(#gAlu)', stroke: '#6f7c87', 'stroke-width': .6 }, p);
      el('line', { x1: x - 1.6, y1: y + 14.9, x2: x + 1.6, y2: y + 13.1, stroke: '#4d5963', 'stroke-width': .8 }, p);
    });
    txt(p, cx, y + 19.5, s, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600, fill: '#1e2b36' });
  }
  function anilla(g, x, y, r, w) {
    el('circle', { cx: x, cy: y, r: r, fill: 'none', stroke: '#27313a', 'stroke-width': w + 1.1 }, g);
    el('circle', { cx: x, cy: y, r: r, fill: 'none', stroke: '#8c98a2', 'stroke-width': w }, g);
    el('path', { d: 'M' + (x - r * .92) + ' ' + (y - r * .38) + ' A' + r + ' ' + r + ' 0 0 1 ' + (x + r * .1) + ' ' + (y - r), fill: 'none', stroke: '#f6f8f9', 'stroke-width': w * .42, 'stroke-linecap': 'round' }, g);
  }
  // Muelle de acero visto de frente: primero la mitad trasera de cada espira, en sombra; luego la delantera con su brillo
  function muelle(g, x, y1, y2, N, R, w) {
    var M = 40, tot = N * M, del = [], tras = [], brillo = [], reflejo = [], a = null, b = null, c = null, e = null, i;
    for (i = 0; i <= tot; i++) {
      var th = 2 * Math.PI * i / M, cs = Math.cos(th), p = [x + R * cs, y1 + (y2 - y1) * i / tot], frente = Math.sin(th) >= -0.02;
      if (frente) { if (!a) del.push(a = []); a.push(p); b = null; } else { if (!b) tras.push(b = []); b.push(p); a = null; }
      if (frente && cs > -.82 && cs < .12) { if (!c) brillo.push(c = []); c.push(p); } else c = null;
      if (frente && cs > .5 && cs < .86) { if (!e) reflejo.push(e = []); e.push(p); } else e = null;
    }
    tras.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#2c363e', 'stroke-width': w + .6, 'stroke-linecap': 'round' }, g); });
    tras.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#66727c', 'stroke-width': Math.max(.8, w - .5), 'stroke-linecap': 'round' }, g); });
    el('path', { d: 'M' + (x + R) + ' ' + y1 + ' Q' + (x + R) + ' ' + (y1 - 5) + ' ' + (x + 2) + ' ' + (y1 - 5), fill: 'none', stroke: '#3a444d', 'stroke-width': w, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M' + (x + R) + ' ' + y2 + ' Q' + (x + R) + ' ' + (y2 + 4) + ' ' + (x + 2) + ' ' + (y2 + 3), fill: 'none', stroke: '#3a444d', 'stroke-width': w, 'stroke-linecap': 'round' }, g);
    anilla(g, x, y1 - 9.5, 5, w * .9); anilla(g, x, y2 + 7.5, 5, w * .9);
    del.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#2a343c', 'stroke-width': w + .9, 'stroke-linecap': 'round' }, g); });
    del.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#8e9aa4', 'stroke-width': w, 'stroke-linecap': 'round' }, g); });
    reflejo.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#c5ced5', 'stroke-width': w * .4, 'stroke-linecap': 'round' }, g); });
    brillo.forEach(function (t) { if (t.length > 1) el('path', { d: trazo(t), fill: 'none', stroke: '#fbfcfd', 'stroke-width': w * .46, 'stroke-linecap': 'round', transform: 'translate(0 -.35)' }, g); });
  }
  function nuez(g, cx, cy, w, h) {
    var x = cx - w / 2, y = cy - h / 2, i;
    el('rect', { x: x, y: y, width: w, height: h, rx: 5, fill: 'url(#gAlu)', stroke: '#55616b' }, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 5, fill: 'url(#gAluH)', opacity: .35 }, g);
    el('path', { d: 'M' + (x + 5) + ' ' + (y + 1.6) + ' H' + (x + w - 5), stroke: '#fff', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: .9 }, g);
    el('path', { d: 'M' + (x + 1.6) + ' ' + (y + 5) + ' V' + (y + h - 5), stroke: '#fff', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: .55 }, g);
    el('path', { d: 'M' + (x + 5) + ' ' + (y + h - 1.6) + ' H' + (x + w - 5), stroke: '#3b464f', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: .45 }, g);
    el('circle', { cx: cx - w / 2 + 11, cy: cy, r: 5.2, fill: 'url(#gPomo)', stroke: '#12171b', 'stroke-width': .7 }, g);
    el('circle', { cx: cx - w / 2 + 11, cy: cy, r: 2.1, fill: '#0e1215' }, g);
    el('rect', { x: cx + w / 2, y: cy - 4.5, width: 15, height: 9, fill: 'url(#gCromoH)', stroke: '#4d5963', 'stroke-width': .7 }, g);
    for (i = 0; i < 5; i++) el('line', { x1: cx + w / 2 + 2 + i * 2.8, y1: cy - 4.2, x2: cx + w / 2 + 3 + i * 2.8, y2: cy + 4.2, stroke: '#3d4852', 'stroke-width': .6, opacity: .7 }, g);
    el('rect', { x: cx + w / 2 + 14, y: cy - 12.5, width: 10.5, height: 25, rx: 3.2, fill: 'url(#gPomo)', stroke: '#0e1215', 'stroke-width': .8 }, g);
    for (i = 0; i < 7; i++) el('line', { x1: cx + w / 2 + 15, y1: cy - 9.6 + i * 3.2, x2: cx + w / 2 + 23.5, y2: cy - 9.6 + i * 3.2, stroke: '#000', 'stroke-width': .7, opacity: .45 }, g);
  }
  // Cilindro torneado con armella. (x, y) = punto del que cuelga. Rayas grabadas cada 10 mm desde la base.
  var MAT_DIB = {
    al: { f: 'url(#gAlC)', borde: '#4b555e', raya: '#2b343b', luz: .55, letra: '#3b464f', aro: '#56616b' },
    pvc: { f: 'url(#gPVC)', borde: '#101418', raya: '#0b0e10', luz: .25, letra: '#c4cbd1', aro: '#8f99a2' },
    haya: { f: 'url(#gHaya)', borde: '#5e3c1c', raya: '#4a2e14', luz: .45, letra: '#4a2e14', aro: '#6b4521' },
    pom: { f: 'url(#gPOM)', borde: '#8c897d', raya: '#6c695e', luz: .6, letra: '#4f4c42', aro: '#7d7a6e' },
    ptfe: { f: 'url(#gPTFE)', borde: '#8f969a', raya: '#7a8287', luz: .6, letra: '#4c5459', aro: '#80888d' },
    laton: { f: 'url(#gLaton)', borde: '#5a4311', raya: '#4f3b0c', luz: .6, letra: '#4f3b0c', aro: '#6a5016' },
    acero: { f: 'url(#gAceroC)', borde: '#363f46', raya: '#20282e', luz: .55, letra: '#2b343b', aro: '#4b555e' }
  };
  function cilindro(g, x, y, mat, h, etiqueta) {
    var d = MAT_DIB[mat], t = y + 16, b = t + h, mm, i;
    anilla(g, x, y + 8, 5, 2.2);
    el('rect', { x: x - 3, y: y + 12.5, width: 6, height: 4, fill: 'url(#gAlC)', stroke: '#3f4950', 'stroke-width': .5 }, g);
    el('rect', { x: x - CW / 2, y: t, width: CW, height: h, rx: 3, fill: d.f, stroke: d.borde, 'stroke-width': .9 }, g);
    if (mat === 'haya') for (i = 0; i < 7; i++) el('path', { d: 'M' + (x - CW / 2 + 5 + i * 9) + ' ' + (t + 2) + ' C' + (x - CW / 2 + 8 + i * 9) + ' ' + (t + h * .35) + ' ' + (x - CW / 2 + 2 + i * 9) + ' ' + (t + h * .7) + ' ' + (x - CW / 2 + 6 + i * 9) + ' ' + (b - 2), fill: 'none', stroke: '#7a4f26', 'stroke-width': .7, opacity: .28 }, g);
    el('rect', { x: x - CW / 2 + .6, y: t + .5, width: CW - 1.2, height: 3.4, rx: 1.7, fill: '#fff', opacity: d.luz }, g);
    el('rect', { x: x - CW / 2 + .6, y: b - 3.9, width: CW - 1.2, height: 3.4, rx: 1.7, fill: '#0d1216', opacity: .3 }, g);
    for (mm = 10; mm * K < h - 2; mm += 10) {
      var yy = b - mm * K;
      el('line', { x1: x - CW / 2 + .8, y1: yy, x2: x + CW / 2 - .8, y2: yy, stroke: d.raya, 'stroke-width': .8, opacity: .7 }, g);
      el('line', { x1: x - CW / 2 + .8, y1: yy + 1, x2: x + CW / 2 - .8, y2: yy + 1, stroke: '#fff', 'stroke-width': .6, opacity: mat === 'pvc' ? .25 : .6 }, g);
    }
    el('rect', { x: x - CW / 2 + 13, y: t + 5, width: 2, height: Math.max(2, h - 10), fill: '#fff', opacity: mat === 'pvc' ? .18 : .5 }, g);
    if (etiqueta) {
      var largo = String(etiqueta).length > 1, ry = Math.min(t + 12, t + h / 2);
      el(largo ? 'rect' : 'circle', largo ? { x: x + 4, y: ry - 7.5, width: 24, height: 15, rx: 7.5, fill: 'none', stroke: d.aro, 'stroke-width': .8, opacity: .8 } : { cx: x + 16, cy: ry, r: 7.5, fill: 'none', stroke: d.aro, 'stroke-width': .8, opacity: .8 }, g);
      txt(g, x + 16, ry + 5, String(etiqueta), { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: d.letra });
    }
  }
  function sieteSeg(g, x, y, s, w, h, t) {
    var SEG = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g' };
    var q = t / 2, m = h / 2, sk = .10, g1 = 1.2;
    var Hs = function (x1, x2, yc) { return [[x1, yc], [x1 + q, yc - q], [x2 - q, yc - q], [x2, yc], [x2 - q, yc + q], [x1 + q, yc + q]]; };
    var Vs = function (xc, y1, y2) { return [[xc, y1], [xc + q, y1 + q], [xc + q, y2 - q], [xc, y2], [xc - q, y2 - q], [xc - q, y1 + q]]; };
    var seg = { a: Hs(q + g1, w - q - g1, q), g: Hs(q + g1, w - q - g1, m), d: Hs(q + g1, w - q - g1, h - q), f: Vs(q, q + g1, m - g1), b: Vs(w - q, q + g1, m - g1), e: Vs(q, m + g1, h - q - g1), c: Vs(w - q, m + g1, h - q - g1) };
    for (var i = 0; i < 4; i++) {
      var dx = x + i * (w + 6) + (i === 3 ? 6 : 0);
      for (var k in seg) {
        var on = s[i] !== ' ' && s[i] != null && SEG[s[i]].indexOf(k) >= 0;
        el('polygon', { points: seg[k].map(function (p) { return (dx + p[0] + sk * (h - p[1])).toFixed(1) + ',' + (y + p[1]).toFixed(1); }).join(' '), fill: '#161d18', opacity: on ? .92 : .055 }, g);
      }
      if (i === 2 && s !== '    ') el('rect', { x: dx + w + 2.5, y: y + h - t - .3, width: t + .6, height: t + .6, rx: .8, fill: '#161d18', opacity: .92 }, g);
    }
  }

  // ===== Dibujo estático =====
  function dibujarFondo() {
    var s = capa.fondo; vaciar(s);
    var yz = APOYO - 112, x, f;
    el('rect', { x: 0, y: 0, width: W, height: APOYO, fill: 'url(#gPared)' }, s);
    el('rect', { x: 0, y: yz, width: W, height: 112, fill: 'url(#gAzulejo)' }, s);
    for (f = 0; f < 2; f++) for (x = -70 + (f ? 70 : 0); x < W; x += 140) {
      el('rect', { x: x + 1, y: yz + 56 * f + 1, width: 138, height: 54, fill: '#fff', opacity: .28 }, s);
      el('line', { x1: x, y1: yz + 56 * f, x2: x, y2: yz + 56 * f + 56, stroke: '#c6ced5' }, s);
      el('line', { x1: x + 1.2, y1: yz + 56 * f, x2: x + 1.2, y2: yz + 56 * f + 56, stroke: '#fff', opacity: .8 }, s);
    }
    [0, 56].forEach(function (d) { el('line', { x1: 0, y1: yz + d, x2: W, y2: yz + d, stroke: '#c6ced5' }, s); el('line', { x1: 0, y1: yz + d + 1.2, x2: W, y2: yz + d + 1.2, stroke: '#fff', opacity: .8 }, s); });
    el('rect', { x: 0, y: 0, width: W, height: APOYO, fill: 'url(#gLuz)' }, s);
    el('rect', { x: 0, y: 0, width: W, height: APOYO, fill: 'url(#gVin)' }, s);
    el('rect', { x: 0, y: APOYO - 16, width: W, height: 16, fill: '#1d2a35', opacity: .07 }, s);
    el('rect', { x: 0, y: APOYO - 3, width: W, height: 3, fill: '#f4f6f7' }, s);
    el('line', { x1: 0, y1: APOYO - 3, x2: W, y2: APOYO - 3, stroke: '#b9c2c9', 'stroke-width': .8 }, s);
    el('rect', { x: 0, y: APOYO, width: W, height: 12, fill: 'url(#gEnc)' }, s);
    el('rect', { x: 0, y: CANTO, width: W, height: 18, fill: 'url(#gCanto)' }, s);
    el('line', { x1: 0, y1: CANTO + .6, x2: W, y2: CANTO + .6, stroke: '#b4bec6', 'stroke-width': 1.2 }, s);
    el('line', { x1: 0, y1: CANTO + 4, x2: W, y2: CANTO + 4, stroke: '#fff', 'stroke-width': 1.4, opacity: .13 }, s);
    el('rect', { x: 0, y: CANTO + 18, width: W, height: H - CANTO - 18, fill: 'url(#gMueble)' }, s);
    el('rect', { x: 0, y: CANTO + 18, width: W, height: 16, fill: 'url(#gCanto)', opacity: .28 }, s);
    el('rect', { x: 0, y: CANTO + 18, width: W, height: 5, fill: '#10181f', opacity: .32 }, s);
    [246, 452, 676].forEach(function (x) {
      el('rect', { x: x - 1.5, y: CANTO + 23, width: 3, height: H, fill: '#5d6973' }, s);
      el('line', { x1: x - 2.2, y1: CANTO + 24, x2: x - 2.2, y2: H, stroke: '#a5afb8' }, s);
      el('line', { x1: x + 2.2, y1: CANTO + 24, x2: x + 2.2, y2: H, stroke: '#eef2f4' }, s);
    });
    sombra(s, BCX, BW, .3); sombra(s, (262 + RX + 50) / 2, RX + 50 - 262, .36);
    if (st.nivel === 'guiada' && !ESTRECHO) sombra(s, 805, 270, .26);
    var bx = 596, by = CANTO + 90;
    el('path', { d: 'M' + bx + ' ' + (by - 5) + ' L' + bx + ' ' + (by + 5) + ' M' + bx + ' ' + by + ' L' + (bx + 80) + ' ' + by + ' M' + (bx + 80) + ' ' + (by - 5) + ' L' + (bx + 80) + ' ' + (by + 5), stroke: '#2a3742', 'stroke-width': 1.5, fill: 'none' }, s);
    txt(s, bx + 90, by + 5, '4 cm', { 'font-size': 15, fill: '#2a3742' });
    txt(s, bx - 10, by + 5, _t('Escala real'), { 'font-size': 15, 'text-anchor': 'end', fill: '#2a3742' });
    placa(s, 140, _t('Balanza · d = 0,1 g'));
    placa(s, 340, _t('Vaso de rebose · {l}', { l: liq().corto }));
    placa(s, 558, _t('Dinamómetro · 0,05 N'));
    if (!ESTRECHO) placa(s, 820, st.nivel === 'guiada' ? _t('Cilindros · Ø 36 mm') : _t('Probeta · 1 mL'));
    // Taco de haya con los cilindros de práctica
    if (st.nivel === 'guiada' && !ESTRECHO) {
      var x0 = 670, x1 = 940, yt = APOYO - 16, k;
      el('rect', { x: x0, y: yt, width: x1 - x0, height: 16, rx: 3, fill: 'url(#gMadera)', stroke: '#74502a' }, s);
      for (k = 0; k < 4; k++) el('path', { d: 'M' + (x0 + 10) + ' ' + (yt + 4 + k * 3) + ' C' + (x0 + 70) + ' ' + (yt + 2 + k * 3) + ' ' + (x0 + 130) + ' ' + (yt + 6 + k * 2.6) + ' ' + (x1 - 10) + ' ' + (yt + 3 + k * 3), fill: 'none', stroke: '#7c5226', 'stroke-width': .7, opacity: .26 }, s);
      el('line', { x1: x0 + 3, y1: yt + 1.3, x2: x1 - 3, y2: yt + 1.3, stroke: '#fff6dc', 'stroke-width': 1.4, opacity: .8 }, s);
    }
  }

  // Tabla plastificada con las densidades de los líquidos y g
  function dibujarTabla() {
    var g0 = capa.tabla; vaciar(g0);
    if (ESTRECHO) return;
    var x = 24, y = 66, w = 200, h = 226, g = el('g', { transform: 'rotate(-.6 ' + (x + w / 2) + ' ' + (y + h / 2) + ')' }, g0);
    el('rect', { x: x, y: y, width: w, height: h, rx: 2, fill: '#fdfdfb' }, g);
    el('rect', { x: x + .5, y: y + .5, width: w - 1, height: h - 1, rx: 2, fill: 'none', stroke: '#dfe3de' }, g);
    el('path', { d: 'M' + (x + w * .55) + ' ' + (y + 1) + ' L' + (x + w - 1) + ' ' + (y + 1) + ' L' + (x + w - 1) + ' ' + (y + h * .5) + ' Z', fill: '#fff', opacity: .55 }, g);
    [[x + 26, -7], [x + w - 26, 6]].forEach(function (q) { el('rect', { x: q[0] - 19, y: y - 7, width: 38, height: 15, fill: '#efe9cf', opacity: .82, stroke: '#ddd5b4', 'stroke-width': .6, transform: 'rotate(' + q[1] + ' ' + q[0] + ' ' + y + ')' }, g); });
    txt(g, x + 16, y + 34, _t('LÍQUIDOS'), { 'font-size': 15, 'font-weight': 700, 'letter-spacing': 1.6, fill: '#14202b' });
    txt(g, x + w - 16, y + 34, 'g/cm³', { 'font-size': 15, 'text-anchor': 'end', fill: '#3a4855' });
    el('line', { x1: x + 16, y1: y + 44, x2: x + w - 16, y2: y + 44, stroke: '#14202b', 'stroke-width': 1.6 }, g);
    [['Agua destilada', 'agua'], ['Alcohol de 96°', 'alcohol'], ['Aceite de girasol', 'aceite'], ['Agua salada sat.', 'salada'], ['Glicerina', 'glicerina']].forEach(function (q, i) {
      var yy = y + 67 + i * 24;
      if (i % 2 === 0) el('rect', { x: x + 10, y: yy - 17, width: w - 20, height: 24, fill: '#f1f4f5' }, g);
      txt(g, x + 16, yy, _t(q[0]), { 'font-size': 15, fill: '#1e2b36', 'font-weight': st.liq === q[1] ? 700 : 400 });
      txt(g, x + w - 16, yy, coma(LIQUIDOS[q[1]].rho, 2), { 'font-size': 15, 'text-anchor': 'end', 'font-weight': 600, fill: '#1e2b36' });
    });
    el('line', { x1: x + 16, y1: y + 180, x2: x + w - 16, y2: y + 180, stroke: '#14202b', 'stroke-width': .8 }, g);
    txt(g, x + 16, y + 207, _t('g = 9,80 m/s²'), { 'font-size': 17, 'font-weight': 650, fill: '#14202b' });
    txt(g, x + w - 16, y + 207, '20 °C', { 'font-size': 15, 'text-anchor': 'end', fill: '#3a4855' });
  }

  // Soporte: base de hierro esmaltado y varilla cromada
  function dibujarSoporte() {
    var sp = capa.soporte; vaciar(sp);
    var g = el('g', { filter: 'url(#fMuro)' }, sp), bx2 = 262, bw = RX + 50 - 262, by2 = BASE_Y;
    [bx2 + 16, bx2 + bw - 34].forEach(function (x) { el('rect', { x: x, y: APOYO - 3.5, width: 18, height: 3.5, rx: 1, fill: '#0c1013' }, g); });
    el('path', { d: 'M' + (bx2 + 5) + ' ' + (APOYO - 2.5) + ' L' + bx2 + ' ' + (APOYO - 7) + ' L' + (bx2 + 3) + ' ' + (by2 + 3) + ' Q' + (bx2 + 4) + ' ' + by2 + ' ' + (bx2 + 9) + ' ' + by2 + ' L' + (bx2 + bw - 9) + ' ' + by2 + ' Q' + (bx2 + bw - 4) + ' ' + by2 + ' ' + (bx2 + bw - 3) + ' ' + (by2 + 3) + ' L' + (bx2 + bw) + ' ' + (APOYO - 7) + ' L' + (bx2 + bw - 5) + ' ' + (APOYO - 2.5) + ' Z', fill: 'url(#gHierro)', stroke: '#0f1418' }, g);
    el('path', { d: 'M' + (bx2 + 9) + ' ' + (by2 + 1.5) + ' H' + (bx2 + bw - 9), stroke: '#a9b5bf', 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: .85 }, g);
    el('path', { d: 'M' + (bx2 + 14) + ' ' + (by2 + 5.5) + ' H' + (bx2 + bw * .46), stroke: '#fff', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: .1 }, g);
    el('rect', { x: RX - 12, y: -4, width: 24, height: by2 - 2, fill: 'url(#gCromo)', stroke: '#4d5963', 'stroke-width': .9 }, g);
    el('rect', { x: RX - 12, y: by2 - 26, width: 24, height: 18, fill: '#10181f', opacity: .16 }, g);
    el('path', { d: 'M' + (RX - 21) + ' ' + by2 + ' V' + (by2 - 10) + ' H' + (RX + 21) + ' V' + by2 + ' Z', fill: 'url(#gCromo)', stroke: '#434e57', 'stroke-width': .8 }, g);
    el('line', { x1: RX - 20, y1: by2 - 9, x2: RX + 20, y2: by2 - 9, stroke: '#fff', 'stroke-width': 1, opacity: .8 }, g);
    // Vaso de rebose: parte trasera (interior que se ve a través del vidrio)
    el('rect', { x: VX - RI, y: RIM, width: 2 * RI, height: FONDO - RIM, fill: '#eef4f7', opacity: .35 }, capa.vasoTras);
    el('path', { d: 'M' + (VX - RI) + ' ' + FONDO + ' Q' + VX + ' ' + (FONDO + 5) + ' ' + (VX + RI) + ' ' + FONDO, fill: 'none', stroke: '#c4d4de', 'stroke-width': 1.2 }, capa.vasoTras);
  }

  // Balanza compacta (d = 0,1 g) con el plato
  var TECLAS = { on: { x: BX0 + 140, w: 28 }, tara: { x: BX0 + 172, w: 38 } };
  function dibujarBalanza() {
    var g = capa.balanza; vaciar(g);
    var x0 = BX0, w = BW, top = BT;
    [x0 + 24, x0 + w - 24].forEach(function (px) { el('rect', { x: px - 14, y: APOYO - 5, width: 28, height: 5, rx: 2, fill: '#49545e' }, g); });
    var carc = 'M' + (x0 + 9) + ' ' + (APOYO - 4) + ' Q' + x0 + ' ' + (APOYO - 4) + ' ' + x0 + ' ' + (APOYO - 13) + ' L' + (x0 + 5) + ' ' + (top + 10) + ' Q' + (x0 + 7) + ' ' + top + ' ' + (x0 + 20) + ' ' + top + ' L' + (x0 + w - 20) + ' ' + top + ' Q' + (x0 + w - 7) + ' ' + top + ' ' + (x0 + w - 5) + ' ' + (top + 10) + ' L' + (x0 + w) + ' ' + (APOYO - 13) + ' Q' + (x0 + w) + ' ' + (APOYO - 4) + ' ' + (x0 + w - 9) + ' ' + (APOYO - 4) + ' Z';
    el('path', { d: carc, fill: 'url(#gCarc)' }, g); el('path', { d: carc, fill: 'none', stroke: '#98a4ae' }, g);
    el('path', { d: 'M' + (x0 + 18) + ' ' + (top + 1.5) + ' L' + (x0 + w - 18) + ' ' + (top + 1.5), stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    el('rect', { x: x0 + 10, y: top + 8, width: w - 20, height: 34, rx: 7, fill: 'url(#gPanel)' }, g);
    el('rect', { x: x0 + 16, y: top + 12, width: 118, height: 26, rx: 2.5, fill: 'url(#gLCD)' }, g);
    el('rect', { x: x0 + 16, y: top + 12, width: 118, height: 26, rx: 2.5, fill: 'none', stroke: '#0d1114', 'stroke-width': 1.2, opacity: .7 }, g);
    el('path', { d: 'M' + (x0 + 17) + ' ' + (top + 13) + ' L' + (x0 + 133) + ' ' + (top + 13) + ' L' + (x0 + 129) + ' ' + (top + 19) + ' L' + (x0 + 17) + ' ' + (top + 19) + ' Z', fill: '#fff', opacity: .13 }, g);
    [['ON', 'on'], ['TARA', 'tara']].forEach(function (q) {
      var tk = TECLAS[q[1]], b = el('g', { id: 'tecla-' + q[1], tabindex: 0, role: 'button', 'aria-label': q[1] === 'on' ? _t('Encender o apagar la balanza') : _t('Tarar la balanza') }, g);
      b.style.cursor = 'pointer';
      el('rect', { x: tk.x, y: top + 13, width: tk.w, height: 24, rx: 5, fill: 'url(#gTecla)', stroke: '#7d8a95' }, b);
      txt(b, tk.x + tk.w / 2, top + 30, q[0], { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#14202b' });
      el('rect', { x: tk.x - 6, y: top + 6, width: tk.w + 12, height: 38, fill: 'transparent' }, b);
    });
    el('rect', { x: BCX - 18, y: top - 10, width: 36, height: 10, fill: '#5c6872' }, g);
    el('rect', { x: BCX - 75, y: top - 21, width: 150, height: 11, rx: 3, fill: 'url(#gAcero)', stroke: '#7d8a95', 'stroke-width': .9 }, g);
  }
  function pintarPantalla() {
    var g = capa.pantalla; vaciar(g);
    if (!lab.on) return;
    var x0 = BX0, top = BT, d = pantalla(), a = Math.abs(d), s = (a > 999.9 ? 999.9 : a).toFixed(1).replace('.', '');
    if (d < -0.05) s = '-' + s;
    while (s.length < 4) s = ' ' + s;
    if (s.length > 4) s = s.slice(-4);
    if (s[2] === ' ') s = s.slice(0, 2) + '0' + s[3];
    sieteSeg(g, x0 + 44, top + 15, s, 12, 19, 2.8);
    txt(g, x0 + 122, top + 34, 'g', { 'font-size': 15, 'font-weight': 700, fill: '#161d18' });
    if (lab.tara > 0 && Math.abs(d) < 0.05 && enPlato()) txt(g, x0 + 19, top + 35, '→0←', { 'font-size': 10, 'font-weight': 700, fill: '#161d18' });
    el('circle', { cx: x0 + 24, cy: top + 19, r: 2.8, fill: '#161d18', opacity: goteando() || lab.vasito.anim ? .15 : .9 }, g);   // estable
  }

  // ===== Dibujo dinámico =====
  // Vasito de 50 mL (Ø ext. 44 mm) con su líquido; origen en el centro de la base
  function dibujarVasito() {
    var g0 = capa.vasito; vaciar(g0);
    var v = lab.vasito, g = el('g', { transform: 'translate(' + v.x.toFixed(1) + ' ' + v.y.toFixed(1) + ') rotate(' + (-v.giro).toFixed(1) + ' -44 -86)' }, g0);
    if (v.en === 'plato' && !v.anim) el('ellipse', { cx: 2, cy: 0, rx: 42, ry: 2.2, fill: '#141c23', opacity: .4, filter: 'url(#fS2)' }, g);
    el('rect', { x: -41, y: -84, width: 82, height: 82, fill: '#f4f8fa', opacity: .35 }, g);
    if (v.vol > 0.02 && v.giro < 25) {
      var hh = v.vol / AVAS * 10 * K, yw = -4 - hh, gi = el('g', { 'clip-path': 'url(#cVas)' }, g);
      el('rect', { x: -41.5, y: yw, width: 83, height: hh, fill: 'url(#gLiq)' }, gi);
      el('path', { d: 'M-41.5 ' + (yw - 2.2) + ' Q-38 ' + yw + ' -32 ' + yw + ' L32 ' + yw + ' Q38 ' + yw + ' 41.5 ' + (yw - 2.2), fill: 'none', stroke: colorSuperficie(), 'stroke-width': 1, opacity: .8 }, gi);
    }
    for (var m = 10; m <= 40; m += 10) { var yy = -4 - m / AVAS * 10 * K; el('line', { x1: 22, y1: yy, x2: 36, y2: yy, stroke: '#fff', 'stroke-width': 2.2 }, g); }
    el('rect', { x: -44, y: -86, width: 88, height: 86, rx: 3, fill: 'url(#gVidrio)' }, g);
    el('path', { d: 'M-44 -82 L-44 -3 Q-44 0 -40 0 L40 0 Q44 0 44 -3 L44 -82', fill: 'none', stroke: '#5f7d92', 'stroke-width': 1.3 }, g);
    el('path', { d: 'M-49 -88 Q-45 -86 -44 -81 M-49 -88 L45 -87', fill: 'none', stroke: '#5f7d92', 'stroke-width': 1.4, 'stroke-linecap': 'round' }, g);
    el('line', { x1: -43, y1: -1.5, x2: 43, y2: -1.5, stroke: '#9fb5c4', 'stroke-width': 2 }, g);
    if (v.en === 'plato' && !v.anim && pistaActiva() === 'vasito') el('rect', { x: -52, y: -96, width: 104, height: 102, rx: 10, fill: 'none', stroke: '#005a80', 'stroke-width': 2, 'stroke-dasharray': '4 3' }, g);
  }

  // Dinamómetro de tubo de metacrilato: muelle a la vista, índice rojo y escala impresa en una banda.
  // Brazo y nuez sobre la varilla; el cilindro cuelga del gancho.
  function dibujarDin() {
    var g = capa.din; vaciar(g);
    var A = lab.A, tt = A + 31, tb = A + 190, yi = yIndice(), yF = function (f) { return A + 86 + f * PXN; };
    el('rect', { x: SX - 12, y: A, width: RX - 12 - SX + 20, height: 14, rx: 7, fill: 'url(#gCromoH)', stroke: '#4d5963', 'stroke-width': .9 }, g);
    el('path', { d: 'M' + SX + ' ' + (A + 13) + ' V' + (A + 19), stroke: '#27313a', 'stroke-width': 4.2, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M' + SX + ' ' + (A + 13) + ' V' + (A + 19), stroke: '#9aa5ae', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, g);
    el('rect', { x: RX - 12, y: A + 26, width: 24, height: 7, fill: '#10181f', opacity: .2 }, g);
    nuez(g, RX, A + 7, 48, 38);
    anilla(g, SX, A + 24, 5, 2.2);
    var gt = el('g', { filter: 'url(#fMuro)' }, g);
    el('rect', { x: SX - TW, y: tt + 10, width: TUBO, height: tb - tt - 10, fill: '#e8f0f4', opacity: .45 }, gt);
    muelle(g, CX, tt + 20, yi - 6, 16, 8.3, 2.2);
    el('rect', { x: CX - 1.5, y: yi, width: 3, height: 116, fill: 'url(#gCromo)', stroke: '#4d5963', 'stroke-width': .5 }, g);
    el('rect', { x: SX - TW + 3, y: yi - 2.6, width: RUL - (SX - TW + 3), height: 5.2, rx: 1.5, fill: 'url(#gIndice)', stroke: '#6d120c', 'stroke-width': .5 }, g);
    el('rect', { x: SX - TW, y: tt + 10, width: TUBO, height: tb - tt - 10, fill: 'url(#gVidrio)' }, g);
    el('line', { x1: SX - TW + .6, y1: tt + 10, x2: SX - TW + .6, y2: tb, stroke: '#5f7d92', 'stroke-width': 1.1 }, g);
    el('line', { x1: SX + TW - .6, y1: tt + 10, x2: SX + TW - .6, y2: tb, stroke: '#55748a', 'stroke-width': 1.1 }, g);
    var bx = RUL, bw = SX + TW - 3 - RUL, c;
    el('rect', { x: bx, y: tt + 14, width: bw, height: tb - tt - 18, fill: '#fbfbf7', opacity: .96 }, g);
    el('line', { x1: bx, y1: tt + 14, x2: bx, y2: tb - 4, stroke: '#c9cfc6', 'stroke-width': .8 }, g);
    for (c = 0; c <= 120; c += 5) {
      var y = yF(c / 100), len = c % 50 === 0 ? 13 : c % 10 === 0 ? 9 : 5;
      el('line', { x1: bx, y1: y, x2: bx + len, y2: y, stroke: '#14202b', 'stroke-width': c % 50 === 0 ? 1.4 : c % 10 === 0 ? 1.05 : .75 }, g);
      if (c % 50 === 0) txt(g, bx + bw - 1, y + (c ? 5 : 11), c ? coma(c / 100, 1) : '0', { 'font-size': 15, 'font-weight': 650, fill: '#14202b', 'text-anchor': 'end', 'letter-spacing': -.8 });
    }
    txt(g, bx + bw - 1, tt + 31, 'N', { 'font-size': 15, 'font-weight': 650, fill: '#3a4855', 'text-anchor': 'end' });
    [tt, tb].forEach(function (y) {
      el('rect', { x: SX - TW - 2, y: y, width: TUBO + 4, height: 12, rx: 2.5, fill: 'url(#gAlC)', stroke: '#4b555e', 'stroke-width': .8 }, g);
      el('line', { x1: SX - TW, y1: y + 1.4, x2: SX + TW, y2: y + 1.4, stroke: '#fff', 'stroke-width': 1, opacity: .7 }, g);
    });
    el('rect', { x: SX - 3, y: tt - 2, width: 6, height: 4, fill: 'url(#gAlC)', stroke: '#4b555e', 'stroke-width': .5 }, g);
    var hy = yi + 116;
    el('path', { d: 'M' + CX + ' ' + hy + ' V' + (hy + 3), stroke: '#4d5963', 'stroke-width': 3 }, g);
    anilla(g, CX, hy + 8, 5, 2.2);
    // etiqueta atada al tapón inferior
    var ty = tb + 16;
    el('path', { d: 'M' + (SX - TW) + ' ' + (tb + 6) + ' Q' + (SX - TW - 6) + ' ' + (tb + 10) + ' ' + (SX - TW - 4) + ' ' + ty, fill: 'none', stroke: '#7d7867', 'stroke-width': .9 }, g);
    var tg = el('g', { transform: 'rotate(-4 ' + (SX - TW - 56) + ' ' + (ty + 14) + ')' }, g);
    el('path', { d: 'M' + (SX - TW - 2) + ' ' + (ty - 2) + ' h-66 v34 h66 l5 -17 z', fill: '#f6efd9', stroke: '#b9ae88', 'stroke-width': .8, filter: 'url(#fHoja)' }, tg);
    txt(tg, SX - TW - 35, ty + 12, _t('Muelle 4'), { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#14202b' });
    txt(tg, SX - TW - 35, ty + 27, 'k = 25,0 N/m', { 'text-anchor': 'middle', 'font-size': 11, fill: '#14202b' });
    // foco del teclado
    if (dinFoco) el('rect', { x: SX - TW - 8, y: Math.max(-2, tt - 8), width: TUBO + 16, height: tb - Math.max(-2, tt - 8) + 20, rx: 10, fill: 'none', stroke: '#005a80', 'stroke-width': 3, 'stroke-dasharray': '4 3' }, g);
    // cilindro colgado: fuera del líquido, normal; dentro, visto a través del líquido (un poco más ancho)
    if (lab.colgado) {
      var c2 = cil(), yN = yNivel();
      $('#cSobreR').setAttribute('height', yN + 200);
      $('#cBajoR').setAttribute('y', yN); $('#cBajoR').setAttribute('height', Math.max(0, FONDO + 4 - yN));
      var gc = el('g', { 'clip-path': 'url(#cSobre)' }, g); cilindro(gc, CX, lab.ya, c2.mat, c2.hp, etiquetaCil(st.cil));
      var gb = el('g', { 'clip-path': 'url(#cBajo)' }, g), gbs = el('g', { transform: 'translate(' + VX + ' 0) scale(1.1 1) translate(' + (-VX) + ' 0)' }, gb);
      cilindro(gbs, CX, lab.ya, c2.mat, c2.hp, etiquetaCil(st.cil));
    }
  }

  // Vaso de rebose (Ø int. 60 mm): líquido, vidrio por delante y pico inclinado hacia el vasito
  function dibujarVasoDel() {
    var g = capa.vasoDel; vaciar(g);
    var gi = el('g', { 'clip-path': 'url(#cInt)' }, g), yN = yNivel(), sc = colorSuperficie();
    el('rect', { x: VX - RI, y: yN, width: 2 * RI, height: FONDO - yN, fill: 'url(#gLiq)' }, gi);
    // superficie: el líquido sube un poco en el vidrio y en el cilindro
    var c = lab.colgado ? cil() : null, cruza = c && lab.ya + 16 < yN && lab.ya + 16 + c.hp > yN;
    var sup = ['M' + (VX - RI) + ' ' + (yN - 4) + ' Q' + (VX - RI + 4) + ' ' + yN + ' ' + (VX - RI + 12) + ' ' + yN];
    if (cruza) sup.push('L' + (VX - CW * .55 - 8) + ' ' + yN + ' Q' + (VX - CW * .55 - 2) + ' ' + yN + ' ' + (VX - CW * .55) + ' ' + (yN - 3) + ' M' + (VX + CW * .55) + ' ' + (yN - 3) + ' Q' + (VX + CW * .55 + 2) + ' ' + yN + ' ' + (VX + CW * .55 + 8) + ' ' + yN);
    sup.push('L' + (VX + RI - 12) + ' ' + yN + ' Q' + (VX + RI - 4) + ' ' + yN + ' ' + (VX + RI) + ' ' + (yN - 4));
    el('path', { d: sup.join(' '), fill: 'none', stroke: sc, 'stroke-width': 1.1, opacity: .85 }, gi);
    el('line', { x1: VX - RI + 14, y1: yN + 2.2, x2: VX + RI - 14, y2: yN + 2.2, stroke: '#f0f9ff', 'stroke-width': .8, opacity: .6 }, gi);
    var VB = APOYO - BASEH;
    el('ellipse', { cx: VX + 2, cy: VB, rx: RO, ry: 2.4, fill: '#0b1014', opacity: .5, filter: 'url(#fS2)' }, g);
    el('rect', { x: VX - RO, y: RIM, width: 2 * RO, height: VB - RIM, rx: 3, fill: 'url(#gVidrio)' }, g);
    el('rect', { x: VX - RO, y: FONDO, width: 2 * RO, height: VB - FONDO, rx: 2, fill: '#c4d6e2', opacity: .75 }, g);
    el('line', { x1: VX - RO + .6, y1: RIM, x2: VX - RO + .6, y2: VB - 2, stroke: '#4d6a7f', 'stroke-width': 1.2 }, g);
    el('line', { x1: VX + RO - .6, y1: RIM, x2: VX + RO - .6, y2: VB - 2, stroke: '#45627a', 'stroke-width': 1.2 }, g);
    el('line', { x1: VX - RO + 3, y1: FONDO, x2: VX + RO - 3, y2: FONDO, stroke: '#f2f8fb', 'stroke-width': 1.2 }, g);
    el('path', { d: 'M' + (VX - RO - 1) + ' ' + (RIM + 2) + ' Q' + (VX - RO - 1) + ' ' + (RIM - 1.5) + ' ' + (VX - RO + 3) + ' ' + (RIM - 1.5) + ' L' + (VX + RO - 3) + ' ' + (RIM - 1.5) + ' Q' + (VX + RO + 1) + ' ' + (RIM - 1.5) + ' ' + (VX + RO + 1) + ' ' + (RIM + 2), fill: 'none', stroke: '#5f7d92', 'stroke-width': 1.6 }, g);
    el('line', { x1: VX - RO + 3, y1: RIM - .4, x2: VX + RO - 3, y2: RIM - .4, stroke: '#fff', 'stroke-width': 1.1, opacity: .9 }, g);
    // pico de rebose
    var ox = VCX + 8, oy = LV + 14;
    var tubo = 'M' + (VX - RO + 1) + ' ' + (LV - 6) + ' L' + (ox + 6) + ' ' + (oy - 8) + ' Q' + (ox - 3) + ' ' + (oy - 8) + ' ' + (ox - 4) + ' ' + (oy - 1) + ' L' + (ox + 2) + ' ' + (oy + 1) + ' L' + (VX - RO + 1) + ' ' + (LV + 8) + ' Z';
    el('path', { d: tubo, fill: '#e4eef4', opacity: .6 }, g);
    if (nivel() > LS - 0.3) el('path', { d: 'M' + (VX - RO + 1) + ' ' + (LV + 5.5) + ' L' + (ox + 1) + ' ' + (oy - 1.5), stroke: sc, 'stroke-width': lab.flujo > 0 ? 3.4 : 2.6, opacity: lab.flujo > 0 ? .7 : .45, 'stroke-linecap': 'round' }, g);
    el('path', { d: tubo, fill: 'none', stroke: '#5f7d92', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g);
    el('path', { d: 'M' + (VX - RO - 2) + ' ' + (LV - 4) + ' L' + (ox + 8) + ' ' + (oy - 6), stroke: '#fff', 'stroke-width': 1, opacity: .8 }, g);
    if (lab.t - lab.derrameT < 0.4) el('path', { d: 'M' + (VX + RO + 1) + ' ' + (RIM - 1) + ' Q' + (VX + RO + 5) + ' ' + (RIM + 30) + ' ' + (VX + RO + 4) + ' ' + (BASE_Y - 1), fill: 'none', stroke: sc, 'stroke-width': 3, opacity: .7, 'stroke-linecap': 'round' }, g);
  }

  function gota(g, x, y, r) {
    el('path', { d: 'M' + x + ' ' + (y - r * 2.2) + ' Q' + (x + r) + ' ' + (y - r * .4) + ' ' + x + ' ' + (y + r) + ' Q' + (x - r) + ' ' + (y - r * .4) + ' ' + x + ' ' + (y - r * 2.2) + ' Z', fill: colorSuperficie(), opacity: .85 }, g);
    el('circle', { cx: x - r * .3, cy: y - r * .2, r: r * .28, fill: '#fff', opacity: .8 }, g);
  }
  function dibujarChorro() {
    var g = capa.chorro; vaciar(g);
    var sc = colorSuperficie(), ox = VCX + 9, oy = LV + 15;
    if (lab.flujo > 0) {
      var fin = enPlato() ? PT - 4 - lab.vasito.vol / AVAS * 10 * K : APOYO, w = clamp(1.2 + lab.flujo * .35, 1.4, 5);
      el('path', { d: 'M' + ox + ' ' + oy + ' Q' + (ox - 2) + ' ' + (oy + 20) + ' ' + (ox - 1.5) + ' ' + fin, fill: 'none', stroke: sc, 'stroke-width': w, 'stroke-linecap': 'round', opacity: .8 }, g);
      el('path', { d: 'M' + (ox - .6) + ' ' + (oy + 3) + ' Q' + (ox - 2.4) + ' ' + (oy + 20) + ' ' + (ox - 2) + ' ' + fin, fill: 'none', stroke: '#eef8ff', 'stroke-width': .8, opacity: .8 }, g);
    } else if (lab.cola > GOTA * .3 || goteando()) gota(g, ox, oy + 2 + lab.cola / GOTA * 3, 2.2 + lab.cola / GOTA * .8);
    lab.gotas.forEach(function (d) { gota(g, d.x - 1, d.y, 2.6); });
    // chorro del vaso de precipitados
    var b = lab.bea;
    if (b.vierte) {
      var yN = yNivel();
      el('path', { d: 'M' + (b.x - 1) + ' ' + (b.y + 1) + ' Q' + (b.x - 4) + ' ' + (b.y + 24) + ' ' + (b.x - 3) + ' ' + yN, fill: 'none', stroke: sc, 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .8 }, g);
      el('path', { d: 'M' + (b.x - 2) + ' ' + (b.y + 4) + ' Q' + (b.x - 5) + ' ' + (b.y + 24) + ' ' + (b.x - 4.4) + ' ' + yN, fill: 'none', stroke: '#eef8ff', 'stroke-width': 1, opacity: .8 }, g);
    }
    // charco del líquido derramado sobre la base del soporte
    var ch = capa.charco; vaciar(ch);
    if (lab.derrame > 0.2) {
      var w2 = clamp(10 + Math.sqrt(lab.derrame) * 9, 12, 80);
      var cx2 = VX + RO + 2 + w2 * .55;
      el('path', { d: 'M' + (VX + RO) + ' ' + (BASE_Y + 1) + ' Q' + (cx2 - w2) + ' ' + (BASE_Y - 3.5) + ' ' + cx2 + ' ' + (BASE_Y - 3.2) + ' Q' + (cx2 + w2 + 4) + ' ' + (BASE_Y - 3) + ' ' + (cx2 + w2) + ' ' + (BASE_Y + 1) + ' Z', fill: sc, opacity: .75 }, ch);
      el('path', { d: 'M' + (cx2 - w2 * .6) + ' ' + (BASE_Y - 2.4) + ' Q' + cx2 + ' ' + (BASE_Y - 3.6) + ' ' + (cx2 + w2 * .5) + ' ' + (BASE_Y - 2.4), fill: 'none', stroke: '#fff', 'stroke-width': 1, opacity: .8 }, ch);
      // película que queda por fuera del vidrio
      el('path', { d: 'M' + (VX + RO + .5) + ' ' + RIM + ' L' + (VX + RO + .5) + ' ' + BASE_Y, stroke: sc, 'stroke-width': 2, opacity: .45 }, ch);
    }
  }

  // Vaso de precipitados con el líquido para llenar el de rebose. Origen en el centro de la base.
  var PICO_BEA = { x: -48, y: -142 };
  function posBeaReposo() { return { x: BEA_X + PICO_BEA.x, y: BASE_Y + PICO_BEA.y }; }
  function dibujarBea() {
    var g0 = capa.bea; vaciar(g0);
    var b = lab.bea, th = b.giro;
    if (b.en === 'base' && th < .5) { var r = posBeaReposo(); b.x = r.x; b.y = r.y; }
    if (b.en === 'base' && th < 1) sombra(g0, BEA_X, 88, .28, BASE_Y);
    var g = el('g', { transform: 'translate(' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) + ') rotate(' + (-th).toFixed(1) + ') translate(' + (-PICO_BEA.x) + ' ' + (-PICO_BEA.y) + ')' }, g0);
    if (b.en === 'mano') g.setAttribute('filter', 'url(#fMano)');
    el('rect', { x: -41, y: -138, width: 82, height: 134, fill: '#f4f8fa', opacity: .3 }, g);
    $('#cBeaP').setAttribute('d', 'M-40.5 -138 H40.5 V-4 H-40.5 Z');
    if (b.vol > 0.3) {
      var hl = b.vol / AVAS * 10 * K, t = th * Math.PI / 180, ux = Math.cos(t), uy = Math.sin(t), dx = -Math.sin(t), dy = Math.cos(t);
      var p0 = b.vierte ? { x: -40, y: -136 } : { x: 0, y: -4 - hl };
      var q = [[p0.x - 300 * ux, p0.y - 300 * uy], [p0.x + 300 * ux, p0.y + 300 * uy], [p0.x + 300 * ux + 400 * dx, p0.y + 300 * uy + 400 * dy], [p0.x - 300 * ux + 400 * dx, p0.y - 300 * uy + 400 * dy]];
      var gi = el('g', { 'clip-path': 'url(#cBea)' }, g);
      el('path', { d: trazo(q) + ' Z', fill: 'url(#gLiq)' }, gi);
      el('line', { x1: p0.x - 300 * ux, y1: p0.y - 300 * uy, x2: p0.x + 300 * ux, y2: p0.y + 300 * uy, stroke: colorSuperficie(), 'stroke-width': 1.1, opacity: .85 }, gi);
    }
    for (var m = 10; m <= 70; m += 10) { var yy = -4 - m / AVAS * 10 * K; el('line', { x1: 20, y1: yy, x2: m % 20 === 0 ? 36 : 30, y2: yy, stroke: '#fff', 'stroke-width': 2.2 }, g); }
    el('rect', { x: -44, y: -140, width: 88, height: 140, rx: 3, fill: 'url(#gVidrio)' }, g);
    el('path', { d: 'M-44 -136 L-44 -3 Q-44 0 -40 0 L40 0 Q44 0 44 -3 L44 -138', fill: 'none', stroke: '#5f7d92', 'stroke-width': 1.3 }, g);
    el('path', { d: 'M-49 -142 Q-45 -140 -44 -135 M-49 -142 L45 -141', fill: 'none', stroke: '#5f7d92', 'stroke-width': 1.4, 'stroke-linecap': 'round' }, g);
    el('line', { x1: -43, y1: -1.5, x2: 43, y2: -1.5, stroke: '#9fb5c4', 'stroke-width': 2 }, g);
    // rótulo esmerilado con el nombre del líquido
    el('rect', { x: -30, y: -70, width: 46, height: 22, rx: 2, fill: '#f7f9fa', opacity: .9, stroke: '#b9c6cf', 'stroke-width': .6 }, g);
    txt(g, -7, -54, _t(liq().corto.length > 7 ? liq().corto.slice(0, 6) + '.' : liq().corto), { 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#14305c' });
    if (beaFoco || pistaActiva() === 'bea') el('rect', { x: -54, y: -152, width: 108, height: 160, rx: 10, fill: 'none', stroke: '#005a80', 'stroke-width': 2, 'stroke-dasharray': '4 3' }, g);
  }
  function sobreBoca(b) { return b.x > VX - RI + 6 && b.x < VX + RI - 4 && b.y > RIM - 110 && b.y < RIM - 2; }

  // Cilindros que no cuelgan: el elegido, sobre la base del soporte; los demás de práctica, en su taco
  function dibujarPiezas() {
    var g = capa.piezas; vaciar(g);
    if (!lab.colgado && !(arrastre && arrastre.tipo === 'cil' && arrastre.id === st.cil)) {
      var c = cil();
      el('ellipse', { cx: LISTO_X + 3, cy: BASE_Y, rx: 38, ry: 2.4, fill: '#141c23', opacity: .35, filter: 'url(#fS2)' }, g);
      cilindro(g, LISTO_X, BASE_Y - c.hp - 16, c.mat, c.hp, etiquetaCil(st.cil));
      if (pistaActiva() === 'cil') el('rect', { x: LISTO_X - 46, y: BASE_Y - c.hp - 24, width: 92, height: c.hp + 30, rx: 10, fill: 'none', stroke: '#005a80', 'stroke-width': 2, 'stroke-dasharray': '4 3' }, g);
    }
    if (st.nivel === 'guiada' && !ESTRECHO) {
      var otros = ['A', 'B', 'C', 'D'].filter(function (k) { return k !== st.cil; }), yt = APOYO - 16;
      otros.forEach(function (k, i) {
        if (arrastre && arrastre.tipo === 'cil' && arrastre.id === k) return;
        var d = datosCil(k, 'guiada'), x = TACO[i];
        el('ellipse', { cx: x + 3, cy: yt, rx: 38, ry: 2.4, fill: '#141c23', opacity: .35, filter: 'url(#fS2)' }, g);
        cilindro(g, x, yt - d.hp - 16, d.mat, d.hp, k);
      });
    }
  }
  function sitioTaco(k) { var otros = ['A', 'B', 'C', 'D'].filter(function (q) { return q !== st.cil; }); return TACO[otros.indexOf(k)]; }

  // Probeta de 50 mL (solo en Libre): para medir el volumen directamente, si se quiere
  function dibujarProbeta() {
    var g = capa.probeta; vaciar(g);
    if (st.nivel !== 'libre') return;
    var X = PRB.x, rO = PRB.rIn + 3.2, L = X - rO, R = X + rO, pieY = APOYO - 16, yb = PRB.yBoca, pw = 40;
    sombra(g, X, 2 * pw, .26);
    var pie = 'M' + (X - pw) + ' ' + APOYO + ' L' + (X - pw + 6) + ' ' + (pieY + 3) + ' Q' + (X - pw + 8) + ' ' + pieY + ' ' + (X - pw + 12) + ' ' + pieY + ' L' + (X + pw - 12) + ' ' + pieY + ' Q' + (X + pw - 8) + ' ' + pieY + ' ' + (X + pw - 6) + ' ' + (pieY + 3) + ' L' + (X + pw) + ' ' + APOYO + ' Z';
    el('path', { d: pie, fill: '#dbe7ee', opacity: .92 }, g);
    el('path', { d: 'M' + (X - pw / 2) + ' ' + pieY + ' L' + (X - pw / 2 - 3) + ' ' + APOYO + ' M' + (X + pw / 2) + ' ' + pieY + ' L' + (X + pw / 2 + 3) + ' ' + APOYO, stroke: '#9fb5c4' }, g);
    el('path', { d: pie, fill: 'none', stroke: '#6f8a9c' }, g);
    el('line', { x1: X - pw + 13, y1: pieY + 1.2, x2: X + pw - 13, y2: pieY + 1.2, stroke: '#fff', 'stroke-width': 1.4 }, g);
    el('path', { d: 'M' + L + ' ' + pieY + ' L' + L + ' ' + (PRB.y0 - 4) + ' L' + R + ' ' + (PRB.y0 - 4) + ' L' + R + ' ' + pieY + ' Z', fill: '#c4d6e2', opacity: .9 }, g);
    var gi = el('g', { 'clip-path': 'url(#cPrb)' }, g);
    if (lab.prob > 0.05) {
      var ya = PRB.y0 - lab.prob * PRB.ml;
      el('rect', { x: X - PRB.rIn, y: ya, width: 2 * PRB.rIn, height: PRB.y0 - ya, fill: 'url(#gLiq)' }, gi);
      el('path', { d: 'M' + (X - PRB.rIn) + ' ' + (ya - 3.6) + ' Q' + (X - PRB.rIn + 4) + ' ' + ya + ' ' + (X - PRB.rIn + 9) + ' ' + ya + ' L' + (X + PRB.rIn - 9) + ' ' + ya + ' Q' + (X + PRB.rIn - 4) + ' ' + ya + ' ' + (X + PRB.rIn) + ' ' + (ya - 3.6), fill: 'none', stroke: colorSuperficie(), 'stroke-width': .9, opacity: .85 }, gi);
    }
    el('rect', { x: L, y: yb, width: 2 * rO, height: pieY - yb, fill: 'url(#gVidrio)' }, g);
    el('line', { x1: L + .5, y1: yb, x2: L + .5, y2: pieY, stroke: '#4d6a7f', 'stroke-width': 1.2 }, g);
    el('line', { x1: R - .5, y1: yb, x2: R - .5, y2: pieY, stroke: '#4d6a7f', 'stroke-width': 1.2 }, g);
    var boca = 'M' + L + ' ' + (yb + 10) + ' Q' + (L - 1) + ' ' + (yb + 2) + ' ' + (L - 10) + ' ' + (yb - 6) + ' L' + (R + 3) + ' ' + (yb - 4) + ' Q' + (R + 1) + ' ' + yb + ' ' + R + ' ' + (yb + 8);
    el('path', { d: boca, fill: '#e9f1f6', opacity: .75 }, g);
    el('path', { d: boca, fill: 'none', stroke: '#4d6a7f', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g);
    var xs = X - PRB.rIn + 4;
    for (var v = 1; v <= PRB.cap; v++) {
      var y = PRB.y0 - v * PRB.ml, dec = v % 10 === 0, cinco = v % 5 === 0, len = dec ? 17 : cinco ? 12 : 7;
      el('line', { x1: xs, y1: y, x2: xs + len, y2: y, stroke: '#14305c', 'stroke-width': dec ? 1.5 : .9 }, g);
      if (cinco) txt(g, xs + len + 2, y + 5, String(v), { 'font-size': 13, 'font-weight': 700, fill: '#14305c', 'letter-spacing': -.6 });
    }
    txt(g, X, yb + 26, '50 mL', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#14305c' });
    if (lab.lupaEn === 'prob') el('rect', { x: L - 8, y: yb - 14, width: 2 * rO + 16, height: pieY - yb + 20, rx: 10, fill: 'none', stroke: '#005a80', 'stroke-width': 2, 'stroke-dasharray': '4 3' }, g);
  }

  // ===== Ojo y vista ampliada ×5 =====
  var ojoFoco = false, dinFoco = false, beaFoco = false;
  function dibujarOjo() {
    var g = capa.ojo; vaciar(g);
    var L = capa.lupa; vaciar(L);
    var C = LUPA, Z = ZOOM, hz = C.r / Z, xc, yo, fx, fy;
    if (lab.lupaEn === 'prob' && st.nivel === 'libre') { xc = PRB.x - PRB.rIn + 14; yo = PRB.y0 - Math.max(lab.prob, 1.5) * PRB.ml; }
    else {
      xc = RUL + 6; yo = yOjo();
      var yF = function (f) { return lab.A + 86 + f * PXN; };
      el('line', { x1: EX + 6, y1: yF(0) - 14, x2: EX + 6, y2: yF(1.2) + 10, stroke: '#8a99a6', 'stroke-width': 1.2, 'stroke-dasharray': '2 5' }, g);
      el('line', { x1: SX + 38, y1: yo, x2: EX - 17, y2: yo, stroke: '#14202b', 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }, g);
      var o = el('g', {}, g);
      el('rect', { x: EX - 17, y: yo - 18, width: 46, height: 36, rx: 18, fill: '#fff', stroke: '#005a80', 'stroke-width': 2 }, o);
      el('path', { d: 'M' + (EX - 9) + ' ' + yo + ' Q' + (EX + 6) + ' ' + (yo - 12) + ' ' + (EX + 21) + ' ' + yo + ' Q' + (EX + 6) + ' ' + (yo + 12) + ' ' + (EX - 9) + ' ' + yo + ' Z', fill: '#fff', stroke: '#14202b', 'stroke-width': 1.7 }, o);
      el('circle', { cx: EX + 5, cy: yo, r: 5, fill: '#14202b' }, o); el('circle', { cx: EX + 3.4, cy: yo - 1.6, r: 1.4, fill: '#fff' }, o);
      el('path', { d: 'M' + EX + ' ' + (yo - 25) + ' l6 -7 l6 7 M' + EX + ' ' + (yo + 25) + ' l6 7 l6 -7', fill: 'none', stroke: '#005a80', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, o);
      if (ojoFoco) el('rect', { x: EX - 21, y: yo - 22, width: 54, height: 44, rx: 22, fill: 'none', stroke: '#005a80', 'stroke-width': 3, 'stroke-dasharray': '4 3' }, o);
    }
    fx = xc - hz; fy = yo - hz;
    el('rect', { x: fx, y: fy, width: 2 * hz, height: 2 * hz, rx: 3, fill: 'none', stroke: '#2a3742', 'stroke-width': 1.3 }, g);
    if (C.x > xc) {
      el('line', { x1: fx + 2 * hz, y1: fy, x2: C.x + C.r * Math.cos(-2.45), y2: C.y + C.r * Math.sin(-2.45), stroke: '#2a3742', 'stroke-width': 1 }, g);
      el('line', { x1: fx + 2 * hz, y1: fy + 2 * hz, x2: C.x + C.r * Math.cos(2.5), y2: C.y + C.r * Math.sin(2.5), stroke: '#2a3742', 'stroke-width': 1 }, g);
    } else {
      el('line', { x1: fx, y1: fy, x2: C.x + C.r * Math.cos(-.6), y2: C.y + C.r * Math.sin(-.6), stroke: '#2a3742', 'stroke-width': 1 }, g);
      el('line', { x1: fx, y1: fy + 2 * hz, x2: C.x + C.r * Math.cos(.6), y2: C.y + C.r * Math.sin(.6), stroke: '#2a3742', 'stroke-width': 1 }, g);
    }
    // la lente
    el('circle', { cx: C.x, cy: C.y, r: C.r + 9, fill: 'url(#gBisel)', stroke: '#55616b', 'stroke-width': .8, filter: 'url(#fLupa)' }, L);
    el('circle', { cx: C.x, cy: C.y, r: C.r + 5.5, fill: 'none', stroke: '#fff', 'stroke-width': 1, opacity: .7 }, L);
    var c = el('g', { 'clip-path': 'url(#cL)' }, L), X = function (x) { return C.x + (x - xc) * Z; }, YY = function (y) { return C.y + (y - yo) * Z; };
    if (lab.lupaEn === 'prob' && st.nivel === 'libre') lupaProbeta(c, X, YY);
    else lupaDin(c, X, YY);
    el('line', { x1: C.x - C.r, y1: C.y, x2: C.x + C.r, y2: C.y, stroke: '#14202b', 'stroke-width': 1, opacity: .3, 'stroke-dasharray': '3 5' }, c);
    el('circle', { cx: C.x, cy: C.y, r: C.r, fill: 'url(#gCristal)' }, L);
    el('circle', { cx: C.x, cy: C.y, r: C.r + .6, fill: 'none', stroke: '#3a4650', 'stroke-width': 1.8 }, L);
    el('path', { d: 'M' + (C.x - C.r * .78) + ' ' + (C.y - C.r * .5) + ' A' + (C.r - 9) + ' ' + (C.r - 9) + ' 0 0 1 ' + (C.x - C.r * .2) + ' ' + (C.y - C.r + 12), fill: 'none', stroke: '#fff', 'stroke-width': 3.5, opacity: .8, 'stroke-linecap': 'round' }, L);
    txt(L, C.x, C.y - C.r - 18, lab.lupaEn === 'prob' && st.nivel === 'libre' ? _t('PROBETA ×5') : _t('VISTA AMPLIADA ×5'), { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, 'letter-spacing': 1.5, fill: '#14202b' });
  }
  function lupaDin(c, X, YY) {
    var C = LUPA, Z = ZOOM, yF = function (f) { return lab.A + 86 + f * PXN; };
    el('rect', { x: C.x - C.r, y: C.y - C.r, width: 2 * C.r, height: 2 * C.r, fill: '#e9eef2' }, c);
    el('rect', { x: X(RUL), y: C.y - C.r, width: 2 * C.r, height: 2 * C.r, fill: 'url(#gReglaZ)' }, c);
    el('line', { x1: X(RUL) + 4, y1: C.y - C.r, x2: X(RUL) + 4, y2: C.y + C.r, stroke: '#fff', 'stroke-width': 5 }, c);
    el('line', { x1: X(RUL), y1: C.y - C.r, x2: X(RUL), y2: C.y + C.r, stroke: '#8c9690', 'stroke-width': 2 }, c);
    for (var cc = Math.floor((st.ojo - .32) * 20) * 5; cc <= (st.ojo + .32) * 100; cc += 5) {
      if (cc < 0 || cc > 120) continue;
      var y = YY(yF(cc / 100)), len = (cc % 50 === 0 ? 13 : cc % 10 === 0 ? 9 : 5) * Z;
      el('line', { x1: X(RUL), y1: y + 2.2, x2: X(RUL) + len, y2: y + 2.2, stroke: '#fff', 'stroke-width': 1.2 }, c);
      el('line', { x1: X(RUL), y1: y, x2: X(RUL) + len, y2: y, stroke: '#14202b', 'stroke-width': cc % 10 === 0 ? 3.8 : 2.4 }, c);
      if (cc % 10 === 0) txt(c, X(RUL) + 60, y + 9, coma(cc / 100, 2), { 'font-size': 26, 'font-weight': 650, fill: '#14202b', 'letter-spacing': -1 });
    }
    // índice tal como se ve desde el ojo: está 3 mm por dentro de la banda (paralaje)
    var yy = YY(yF(lecturaAparente())), tip = X(RUL + 4), xl = C.x - C.r;
    el('path', { d: 'M' + xl + ' ' + (yy + 5) + ' L' + (tip - 38) + ' ' + (yy + 5) + ' L' + (tip + 9) + ' ' + (yy + 14) + ' L' + (tip - 38) + ' ' + (yy + 23) + ' L' + xl + ' ' + (yy + 23) + ' Z', fill: '#1f2e3a', opacity: .22, filter: 'url(#fS2)' }, c);
    el('path', { d: 'M' + xl + ' ' + (yy - 9) + ' L' + (tip - 46) + ' ' + (yy - 9) + ' L' + tip + ' ' + yy + ' L' + (tip - 46) + ' ' + (yy + 9) + ' L' + xl + ' ' + (yy + 9) + ' Z', fill: 'url(#gIndice)', stroke: '#6d120c', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, c);
    el('path', { d: 'M' + xl + ' ' + (yy - 6.2) + ' L' + (tip - 47) + ' ' + (yy - 6.2) + ' L' + (tip - 14) + ' ' + (yy - .4), fill: 'none', stroke: '#f6a39c', 'stroke-width': 1.5, 'stroke-linecap': 'round' }, c);
    el('path', { d: 'M' + (C.x + C.r) + ' ' + C.y + ' l-30 0 M' + (C.x + C.r - 34) + ' ' + C.y + ' l10 -5.5 l0 11 z', stroke: '#14202b', 'stroke-width': 2.2, fill: '#14202b' }, c);
  }
  // Probeta vista de cerca: escala esmaltada y menisco (media luna fina y clara; se lee por abajo)
  function lupaProbeta(c, X, YY) {
    var C = LUPA, ya = PRB.y0 - lab.prob * PRB.ml, xs = PRB.x - PRB.rIn + 4;
    el('rect', { x: C.x - C.r, y: C.y - C.r, width: 2 * C.r, height: 2 * C.r, fill: '#eef3f6' }, c);
    if (lab.prob > 0.05) {
      var t = TINTES[st.liq], y0 = YY(ya), sube = 2 * K * ZOOM, n = 40, d = '', xa = C.x - C.r, xb = C.x + C.r;
      for (var i = 0; i <= n; i++) { var x = xa + (xb - xa) * i / n, u = (X(xs) - x) / (PRB.rIn * ZOOM * 0.25); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (y0 - sube * Math.exp(-Math.max(0, (x - X(PRB.x - PRB.rIn)) / (2.7 * K * ZOOM)))).toFixed(1) + ' '; }
      el('path', { d: d + 'L' + xb + ' ' + (C.y + C.r) + ' L' + xa + ' ' + (C.y + C.r) + ' Z', fill: t[2][0], opacity: Math.min(.55, t[2][1] * 1.6) }, c);
      el('path', { d: d, fill: 'none', stroke: t[5], 'stroke-width': 1.6, opacity: .8 }, c);
      el('line', { x1: xa, y1: y0 + 3, x2: xb, y2: y0 + 3, stroke: '#fff', 'stroke-width': 1.2, opacity: .6 }, c);
    }
    for (var v = Math.floor(lab.prob - 4); v <= lab.prob + 4; v++) {
      if (v < 1 || v > PRB.cap) continue;
      var y = YY(PRB.y0 - v * PRB.ml), len = (v % 10 === 0 ? 17 : v % 5 === 0 ? 12 : 7) * ZOOM;
      el('line', { x1: X(xs), y1: y, x2: X(xs) + len, y2: y, stroke: '#14305c', 'stroke-width': v % 5 === 0 ? 6 : 4 }, c);
      if (v % 5 === 0) txt(c, X(xs) + len + 10, y + 12, String(v), { 'font-size': 34, 'font-weight': 700, fill: '#14305c' });
    }
    el('line', { x1: X(PRB.x - PRB.rIn), y1: C.y - C.r, x2: X(PRB.x - PRB.rIn), y2: C.y + C.r, stroke: '#4d6a7f', 'stroke-width': 3 }, c);
  }

  // ===== Pistas (solo Guiada) =====
  function pistaActiva() {
    if (st.nivel !== 'guiada' || !cu || st.cil === 'D') return null;
    if (arrastre) return null;
    var a = pasoActual();
    if (a === 0 && lab.bea.en === 'base' && nivel() < LS - 0.3) return 'bea';
    if (a === 1 && !goteando()) return 'tara';
    if (a === 2 && !lab.colgado) return 'cil';
    if ((a === 2 || a === 4) && lab.colgado && !lab.movidoA) return 'din';
    return null;
  }
  function pildora(g, x, y, s) {
    var w = s.length * 8.3 + 26;
    el('rect', { x: x, y: y, width: w, height: 30, rx: 15, fill: '#fff', stroke: '#9cc3d6' }, g);
    txt(g, x + w / 2, y + 20, s, { 'text-anchor': 'middle', 'font-size': 15, fill: '#005a80', 'font-weight': 600 });
  }
  function dibujarPista() {
    var g = capa.pista; vaciar(g);
    var p = pistaActiva(); if (!p) return;
    if (p === 'bea') pildora(g, 412, 330, _t('Inclínalo sobre el vaso de rebose'));
    else if (p === 'tara') {
      var tk = TECLAS.tara; el('rect', { x: tk.x - 5, y: BT + 8, width: tk.w + 10, height: 34, rx: 8, fill: 'none', stroke: '#005a80', 'stroke-width': 2, 'stroke-dasharray': '4 3' }, g);
      pildora(g, BX0 + 90, BT + 52 - 2, _t('Pulsa TARA'));
    }
    else if (p === 'cil') pildora(g, 412, 70, _t('Llévalo al gancho del dinamómetro'));
    else if (p === 'din') {
      var tt = lab.A + 31, tb = lab.A + 190;
      el('rect', { x: SX - TW - 7, y: Math.max(4, tt - 6), width: TUBO + 14, height: tb - Math.max(4, tt - 6) + 18, rx: 10, fill: 'none', stroke: '#005a80', 'stroke-width': 2, 'stroke-dasharray': '4 3' }, g);
      pildora(g, SX + TW + 40, 70, _t('Arrastra para bajarlo'));
      el('path', { d: 'M' + (SX + TW + 14) + ' 78 l7 -7 l7 7 M' + (SX + TW + 14) + ' 92 l7 7 l7 -7', fill: 'none', stroke: '#005a80', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    }
  }

  // Lo que se lleva en la mano (cilindro, vasito)
  function dibujarMano() {
    var g = capa.mano; vaciar(g);
    if (arrastre && arrastre.tipo === 'cil' && arrastre.p) {
      var d = datosCil(arrastre.id), gm = el('g', { filter: 'url(#fMano)' }, g);
      cilindro(gm, arrastre.p.x, arrastre.p.y - 10, d.mat, d.hp, etiquetaCil(arrastre.id));
      if (!lab.colgado) {
        var hy = yIndice() + 116 + 3, cerca = Math.hypot(arrastre.p.x - CX, arrastre.p.y - 10 - hy) < 50;
        el('circle', { cx: CX, cy: hy + 5, r: cerca ? 13 : 10, fill: 'none', stroke: '#005a80', 'stroke-width': 2, 'stroke-dasharray': '3 3', opacity: cerca ? 1 : .6 }, g);
      }
    }
    var v = lab.vasito;
    if (v.anim && v.anim.fase === 'verter') {
      var lx = v.x - 44, ly = v.y - 86, fin = v.anim.destino === 'prob' ? PRB.y0 - lab.prob * PRB.ml : yNivel();
      var p = rotar(-44, -86, -44, -86, -v.giro), px = v.x + p.x, py = v.y + p.y;
      el('path', { d: 'M' + px + ' ' + py + ' Q' + (px - 2) + ' ' + (py + 18) + ' ' + (px - 1.5) + ' ' + fin, fill: 'none', stroke: colorSuperficie(), 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .8 }, g);
    }
  }
  function rotar(x, y, cx, cy, ang) {
    var t = ang * Math.PI / 180, c = Math.cos(t), s2 = Math.sin(t), dx = x - cx, dy = y - cy;
    return { x: cx + dx * c - dy * s2, y: cy + dx * s2 + dy * c };
  }

  // ===== Vasito: verter en la probeta, devolver al vaso de rebose o vaciar =====
  function verterVasito(destino) {
    var v = lab.vasito, obj;
    if (destino === 'prob') obj = { x: PRB.x + 2 + 44, y: PRB.yBoca - 6 + 86 };
    else if (destino === 'vaso') obj = { x: VX + 34 + 44, y: RIM - 8 + 86 };
    else obj = null;
    v.anim = { fase: obj ? 'ir' : 'volver', t: 0, destino: destino, de: { x: v.x, y: v.y }, a: obj };
    if (!obj) { v.vol = 0; v.anim.de = { x: v.x, y: v.y }; }
    v.en = 'mano'; despertar();
  }
  function animarVasito(dt) {
    var v = lab.vasito, a = v.anim, k;
    a.t += dt;
    if (a.fase === 'ir') { k = Math.min(1, a.t / .35); v.x = a.de.x + (a.a.x - a.de.x) * k; v.y = a.de.y + (a.a.y - a.de.y) * k; if (k >= 1) { a.fase = 'inclinar'; a.t = 0; } }
    else if (a.fase === 'inclinar') { v.giro = Math.min(105, a.t / .5 * 105); if (v.giro >= 105) { a.fase = 'verter'; a.t = 0; } }
    else if (a.fase === 'verter') {
      var q = Math.min(v.vol - 0.15, dt * 60);
      if (q > 0) { v.vol -= q; if (a.destino === 'prob') lab.prob = Math.min(PRB.cap + 4, lab.prob + q); else lab.W += q; }
      if (v.vol <= 0.151 || a.t > 1.6) { a.fase = 'enderezar'; a.t = 0; }
    }
    else if (a.fase === 'enderezar') { v.giro = Math.max(0, 105 - a.t / .4 * 105); if (v.giro <= 0) { a.fase = 'volver'; a.t = 0; a.de = { x: v.x, y: v.y }; } }
    else if (a.fase === 'volver') { k = Math.min(1, a.t / .4); v.x = a.de.x + (VCX - a.de.x) * k; v.y = a.de.y + (PT - a.de.y) * k; if (k >= 1) { v.anim = null; v.en = 'plato'; v.giro = 0; pintarTodo(); } }
  }

  // ===== Estado del banco =====
  var chip = $('#chip');
  function actualizarChip() {
    var t = '', cls = '';
    if (lab.t - lab.derrameT < 5 && lab.derrame > 0.2) { t = enPlato() || lab.vasito.vol < VASITO_CAP ? _t('⚠ Se ha derramado líquido') : _t('⚠ El vasito rebosa'); cls = 'mal'; }
    else if (tocaFondo()) { t = _t('⚠ El cilindro toca el fondo'); cls = 'mal'; }
    else if (lab.colgado && !quieto() && Math.abs(lab.va) > 3) { t = _t('⚠ Oscila: espera o toca el cilindro'); cls = 'mal'; }
    else if (flota()) { t = _t('Flota: el dinamómetro marca 0'); cls = 'info'; }
    else if (goteando()) { t = _t('Gotea…'); cls = 'info'; }
    else if (lab.colgado && sumergido() > 0 && nivel() >= LS - 0.08) t = _t('✓ Ya no gotea · ojo a la altura del índice').replace(' · ojo a la altura del índice', ojoBien() ? _t(' · ojo a la altura del índice') : '');
    else if (vasoLleno()) t = _t('✓ Vaso lleno hasta el pico') + (enPlato() && lab.tara > 0 && Math.abs(pantalla()) < .05 ? _t(' · balanza tarada') : '');
    else if (lab.colgado && ojoBien() && lab.lupaEn === 'din') t = _t('✓ Ojo a la altura del índice');
    if (chip.textContent !== t || chip.className !== 'estado ' + cls) { chip.textContent = t; chip.className = 'estado ' + cls; }
    chip.hidden = !t;
  }

  // ===== Dibujo de cada fotograma =====
  var focos = el('g', {}, svg);
  var fDin = el('rect', { id: 'foco-din', tabindex: 0, role: 'slider', fill: 'transparent', 'pointer-events': 'none', 'aria-label': _t('Altura del dinamómetro') }, focos);
  var fOjo = el('rect', { id: 'ojo', tabindex: 0, role: 'slider', fill: 'transparent', 'pointer-events': 'none', 'aria-label': _t('Altura del ojo') }, focos);
  var fBea = el('rect', { id: 'foco-bea', tabindex: 0, role: 'button', fill: 'transparent', 'pointer-events': 'none', 'aria-label': _t('Vaso de precipitados: Intro echa un poco de líquido en el vaso de rebose') }, focos);
  function colocarFocos() {
    var tt = lab.A + 31, tb = lab.A + 190;
    fDin.setAttribute('x', SX - TW - 6); fDin.setAttribute('y', Math.max(0, tt)); fDin.setAttribute('width', TUBO + 12); fDin.setAttribute('height', tb - Math.max(0, tt) + 12);
    fDin.setAttribute('aria-valuemin', A_MIN); fDin.setAttribute('aria-valuemax', A_MAX); fDin.setAttribute('aria-valuenow', Math.round(lab.A));
    fDin.setAttribute('aria-valuetext', _t('Dinamómetro marca {f} N; cilindro sumergido {h} mm', { f: coma(lecturaReal(), 2), h: coma(Math.max(0, sumergido()), 0) }));
    var yo = yOjo();
    fOjo.setAttribute('x', EX - 20); fOjo.setAttribute('y', yo - 22); fOjo.setAttribute('width', 52); fOjo.setAttribute('height', 44);
    fOjo.setAttribute('aria-valuetext', _t('Ojo a la altura de {f} N en la escala', { f: coma(st.ojo, 2) }));
    fBea.setAttribute('x', BEA_X - 50); fBea.setAttribute('y', BASE_Y - 150); fBea.setAttribute('width', 100); fBea.setAttribute('height', 150);
  }
  function dibujarDinamico() {
    pintarPantalla(); dibujarVasito(); dibujarDin(); dibujarVasoDel(); dibujarChorro(); dibujarPiezas();
    dibujarProbeta(); dibujarBea(); dibujarOjo(); dibujarPista(); dibujarMano(); actualizarChip(); colocarFocos();
  }
  function dibujarEstatico() {
    pintarTinte(); dibujarFondo(); dibujarTabla(); vaciar(capa.vasoTras); dibujarSoporte(); dibujarBalanza();
  }

  // ===== Acciones (gestos y su vía de teclado) =====
  function tarar() {
    if (!lab.on) { lab.on = true; lab.tara = masaPlato(); anunciar(_t('Balanza encendida.')); despertar(); return; }
    lab.tara = masaPlato();
    anunciar(_t('Balanza tarada: marca {v} g.', { v: coma(pantalla(), 1) }));
    if (st.nivel === 'guiada' && cu) {
      cu.tara = { lleno: vasoLleno() || cu.lleno && nivel() >= LS - 0.1, gotea: goteando() };
      if (!enPlato()) { tecnico('mal', _t('Pon antes el vasito en el plato: hay que tararlo con él encima.')); cu.tarado = false; }
      else if (goteando()) { tecnico('mal', _t('Aún gotea: espera a que pare y vuelve a pulsar TARA. Si no, contarás gotas que no ha apartado el cilindro.')); cu.tarado = false; }
      else if (sumergido() > 0) { tecnico('mal', _t('Saca antes el cilindro del líquido: la balanza se tara con el vaso lleno y el cilindro fuera.')); cu.tarado = false; }
      else if (!cu.lleno) { tecnico('mal', _t('Antes llena el vaso de rebose hasta que gotee (paso 1).')); cu.tarado = false; }
      else { cu.tarado = true; tecnico('bien', _t('Balanza tarada: desde ahora marca solo el líquido que caiga al vasito.')); }
      pintarCuaderno();
    }
    despertar();
  }
  function onOff() { lab.on = !lab.on; if (lab.on) lab.tara = masaPlato(); anunciar(_t(lab.on ? 'Balanza encendida: se pone a cero.' : 'Balanza apagada.')); despertar(); }
  function colgar(id) {
    // La mano lo acompaña hasta que el muelle lo sostiene: queda casi en su posición de equilibrio
    var c = datosCil(id), yEq = lab.A + 205 + Math.min(c.P * PXN, 104);
    if (yEq + 16 + c.hp > RIM - 4) { tecnicoBanco(_t('Sube antes el dinamómetro: colgado, el cilindro no cabría encima del vaso.')); return false; }
    if (id !== st.cil) { st.cil = id; lab.sumMax = 0; reiniciarCuaderno(); pintarCabecera(); }
    lab.colgado = true; lab.ya = yEq - 1.5; lab.va = 0; lab.quietoT = 0; lab.sumMax = 0;
    if (cu) cu.colgado = true;
    anunciar(_t('Cilindro colgado del dinamómetro.'));
    pintarTodo(); despertar(); return true;
  }
  function descolgar() {
    if (!lab.colgado) return;
    if (baseCil() > RIM - 2) { tecnicoBanco(_t('Súbelo antes de descolgarlo: está dentro del vaso.')); return false; }
    lab.colgado = false; lab.va = 0; anunciar(_t('Cilindro descolgado.')); pintarTodo(); despertar(); return true;
  }
  function moverA(a) {
    lab.A = clamp(a, A_MIN, A_MAX);
    if (lab.colgado && s() < -26) lab.A = lab.ya - 205 + 26;
    lab.movidoA = true; despertar();
  }
  // Vía de teclado: echar un poco de líquido con el vaso de precipitados (se ve inclinarse)
  var echarT = null;
  function echarTeclado() {
    var b = lab.bea; if (b.en !== 'base') return;
    b.en = 'mano'; b.x = VX + 36; b.y = RIM - 40; b.auto = true;
    clearTimeout(echarT); echarT = setTimeout(function () { soltarBea(); }, 1500);
    despertar();
  }
  function soltarBea() { var b = lab.bea; b.en = 'base'; b.auto = false; b.ret = { t: 0, de: { x: b.x, y: b.y } }; despertar(); }

  // ===== Mandos de teclado: solo se ven cuando reciben el foco =====
  var mandos = $('#mandos');
  function pintarMandos() {
    var b1 = '<div class="mandos" data-cx="180"><button class="bot" id="m-echar">' + _t('Echar líquido') + '</button>' +
      '<button class="bot" id="m-vaciar">' + _t('Vaciar vasito') + '</button>' +
      (st.nivel === 'libre' ? '<button class="bot" id="m-probeta">' + _t('Verter en la probeta') + '</button>' : '') + '</div>';
    var b2 = '<div class="mandos" data-cx="430"><button class="bot" id="m-colgar">' + (lab.colgado ? _t('Descolgar cilindro') : _t('Colgar cilindro')) + '</button>' +
      '<button class="bot" id="m-sujetar"' + (lab.colgado ? '' : ' disabled') + '>' + _t('Sujetar') + '</button>' +
      (st.nivel === 'libre' ? '<button class="bot" id="m-lupa">' + (lab.lupaEn === 'prob' ? _t('Ver el dinamómetro') : _t('Ver la probeta')) + '</button>' : '') + '</div>';
    var h = b1 + b2;
    if (mandos.innerHTML !== h) {
      var foco = document.activeElement && document.activeElement.id;
      mandos.innerHTML = h;
      $('#m-echar').onclick = echarTeclado;
      $('#m-vaciar').onclick = function () { if (enPlato()) verterVasito('pila'); };
      if ($('#m-probeta')) $('#m-probeta').onclick = function () { if (enPlato()) verterVasito('prob'); };
      $('#m-colgar').onclick = function () { if (lab.colgado) descolgar(); else { if (lab.A > -10) moverA(st.nivel === 'libre' ? -60 : -32); colgar(st.cil); } };
      $('#m-sujetar').onclick = function () { lab.sujetar = .6; despertar(); };
      if ($('#m-lupa')) $('#m-lupa').onclick = function () { lab.lupaEn = lab.lupaEn === 'prob' ? 'din' : 'prob'; pintarTodo(); despertar(); };
      if (foco && document.getElementById(foco)) document.getElementById(foco).focus();
      colocarMandos();
    }
  }
  function colocarMandos() {
    if (ESTRECHO) { mandos.querySelectorAll('.mandos').forEach(function (m) { m.style.left = m.style.top = ''; }); return; }
    var r = svg.getBoundingClientRect(), b = $('#banco').getBoundingClientRect();
    var sc = Math.min(r.width / W, r.height / H), ox = r.left - b.left + (r.width - W * sc) / 2, oy = r.top - b.top + (r.height - H * sc) / 2;
    mandos.querySelectorAll('.mandos').forEach(function (m) { m.style.left = (ox + (+m.dataset.cx) * sc) + 'px'; m.style.top = (oy + (CANTO + 76) * sc) + 'px'; });
  }

  // ===== Puntero sobre el banco =====
  var arrastre = null;
  function punto(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  function dentro(p, x0, y0, x1, y1) { return p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1; }
  svg.addEventListener('pointerdown', function (ev) {
    var p = punto(ev), yo = yOjo(), tt = lab.A + 31, tb = lab.A + 190;
    if (dentro(p, TECLAS.tara.x - 6, BT + 6, TECLAS.tara.x + TECLAS.tara.w + 6, BT + 44)) { tarar(); return; }
    if (dentro(p, TECLAS.on.x - 4, BT + 6, TECLAS.on.x + TECLAS.on.w + 3, BT + 44)) { onOff(); return; }
    if (lab.lupaEn === 'din' && Math.abs(p.x - (EX + 6)) < 30 && Math.abs(p.y - yo) < 34) arrastre = { tipo: 'ojo', dy: p.y - yo };
    else if (lab.colgado && dentro(p, CX - 42, lab.ya, CX + 42, lab.ya + 16 + cil().hp + 4)) arrastre = { tipo: 'colgado', p0: p, A0: lab.A };
    else if (dentro(p, SX - TW - 10, tt - 12, SX + TW + 10, tb + 14) || dentro(p, RX - 40, lab.A - 20, RX + 40, lab.A + 30) || dentro(p, SX, lab.A - 6, RX, lab.A + 20) || (!lab.colgado && dentro(p, CX - 16, tb, CX + 16, yIndice() + 132))) {
      arrastre = { tipo: 'din', y0: p.y, A0: lab.A }; if (lab.lupaEn !== 'din') { lab.lupaEn = 'din'; pintarMandos(); }
    }
    else if (enPlato() && dentro(p, VCX - 50, PT - 92, VCX + 50, PT + 2)) { arrastre = { tipo: 'vasito', dx: lab.vasito.x - p.x, dy: lab.vasito.y - p.y }; lab.vasito.en = 'mano'; }
    else if (lab.bea.en === 'base' && lab.bea.giro < 1 && dentro(p, BEA_X - 50, BASE_Y - 150, BEA_X + 50, BASE_Y + 2)) {
      var b = lab.bea; arrastre = { tipo: 'bea', dx: b.x - p.x, dy: b.y - p.y }; b.en = 'mano'; b.ret = null;
    }
    else if (!lab.colgado && dentro(p, LISTO_X - 40, BASE_Y - cil().hp - 26, LISTO_X + 40, BASE_Y + 2)) arrastre = { tipo: 'cil', id: st.cil, p: p };
    else if (st.nivel === 'guiada' && !ESTRECHO && p.x > 670 && p.y > APOYO - 120 && p.y < APOYO) {
      ['A', 'B', 'C', 'D'].forEach(function (k) {
        if (k === st.cil || arrastre) return;
        var x = sitioTaco(k), d = datosCil(k, 'guiada');
        if (Math.abs(p.x - x) < 38 && p.y > APOYO - 16 - d.hp - 26) arrastre = { tipo: 'cil', id: k, p: p };
      });
    }
    else if (st.nivel === 'libre' && dentro(p, PRB.x - 45, PRB.yBoca - 14, PRB.x + 45, APOYO)) { lab.lupaEn = 'prob'; pintarMandos(); despertar(); return; }
    if (arrastre) { svg.setPointerCapture(ev.pointerId); ev.preventDefault(); despertar(); }
  });
  svg.addEventListener('pointermove', function (ev) {
    if (!arrastre) return;
    var p = punto(ev), a = arrastre;
    if (a.tipo === 'ojo') { st.ojo = clamp((p.y - a.dy - lab.A - 86) / PXN, -0.12, 1.3); }
    else if (a.tipo === 'din') moverA(a.A0 + p.y - a.y0);
    else if (a.tipo === 'colgado') {
      var dx = p.x - a.p0.x, dy = p.y - a.p0.y;
      if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy)) {
        if (descolgar()) arrastre = { tipo: 'cil', id: st.cil, p: p }; else arrastre = null;
      } else if (Math.abs(dy) > 4) { a.movido = true; moverA(a.A0 + dy); }
    }
    else if (a.tipo === 'cil') {
      a.p = p;
      var hy = yIndice() + 116 + 3;
      if (!lab.colgado && Math.hypot(p.x - CX, p.y - 10 - hy) < 26) { var id = a.id; arrastre = null; if (!colgar(id)) arrastre = { tipo: 'cil', id: id, p: p, avisado: true }; }
    }
    else if (a.tipo === 'vasito') { lab.vasito.x = p.x + a.dx; lab.vasito.y = Math.min(PT, p.y + a.dy); }
    else if (a.tipo === 'bea') { lab.bea.x = p.x + a.dx; lab.bea.y = Math.min(BASE_Y + PICO_BEA.y, p.y + a.dy); }
    despertar();
  });
  function finArrastre(ev) {
    if (!arrastre) return;
    var a = arrastre; arrastre = null;
    if (a.tipo === 'colgado' && !a.movido) { lab.sujetar = .6; anunciar(_t('Frenas el cilindro con la mano.')); }
    else if (a.tipo === 'vasito') {
      var v = lab.vasito, lx = v.x - 44, ly = v.y - 86;
      if (st.nivel === 'libre' && Math.abs(lx - PRB.x) < 70 && ly < PRB.yBoca + 40 && ly > PRB.yBoca - 160) verterVasito('prob');
      else if (Math.abs(lx - VX) < 90 && ly < RIM + 30 && ly > RIM - 170 && Math.abs(v.x - VCX) > 30) verterVasito('vaso');
      else if (Math.hypot(v.x - VCX, v.y - PT) < 40) { v.en = 'plato'; v.x = VCX; v.y = PT; }
      else { verterVasito('pila'); anunciar(_t('Vasito vaciado y secado.')); }
    }
    else if (a.tipo === 'bea') soltarBea();
    pintarTodo(); despertar();
  }
  svg.addEventListener('pointerup', finArrastre);
  svg.addEventListener('pointercancel', finArrastre);

  // Teclado: dinamómetro, ojo, vaso de precipitados y teclas de la balanza
  svg.addEventListener('keydown', function (ev) {
    var id = ev.target.id || (ev.target.closest && ev.target.closest('[id^=tecla-]') && ev.target.closest('[id^=tecla-]').id), k = ev.key;
    if (id === 'foco-din' && (k === 'ArrowUp' || k === 'ArrowDown')) { moverA(lab.A + (k === 'ArrowDown' ? 1 : -1) * (ev.shiftKey ? 20 : 2)); ev.preventDefault(); }
    else if (id === 'ojo' && (k === 'ArrowUp' || k === 'ArrowDown')) { st.ojo = clamp(st.ojo + (k === 'ArrowDown' ? 1 : -1) * (ev.shiftKey ? .05 : .005), -0.12, 1.3); ev.preventDefault(); despertar(); }
    else if ((k === 'Enter' || k === ' ') && id === 'foco-bea') { echarTeclado(); ev.preventDefault(); }
    else if ((k === 'Enter' || k === ' ') && id === 'tecla-tara') { tarar(); ev.preventDefault(); }
    else if ((k === 'Enter' || k === ' ') && id === 'tecla-on') { onOff(); ev.preventDefault(); }
  });
  svg.addEventListener('focusin', function (ev) { var id = ev.target.id; ojoFoco = id === 'ojo'; dinFoco = id === 'foco-din'; beaFoco = id === 'foco-bea'; if (ojoFoco || dinFoco) lab.lupaEn = 'din'; despertar(); });
  svg.addEventListener('focusout', function () { ojoFoco = dinFoco = beaFoco = false; despertar(); });

  // ===== Bucle =====
  var despierto = false, tPrev = 0;
  function despertar() { if (!despierto) { despierto = true; tPrev = performance.now(); requestAnimationFrame(bucle); } }
  function bucle(t) {
    var dt = Math.min(.05, (t - tPrev) / 1000); tPrev = t;
    var b = lab.bea;
    if (b.ret) { b.ret.t += dt / .35; var r = posBeaReposo(), k = Math.min(1, b.ret.t); b.x = b.ret.de.x + (r.x - b.ret.de.x) * k; b.y = b.ret.de.y + (r.y - b.ret.de.y) * k; if (k >= 1) b.ret = null; }
    var mueve = paso(dt);
    if (b.en === 'base' && !b.ret && b.vol < 25) b.vol = 70;            // se rellena desde el frasco de reserva
    dibujarDinamico();
    revisarPaso();
    if (mueve || arrastre || b.ret || b.giro > .1 || lab.vasito.anim) requestAnimationFrame(bucle);
    else { despierto = false; pintarMandos(); revisarPaso(); }
  }
  var firma = '';
  function revisarPaso() {
    if (st.nivel !== 'guiada' || !cu) return;
    if (!cu.lleno && vasoLleno()) cu.lleno = true;
    var c = cil();
    if (!cu.entero && cu.pred != null && lab.colgado && sumergido() >= c.h - 0.01 && !tocaFondo()) cu.entero = true;
    if (cu.Pp.ok && cu.hondo0 != null && !cu.hondoListo && hondura() - cu.hondo0 >= 9 && !tocaFondo()) cu.hondoListo = true;
    var f = pasoActual() + '|' + (cu.hondoListo ? 1 : 0);
    if (f !== firma) { firma = f; pintarCuaderno(); }
  }

  // ===== Técnico (Guiada) =====
  function tecnico(tipo, s) { if (!cu) return; cu.tecnico = { tipo: tipo, s: s }; }
  function tecnicoBanco(s) { if (st.nivel === 'guiada') { tecnico('info', s); pintarCuaderno(); } anunciar(s); }
  var vivo = $('#vivo');
  function anunciar(s) { vivo.textContent = ''; setTimeout(function () { vivo.textContent = s; }, 30); }

  // ===== Pasos del guion =====
  var PASOS = [
    ['Llenar el vaso de rebose hasta que gotee', 'Inclina el vaso de precipitados sobre el de rebose y espera a que deje de gotear: así, lo que caiga después será solo lo que aparte el cilindro.'],
    ['Tarar la balanza con el vasito encima', 'Pulsa TARA cuando ya no gotee: la balanza marcará solo el líquido que caiga a partir de ahora.'],
    ['Colgar el cilindro y leer su peso P', '¿Por qué el ojo a la altura del índice? Desde arriba o desde abajo leerías de más o de menos.'],
    ['Predecir: sumergido, ¿marcará más o menos?', 'Elige en el cuaderno antes de sumergirlo.'],
    ['Sumergirlo entero sin tocar el fondo', 'Arrastra el dinamómetro hacia abajo despacio: si lo bajas de golpe, el líquido se sale por el borde.'],
    ['Leer P′ y la masa m del líquido que cae', '¿Por qué esperar a que no gotee? Hasta entonces sigue cayendo líquido desalojado.'],
    ['Calcular el empuje E y el peso m · g', 'E = P − P′. ¿Coinciden? Entonces el empuje es el peso del líquido desalojado.'],
    ['Hundirlo más: ¿cambia el empuje?', 'Bájalo 1 cm más sin tocar el fondo y mira el dinamómetro y la balanza.']
  ];
  var PASOS_BACH = [
    PASOS[0], PASOS[1],
    ['Colgar el cilindro y anotar F y m en el aire (h = 0)', 'h es lo que está sumergida la base. Fuera del líquido no aparta nada: m = 0,0 g.'],
    ['Bajarlo hasta la raya de 10 mm y anotar F y m', 'Las rayas del cilindro están cada 10 mm desde la base. Espera a que deje de gotear antes de leer la balanza.'],
    ['Repetir en cada raya hasta sumergirlo entero', 'Si te pasas de una raya, no lo subas: el vaso dejaría de estar lleno hasta el pico.'],
    ['Hundirlo 20 mm más sin tocar el fondo y anotar', 'Entero, ¿sigue aumentando el empuje?'],
    ['Comparar E = P − F con m · g en la gráfica', 'Barras de incertidumbre: ± 0,04 N en E y ± 0,001 N en m · g.'],
    ['Hallar la densidad del cilindro', 'ρ = ρ(líquido) · P / (m · g), con la m del cilindro entero.']
  ];
  function filaOk(i) { var f = cu.filas[i]; return !!f && f.F.ok && f.m.ok; }
  function iEntero() { var fs = filasBach(); for (var i = 0; i < fs.length; i++) if (fs[i].h === cil().h && !fs[i].hondo) return i; return fs.length - 2; }
  function coincidenBach() {
    var fs = filasBach(), P0 = num(cu.filas[0].F.v), ok = true;
    fs.forEach(function (f, i) { var E = P0 - num(cu.filas[i].F.v), mg = num(cu.filas[i].m.v) * G / 1000; if (Math.abs(E - mg) > 0.042) ok = false; });
    return ok;
  }
  function pasoActual() {
    if (!cu) return 0;
    var h;
    if (st.curso === 'bach') {
      var n = cu.filas.length, ie = iEntero(), hasta = true;
      for (var i = 0; i <= ie; i++) if (!filaOk(i)) hasta = false;
      h = [cu.lleno, cu.tarado, filaOk(0), filaOk(1), hasta, hasta && filaOk(n - 1), cu.coinc === true, cu.rho.ok];
    } else h = [cu.lleno, cu.tarado, cu.P.ok, cu.pred != null, cu.entero, cu.Pp.ok && cu.m.ok, cu.E.ok && cu.mg.ok, cu.mas === 1];
    for (var k = 0; k < h.length; k++) if (!h[k]) return k;
    return 8;
  }

  // ===== Columna derecha =====
  var col = $('#col');
  function pintarTodo() { pintarMandos(); pintarCuaderno(); dibujarDinamico(); }

  function htmlGuion() {
    if (st.nivel === 'libre') {
      var c = cil();
      var tabla = '<table class="datos-lab">' + ['agua', 'alcohol', 'aceite', 'salada', 'glicerina'].map(function (k) { return '<tr><td>' + _t(LIQUIDOS[k].nombre) + '</td><td>' + coma(LIQUIDOS[k].rho, 2) + ' g/cm³</td></tr>'; }).join('') + '</table>';
      return '<section class="hoja libre crece" id="hoja-guion"><div class="cab"><h2>' + _t('Práctica libre') + '</h2><span class="nota">' + nombreCil(st.cil) + '</span></div><div class="scroll">' +
        '<div class="obj">' + _t('<b>Objetivo:</b> comprobar que el empuje es el peso del líquido desalojado, hallar el volumen y la densidad de tu cilindro y la densidad del líquido problema.') + '</div>' +
        '<ol class="proc">' + [
          'Llena el vaso de rebose hasta que gotee y tara la balanza con el vasito.',
          'Cuelga tu cilindro y lee su peso P con el ojo a la altura del índice.',
          'Sumérgelo entero sin tocar el fondo; cuando deje de gotear, lee P′ y la masa m del líquido que cae.',
          'Calcula E = P − P′ y compáralo con m · g.',
          'Halla el volumen del cilindro: V = m / ρ(líquido). Si quieres, lleva el vasito a la probeta y lee el volumen directamente.',
          'Halla la densidad del cilindro: ρ = P / (g · V).',
          'Elige el líquido problema, repite y halla su densidad con tu V: ρ = E / (g · V).'
        ].map(function (p, i) { return '<li><i>' + (i + 1) + '</i>' + _t(p) + '</li>'; }).join('') + '</ol>' +
        '<p class="obj">' + _t('<b>Cómo se maneja:</b> todo se arrastra, como en el laboratorio. Inclina el vaso de precipitados sobre el de rebose para llenarlo; lleva el cilindro al gancho; baja el dinamómetro arrastrándolo; mueve el ojo para leer sin paralaje; toca el cilindro para frenarlo. Arrastra el vasito a la probeta para verterlo, al vaso de rebose para devolver el líquido o fuera para vaciarlo. Toca la probeta para verla en la lupa.') + '</p>' +
        '<p class="obj">' + _t('Apunta tus medidas y cálculos en el guion en papel. Lo corrige tu profesor o profesora con la clave de los cilindros.') + '</p>' +
        '<p class="obj">' + _t('<b>Datos del laboratorio:</b> dinamómetro de 0,05 N (k = 25,0 N/m); balanza de 0,1 g; probeta de 50 mL (1 mL); cilindros de Ø 36 mm; g = 9,80 m/s².') + '</p>' + tabla + '</div></section>';
    }
    var pasos = st.curso === 'bach' ? PASOS_BACH : PASOS, a = pasoActual();
    if (a >= 6 && !cu.guionTocado) cu.guionAbierto = false;
    var cab = '<button class="cab" id="b-guion" aria-expanded="' + cu.guionAbierto + '"><h2>' + _t('Guion de la práctica') + '</h2><span class="nota"' + (a >= 8 ? ' style="color:var(--bien);font-weight:650"' : '') + '>' + (a >= 8 ? _t('✓ 8 de 8') : _t('Paso {n} de 8', { n: a + 1 })) + ' ' + (cu.guionAbierto ? '▴' : '▾') + '</span></button>';
    if (!cu.guionAbierto) return '<section class="hoja cerrada" id="hoja-guion">' + cab + '</section>';
    return '<section class="hoja" id="hoja-guion">' + cab +
      '<div class="obj">' + _t('<b>Objetivo:</b> ¿es el empuje igual al peso del líquido desalojado?') + '</div>' +
      '<ol class="proc">' + pasos.map(function (p, i) {
        return i < a ? '<li class="hecho"><i>✓</i>' + _t(p[0]) + '</li>' : i === a ? '<li class="ahora"><i>' + (i + 1) + '</i><div><b>' + _t(p[0]) + '</b><span>' + _t(p[1]) + '</span></div></li>' : '<li><i>' + (i + 1) + '</i>' + _t(p[0]) + '</li>';
      }).join('') + '</ol></section>';
  }

  function caja(id, c, ancha) {
    var cls = 'caja' + (c.ok ? ' hecha' : c.rara ? ' rara' : '') + (ancha ? ' ancha' : '');
    return '<input class="' + cls + '" id="' + id + '" value="' + c.v.replace(/"/g, '') + '" inputmode="decimal" autocomplete="off" aria-label="' + id + '"' + (c.ok ? ' readonly' : '') + '>';
  }
  function fila(mag, id, c, inc) { return '<tr><td class="mag">' + mag + '</td><td>' + caja(id, c) + '</td><td class="inc2">' + inc + '</td><td class="tic">' + (c.ok ? '✓' : '') + '</td></tr>'; }
  function htmlCuaderno() {
    var c = cil(), l = liq(), a = pasoActual(), bach = st.curso === 'bach';
    var h = '<section class="hoja crece" id="hoja-cuaderno"><div class="cab"><h2>' + _t('Cuaderno') + '</h2><span class="nota">' + (bach ? _t('Bachillerato · cilindro {c}', { c: st.cil }) : _t('Tú escribes; el técnico revisa')) + '</span></div>';
    if (st.cil === 'D') {
      return h + '<div class="scroll"><p class="tecnico info">' + _t('El cilindro D es de madera de haya y flota. Cuélgalo y bájalo: ¿qué marca el dinamómetro cuando flota? ¿Y si lo empujas hacia abajo con el gancho? Para la práctica usa A, B o C.') + '</p></div></section>';
    }
    if (cu.tecnico) h += '<p class="tecnico ' + (cu.tecnico.tipo === 'bien' ? '' : cu.tecnico.tipo) + '" role="status">' + cu.tecnico.s + '</p>';
    h += '<div class="scroll" id="cu-scroll">';
    if (!bach) {
      h += '<table class="cu">' + fila('<b>P</b> <span>' + _t('peso en el aire') + '</span>', 'P', cu.P, '± 0,03 N');
      if (cu.P.ok) {
        h += '<tr><td colspan="4" style="padding:0"><div class="pred">' + _t('Predices:') + ' ' + [['más', 0], ['menos', 1], ['igual', 2]].map(function (q) {
          return '<button data-pred="' + q[1] + '" class="' + (cu.pred === q[1] ? 'on' : '') + '"' + (cu.Pp.ok ? ' disabled' : '') + '>' + _t(q[0]) + '</button>';
        }).join('') + (cu.Pp.ok ? (cu.pred === 1 ? ' <span class="tic">✓</span>' : ' <span class="nota">' + _t('(marca menos)') + '</span>') : '') + '</div></td></tr>';
      }
      h += fila('<b>P′</b> <span>' + _t('marca sumergido') + '</span>', 'Pp', cu.Pp, '± 0,03 N');
      h += fila('<b>m</b> <span>' + _t('{l} que cae', { l: l.corto }) + '</span>', 'm', cu.m, '± 0,1 g');
      h += fila('<b>E</b> = P − P′', 'E', cu.E, 'N');
      h += fila('<b>m · g</b> <span>' + _t('peso del {l}', { l: l.corto }) + '</span>', 'mg', cu.mg, 'N') + '</table>';
      if (cu.E.ok && cu.mg.ok) {
        var E = num(cu.E.v), mg = num(cu.mg.v), co = Math.abs(E - mg) <= 0.042;
        h += '<div class="res' + (co ? '' : ' mal') + '">' + (co ? _t('<b>E = {e} N</b> y <b>m · g = {m} N</b>: coinciden dentro de la incertidumbre. El empuje es el peso del líquido desalojado.', { e: coma(E, 2), m: coma(mg, 3) }) : _t('E = {e} N y m · g = {m} N no coinciden. {c}', { e: coma(E, 2), m: coma(mg, 3), c: causaDesacuerdo() })) + '</div>';
        if (!cu.hondoListo && cu.mas !== 1) h += '<p class="obj"><b>' + _t('Paso 8:') + '</b> ' + _t('bájalo 1 cm más, sin tocar el fondo, y mira el dinamómetro y la balanza.') + '</p>';
        else {
          h += '<p class="obj"><b>' + _t('Más hondo, el dinamómetro marca…') + '</b></p><div class="opciones">' + ['más: el empuje disminuye', 'lo mismo: el empuje no cambia', 'menos: el empuje aumenta'].map(function (s2, i) {
            var cls = cu.mas === i ? (i === 1 ? 'bien' : 'mal') : '';
            return '<label class="' + cls + '"><input type="radio" name="mas" value="' + i + '"' + (cu.mas === i ? ' checked' : '') + '> ' + _t(s2) + '</label>';
          }).join('') + '</div>';
          if (cu.mas === 1) h += '<div class="res">' + _t('El empuje no depende de la profundidad: solo del volumen sumergido y de la densidad del líquido. Prueba ahora con B (mismo volumen, más pesado), con C (la mitad de volumen) o con otro líquido.') + '</div>';
        }
      }
      h += '</div><div class="pie"><span class="nota">' + _t('g = 9,80 m/s² · m en kg') + '</span><button class="bot" id="b-csv">' + _t('⤓ Exportar CSV') + '</button></div></section>';
      return h;
    }
    // Bachillerato: tabla por tramos
    var fs = filasBach(), P0 = cu.filas[0].F.ok ? num(cu.filas[0].F.v) : NaN, actual = -1, i;
    for (i = 0; i < fs.length; i++) if (!filaOk(i)) { actual = i; break; }
    h += '<table class="cu"><tr><th style="text-align:left">h<small>mm</small></th><th>F<small>± 0,025 N</small></th><th>m<small>± 0,1 g</small></th><th>E = P − F<small>N</small></th><th>m · g<small>N</small></th></tr>';
    fs.forEach(function (f, i) {
      var r = cu.filas[i], E = r.F.ok && !isNaN(P0) ? coma(P0 - num(r.F.v), 2) : '', mg = r.m.ok ? coma(num(r.m.v) * G / 1000, 3) : '';
      var et = f.hondo ? f.h + ' <span class="nota">' + _t('más hondo') + '</span>' : f.h === c.h ? f.h + ' <span class="nota">' + _t('entero') + '</span>' : String(f.h);
      h += '<tr' + (i === actual ? ' class="ahora"' : '') + '><td style="text-align:left">' + et + '</td><td>' + caja('F-' + i, r.F) + '</td><td>' + caja('m-' + i, r.m) + '</td><td class="calc">' + E + '</td><td class="calc">' + mg + '</td></tr>';
    });
    h += '</table>';
    if (actual < 0) {
      h += htmlGrafica();
      var ok = coincidenBach();
      h += '<p class="obj"><b>' + _t('¿Coinciden E y m · g dentro de la incertidumbre?') + '</b></p><div class="opciones">' + ['Sí', 'No'].map(function (s2, i) {
        var marcado = cu.coincR === i, cls = marcado ? ((i === 0) === ok ? 'bien' : 'mal') : '';
        return '<label class="' + cls + '"><input type="radio" name="coinc" value="' + i + '"' + (marcado ? ' checked' : '') + '> ' + _t(s2) + '</label>';
      }).join('') + '</div>';
      if (cu.coinc) {
        var ie = iEntero(), Ee = P0 - num(cu.filas[ie].F.v), mge = num(cu.filas[ie].m.v) * G / 1000;
        h += '<div class="res' + (ok ? '' : ' mal') + '">' + _t('<b>E = {e} ± 0,04 N</b> y <b>m · g = {m} ± 0,001 N</b>', { e: coma(Ee, 2), m: coma(mge, 3) }) + (ok ? _t(': coinciden dentro de la incertidumbre.') : '. ' + causaDesacuerdo()) + '</div>';
        h += '<div class="fia">' + _t('<b>¿Cuánto te fías?</b> El dinamómetro da el empuje con un {a} %; la balanza, el peso del líquido con un {b} %. Por eso la densidad se calcula mejor con P y m · g.', { a: coma(0.035 / Ee * 100, 0), b: coma(0.001 / mge * 100, 1) }) + '</div>';
        h += '<div class="linea-k"><label for="rho">ρ = ' + coma(l.rho, 2) + ' · P / (m · g) =</label>' + caja('rho', cu.rho) + '<span>g/cm³</span>' + (cu.rho.ok ? '<span class="tic">✓</span>' : '') + '</div>';
        if (cu.rho.ok) {
          var rv = num(cu.rho.v), ur = rv * Math.sqrt(Math.pow(0.025 / P0, 2) + Math.pow(0.001 / mge, 2)), mat = materialCercano(rv);
          h += '<div class="res">' + _t('ρ = <b>{r} ± {u} g/cm³</b> → {m} ({t} g/cm³).', { r: coma(rv, 2), u: coma(Math.max(ur, 0.01), 2), m: _t(MATERIALES[mat].nombre), t: coma(MATERIALES[mat].rho, 2) }) + '</div>';
        }
      }
    }
    h += '</div><div class="pie"><span class="nota">' + _t('E = P − F; P es la F de h = 0') + '</span><button class="bot" id="b-csv">' + _t('⤓ Exportar CSV') + '</button></div></section>';
    return h;
  }
  function bajarCuaderno() { setTimeout(function () { var sc = $('#cu-scroll'); if (sc) sc.scrollTo({ top: sc.scrollHeight, behavior: 'smooth' }); }, 30); }
  function materialCercano(r) { var mejor = 'al', d = 99; for (var k in MATERIALES) { var x = Math.abs(MATERIALES[k].rho - r); if (x < d) { d = x; mejor = k; } } return mejor; }
  function causaDesacuerdo() {
    if (lab.derrame > 0.3) return _t('Se ha derramado líquido por el borde o fuera del vasito: la balanza no lo ha recogido todo. Bájalo más despacio.');
    if (cu.tara && !cu.tara.lleno) return _t('Al tarar, el vaso no estaba lleno hasta el pico: parte del volumen sumergido solo subió el nivel.');
    if (cu.tara && cu.tara.gotea) return _t('Tarasteis mientras goteaba.');
    return _t('Revisa las lecturas: ojo a la altura del índice, sin oscilar y sin gotear.');
  }

  // ----- Gráfica E–h (Bachillerato) -----
  var GR = { w: 352, h: 220, ml: 46, mb: 36, mt: 14, mr: 14 };
  function htmlGrafica() {
    var fs = filasBach(), P0 = num(cu.filas[0].F.v), xm = cil().h + 20, ym = 0, pts = [];
    fs.forEach(function (f, i) { var E = P0 - num(cu.filas[i].F.v), mg = num(cu.filas[i].m.v) * G / 1000; pts.push({ h: f.h, E: E, mg: mg }); ym = Math.max(ym, E + .04, mg); });
    ym = Math.max(.1, Math.ceil(ym * 10 + .5) / 10);
    var gx = function (v) { return GR.ml + v / xm * (GR.w - GR.ml - GR.mr); }, gy = function (v) { return GR.h - GR.mb - v / ym * (GR.h - GR.mb - GR.mt); };
    var s2 = '<svg viewBox="0 0 ' + GR.w + ' ' + GR.h + '" font-family="' + FAM + '" font-size="13" role="img" aria-label="' + _t('Gráfica del empuje frente a h') + '">', v;
    for (v = 0; v <= xm + .01; v += 10) s2 += '<line x1="' + gx(v) + '" y1="' + GR.mt + '" x2="' + gx(v) + '" y2="' + gy(0) + '" stroke="' + (v % 20 ? '#edf1f4' : '#dfe6eb') + '"/>' + (v % 20 === 0 ? '<text x="' + gx(v) + '" y="' + (gy(0) + 16) + '" text-anchor="middle" fill="#3a4855">' + v + '</text>' : '');
    for (v = 0; v <= ym + 1e-6; v += .1) s2 += '<line x1="' + GR.ml + '" y1="' + gy(v) + '" x2="' + (GR.w - GR.mr) + '" y2="' + gy(v) + '" stroke="#dfe6eb"/><text x="' + (GR.ml - 6) + '" y="' + (gy(v) + 4) + '" text-anchor="end" fill="#3a4855">' + coma(v, 1) + '</text>';
    s2 += '<line x1="' + gx(cil().h) + '" y1="' + GR.mt + '" x2="' + gx(cil().h) + '" y2="' + gy(0) + '" stroke="#6b4200" stroke-dasharray="4 3"/><text x="' + (gx(cil().h) + 4) + '" y="' + (GR.mt + 12) + '" fill="#6b4200" font-weight="600">' + _t('entero') + '</text>';
    s2 += '<polyline points="' + pts.map(function (q) { return gx(q.h) + ',' + gy(q.mg); }).join(' ') + '" fill="none" stroke="#17663f" stroke-width="2"/>';
    pts.forEach(function (q) {
      var x = gx(q.h), y = gy(q.E), u = gy(0) - gy(.035);
      s2 += '<line x1="' + x + '" y1="' + (y - u) + '" x2="' + x + '" y2="' + (y + u) + '" stroke="#005a80" stroke-width="1.4"/><line x1="' + (x - 4) + '" y1="' + (y - u) + '" x2="' + (x + 4) + '" y2="' + (y - u) + '" stroke="#005a80"/><line x1="' + (x - 4) + '" y1="' + (y + u) + '" x2="' + (x + 4) + '" y2="' + (y + u) + '" stroke="#005a80"/><circle cx="' + x + '" cy="' + y + '" r="4.2" fill="#005a80"/>';
    });
    s2 += '<text x="' + (GR.ml + 4) + '" y="' + (GR.mt - 2) + '" fill="#14202b" font-weight="650">E (N)</text><text x="' + (GR.w - GR.mr) + '" y="' + (gy(0) - 6) + '" text-anchor="end" fill="#3a4855">h (mm)</text></svg>';
    return '<div class="graf' + (cu.grafGrande ? ' grande' : '') + '"><button class="bot amp" id="b-ampliar" title="' + _t('Ampliar la gráfica') + '">' + (cu.grafGrande ? '✕' : '⤢') + '</button>' + s2 +
      '<div class="leyenda"><span><b style="color:#005a80">●</b> ' + _t('E, dinamómetro') + '</span><span><b style="color:#17663f">—</b> ' + _t('m · g, balanza') + '</span></div></div>';
  }

  function pintarCuaderno() {
    var activo = document.activeElement, idFoco = activo && activo.id, selIni = activo && activo.selectionStart;
    var aMedias = activo && activo.classList && activo.classList.contains('caja') ? activo.value : null;
    var sc = $('#cu-scroll'), top = sc ? sc.scrollTop : 0;
    col.innerHTML = st.nivel === 'guiada' ? htmlGuion() + htmlCuaderno() : htmlGuion();
    var sc2 = $('#cu-scroll'); if (sc2) sc2.scrollTop = top;
    var hg = $('#hoja-guion'), ah = hg && hg.querySelector('li.ahora');
    if (ah && hg.scrollHeight > hg.clientHeight + 1) hg.scrollTop = Math.max(0, ah.offsetTop - hg.offsetTop - 50);
    if (st.nivel !== 'guiada') return;
    var bg = $('#b-guion'); if (bg) bg.onclick = function () { cu.guionAbierto = !cu.guionAbierto; cu.guionTocado = true; pintarCuaderno(); };
    col.querySelectorAll('input.caja').forEach(function (inp) {
      inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); confirmar(inp); } });
      inp.addEventListener('change', function () { confirmar(inp); });
    });
    col.querySelectorAll('[data-pred]').forEach(function (b) { b.onclick = function () { cu.pred = +b.dataset.pred; tecnico('info', _t('Anotada tu predicción. Ahora sumérgelo entero, despacio y sin tocar el fondo.')); pintarTodo(); }; });
    col.querySelectorAll('input[name=mas]').forEach(function (r) { r.onchange = function () { cu.mas = +r.value; tecnico(cu.mas === 1 ? 'bien' : 'mal', _t(cu.mas === 1 ? 'Eso es: entero, el volumen desalojado ya no cambia y el empuje tampoco. La balanza no sube.' : 'Mira el índice y la balanza mientras lo bajas: ¿se mueven?')); pintarTodo(); bajarCuaderno(); }; });
    col.querySelectorAll('input[name=coinc]').forEach(function (r) { r.onchange = function () { cu.coincR = +r.value; var ok = (cu.coincR === 0) === coincidenBach(); cu.coinc = ok; tecnico(ok ? 'bien' : 'mal', _t(ok ? 'Correcto: compara cada punto con su barra de incertidumbre.' : 'Mira si la línea de m · g pasa por dentro de las barras de E.')); pintarTodo(); bajarCuaderno(); }; });
    var b;
    if ((b = $('#b-csv'))) b.onclick = exportarCSV;
    if ((b = $('#b-ampliar'))) b.onclick = function () { cu.grafGrande = !cu.grafGrande; pintarCuaderno(); var n = $('#b-ampliar'); if (n) n.focus(); };
    if (idFoco && document.getElementById(idFoco)) {
      var n = document.getElementById(idFoco); n.focus({ preventScroll: true });
      if (aMedias != null && n.value !== aMedias && !n.classList.contains('hecha')) n.value = aMedias;
      if (selIni != null && n.setSelectionRange) try { n.setSelectionRange(selIni, selIni); } catch (e) { }
    }
  }

  // ===== Comprobaciones del técnico =====
  function problemaLectura() {
    if (!lab.colgado) return _t('Cuelga antes el cilindro del dinamómetro.');
    if (tocaFondo()) return _t('El cilindro toca el fondo: el fondo también lo sostiene y el dinamómetro marca de menos.');
    if (!quieto()) return _t('Aún oscila: espera a que se pare o toca el cilindro para frenarlo.');
    if (lab.lupaEn !== 'din' || !ojoBien()) return _t('Pon el ojo a la altura del índice: desde arriba o desde abajo hay paralaje.');
    return null;
  }
  function problemaBalanza(conDecimal, v) {
    if (!cu.tarado) return _t('Tara antes la balanza con el vasito (paso 2).');
    if (!enPlato()) return _t('El vasito no está en la balanza.');
    if (goteando()) return _t('Aún gotea: espera a que pare para leer la balanza.');
    if (decimales(v) !== 1) return _t('Escribe la masa con un decimal, como la balanza: d = 0,1 g.');
    if (Math.abs(num(v) - pantalla()) > 0.05) return _t('Vuelve a mirar la pantalla de la balanza.');
    return null;
  }
  function comprobarF(v) {
    if (decimales(v) !== 2) return _t('Escribe dos decimales: la división es 0,05 N y a ojo se aprecia la centésima.');
    if (Math.abs(num(v) - lecturaReal()) > 0.03) return _t('Vuelve a leer: con el ojo a la altura del índice y en la vista ampliada.');
    return null;
  }
  function confirmar(inp) {
    var id = inp.id, v = inp.value.trim(), c = cil(), err = null, cel, okMsg = '';
    if (!v) return;
    if (isNaN(num(v))) { tecnico('mal', _t('Escribe solo el número, con coma decimal.')); pintarCuaderno(); return; }
    if (id === 'P') {
      cel = cu.P;
      err = problemaLectura() || (sumergido() > 0 ? _t('Para P, el cilindro tiene que estar fuera del líquido.') : null) || comprobarF(v);
      okMsg = _t('Bien leído. Ahora predice qué marcará sumergido.');
    } else if (id === 'Pp') {
      cel = cu.Pp;
      err = (cu.pred == null ? _t('Antes de sumergirlo, elige tu predicción.') : null) || problemaLectura() || (sumergido() < c.h - 0.01 ? _t('Sumérgelo entero: el líquido tiene que cubrir la cara de arriba.') : null) || comprobarF(v);
      if (!err) cu.hondo0 = hondura();
      okMsg = _t('Bien leído. El cilindro pesa lo mismo: lo que baja es lo que marca el dinamómetro.');
    } else if (id === 'm') {
      cel = cu.m;
      err = (lab.sumMax < c.h - 0.01 ? _t('Lee m con el cilindro sumergido entero.') : null) || problemaBalanza(1, v);
      okMsg = _t('Bien leído: es la masa del líquido que ha apartado el cilindro.');
    } else if (id === 'E') {
      cel = cu.E;
      if (!cu.P.ok || !cu.Pp.ok) err = _t('Antes anota P y P′.');
      else if (decimales(v) !== 2) err = _t('Con dos decimales, como P y P′.');
      else if (Math.abs(num(v) - (num(cu.P.v) - num(cu.Pp.v))) > 0.006) err = _t('E = P − P′: resta lo que marca sumergido a lo que pesa en el aire.');
      okMsg = _t('Correcto: es lo que el líquido empuja hacia arriba.');
    } else if (id === 'mg') {
      cel = cu.mg;
      var mg = num(cu.m.v) / 1000 * G;
      if (!cu.m.ok) err = _t('Antes anota m.');
      else if (decimales(v) < 2) err = _t('Con tres decimales: la balanza es más precisa que el dinamómetro.');
      else if (Math.abs(num(v) - mg) > (decimales(v) >= 3 ? 0.0015 : 0.006)) err = _t('Pasa m a kilogramos (divide entre 1000) y multiplica por g = 9,80 m/s².');
      okMsg = _t('Correcto: es el peso del líquido desalojado.');
    } else if (/^[Fm]-\d+$/.test(id)) {
      var i = +id.split('-')[1], f = filasBach()[i], ho = hondura(), tipo = id[0];
      cel = cu.filas[i][tipo];
      var prof = f.h === 0 ? (sumergido() > 0.2 ? _t('Para h = 0, el cilindro tiene que estar fuera del líquido.') : null)
        : f.hondo ? (ho < c.h + 15 || ho > c.h + 26 ? _t('Para esta fila, la base tiene que estar unos {h} mm bajo la superficie: el doble de la distancia entre dos rayas por encima del cilindro entero.', { h: f.h }) : null)
        : f.h === c.h ? (sumergido() < c.h - 0.05 || ho > c.h + 3 ? _t('Para esta fila, sumérgelo justo entero: el líquido tiene que cubrir la cara de arriba, sin pasarte.') : null)
        : (Math.abs(ho - f.h) > 1.5 ? _t('Para esta fila, el líquido tiene que llegar a la raya de {h} mm (ahora la base está a {a} mm).', { h: f.h, a: coma(Math.max(0, ho), 0) }) : null);
      if (tipo === 'F') err = problemaLectura() || prof || comprobarF(v);
      else err = prof || (f.h > 0 && nivel() < LS - 0.1 ? _t('El nivel está por debajo del pico: subiste el cilindro y el vaso ya no está lleno. Lo que marca la balanza es de cuando estaba más hondo.') : null) || problemaBalanza(1, v);
      okMsg = tipo === 'F' ? _t('Bien leído.') : _t('Bien leído.');
    } else if (id === 'rho') {
      cel = cu.rho;
      var P0 = num(cu.filas[0].F.v), ie = iEntero(), mge = num(cu.filas[ie].m.v) * G / 1000, r = liq().rho * P0 / mge;
      if (decimales(v) !== 2) err = _t('Con dos decimales, como la tabla de la pared.');
      else if (Math.abs(num(v) - r) > Math.max(0.03, r * 0.015)) err = _t('ρ = ρ(líquido) · P / (m · g): usa P (h = 0) y la m · g del cilindro entero.');
      okMsg = _t('Correcto. Compara con las densidades de los materiales.');
    }
    if (!cel) return;
    cel.v = v;
    if (err) { cel.ok = false; cel.rara = true; tecnico('mal', err); }
    else {
      cel.ok = true; cel.rara = false; tecnico('bien', okMsg);
      if (id === 'Pp' && cu.pred !== 1) tecnico('info', _t('Marca menos, no {p}: el líquido empuja el cilindro hacia arriba y el muelle sostiene menos.', { p: _t(['más', 'menos', 'igual'][cu.pred]) }));
    }
    pintarTodo();
    if (!err && (id === 'rho' || id === 'mg')) bajarCuaderno();
    if (!err) {
      var orden = Array.prototype.map.call(col.querySelectorAll('input.caja'), function (n) { return n.id; }), j = orden.indexOf(id);
      for (var q = j + 1; q < orden.length; q++) { var n = document.getElementById(orden[q]); if (n && !n.value) { n.focus({ preventScroll: true }); break; } }
    }
  }
  function exportarCSV() {
    var filas;
    if (st.curso === 'bach') { filas = [['h (mm)', 'F (N)', 'm (g)']]; filasBach().forEach(function (f, i) { filas.push([f.h, cu.filas[i].F.v, cu.filas[i].m.v]); }); }
    else filas = [[_t('Magnitud'), _t('Valor')], ['P (N)', cu.P.v], ["P' (N)", cu.Pp.v], ['m (g)', cu.m.v], ['E (N)', cu.E.v], ['m · g (N)', cu.mg.v]];
    filas.unshift([nombreCil(st.cil), liq().nombre]);
    var csv = '﻿' + filas.map(function (r) { return r.map(function (c) { return '"' + String(c == null ? '' : c) + '"'; }).join(';'); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'arquimedes-' + st.cil + '.csv'; a.click();
  }

  // ===== Cabecera =====
  function pintarCabecera() {
    document.querySelectorAll('#nivel button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === st.nivel); b.setAttribute('aria-pressed', b.dataset.v === st.nivel); });
    document.querySelectorAll('#curso button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === st.curso); b.setAttribute('aria-pressed', b.dataset.v === st.curso); });
    var ids = st.nivel === 'guiada' ? ['A', 'B', 'C', 'D'] : Object.keys(CILINDROS.libre);
    $('#cilindro').innerHTML = ids.map(function (id) { return '<option value="' + id + '"' + (id === st.cil ? ' selected' : '') + '>' + nombreCil(id) + '</option>'; }).join('');
    $('#liquido').innerHTML = Object.keys(LIQUIDOS).filter(function (k) { return st.nivel === 'libre' || !LIQUIDOS[k].libre; }).map(function (k) { return '<option value="' + k + '"' + (k === st.liq ? ' selected' : '') + '>' + _t(LIQUIDOS[k].sel || LIQUIDOS[k].nombre) + '</option>'; }).join('');
    var u = new URL(location.href); u.search = '';
    u.searchParams.set('nivel', st.nivel); u.searchParams.set('curso', st.curso); u.searchParams.set('cilindro', st.cil); u.searchParams.set('liquido', st.liq);
    if (i18n.lang !== 'es') u.searchParams.set('lang', i18n.lang);
    $('#enlace-clase').value = u.href;
  }
  function layout() {
    var antes = ESTRECHO;
    ESTRECHO = window.matchMedia('(max-width:900px)').matches;
    LUPA = ESTRECHO ? { x: 118, y: 196, r: 90 } : { x: 818, y: 236, r: 108 };
    var cl = $('#cLc'); cl.setAttribute('cx', LUPA.x); cl.setAttribute('cy', LUPA.y); cl.setAttribute('r', LUPA.r);
    svg.setAttribute('viewBox', ESTRECHO ? '15 0 700 692' : '0 0 946 692');
    return antes !== ESTRECHO;
  }
  function empezar() {
    reiniciarLab(); reiniciarCuaderno(); firma = ''; arrastre = null;
    layout(); dibujarEstatico(); pintarCabecera(); pintarTodo(); despertar();
  }
  function cambiarCilindro(id) {
    if (lab.colgado) { lab.colgado = false; if (lab.A > 60) lab.A = -32; }
    st.cil = id; lab.sumMax = 0; reiniciarCuaderno(); firma = '';
    pintarCabecera(); dibujarEstatico(); pintarTodo(); despertar();
  }
  function cambiarLiquido(k) {
    st.liq = k;
    var colg = lab.colgado, A = lab.A;
    reiniciarLab();
    if (colg) { lab.colgado = true; lab.A = Math.min(A, -32); lab.ya = lab.A + 205 + cil().P * PXN; }
    reiniciarCuaderno(); firma = '';
    pintarCabecera(); dibujarEstatico(); pintarTodo(); despertar();
  }
  document.querySelectorAll('#nivel button').forEach(function (b) {
    b.onclick = function () { if (st.nivel === b.dataset.v) return; st.nivel = b.dataset.v; st.cil = st.nivel === 'guiada' ? 'A' : '1'; if (st.nivel === 'guiada' && LIQUIDOS[st.liq].libre) st.liq = 'agua'; empezar(); };
  });
  document.querySelectorAll('#curso button').forEach(function (b) {
    b.onclick = function () { if (st.curso === b.dataset.v) return; st.curso = b.dataset.v; reiniciarCuaderno(); firma = ''; pintarCabecera(); pintarTodo(); };
  });
  $('#cilindro').onchange = function () { cambiarCilindro(this.value); };
  $('#liquido').onchange = function () { cambiarLiquido(this.value); };
  $('#b-reiniciar').onclick = function () { empezar(); anunciar(_t('Práctica reiniciada.')); };
  $('#b-pantalla').onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); };
  $('#b-ajustes').onclick = function () { var p = $('#pop-ajustes'); p.hidden = !p.hidden; this.setAttribute('aria-expanded', !p.hidden); };
  $('#b-copiar').onclick = function () {
    var i = $('#enlace-clase'), b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(i.value) : Promise.reject()).catch(function () { i.select(); document.execCommand('copy'); });
    b.textContent = _t('✓ Copiado'); setTimeout(function () { b.textContent = _t('Copiar enlace'); }, 1600);
  };
  document.addEventListener('click', function (ev) { var p = $('#pop-ajustes'); if (!p.hidden && !ev.target.closest('.menu-ajustes')) { p.hidden = true; $('#b-ajustes').setAttribute('aria-expanded', 'false'); } });
  document.querySelectorAll('.pestanas button').forEach(function (b) {
    b.onclick = function () { document.body.dataset.p = b.dataset.p; document.querySelectorAll('.pestanas button').forEach(function (x) { x.classList.toggle('on', x === b); }); colocarMandos(); };
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && cu && cu.grafGrande) { cu.grafGrande = false; pintarCuaderno(); } });
  window.addEventListener('resize', function () { if (layout()) { dibujarEstatico(); pintarTodo(); } colocarMandos(); despertar(); });

  if (P.has('depurar')) window.__p = { lab: function () { return lab; }, cu: function () { return cu; }, pantalla: pantalla, lectura: lecturaReal, nivel: nivel, LS: LS, sumergido: sumergido, hondura: hondura };
  document.body.dataset.p = 'banco';
  empezar();
})();
