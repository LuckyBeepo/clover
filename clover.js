// Built by the stream overlay project (build-page.js): change it there, not here.
(function () {
  'use strict';

  const B = {};
  const P = {
    pine: '#123D2B', forest: '#1F6B45', emerald: '#19A76A', lime: '#A8D94D',
    mint: '#C7F0B5', cream: '#FFF4D8', gold: '#F4C65E', outline: '#102C20',
    blossom: '#F6B3C4', lilac: '#C9B8F2'
  };
  B.P = P;
  B.setPalette = (c) => { Object.assign(P, c || {}); };

  const f = (n) => Math.round(n * 10) / 10;
  const DEG = 180 / Math.PI;
  let uid = 0;

  function rng(seed) {
    let a = (seed * 2654435761) >>> 0 || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  B.rng = rng;

  function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(a, b, t) { const A = hex2rgb(a), C = hex2rgb(b); return '#' + A.map((v, i) => Math.round(v + (C[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
  B.mix = mix;

  function tones() {
    return [
      { base: P.emerald, shade: P.forest, hi: P.lime },
      { base: P.forest, shade: P.pine, hi: P.emerald },
      { base: mix(P.emerald, P.lime, 0.45), shade: P.emerald, hi: P.mint },
      { base: mix(P.forest, P.emerald, 0.5), shade: mix(P.pine, P.forest, 0.5), hi: P.lime }
    ];
  }

  const CUSTOM = { clover: [], leaf: [], flower: [], blossom: [], sparkle: [] };
  let pickR = rng(1);
  B.setCustomArt = (o) => { Object.keys(CUSTOM).forEach((k) => { CUSTOM[k] = (o && o[k]) || []; }); };
  B.hasCustom = (k) => !!(CUSTOM[k] && CUSTOM[k].length);
  function pick(kind) { const l = CUSTOM[kind]; return l && l.length ? l[Math.floor(pickR() * l.length) % l.length] : null; }
  const imgC = (url, s) => `<image href="${url}" x="${f(-s)}" y="${f(-s)}" width="${f(2 * s)}" height="${f(2 * s)}" preserveAspectRatio="xMidYMid meet"/>`;
  const imgB = (url, L) => `<image href="${url}" x="${f(-L * .5)}" y="${f(-L)}" width="${f(L)}" height="${f(L)}" preserveAspectRatio="xMidYMax meet"/>`;

  const rotOf = (dx, dy) => Math.atan2(dx, -dy) * DEG;

  function place(x, y, rot, inner, anim) {
    const g = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">`;
    if (anim) return `${g}<g class="${anim.cls}" style="--dur:${anim.dur.toFixed(2)}s;--del:${anim.del.toFixed(2)}s;--k:${anim.k.toFixed(2)}">${inner}</g></g>`;
    return `${g}${inner}</g>`;
  }


  function leafletPath(L, W) {
    return `M0 0C${f(-W * .18)} ${f(-L * .22)} ${f(-W * .6)} ${f(-L * .4)} ${f(-W * .53)} ${f(-L * .74)}` +
      `C${f(-W * .46)} ${f(-L * 1.03)} ${f(-W * .1)} ${f(-L * 1.07)} 0 ${f(-L * .84)}` +
      `C${f(W * .1)} ${f(-L * 1.07)} ${f(W * .46)} ${f(-L * 1.03)} ${f(W * .53)} ${f(-L * .74)}` +
      `C${f(W * .6)} ${f(-L * .4)} ${f(W * .18)} ${f(-L * .22)} 0 0Z`;
  }
  function leafletHalf(L, W) {
    return `M0 0C${f(W * .18)} ${f(-L * .22)} ${f(W * .6)} ${f(-L * .4)} ${f(W * .53)} ${f(-L * .74)}` +
      `C${f(W * .46)} ${f(-L * 1.03)} ${f(W * .1)} ${f(-L * 1.07)} 0 ${f(-L * .84)}Z`;
  }

  function leaflet(L, W, t, sw, gold) {
    const d = leafletPath(L, W);
    return `<path d="${d}" fill="${t.base}"/>` +
      `<path d="${leafletHalf(L, W)}" fill="${t.shade}"/>` +
      `<path d="M${f(-W * .3)} ${f(-L * .64)}Q0 ${f(-L * .36)} ${f(W * .3)} ${f(-L * .64)}" fill="none" stroke="${t.vein || P.mint}" stroke-opacity="${t.veinOp || .55}" stroke-width="${f(Math.max(1.2, L * .07))}" stroke-linecap="round"/>` +
      `<path d="M${f(-W * .42)} ${f(-L * .8)}Q${f(-W * .34)} ${f(-L * .98)} ${f(-W * .13)} ${f(-L * .95)}" fill="none" stroke="${P.cream}" stroke-opacity=".8" stroke-width="${f(Math.max(1, L * .06))}" stroke-linecap="round"/>` +
      `<path d="M0 ${f(-L * .06)}L0 ${f(-L * .78)}" stroke="${P.outline}" stroke-opacity=".3" stroke-width="${f(Math.max(.8, L * .035))}" stroke-linecap="round"/>` +
      (t.facet ? `<path d="M0 ${f(-L * .06)}L${f(W * .34)} ${f(-L * .62)}M0 ${f(-L * .06)}L${f(-W * .34)} ${f(-L * .62)}M${f(-W * .34)} ${f(-L * .62)}L0 ${f(-L * .84)}L${f(W * .34)} ${f(-L * .62)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="${f(Math.max(.8, L * .03))}" stroke-linejoin="round"/>` : '') +
      (t.edge ? `<path d="${d}" fill="none" stroke="${P.outline}" stroke-width="${f(sw * 1.9)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${t.edge}" stroke-width="${f(sw * .9)}" stroke-linejoin="round"/>`
        : `<path d="${d}" fill="none" stroke="${gold ? P.gold : P.outline}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`);
  }

  const GOLD_TONES = [
    { base: '#F4C65E', shade: '#D9A23E', vein: '#FFF4D8' },
    { base: '#F7D47A', shade: '#E0AE48', vein: '#FFF4D8' }
  ];
  const FINISH = {
    gold: { tones: GOLD_TONES, centre: P.gold, glow: '#F4C65E' },
    rose: { tones: [{ base: '#F6B8AE', shade: '#DE8E86', vein: '#FFEDE8' }, { base: '#F9C9BE', shade: '#E59C90', vein: '#FFEDE8' }], centre: '#F28BA8', glow: '#F7A8B8' },
    emerald: { tones: [{ base: '#0E9C7A', shade: '#0A7560', vein: '#F4C65E', veinOp: 1, edge: '#E0A93E' }, { base: '#14B58E', shade: '#0D8A6C', vein: '#F4C65E', veinOp: 1, edge: '#E0A93E' }], centre: P.gold, glow: '#6FE0C4' },
    crystal: { tones: [{ base: '#B3A4F5', shade: '#8676DB', vein: '#EEF6FF', facet: true }, { base: '#A6D6F8', shade: '#73A9E2', vein: '#EEF6FF', facet: true }], centre: '#E8F4FF', glow: '#B9A8FF' },
    silver: { tones: [{ base: '#DCE6EF', shade: '#AABCCD', vein: '#FFFFFF' }, { base: '#C7D8EA', shade: '#93AAC3', vein: '#FFFFFF' }], centre: '#8EC5E8', glow: '#BFDDF5' },
    rainbow: { tones: [{ base: '#F7A8A8', shade: '#E07F86', vein: '#FFF4D8' }, { base: '#F9D57E', shade: '#E2B24F', vein: '#FFF4D8' }, { base: '#A9E3A0', shade: '#78C374', vein: '#FFF4D8' }, { base: '#A3CBF6', shade: '#7AA6DE', vein: '#FFF4D8' }], centre: P.gold, glow: '#FFE7A0' }
  };
  B.FINISH = FINISH;
  function clover(r, opt) {
    opt = opt || {};
    if (!opt.builtin) { const cu = pick('clover'); if (cu) return imgC(cu, r * 1.12); }
    const R = opt.rand || Math.random;
    const T = tones();
    const leaves = opt.leaves || 4;
    const sw = Math.max(1.6, r * .075);
    const fin = FINISH[opt.finish] || (opt.gold ? FINISH.gold : null);
    let s = '';
    if (opt.stem !== false) {
      const sl = r * (opt.stemLen || 1.25);
      const bend = (opt.bend == null ? (R() - .5) * .8 : opt.bend) * r;
      const d = `M0 0Q${f(bend)} ${f(sl * .55)} ${f(bend * .4)} ${f(sl)}`;
      s += `<path d="${d}" fill="none" stroke="${P.outline}" stroke-width="${f(r * .17 + 2)}" stroke-linecap="round"/>` +
        `<path d="${d}" fill="none" stroke="${P.forest}" stroke-width="${f(r * .11)}" stroke-linecap="round"/>`;
    }
    const base = leaves === 4 ? 45 : 0;
    const step = 360 / leaves;
    for (let i = 0; i < leaves; i++) {
      const ang = base + i * step + (R() - .5) * 10;
      const t = fin ? fin.tones[i % fin.tones.length] : T[opt.tone != null ? opt.tone : (i % 2 ? 0 : 3)];
      const L = r * (0.92 + R() * .14);
      s += `<g transform="rotate(${f(ang)})">${leaflet(L, L * .98, t, sw, false)}</g>`;
    }
    s += `<circle r="${f(r * .13)}" fill="${opt.lucky ? (fin ? fin.centre : P.gold) : P.lime}" stroke="${P.outline}" stroke-width="${f(sw * .8)}"/>`;
    if (opt.lucky) s += `<circle r="${f(r * .05)}" cx="${f(-r * .03)}" cy="${f(-r * .03)}" fill="${P.cream}"/>`;
    return s;
  }
  B.clover = clover;

  function leaf(L, t, opt) {
    opt = opt || {};
    if (!opt.builtin) { const cu = pick('leaf'); if (cu) return imgB(cu, L * 1.05); }
    const W = L * (opt.w || .34);
    const c = (opt.curve || 0) * L;
    const full = `M0 0C${f(W + c)} ${f(-L * .25)} ${f(W * .9 + c)} ${f(-L * .75)} ${f(c * .6)} ${f(-L)}C${f(-W * .7 + c)} ${f(-L * .78)} ${f(-W + c)} ${f(-L * .3)} 0 0Z`;
    const half = `M0 0C${f(W + c)} ${f(-L * .25)} ${f(W * .9 + c)} ${f(-L * .75)} ${f(c * .6)} ${f(-L)}Q${f(L * .05 + c * .5)} ${f(-L * .5)} 0 0Z`;
    const sw = Math.max(1.4, L * .05);
    let s = `<path d="M0 ${f(L * .14)}L0 0" stroke="${P.outline}" stroke-width="${f(sw * 1.6)}" stroke-linecap="round"/>` +
      `<path d="${full}" fill="${t.base}"/><path d="${half}" fill="${t.shade}"/>` +
      `<path d="M0 0Q${f(L * .05 + c * .5)} ${f(-L * .5)} ${f(c * .6)} ${f(-L * .95)}" fill="none" stroke="${P.outline}" stroke-opacity=".38" stroke-width="${f(Math.max(.8, L * .03))}"/>` +
      `<path d="M${f(-W * .5 + c * .2)} ${f(-L * .32)}Q${f(-W * .55 + c * .4)} ${f(-L * .6)} ${f(-W * .22 + c * .5)} ${f(-L * .82)}" fill="none" stroke="${t.hi}" stroke-opacity=".75" stroke-width="${f(Math.max(1, L * .045))}" stroke-linecap="round"/>` +
      `<path d="${full}" fill="none" stroke="${P.outline}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`;
    return s;
  }
  B.leaf = leaf;

  function flower(r, color, opt) {
    opt = opt || {};
    if (!opt.builtin) { const cu = pick('flower'); if (cu) return imgC(cu, r * 1.05); }
    color = color || P.cream;
    const sh = mix(color, opt.shadeWith || P.blossom, .55);
    const sw = Math.max(1.3, r * .07);
    let s = '';
    const n = opt.petals || 5;
    for (let i = 0; i < n; i++) {
      const a = i * 360 / n + (opt.rot || 0);
      const d = `M0 0C${f(r * .58)} ${f(-r * .22)} ${f(r * .52)} ${f(-r * .98)} 0 ${f(-r)}C${f(-r * .52)} ${f(-r * .98)} ${f(-r * .58)} ${f(-r * .22)} 0 0Z`;
      s += `<g transform="rotate(${f(a)})"><path d="${d}" fill="${color}"/>` +
        `<path d="M0 0C${f(r * .58)} ${f(-r * .22)} ${f(r * .52)} ${f(-r * .98)} 0 ${f(-r)}Q${f(r * .12)} ${f(-r * .5)} 0 0Z" fill="${sh}"/>` +
        `<path d="M0 ${f(-r * .2)}L0 ${f(-r * .62)}" stroke="${P.outline}" stroke-opacity=".18" stroke-width="${f(sw * .7)}" stroke-linecap="round"/>` +
        `<path d="${d}" fill="none" stroke="${P.outline}" stroke-width="${f(sw)}" stroke-linejoin="round"/></g>`;
    }
    s += `<circle r="${f(r * .3)}" fill="${P.gold}" stroke="${P.outline}" stroke-width="${f(sw)}"/>` +
      `<circle r="${f(r * .1)}" cx="${f(-r * .08)}" cy="${f(-r * .09)}" fill="${P.cream}" opacity=".9"/>`;
    return s;
  }
  B.flower = flower;

  function blossom(r, R) {
    R = R || Math.random;
    { const cu = pick('blossom'); if (cu) return imgC(cu, r * 1.05); }
    if (((window.CLOVER_CONFIG || {}).clovers || {}).on) {
      const pet = (n, k, L, w, col, off) => { let d = ''; for (let i = 0; i < n; i++) d += `<ellipse cx="0" cy="${f(-r * k)}" rx="${f(r * w)}" ry="${f(r * L)}" fill="${col}" transform="rotate(${f(i * 360 / n + off)})"/>`; return d; };
      const edge = Math.max(1.4, r * .11);
      return `<g transform="translate(0 ${f(r * .5)}) rotate(-38)">${leaf(r * .85, tones()[0])}</g><g transform="translate(0 ${f(r * .5)}) rotate(38)">${leaf(r * .85, tones()[3])}</g>` +
        `<g stroke="${P.outline}" stroke-width="${f(edge * 2)}" stroke-linejoin="round">${pet(9, .62, .34, .27, P.blossom, 0)}</g>` + pet(9, .62, .34, .27, P.blossom, 0) + pet(7, .4, .3, .22, mix(P.blossom, P.cream, .45), 20) + pet(5, .17, .24, .17, P.cream, 8) + `<circle r="${f(r * .1)}" fill="${P.gold}"/>`;
    }
    let s = '';
    const rings = [[16, 1, P.cream, P.blossom], [11, .72, P.cream, P.blossom], [7, .45, mix(P.cream, P.blossom, .35), P.blossom]];
    const sw = Math.max(1, r * .06);
    s += `<g transform="translate(0 ${f(r * .55)}) rotate(-35)">${leaf(r * .8, tones()[0])}</g><g transform="translate(0 ${f(r * .55)}) rotate(35)">${leaf(r * .8, tones()[3])}</g>`;
    s += `<circle r="${f(r * .82)}" fill="${mix(P.cream, P.blossom, .5)}" stroke="${P.outline}" stroke-width="${f(sw * 1.4)}"/>`;
    rings.forEach(([n, k, c1, c2], ri) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 360 + ri * 13 + (R() - .5) * 8;
        const pl = r * .52 * (ri ? .8 : 1);
        const d = `M0 0C${f(pl * .32)} ${f(-pl * .3)} ${f(pl * .22)} ${f(-pl)} 0 ${f(-pl)}C${f(-pl * .22)} ${f(-pl)} ${f(-pl * .32)} ${f(-pl * .3)} 0 0Z`;
        s += `<g transform="rotate(${f(a)}) translate(0 ${f(-r * k * .45)})"><path d="${d}" fill="${c1}" stroke="${P.outline}" stroke-width="${f(sw)}"/>` +
          `<path d="M0 ${f(-pl * .1)}Q${f(pl * .1)} ${f(-pl * .4)} 0 ${f(-pl * .55)}" fill="none" stroke="${c2}" stroke-width="${f(sw * 1.1)}" stroke-linecap="round"/></g>`;
      }
    });
    s += `<circle r="${f(r * .14)}" fill="${P.blossom}" stroke="${P.outline}" stroke-width="${f(sw)}"/>`;
    return s;
  }
  B.blossom = blossom;

  function curl(size, dir) {
    dir = dir || 1;
    const pts = [];
    const turns = 1.35;
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const a = t * turns * Math.PI * 2 * dir;
      const rr = size * (1 - t * .82);
      pts.push([Math.sin(a) * rr * .55 + (dir > 0 ? 0 : 0), -t * size * .9 - Math.cos(a) * rr * .3 + rr * .3]);
    }
    const d = smooth(pts);
    const w = Math.max(1.8, size * .085);
    return `<path d="${d}" fill="none" stroke="${P.outline}" stroke-width="${f(w + 2.4)}" stroke-linecap="round"/>` +
      `<path d="${d}" fill="none" stroke="${P.emerald}" stroke-width="${f(w)}" stroke-linecap="round"/>`;
  }
  B.curl = curl;

  function sparkle(r, glowId) {
    { const cu = pick('sparkle'); if (cu) return (glowId ? `<circle r="${f(r * 1.25)}" fill="url(#${glowId})"/>` : '') + imgC(cu, r * 1.1); }
    const st = (k) => `M0 ${f(-r * k)}Q${f(r * .14 * k)} ${f(-r * .14 * k)} ${f(r * k)} 0Q${f(r * .14 * k)} ${f(r * .14 * k)} 0 ${f(r * k)}Q${f(-r * .14 * k)} ${f(r * .14 * k)} ${f(-r * k)} 0Q${f(-r * .14 * k)} ${f(-r * .14 * k)} 0 ${f(-r * k)}Z`;
    return (glowId ? `<circle r="${f(r * 1.25)}" fill="url(#${glowId})"/>` : '') +
      `<path d="${st(1)}" fill="${P.gold}" stroke="${P.outline}" stroke-width="${f(Math.max(1, r * .08))}" stroke-linejoin="round"/>` +
      `<path d="${st(.45)}" fill="${P.cream}"/>`;
  }
  B.sparkle = sparkle;

  function smooth(pts) {
    if (pts.length < 2) return '';
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d;
  }
  B.smooth = smooth;


  function shapePath(g, off) {
    const x = g.x - off, y = g.y - off, w = g.w + off * 2, h = g.h + off * 2;
    if (g.shape === 'arch') {
      const rx = w / 2, ry = Math.min(w / 2, g.archRy + off);
      return `M${f(x)} ${f(y + h)}L${f(x)} ${f(y + ry)}A${f(rx)} ${f(ry)} 0 0 1 ${f(x + w)} ${f(y + ry)}L${f(x + w)} ${f(y + h)}Z`;
    }
    const r = Math.max(0, (g.r || 0) + off);
    if (!r) return `M${f(x)} ${f(y)}H${f(x + w)}V${f(y + h)}H${f(x)}Z`;
    return `M${f(x + r)} ${f(y)}H${f(x + w - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)}V${f(y + h - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)}H${f(x + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)}V${f(y + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)}Z`;
  }
  B.shapePath = shapePath;

  function perimeter(g, off) {
    const w = g.w + off * 2, h = g.h + off * 2;
    if (g.shape === 'arch') { const rx = w / 2, ry = Math.min(w / 2, g.archRy + off); return 2 * (h - ry) + Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry))) / 2 + w; }
    return 2 * (w + h);
  }

  const GLINT_S = 14, GLINT_LEN = .06;
  function glint(g, off, width) {
    const x = g.x - off, y = g.y - off, w = g.w + off * 2, h = g.h + off * 2, per = perimeter(g, off), D = per * GLINT_LEN, hw = width / 2, pad = Math.ceil(hw + 2), parts = [];
    const line = (x0, y0, ang, len, ext) => parts.push({ x0, y0, ang, len, ext: ext || 0 }), arc = (cx, cy, r, a0, a1) => parts.push({ cx, cy, r, a0, a1, len: r * (a1 - a0) / DEG });
    if (g.shape === 'arch') {
      const r = w / 2, ry = Math.min(w / 2, g.archRy + off);
      if (Math.abs(r - ry) > .5) return '';
      line(x, y + h, -90, h - r); arc(x + r, y + r, r, 180, 360); line(x + w, y + r, 90, h - r, hw); line(x + w, y + h, 180, w, hw);
    } else {
      const r = Math.max(0, (g.r || 0) + off);
      line(x + r, y, 0, w - 2 * r); arc(x + w - r, y + r, r, 270, 360); line(x + w, y + r, 90, h - 2 * r); arc(x + w - r, y + h - r, r, 0, 90);
      line(x + w - r, y + h, 180, w - 2 * r); arc(x + r, y + h - r, r, 90, 180); line(x, y + h - r, -90, h - 2 * r); arc(x + r, y + r, r, 180, 270);
    }
    const pc = (v) => (v * 100).toFixed(3) + '%', wrap = (t) => (((t % 1) + 1) % 1 - 1) * GLINT_S;
    const css = (t, ease, more) => `style="--del:${wrap(t).toFixed(3)}s;--ease:${ease};${more || ''}"`;
    const pen = `fill="none" stroke="${P.cream}" stroke-opacity=".85" stroke-width=`;
    let at = 0, s = '';
    parts.forEach((p) => {
      const go = (len) => `linear(0 0%,1 ${pc((p.len + len + 2 * hw) / per)},1 100%)`;
      if (p.r == null) {
        s += `<g transform="translate(${f(p.x0)} ${f(p.y0)}) rotate(${p.ang})"><svg x="0" y="${-pad}" width="${f(p.len + p.ext)}" height="${2 * pad}" overflow="hidden">` +
          `<path class="cp-glint" d="M0 ${pad}H${f(D)}" ${pen}"${f(width * .75)}" stroke-linecap="round" ${css((at - D - hw) / per, go(D), `--a:${f(-D - hw)}px;--b:${f(p.len + hw)}px`)}/></svg></g>`;
      } else if (p.len < per / GLINT_S / 60 * 2.2) {
        const e = (a) => `${f(p.cx + p.r * Math.cos(a / DEG))} ${f(p.cy + p.r * Math.sin(a / DEG))}`, q = GLINT_LEN;
        s += `<path class="cp-glint on" d="M${e(p.a0)}A${f(p.r)} ${f(p.r)} 0 0 1 ${e(p.a1)}" ${pen}"${f(width)}" ${css((at + p.len / 2 - D) / per, `linear(1 0%,1 ${pc(q)},0 ${pc(q + .0001)},0 100%)`)}/>`;
      } else {
        const m = Math.ceil((D / p.r) / (2 * Math.PI - (p.a1 - p.a0) / DEG - .2)), part = D / m, turn = part / p.r * DEG, cap = hw / p.r * DEG;
        const x0 = p.a0 >= 270 || p.a0 < 90 ? 0 : -p.r - pad, x1 = p.a1 > 270 || p.a0 < 90 ? p.r + pad : 0, y0 = p.a0 >= 180 ? -p.r - pad : 0, y1 = p.a0 >= 180 ? 0 : p.r + pad;
        const end = `${f(p.r * Math.cos(turn / DEG))} ${f(p.r * Math.sin(turn / DEG))}`;
        for (let i = 0; i < m; i++) {
          s += `<svg x="${f(p.cx + x0)}" y="${f(p.cy + y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}" overflow="hidden"><g transform="translate(${f(-x0)} ${f(-y0)})">` +
            `<path class="cp-glint turn" d="M${f(p.r)} 0A${f(p.r)} ${f(p.r)} 0 ${turn > 180 ? 1 : 0} 1 ${end}" ${pen}"${f(width)}"${m === 1 ? ' stroke-linecap="round"' : ''} ${css((at - (i + 1) * part - hw) / per, go(part), `--a:${(p.a0 - turn - cap).toFixed(2)}deg;--b:${(p.a1 + cap).toFixed(2)}deg`)}/></g></svg>`;
        }
      }
      at += p.len;
    });
    return s;
  }
  B.glint = glint;

  function makeSeg(pts) {
    let s = 0; pts[0].s = 0;
    for (let i = 1; i < pts.length; i++) { s += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); pts[i].s = s; }
    return {
      len: s,
      at(d) {
        d = Math.max(0, Math.min(s, d));
        let i = 1; while (i < pts.length - 1 && pts[i].s < d) i++;
        const a = pts[i - 1], b = pts[i], t = (d - a.s) / ((b.s - a.s) || 1);
        const tx = b.x - a.x, ty = b.y - a.y, tl = Math.hypot(tx, ty) || 1;
        const nx = a.nx + (b.nx - a.nx) * t, ny = a.ny + (b.ny - a.ny) * t, nl = Math.hypot(nx, ny) || 1;
        return { x: a.x + tx * t, y: a.y + ty * t, nx: nx / nl, ny: ny / nl, tx: tx / tl, ty: ty / tl };
      }
    };
  }
  function lineSeg(x0, y0, x1, y1, nx, ny) {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(L / 8)), pts = [];
    for (let i = 0; i <= n; i++) pts.push({ x: x0 + (x1 - x0) * i / n, y: y0 + (y1 - y0) * i / n, nx, ny });
    return makeSeg(pts);
  }
  function arcSeg(cx, cy, rx, ry, a0, a1) {
    const n = 90, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, c = Math.cos(a), sn = Math.sin(a);
      const nx = c / rx, ny = sn / ry, nl = Math.hypot(nx, ny);
      pts.push({ x: cx + rx * c, y: cy + ry * sn, nx: nx / nl, ny: ny / nl });
    }
    return makeSeg(pts);
  }

  function segments(g, ci, opts) {
    const { x, y, w, h } = g, segs = [];
    if (g.shape === 'arch') {
      const rx = w / 2, ry = g.archRy, cx = x + rx, cy = y + ry, gap = opts.crown ? 0.42 : 0.05;
      const bottomInset = opts.ledge ? ci * .9 : ci;
      if (h - ry - bottomInset > 20) segs.push({ seg: lineSeg(x, y + h - bottomInset, x, cy, -1, 0), side: 'l' });
      segs.push({ seg: arcSeg(cx, cy, rx, ry, Math.PI, Math.PI * 1.5 - gap), side: 'a' });
      segs.push({ seg: arcSeg(cx, cy, rx, ry, Math.PI * 1.5 + gap, Math.PI * 2), side: 'a' });
      if (h - ry - bottomInset > 20) segs.push({ seg: lineSeg(x + w, cy, x + w, y + h - bottomInset, 1, 0), side: 'r' });
      if (!opts.ledge) segs.push({ seg: lineSeg(x + w - ci, y + h, x + ci, y + h, 0, 1), side: 'b' });
      return segs;
    }
    let sides = opts.sides || 'tlbr';
    if (opts.ledge) sides = sides.replace('b', '');
    if (sides.includes('t') && opts.crown) {
      const gw = ci * 1.1, cx = x + w / 2;
      if (cx - gw - (x + ci) > 30) { segs.push({ seg: lineSeg(x + ci, y, cx - gw, y, 0, -1), side: 't' }); segs.push({ seg: lineSeg(cx + gw, y, x + w - ci, y, 0, -1), side: 't' }); }
      sides = sides.replace('t', '');
    }
    if (sides.includes('t') && w - 2 * ci > 30) segs.push({ seg: lineSeg(x + ci, y, x + w - ci, y, 0, -1), side: 't' });
    if (sides.includes('r') && h - 2 * ci > 30) segs.push({ seg: lineSeg(x + w, y + ci, x + w, y + h - ci, 1, 0), side: 'r' });
    if (sides.includes('b') && w - 2 * ci > 30) segs.push({ seg: lineSeg(x + w - ci, y + h, x + ci, y + h, 0, 1), side: 'b' });
    if (sides.includes('l') && h - 2 * ci > 30) segs.push({ seg: lineSeg(x, y + h - ci, x, y + ci, -1, 0), side: 'l' });
    return segs;
  }

  const CORNER = [
    { t: 'leaf', x: .05, y: -.22, r: 95, L: 1.45, tone: 1, back: 1 },
    { t: 'leaf', x: -.22, y: .05, r: 175, L: 1.45, tone: 1, back: 1 },
    { t: 'leaf', x: -.05, y: -.05, r: -45, L: 1.25, tone: 3, back: 1 },
    { t: 'leaf', x: .55, y: -.25, r: 70, L: 1.05, tone: 3, back: 1 },
    { t: 'leaf', x: -.25, y: .55, r: 200, L: 1.05, tone: 3, back: 1 },
    { t: 'curl', x: 1.05, y: -.2, r: 80, L: .5, dir: 1 },
    { t: 'curl', x: -.2, y: 1.05, r: 190, L: .5, dir: -1 },
    { t: 'leaf', x: .25, y: .1, r: 125, L: .8, tone: 0 },
    { t: 'leaf', x: .1, y: .25, r: 145, L: .8, tone: 2 },
    { t: 'clover', x: .82, y: -.12, r: -15, L: .5, leaves: 4, sway: 1 },
    { t: 'clover', x: -.12, y: .82, r: 205, L: .5, leaves: 4, sway: 1 },
    { t: 'flower', x: -.38, y: -.34, L: .32, color: 'cream' },
    { t: 'blossom', x: .52, y: .2, L: .24, sway: 1 },
    { t: 'blossom', x: .2, y: .52, L: .24, sway: 1 },
    { t: 'leaf', x: 1.15, y: -.08, r: 110, L: .55, tone: 2, sway: 1 },
    { t: 'leaf', x: -.08, y: 1.15, r: 160, L: .55, tone: 0, sway: 1 },
    { t: 'clover', x: .06, y: .06, r: -40, L: .78, leaves: 4, lucky: 1, sway: 1, stem: 0 },
    { t: 'clover', x: .46, y: .47, r: 135, L: .36, leaves: 3, sway: 1 },
    { t: 'flower', x: 1.32, y: -.02, L: .2, color: 'lilac' },
    { t: 'flower', x: -.02, y: 1.32, L: .2, color: 'blossom' },
    { t: 'sparkle', x: .66, y: .62, L: .13 },
    { t: 'sparkle', x: 1.45, y: .2, L: .09 },
    { t: 'sparkle', x: .18, y: 1.48, L: .1 },
    { t: 'sparkle', x: -.5, y: .3, L: .08 }
  ];

  const CROWN = [
    { t: 'leaf', x: -.3, y: .05, r: -75, L: 1.25, tone: 1, back: 1 },
    { t: 'leaf', x: .3, y: .05, r: 75, L: 1.25, tone: 1, back: 1 },
    { t: 'leaf', x: -.6, y: .2, r: -105, L: 1.0, tone: 3, back: 1 },
    { t: 'leaf', x: .6, y: .2, r: 105, L: 1.0, tone: 3, back: 1 },
    { t: 'curl', x: -1.15, y: .45, r: -110, L: .45, dir: -1 },
    { t: 'curl', x: 1.15, y: .45, r: 110, L: .45, dir: 1 },
    { t: 'leaf', x: -.15, y: -.15, r: -30, L: .85, tone: 0 },
    { t: 'leaf', x: .15, y: -.15, r: 30, L: .85, tone: 2 },
    { t: 'clover', x: -.78, y: .22, r: -55, L: .46, leaves: 4, sway: 1 },
    { t: 'clover', x: .78, y: .22, r: 55, L: .46, leaves: 4, sway: 1 },
    { t: 'blossom', x: -.42, y: -.38, L: .22, sway: 1 },
    { t: 'blossom', x: .42, y: -.38, L: .22, sway: 1 },
    { t: 'flower', x: -1.05, y: .05, L: .2, color: 'lilac' },
    { t: 'flower', x: 1.05, y: .05, L: .2, color: 'blossom' },
    { t: 'clover', x: 0, y: -.5, r: 0, L: .72, leaves: 4, lucky: 1, sway: 1, stem: 0 },
    { t: 'sparkle', x: 0, y: -1.35, L: .13 },
    { t: 'sparkle', x: -.7, y: -.85, L: .09 },
    { t: 'sparkle', x: .75, y: -.8, L: .1 }
  ];

  function drawItem(it, X, Y, rot, k, R, ctx) {
    const T = tones();
    const anim = ctx.anim > 0 && it.sway && !ctx.still ? { cls: 'cp-sway', dur: 3.6 + R() * 2.8, del: -R() * 6, k: .7 + R() * .6 } : null;
    const tw = ctx.anim > 0 && ctx.sparkles && !ctx.still ? { cls: 'cp-twinkle', dur: 2.4 + R() * 2.6, del: -R() * 5, k: 1 } : null;
    switch (it.t) {
      case 'leaf': {
        const a = ctx.anim > 0 && !ctx.still && (it.sway || (!it.back && R() < .35)) ? { cls: 'cp-sway', dur: 3.8 + R() * 3, del: -R() * 6, k: .6 + R() * .6 } : null;
        return place(X, Y, rot, leaf(it.L * k, T[it.tone || 0], { curve: it.curve || (R() - .5) * .25 }), a);
      }
      case 'clover': return place(X, Y, rot, clover(it.L * k, { leaves: it.leaves, lucky: it.lucky, stem: it.stem !== 0, rand: R }), anim);
      case 'flower': return place(X, Y, R() * 70, flower(it.L * k, P[it.color] || P.cream, { shadeWith: it.color === 'lilac' ? P.forest : P.blossom }), anim);
      case 'blossom': return place(X, Y, rot * .2 + (R() - .5) * 30, blossom(it.L * k, R), anim);
      case 'curl': return place(X, Y, rot, curl(it.L * k, it.dir), null);
      case 'sparkle': return ctx.sparkles ? place(X, Y, 0, sparkle(it.L * k, ctx.glow), tw) : '';
    }
    return '';
  }

  function cluster(list, C, sx, sy, k, R, ctx, layer, base) {
    let s = '';
    list.forEach((it) => {
      if (layer === 'back' && !it.back) return;
      if (layer === 'front' && it.back) return;
      const X = C.x + sx * it.x * k * 100;
      const Y = C.y + sy * it.y * k * 100;
      const th = (it.r || 0) / DEG;
      const rot = Math.atan2(sx * Math.sin(th), sy * Math.cos(th)) * DEG;
      s += drawItem(it, X, Y, rot, k * 100, R, ctx);
    });
    return s;
  }

  function filigree(C, sx, sy, k, th) {
    const a = (x, y) => `${f(C.x + sx * x * k)} ${f(C.y + sy * y * k)}`;
    const arm1 = `M${a(-.06, -.06)}C${a(.4, -.08)} ${a(.62, -.2)} ${a(.95, -.14)}C${a(1.18, -.1)} ${a(1.16, .08)} ${a(1.0, .06)}C${a(.9, .05)} ${a(.92, -.06)} ${a(1.0, -.06)}`;
    const arm2 = `M${a(-.06, -.06)}C${a(-.08, .4)} ${a(-.2, .62)} ${a(-.14, .95)}C${a(-.1, 1.18)} ${a(.08, 1.16)} ${a(.06, 1.0)}C${a(.05, .9)} ${a(-.06, .92)} ${a(-.06, 1.0)}`;
    const dia = `M${a(-.06, -.24)}L${a(.12, -.06)}L${a(-.06, .12)}L${a(-.24, -.06)}Z`;
    return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">` +
      `<path d="${arm1}" stroke="${P.outline}" stroke-width="${f(6 * th)}"/><path d="${arm2}" stroke="${P.outline}" stroke-width="${f(6 * th)}"/>` +
      `<path d="${arm1}" stroke="${P.gold}" stroke-width="${f(2.6 * th)}"/><path d="${arm2}" stroke="${P.gold}" stroke-width="${f(2.6 * th)}"/>` +
      `<path d="${dia}" fill="${P.gold}" stroke="${P.outline}" stroke-width="${f(2.2 * th)}"/></g>`;
  }

  B.frame = function (o) {
    o = Object.assign({ shape: 'rect', r: 0, band: 'molding', margin: 24, thickness: 1, cornerScale: 1, density: 1, sizeK: 1, corners: 'tl tr bl br', anim: 1, sparkles: true, shimmer: false, seed: 1 }, o);
    const R = rng(o.seed);
    pickR = rng(o.seed * 7 + 3);
    const id = 'cp' + (++uid) + '_' + o.seed;
    const th = o.thickness, k0 = o.sizeK;
    const g = { x: o.x, y: o.y, w: o.w, h: o.h, shape: o.shape, r: o.r, archRy: o.shape === 'arch' ? Math.min(o.w / 2, o.h * .45) : 0 };
    const ctx = { anim: o.anim, sparkles: o.sparkles, glow: id + 'glow', still: false };
    const ck = 1.0 * o.cornerScale * k0 * (o.band === 'canvas' ? 1.05 : 1);

    let defs = `<defs>` +
      `<radialGradient id="${id}glow"><stop offset="0" stop-color="${P.gold}" stop-opacity=".55"/><stop offset="1" stop-color="${P.gold}" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="${id}cglow"><stop offset="0" stop-color="${P.lime}" stop-opacity=".28"/><stop offset=".5" stop-color="${P.gold}" stop-opacity=".08"/><stop offset="1" stop-color="${P.gold}" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="${id}mold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(P.forest, P.pine, .25)}"/><stop offset=".5" stop-color="${P.pine}"/><stop offset="1" stop-color="${mix(P.pine, P.outline, .5)}"/></linearGradient>` +
      `<radialGradient id="${id}band" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="${P.pine}"/><stop offset="1" stop-color="${mix(P.pine, P.outline, .7)}"/></radialGradient>` +
      `<pattern id="${id}pat" width="72" height="72" patternUnits="userSpaceOnUse"><g opacity=".22" transform="translate(18 20) scale(.5)">${clover(22, { stem: false, tone: 1, rand: rng(3) })}</g><g opacity=".14" transform="translate(54 56) rotate(30) scale(.38)">${clover(22, { stem: false, leaves: 3, tone: 1, rand: rng(5) })}</g></pattern>` +
      `</defs>`;

    let s = '';
    const inner = shapePath(g, 0);

    if (o.band === 'canvas') {
      const outer = `M0 0H${o.W}V${o.H}H0Z`;
      s += `<clipPath id="${id}clip"><path d="${outer}${inner}" clip-rule="evenodd"/></clipPath>`;
      s += `<path d="${outer}${inner}" fill="url(#${id}band)" fill-rule="evenodd"/>`;
      s += `<path d="${outer}${inner}" fill="url(#${id}pat)" fill-rule="evenodd"/>`;
      s += `<g clip-path="url(#${id}clip)">` + [[g.x, g.y], [g.x + g.w, g.y], [g.x, g.y + g.h], [g.x + g.w, g.y + g.h]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="${f(220 * ck)}" fill="url(#${id}cglow)"/>`).join('') + `</g>`;
    } else if (o.band === 'molding' || o.band === 'panel') {
      const m = o.margin;
      const outer = shapePath(g, m);
      s += `<path d="${outer}${inner}" fill="url(#${id}mold)" fill-rule="evenodd"/>`;
      s += `<path d="${shapePath(g, m - 5 * th)}" fill="none" stroke="${P.gold}" stroke-opacity=".85" stroke-width="${f(2 * th)}"/>`;
      s += `<path d="${shapePath(g, m * .5)}" fill="none" stroke="${P.forest}" stroke-opacity=".7" stroke-width="${f(1.5)}" stroke-dasharray="2 7" stroke-linecap="round"/>`;
      s += `<path d="${outer}" fill="none" stroke="${P.outline}" stroke-width="${f(4 * th)}"/>`;
    }
    if (o.openingFill) s += `<path d="${inner}" fill="${o.openingFill}"/>`;

    const ci = (o.band === 'canvas' ? 150 : 70) * ck * (o.shape === 'arch' ? .8 : 1);
    const segs = segments(g, ci, { crown: o.crown, ledge: o.ledge, sides: o.sides });
    const vineOff = (side) => {
      if (o.band === 'canvas') {
        const band = side === 't' ? g.y : side === 'b' ? o.H - g.y - g.h : side === 'l' ? g.x : o.W - g.x - g.w;
        return Math.max(12, Math.min(band * .48, 34 * th));
      }
      return Math.max(8, o.margin * .5);
    };
    let back = '', front = '';
    segs.forEach((S, si) => {
      const off = vineOff(S.side);
      const len = S.seg.len;
      const amp = 5.5 * th * k0, lam = 170 * th * k0 + R() * 40, ph = R() * 6.28;
      const vw = Math.max(2.6, 6.5 * th * k0);
      const P1 = [], P2 = [];
      for (let d = 0; d <= len; d += 12) {
        const p = S.seg.at(d), w1 = off + amp * Math.sin(d / lam * 6.283 + ph), w2 = off + amp * .9 * Math.sin(d / lam * 6.283 + ph + Math.PI);
        P1.push([p.x + p.nx * w1, p.y + p.ny * w1]); P2.push([p.x + p.nx * w2, p.y + p.ny * w2]);
      }
      const d1 = smooth(P1), d2 = smooth(P2);
      back += `<path d="${d2}" fill="none" stroke="${P.outline}" stroke-width="${f(vw * .7 + 3)}" stroke-linecap="round"/><path d="${d2}" fill="none" stroke="${mix(P.pine, P.forest, .5)}" stroke-width="${f(vw * .7)}" stroke-linecap="round"/>`;
      front += `<path d="${d1}" fill="none" stroke="${P.outline}" stroke-width="${f(vw + 3.4)}" stroke-linecap="round"/><path d="${d1}" fill="none" stroke="${P.forest}" stroke-width="${f(vw)}" stroke-linecap="round"/>` +
        `<path d="${d1}" fill="none" stroke="${P.lime}" stroke-opacity=".55" stroke-width="${f(vw * .3)}" stroke-linecap="round" transform="translate(${f(-vw * .14)} ${f(-vw * .14)})"/>`;

      const step = 46 * th * k0 / Math.max(.2, o.density);
      for (let d = step * (.3 + R() * .5); d < len - step * .3; d += step * (.7 + R() * .6)) {
        const p = S.seg.at(d), w1 = off + amp * Math.sin(d / lam * 6.283 + ph);
        const X = p.x + p.nx * w1, Y = p.y + p.ny * w1;
        const fwd = R() < .5 ? 1 : -1;
        const roll = R();
        const sz = th * k0;
        const dirAt = (beta) => { const b = beta / DEG; return rotOf(p.tx * fwd * Math.cos(b) + p.nx * Math.sin(b), p.ty * fwd * Math.cos(b) + p.ny * Math.sin(b)); };
        const sway = ctx.anim > 0 && R() < .38 ? { cls: 'cp-sway', dur: 3.5 + R() * 3, del: -R() * 6, k: .6 + R() * .7 } : null;
        if (roll < .36) {
          const L = 34 * sz * (.8 + R() * .45);
          const el = place(X, Y, dirAt(25 + R() * 55), leaf(L, tones()[R() < .5 ? 0 : 3], { curve: (R() - .5) * .3 }), sway);
          if (R() < .45) back += el; else front += el;
        } else if (roll < .52) {
          const L = 28 * sz * (.85 + R() * .3);
          front += place(X, Y, dirAt(35 + R() * 30), leaf(L, tones()[2]), sway) + place(X, Y, dirAt(-(18 + R() * 14)), leaf(L * .62, tones()[0]), null);
        } else if (roll < .7) {
          const r = 21 * sz * (.8 + R() * .4);
          const up = dirAt(70 + R() * 20) + (R() - .5) * 30;
          const cx = X + p.nx * r * .35, cy = Y + p.ny * r * .35;
          front += place(cx, cy, up, clover(r, { leaves: R() < .72 ? 4 : 3, rand: R, stemLen: .7 }), sway);
        } else if (roll < .8) {
          front += place(X + p.nx * 6 * sz, Y + p.ny * 6 * sz, 0, blossom(13 * sz * (.85 + R() * .3), R), sway);
        } else if (roll < .88) {
          const cols = [P.cream, P.lilac, P.blossom, P.cream];
          front += place(X + p.nx * 4 * sz, Y + p.ny * 4 * sz, R() * 60, flower(12 * sz * (.85 + R() * .35), cols[(R() * 4) | 0]), sway);
        } else {
          back += place(X, Y, dirAt(60), curl(26 * sz, fwd), null);
        }
        if (o.sparkles && R() < .12 * o.density) {
          const so = off + 18 * sz;
          front += place(p.x + p.nx * so, p.y + p.ny * so, 0, sparkle(7 * sz * (.8 + R() * .6), ctx.glow), ctx.anim > 0 ? { cls: 'cp-twinkle', dur: 2.2 + R() * 2.5, del: -R() * 5, k: 1 } : null);
        }
      }
    });

    let trim = `<path d="${shapePath(g, 2 * th)}" fill="none" stroke="${P.outline}" stroke-width="${f(5 * th)}"/>` +
      `<path d="${shapePath(g, 6 * th)}" fill="none" stroke="${P.gold}" stroke-width="${f(3 * th)}"/>` +
      `<path d="${shapePath(g, 10 * th)}" fill="none" stroke="${P.cream}" stroke-opacity=".5" stroke-width="1.2"/>`;
    if (o.shimmer && o.anim > 0) {
      const per = perimeter(g, 6 * th);
      trim += glint(g, 6 * th, 3.2 * th) || `<path class="cp-shimmer" d="${shapePath(g, 6 * th)}" fill="none" stroke="${P.cream}" stroke-width="${f(3.2 * th)}" stroke-linecap="round" stroke-dasharray="${f(per * .06)} ${f(per * .94)}" style="--per:${f(per)}px"/>`;
    }

    let cBack = '', cFront = '';
    if (o.shape === 'rect') {
      const map = { tl: [g.x, g.y, 1, 1], tr: [g.x + g.w, g.y, -1, 1], bl: [g.x, g.y + g.h, 1, -1], br: [g.x + g.w, g.y + g.h, -1, -1] };
      o.corners.split(/\s+/).filter(Boolean).forEach((c) => {
        const [cx, cy, sx, sy] = map[c];
        const C = { x: cx, y: cy };
        trim += filigree(C, sx, sy, 90 * ck, th);
        cBack += cluster(CORNER, C, sx, sy, ck, R, ctx, 'back', { ax: 1 });
        cFront += cluster(CORNER, C, sx, sy, ck, R, ctx, 'front', { ax: 1 });
        const extra = Math.round((o.density - 1) * 4);
        for (let i = 0; i < extra; i++) {
          const along = (.6 + R() * .9) * 100 * ck, side = R() < .5;
          const X = cx + sx * (side ? along : -12 * ck), Y = cy + sy * (side ? -12 * ck : along);
          cFront += place(X, Y, rotOf(sx * (side ? 1 : -.4), sy * (side ? -.4 : 1)), leaf(30 * ck, tones()[2]), null);
        }
      });
      if (o.crown) {
        const top = { x: g.x + g.w / 2, y: g.y - o.margin * .55 - 40 * ck };
        cBack += cluster(CROWN, top, 1, 1, ck * 1.1, R, ctx, 'back', {});
        cFront += cluster(CROWN, top, 1, 1, ck * 1.1, R, ctx, 'front', {});
      }
    } else {
      const top = { x: g.x + g.w / 2, y: g.y - o.margin * .55 - 36 * ck };
      const kk = ck * .95;
      cBack += cluster(CROWN, top, 1, 1, kk, R, ctx, 'back', { ax: 1 });
      cFront += cluster(CROWN, top, 1, 1, kk, R, ctx, 'front', { ax: 1 });
    }

    let ledge = '';
    if (o.ledge) {
      const lx = 34 * k0 * th, lh = 46 * k0 * th;
      const x0 = g.x - o.margin - lx, x1 = g.x + g.w + o.margin + lx, y0 = g.y + g.h - lh * .32, y1 = y0 + lh, mx = (x0 + x1) / 2;
      const d = `M${f(x0)} ${f(y0)}Q${f(mx)} ${f(y0 - lh * .18)} ${f(x1)} ${f(y0)}L${f(x1 - lh * .3)} ${f(y1)}Q${f(mx)} ${f(y1 + lh * .14)} ${f(x0 + lh * .3)} ${f(y1)}Z`;
      ledge += `<path d="${d}" fill="url(#${id}mold)" stroke="${P.outline}" stroke-width="${f(4 * th)}" stroke-linejoin="round"/>` +
        `<path d="M${f(x0 + 10)} ${f(y0 + 7 * th)}Q${f(mx)} ${f(y0 - lh * .18 + 7 * th)} ${f(x1 - 10)} ${f(y0 + 7 * th)}" fill="none" stroke="${P.gold}" stroke-width="${f(2.5 * th)}"/>` +
        `<path d="M${f(x0 + lh * .35)} ${f(y1 - 7 * th)}Q${f(mx)} ${f(y1 + lh * .14 - 7 * th)} ${f(x1 - lh * .35)} ${f(y1 - 7 * th)}" fill="none" stroke="${P.gold}" stroke-opacity=".6" stroke-width="${f(1.5 * th)}"/>`;
      if (o.nameplate) {
        const fs = Math.min(lh * .42, (x1 - x0) / Math.max(6, o.nameplate.length) * 1.3);
        ledge += `<text x="${f(mx)}" y="${f(y0 + lh * .62)}" text-anchor="middle" style="font-family:var(--f-title, Cinzel, Georgia, serif)" font-weight="700" font-size="${f(fs)}" fill="${P.cream}" stroke="${P.outline}" stroke-width="${f(fs * .14)}" paint-order="stroke" letter-spacing="${f(fs * .08)}">${esc(o.nameplate)}</text>`;
      }
      [[x0 + lx * .8, 1], [x1 - lx * .8, -1]].forEach(([tx, dir]) => {
        const ty = y0 - 2;
        ledge += place(tx - dir * 30 * k0, ty + 8, -dir * 75, leaf(48 * k0 * th, tones()[1]), null);
        ledge += place(tx + dir * 10 * k0, ty + 6, dir * 20, leaf(44 * k0 * th, tones()[3]), ctx.anim > 0 ? { cls: 'cp-sway', dur: 4.4, del: -R() * 4, k: .8 } : null);
        ledge += place(tx, ty, dir * 8, clover(26 * k0 * th, { leaves: 4, rand: R, stemLen: 1.4, bend: dir * .3 }), ctx.anim > 0 ? { cls: 'cp-sway', dur: 5.1, del: -R() * 4, k: 1 } : null);
        ledge += place(tx + dir * 34 * k0, ty + 4, dir * 30, clover(18 * k0 * th, { leaves: 3, rand: R, stemLen: 1.2 }), null);
        ledge += place(tx - dir * 12 * k0, ty - 34 * k0, 0, blossom(12 * k0 * th, R), null);
        if (o.sparkles) ledge += place(tx + dir * 46 * k0, ty - 40 * k0, 0, sparkle(8 * k0, ctx.glow), ctx.anim > 0 ? { cls: 'cp-twinkle', dur: 3, del: -R() * 3, k: 1 } : null);
      });
    }

    const style = `--sway:${f(3.2 * o.anim)}deg`;
    return `<svg xmlns="http://www.w3.org/2000/svg" class="cp-frame-svg" width="${o.W}" height="${o.H}" viewBox="0 0 ${o.W} ${o.H}" style="${style}" overflow="visible">${defs}${s}${back}${cBack}${trim}${front}${cFront}${ledge}</svg>`;
  };

  function esc(t) { return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  B.esc = esc;

  B.plaque = function (w, h, opt) {
    opt = Object.assign({ sprigs: true, seed: 9, anim: 1, fill: null }, opt);
    const R = rng(opt.seed); pickR = rng(opt.seed * 7 + 5);
    const pad = opt.sprigs ? h * 1.1 : 6;
    const W = w + pad * 2, H = h + pad * 1.2;
    const x = pad, y = (H - h) / 2, n = h * .42;
    const id = 'pq' + (++uid);
    const d = `M${f(x + n)} ${f(y)}H${f(x + w - n)}L${f(x + w)} ${f(y + h / 2)}L${f(x + w - n)} ${f(y + h)}H${f(x + n)}L${f(x)} ${f(y + h / 2)}Z`;
    const i = 6, ni = n - 2;
    const d2 = `M${f(x + n + 1)} ${f(y + i)}H${f(x + w - n - 1)}L${f(x + w - i - 1)} ${f(y + h / 2)}L${f(x + w - n - 1)} ${f(y + h - i)}H${f(x + n + 1)}L${f(x + i + 1)} ${f(y + h / 2)}Z`;
    let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(P.forest, P.pine, .2)}"/><stop offset="1" stop-color="${mix(P.pine, P.outline, .4)}"/></linearGradient><radialGradient id="${id}g"><stop offset="0" stop-color="${P.gold}" stop-opacity=".55"/><stop offset="1" stop-color="${P.gold}" stop-opacity="0"/></radialGradient></defs>`;
    if (opt.sprigs) {
      [[x + 4, -1], [x + w - 4, 1]].forEach(([sx, dir]) => {
        const cy = y + h / 2, L = h * .95;
        s += place(sx, cy, dir * 62, leaf(L, tones()[1]), null) + place(sx, cy, dir * 118, leaf(L * .9, tones()[3]), null);
        s += place(sx + dir * h * .05, cy, dir * 90, curl(h * .5, dir), null);
        s += place(sx + dir * h * .38, cy - h * .05, dir * 80, clover(h * .3, { leaves: 4, rand: R, stemLen: .9, bend: 0 }), opt.anim > 0 ? { cls: 'cp-sway', dur: 4 + R() * 2, del: -R() * 4, k: .8 } : null);
        s += place(sx + dir * h * .12, cy - h * .42, 0, blossom(h * .14, R), null);
      });
    }
    s += `<path d="${d}" fill="${opt.fill || `url(#${id})`}" stroke="${P.outline}" stroke-width="4" stroke-linejoin="round"/>` +
      `<path d="${d2}" fill="none" stroke="${P.gold}" stroke-width="2.2" stroke-linejoin="round"/>`;
    [[x + n * .55, y + h / 2], [x + w - n * .55, y + h / 2]].forEach(([cx, cy]) => {
      s += `<path d="M${f(cx)} ${f(cy - 7)}L${f(cx + 7)} ${f(cy)}L${f(cx)} ${f(cy + 7)}L${f(cx - 7)} ${f(cy)}Z" fill="${P.gold}" stroke="${P.outline}" stroke-width="1.6"/>`;
    });
    return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${f(W)}" height="${f(H)}" viewBox="0 0 ${f(W)} ${f(H)}" overflow="visible" style="--sway:${f(3 * opt.anim)}deg">${s}</svg>`, W, H, pad, x, y };
  };

  B.emblem = function (size, opt) {
    opt = opt || {};
    const R = rng(11), id = 'em' + (++uid); pickR = rng(13);
    let s = `<defs><radialGradient id="${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="${mix(P.forest, P.emerald, .3)}"/><stop offset="1" stop-color="${P.pine}"/></radialGradient><radialGradient id="${id}g"><stop offset="0" stop-color="${P.gold}" stop-opacity=".6"/><stop offset="1" stop-color="${P.gold}" stop-opacity="0"/></radialGradient></defs>`;
    s += `<circle r="118" fill="url(#${id}g)" opacity=".7"/>`;
    for (let i = 0; i < 7; i++) {
      const a = (100 + i * 15) * Math.PI / 180, x = Math.cos(a) * 100, y = Math.sin(a) * 100;
      const rot = rotOf(-Math.sin(a), Math.cos(a));
      s += place(x, y, rot - 25, leaf(32 - i * 1.6, tones()[i % 2 ? 0 : 2]), null);
      s += place(-x, y, -rot + 25, leaf(32 - i * 1.6, tones()[i % 2 ? 2 : 0]), null);
    }
    s += `<circle r="90" fill="url(#${id})" stroke="${P.outline}" stroke-width="6"/>` +
      `<circle r="82" fill="none" stroke="${P.gold}" stroke-width="5"/>` +
      `<circle r="74" fill="none" stroke="${P.gold}" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="3 8" stroke-linecap="round"/>`;
    s += `<g transform="translate(0 4)">${clover(46, { leaves: 4, lucky: true, rand: R, stemLen: .85, bend: .35 })}</g>`;
    s += place(-46, -50, 0, sparkle(11, id + 'g'), opt.anim ? { cls: 'cp-twinkle', dur: 3, del: 0, k: 1 } : null) +
      place(52, -38, 0, sparkle(7, id + 'g'), opt.anim ? { cls: 'cp-twinkle', dur: 2.6, del: -1.2, k: 1 } : null);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-125 -125 250 250" style="--sway:3deg">${s}</svg>`;
  };

  B.icon = function (type, size) {
    const R = rng(type.length * 7 + 3), id = 'ic' + (++uid); pickR = rng(type.length * 7 + 9);
    let s = `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${P.gold}" stop-opacity=".6"/><stop offset="1" stop-color="${P.gold}" stop-opacity="0"/></radialGradient></defs>`;
    switch (type) {
      case 'follow':
        s += `<path d="M0 40Q2 15 0 -5" fill="none" stroke="${P.outline}" stroke-width="9" stroke-linecap="round"/><path d="M0 40Q2 15 0 -5" fill="none" stroke="${P.forest}" stroke-width="5" stroke-linecap="round"/>` +
          place(0, 8, -58, leaf(38, tones()[2]), null) + place(0, 2, 62, leaf(34, tones()[0]), null) +
          place(0, -8, 0, clover(18, { leaves: 3, stem: false, rand: R }), null) +
          `<ellipse cx="0" cy="44" rx="30" ry="8" fill="${mix(P.pine, P.forest, .4)}" stroke="${P.outline}" stroke-width="3"/>`;
        break;
      case 'subscribe':
        s += `<circle r="52" fill="url(#${id})"/>` + place(0, 6, -10, clover(34, { leaves: 4, lucky: true, rand: R, stemLen: .9 }), null) + place(34, -34, 0, sparkle(10), null);
        break;
      case 'gift':
        s += place(-16, 10, -25, clover(20, { leaves: 4, rand: R, stemLen: 1.5, bend: .3 }), null) + place(16, 10, 25, clover(20, { leaves: 4, rand: R, stemLen: 1.5, bend: -.3 }), null) + place(0, 2, 0, clover(23, { leaves: 4, lucky: true, rand: R, stemLen: 1.7, bend: 0 }), null) +
          `<g transform="translate(0 34)"><path d="M-24 -10Q-30 -24 -14 -20Q-4 -16 0 0Q4 -16 14 -20Q30 -24 24 -10Q16 0 0 0Q-16 0 -24 -10Z" fill="${P.gold}" stroke="${P.outline}" stroke-width="3"/><path d="M0 0L-12 22M0 0L12 22" stroke="${P.outline}" stroke-width="8" stroke-linecap="round"/><path d="M0 0L-12 22M0 0L12 22" stroke="${P.gold}" stroke-width="4" stroke-linecap="round"/><circle r="6" fill="${P.gold}" stroke="${P.outline}" stroke-width="3"/></g>`;
        break;
      case 'donation':
        s += `<circle r="54" fill="url(#${id})"/><circle r="38" fill="${P.gold}" stroke="${P.outline}" stroke-width="5"/><circle r="30" fill="none" stroke="${mix(P.gold, P.outline, .35)}" stroke-width="2.5"/>` +
          `<path d="M-26 -18A34 34 0 0 1 -6 -33" fill="none" stroke="${P.cream}" stroke-width="4" stroke-linecap="round"/>` +
          `<g opacity=".9">${clover(14, { leaves: 4, stem: false, tone: 1, rand: R })}</g>` + place(30, -30, 0, sparkle(9), null);
        break;
      case 'raid':
        [[-26, 16, -20, 16], [26, 16, 20, 16], [-12, -8, -8, 19], [14, -10, 12, 18], [0, 20, 0, 22]].forEach(([x, y, r, sz], i) => { s += place(x, y, r, clover(sz, { leaves: i === 4 ? 4 : (i % 2 ? 3 : 4), lucky: i === 4, rand: R, stemLen: .8 }), null); });
        s += place(-36, -30, 0, sparkle(8), null) + place(38, -28, 0, sparkle(6), null);
        break;
      case 'cheer':
        s += `<circle r="52" fill="url(#${id})"/><path d="M0 -36L28 -10L0 38L-28 -10Z" fill="${P.mint}" stroke="${P.outline}" stroke-width="4" stroke-linejoin="round"/><path d="M0 -36L10 -10L0 38L-10 -10Z" fill="${P.lime}" stroke="${P.outline}" stroke-width="2"/><path d="M-28 -10H28" stroke="${P.outline}" stroke-width="3"/><path d="M-14 -24L-6 -14" stroke="${P.cream}" stroke-width="4" stroke-linecap="round"/>` + place(30, -30, 0, sparkle(11), null) + place(-32, 22, 0, sparkle(7), null);
        break;
      case 'membership':
        for (let i = 0; i < 9; i++) { const a = -150 + i * 15; const rr = a * Math.PI / 180; s += place(Math.cos(rr) * 34, Math.sin(rr) * 34 + 22, a + 90 - 90 + 0, leaf(24, tones()[i % 2 ? 0 : 2]), null); }
        s += `<path d="M-34 18L-30 -16L-14 2L0 -26L14 2L30 -16L34 18Z" fill="${P.gold}" stroke="${P.outline}" stroke-width="4" stroke-linejoin="round"/><circle cy="-26" r="5" fill="${P.cream}" stroke="${P.outline}" stroke-width="2"/>` + place(0, 6, 0, clover(9, { leaves: 4, stem: false, rand: R }), null);
        break;
      case 'redemption':
        s += `<circle r="54" fill="url(#${id})"/><circle r="36" fill="${P.mint}" stroke="${P.outline}" stroke-width="5"/>` +
          `<circle r="28" fill="none" stroke="${P.emerald}" stroke-width="7" stroke-dasharray="30 14" stroke-linecap="round" transform="rotate(-20)"/>` +
          `<path d="M-22 -16A30 30 0 0 1 -4 -29" fill="none" stroke="${P.cream}" stroke-width="4" stroke-linecap="round"/>` +
          place(0, 2, 0, clover(13, { leaves: 4, stem: false, lucky: true, rand: R }), null) + place(32, -32, 0, sparkle(10), null) + place(-34, 26, 0, sparkle(6), null);
        break;
      case 'hypetrain':
        s += `<circle r="54" fill="url(#${id})"/>` +
          `<path d="M0 46Q-4 22 0 4" fill="none" stroke="${P.outline}" stroke-width="9" stroke-linecap="round"/><path d="M0 46Q-4 22 0 4" fill="none" stroke="${P.forest}" stroke-width="5" stroke-linecap="round"/>` +
          place(0, 26, -60, leaf(26, tones()[2]), null) + place(0, 22, 60, leaf(24, tones()[0]), null) +
          place(0, -6, 0, clover(26, { leaves: 4, lucky: true, stem: false, rand: R }), null) +
          `<path d="M-30 -30L-38 -46M0 -40V-56M30 -30L38 -46" stroke="${P.outline}" stroke-width="8" stroke-linecap="round"/><path d="M-30 -30L-38 -46M0 -40V-56M30 -30L38 -46" stroke="${P.gold}" stroke-width="4" stroke-linecap="round"/>` +
          place(40, 6, 0, sparkle(8), null) + place(-42, 4, 0, sparkle(7), null);
        break;
      default:
        s += clover(30, { leaves: 4, rand: R });
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-60 -60 120 120" overflow="visible">${s}</svg>`;
  };

  B.mini = function (size, leaves) {
    pickR = rng(5 + (leaves || 4));
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-30 -30 60 60">${clover(20, { leaves: leaves || 4, stem: false, rand: rng(4) })}</svg>`;
  };

  B.particle = function (size, seed) {
    const R = rng(seed || 1); pickR = rng((seed || 1) * 7 + 1);
    const four = R() < .7;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-40 -40 80 80">${clover(26, { leaves: four ? 4 : 3, lucky: four && R() < .3, stem: R() < .6, stemLen: .9, rand: R, tone: R() < .5 ? 2 : undefined })}</svg>`;
  };

  const SOCIAL = {
    twitch: ['#9146FF', '<path d="M-15 -17H17V4L8 13H0L-7 20V13H-15Z" fill="#FFF4D8"/><path d="M0 -9V1M9 -9V1" stroke="#9146FF" stroke-width="4.5" stroke-linecap="round"/>'],
    youtube: ['#E5383B', '<rect x="-20" y="-14" width="40" height="28" rx="8" fill="#FFF4D8"/><path d="M-6 -8L10 0L-6 8Z" fill="#E5383B"/>'],
    tiktok: ['#17191c', '<g transform="translate(-2.2 -1.32)"><path d="M3 -18V8A8.5 8.5 0 1 1 -6 -.6M3 -17C4 -10 9 -6 15 -6" fill="none" stroke="#25F4EE" stroke-width="7" stroke-linecap="butt"/></g><g transform="translate(2.2 1.32)"><path d="M3 -18V8A8.5 8.5 0 1 1 -6 -.6M3 -17C4 -10 9 -6 15 -6" fill="none" stroke="#FE2C55" stroke-width="7" stroke-linecap="butt"/></g><g transform="translate(0 0)"><path d="M3 -18V8A8.5 8.5 0 1 1 -6 -.6M3 -17C4 -10 9 -6 15 -6" fill="none" stroke="#FFF4D8" stroke-width="7" stroke-linecap="butt"/></g>'],
    instagram: ['#D9417A', '<rect x="-17" y="-17" width="34" height="34" rx="10" fill="none" stroke="#FFF4D8" stroke-width="5"/><circle r="7.5" fill="none" stroke="#FFF4D8" stroke-width="5"/><circle cx="9.5" cy="-9.5" r="2.8" fill="#FFF4D8"/>'],
    discord: ['#5865F2', '<path d="M-20 10C-20 -2 -17 -10 -13 -13Q-9 -15 -5 -15L-3 -12H3L5 -15Q9 -15 13 -13C17 -10 20 -2 20 10Q15 15 9 15L6 10.5H-6L-9 15Q-15 15 -20 10Z" fill="#FFF4D8"/><ellipse cx="-7.5" cy="1.5" rx="3.6" ry="4.4" fill="#5865F2"/><ellipse cx="7.5" cy="1.5" rx="3.6" ry="4.4" fill="#5865F2"/>'],
    x: ['#17191c', '<path d="M-13 -15L13 15" stroke="#FFF4D8" stroke-width="9"/><path d="M-13 -15L13 15" stroke="#17191c" stroke-width="3"/><path d="M14 -16L2 -2M-3 4L-14 16" stroke="#FFF4D8" stroke-width="4"/>'],
    kick: ['#53FC18', '<path d="M-15 -17H-5V-7H-1V-12H4V-17H15V-7H10V-3H6V3H10V7H15V17H4V12H-1V7H-5V17H-15Z" fill="#102C20"/>']
  };
  SOCIAL.twitter = SOCIAL.x;
  B.badge = function (letter, size) {
    const so = SOCIAL[String(letter || '').toLowerCase().replace(/[^a-z0-9]/g, '')];
    if (so) return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-45 -45 90 90"><circle r="42" fill="${P.outline}"/><circle r="37.5" fill="${P.gold}"/><circle r="33" fill="${so[0]}" stroke="${P.outline}" stroke-width="2.5"/><g transform="scale(1.08)">${so[1]}</g></svg>`;
    pickR = rng(String(letter).charCodeAt(0) || 1);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-50 -50 100 100">` +
      place(-30, 30, -135, leaf(30, tones()[1]), null) + place(30, 30, 135, leaf(30, tones()[3]), null) +
      `<circle r="38" fill="${P.pine}" stroke="${P.outline}" stroke-width="5"/><circle r="32" fill="none" stroke="${P.gold}" stroke-width="3"/>` +
      `<text y="13" text-anchor="middle" style="font-family:var(--f-display, Fredoka, 'Trebuchet MS', sans-serif)" font-weight="700" font-size="38" fill="${P.cream}">${esc((letter || '?').slice(0, 1).toUpperCase())}</text>` +
      place(26, -28, 30, clover(9, { leaves: 4, stem: false, rand: rng(2) }), null) + `</svg>`;
  };

  window.Botanical = B;
  if (typeof module !== 'undefined') module.exports = B;
})();

;
const ACCS=(()=>{const B=window.Botanical,P0=B.P,o=P0.outline,O='#102C20',f1=(v)=>(Math.round(v*10)/10).toFixed(1),sw=(s,k)=>f1(Math.max(1.2,s*k));let uid=0;
const mix=(h,g,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.substr(i,2),16)*(1-k)+parseInt(g.substr(i,2),16)*k).toString(16).padStart(2,'0')).join(''),dk=(h,k=.26)=>mix(h,'#2B1446',k);
const GOLD=['#F9CC4F','#DB9A2B'],CREAM=['#FFF6DF','#E8D5AB'],FELT=['#7A60AC','#553F80'],STRAW=['#FADF9C','#E0B25C'],RED=['#F0604F','#C23B40'],LEAF=['#22B473','#1A7A4C'],LIME=['#A6DE6B','#74B84A'],TAN=['#F6DFB4','#DDB982'];
let W=.08;
const pt=(d,[a,b],x=0,s='',w=1)=>{const id='a'+(++uid);return '<clipPath id="'+id+'"><path d="'+d+'"/></clipPath><path d="'+d+'" fill="'+a+'"/><path clip-path="url(#'+id+')" d="M'+x+' -3Q'+(x+.09)+' -.3 '+x+' 3H3V-3Z" fill="'+b+'"/><path d="'+d+'" fill="none" stroke="'+O+'" stroke-width="'+(W*w).toFixed(3)+'" stroke-linejoin="round"/>'+(s?shine(s):'')};
const shine=(d,w=.06)=>'<path d="'+d+'" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="'+w+'" stroke-linecap="round"/>',ln=(d,w=.05,c=O,e='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+e+'/>';
const ci=(x,y,r)=>'M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0Z',at=(x,y,t,k,z)=>'<g transform="translate('+x+' '+y+') rotate('+t+') scale('+k+')">'+z+'</g>',dot=(x,y,r,c=O)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const HT='M0 .85C-1.25 -.05 -.75 -1.05 0 -.45C.75 -1.05 1.25 -.05 0 .85Z',ST=(()=>{let d='';for(let i=0;i<10;i++){const t=-Math.PI/2+i*Math.PI/5,q=i%2?.45:1;d+=(i?'L':'M')+(Math.cos(t)*q).toFixed(3)+' '+(Math.sin(t)*q).toFixed(3)}return d+'Z'})();
const bloom=(n,col,ctr=GOLD,w=1)=>{let g='';for(let i=0;i<n;i++)g+='<g transform="rotate('+(i*360/n)+')">'+pt(n>5?'M0 0C-.52 -.3 -.46 -1.02 0 -1C.46 -1.02 .52 -.3 0 0Z':'M0 0C-.62 -.3 -.5 -1.06 0 -.96C.5 -1.06 .62 -.3 0 0Z',col,0,'',w)+'</g>';return g+pt(ci(0,0,.3),ctr,.05,'',w)};
const sprig=(t)=>'<g transform="rotate('+t+')">'+pt('M0 0C-.42 -.4 -.34 -1.1 0 -1.5C.34 -1.1 .42 -.4 0 0Z',LEAF,0,'',3)+'</g>';
const clo=(w)=>[45,135,225,315].map(q=>'<g transform="rotate('+q+')">'+pt('M0 0C-.18 -.22 -.6 -.4 -.53 -.74C-.46 -1.03 -.1 -1.07 0 -.84C.1 -1.07 .46 -1.03 .53 -.74C.6 -.4 .18 -.22 0 0Z',['#C4F542','#93D02A'],0,'',w)+'</g>').join('');
const brim=(h,c)=>pt('M'+(-h)+' .03Q'+(-h-.02)+' -.13 '+(-h*.62)+' -.13L'+h*.62+' -.13Q'+(h+.02)+' -.13 '+h+' .03Q'+h*.55+' .2 0 .2Q'+(-h*.55)+' .2 '+(-h)+' .03Z',c,.04,'M'+(-h*.8)+' .02Q'+(-h*.6)+' .09 '+(-h*.36)+' .11');
const band=(a,b,y,c)=>pt('M'+(-a)+' '+(y-.2)+'Q0 '+(y-.1)+' '+a+' '+(y-.2)+'L'+b+' '+y+'Q0 '+(y+.1)+' '+(-b)+' '+y+'Z',[c,dk(c)],.02,'',.8);
const SH={
 hat:c=>brim(.6,FELT)+pt('M-.33 .02L-.4 -.66Q0 -.77 .4 -.66L.33 .02Q0 .11 -.33 .02Z',FELT,.04,'M-.26 -.56L-.24 -.34')+band(.35,.33,.02,c)+at(.2,-.1,12,.17,clo(4)),
 witchhat:c=>brim(.7,FELT)+pt('M-.37 .02Q-.24 -.5 -.08 -.84Q.06 -1.16 .46 -1.02Q.22 -.86 .22 -.55Q.25 -.22 .37 .02Q0 .11 -.37 .02Z',FELT,.06,'M-.17 -.46Q-.1 -.68 0 -.82')+band(.33,.37,.02,c)+at(.02,-.42,8,.13,pt(ST,GOLD,0,'',4)),
 sunhat:c=>brim(.8,STRAW)+ln('M-.62 .02Q0 .2 .62 .02',.035,'#B98A3C','stroke-dasharray=".07 .07"')+pt('M-.39 .02Q-.44 -.5 0 -.52Q.44 -.5 .39 .02Q0 .11 -.39 .02Z',STRAW,.04,'M-.25 -.32Q-.2 -.41 -.1 -.43')+band(.4,.39,.02,c)+at(.25,-.08,0,.17,bloom(5,CREAM,GOLD,3)),
 beanie:c=>pt(ci(0,-.62,.16),CREAM,.03,'')+pt('M-.47 0C-.56 -.66 .56 -.66 .47 0Q0 .1 -.47 0Z',[c,dk(c)],.03,'M-.3 -.24Q-.24 -.36 -.13 -.41')+ln('M-.2 -.1Q-.22 -.3 -.12 -.44M.22 -.1Q.24 -.3 .14 -.44',.04,dk(c,.45))+pt('M-.54 -.07Q0 .06 .54 -.07L.51 .16Q0 .29 -.51 .16Z',CREAM,.03,'')+ln('M-.3 .03V.16M-.1 .07V.2M.12 .07V.2M.32 .03V.16',.035,'#B79B66'),
 crown:c=>pt('M-.42 .1L-.52 -.44L-.23 -.17L0 -.6L.23 -.17L.52 -.44L.42 .1Q0 .21 -.42 .1Z',GOLD,.02,'M-.38 -.12L-.35 .02')+[[-.52,-.46],[0,-.62],[.52,-.46]].map(([x,y])=>pt(ci(x,y,.085),CREAM,x+.02,'',.75)).join('')+at(0,-.05,0,.12,pt(HT,[c,dk(c)],0,'',5)),
 halo:()=>ln('M-.52 0A.52 .16 0 1 0 .52 0A.52 .16 0 1 0 -.52 0Z',.26)+ln('M-.52 0A.52 .16 0 1 0 .52 0A.52 .16 0 1 0 -.52 0Z',.13,GOLD[1])+ln('M-.52 0A.52 .16 0 0 1 .52 0',.13,GOLD[0])+shine('M-.36 -.12Q-.22 -.17 -.06 -.17',.05),
 headphones:c=>{const d='M-1.02 -.02C-1.18 -1.56 1.18 -1.56 1.02 -.02';return ln(d,.25)+ln(d,.12,CREAM[0])+ln('M-.93 -.5C-.7 -1.18 .7 -1.18 .93 -.5',.035,CREAM[1])+[-1,1].map(k=>pt('M'+k*.8+' -.2Q'+k*.8+' -.28 '+k*.92+' -.28V.28Q'+k*.8+' .28 '+k*.8+' .2Z',CREAM,k*.86,'',.9)+pt('M'+k*.92+' -.31H'+k*1.06+'Q'+k*1.24+' -.31 '+k*1.24+' -.12V.12Q'+k*1.24+' .31 '+k*1.06+' .31H'+k*.92+'Z',[c,dk(c)],k*1.08,k<0?'M-1.15 -.14V-.02':'')).join('')},
 sunglasses:c=>{const L=k=>'M'+k*.09+' -.2H'+k*.7+'Q'+k*.8+' -.19 '+k*.77+' -.05Q'+k*.7+' .24 '+k*.42+' .24Q'+k*.14+' .24 '+k*.09+' -.2Z';return ln('M-.1 -.15Q0 -.2 .1 -.15',.2)+[-1,1].map(k=>ln(L(k),.23)).join('')+ln('M-.1 -.15Q0 -.2 .1 -.15',.08,c)+ln('M-.74 -.2H.74',.13,c)+[-1,1].map(k=>'<path d="'+L(k)+'" fill="#11181D"/>'+pt(L(k),['#1E2A31','#0C1216'],k*.44,'',0)+ln(L(k),.075,k<0?c:dk(c))+shine('M'+(k*.44-.19)+' .08L'+(k*.44-.02)+' -.09',.085)+shine('M'+(k*.44-.02)+' .1L'+(k*.44+.07)+' .01',.05)).join('')},
 bow:c=>[-1,1].map(k=>pt('M0 .04Q'+k*.1+' .3 '+k*.3+' .44L'+k*.33+' .26L'+k*.17+' .0Z',[dk(c,.12),dk(c,.34)],k*.2,'',.9)).join('')+[-1,1].map(k=>pt('M0 0C'+k*.16+' -.3 '+k*.52+' -.34 '+k*.52+' -.04C'+k*.52+' .24 '+k*.18+' .2 0 0Z',[c,dk(c)],k*.27,k<0?'M-.4 -.12Q-.36 -.19 -.27 -.19':'')).join('')+pt(ci(0,0,.12),[c,dk(c)],.02,''),
 butterfly:c=>{const l=mix(c,'#FFFFFF',.45);return '<g>'+[-1,1].map(k=>'<g class="wing">'+pt('M0 .02C'+k*.16+' .04 '+k*.44+' .1 '+k*.38+' .32C'+k*.3+' .5 '+k*.06+' .32 0 .08Z',[l,mix(l,c,.7)],k*.2,'',.9)+pt('M0 .04C'+k*.06+' -.36 '+k*.58+' -.52 '+k*.58+' -.18C'+k*.57+' .04 '+k*.24+' .1 0 .04Z',[c,dk(c)],k*.32,k<0?'M-.44 -.26Q-.4 -.32 -.32 -.31':'')+dot(k*.38,-.16,.065,l)+'</g>').join('')+ln('M0 -.2Q-.04 -.4 -.17 -.44M0 -.2Q.04 -.4 .17 -.44',.045)+dot(-.17,-.44,.035)+dot(.17,-.44,.035)+ln('M0 -.16V.26',.12)+'</g>'},
 bee:()=>ln('M-.44 .34Q-.72 .62 -.52 .72T-.6 .98',.05,'#FFF4D8','stroke-dasharray=".01 .13"')+'<g><g class="wing">'+pt('M-.02 -.18C-.34 -.3 -.4 -.72 -.16 -.72C.02 -.7 .06 -.4 -.02 -.18Z',['#F4FCFF','#CDEAF5'],-.12,'',.8)+'</g><g class="wing">'+pt('M.06 -.18C.02 -.44 .16 -.72 .32 -.66C.5 -.56 .32 -.28 .06 -.18Z',['#F4FCFF','#CDEAF5'],.22,'',.8)+'</g></g>'+pt('M-.42 .02C-.42 -.28 .4 -.3 .46 .02C.4 .34 -.42 .32 -.42 .02Z',['#FFD84F','#EFA92E'],.06,'M-.29 -.07Q-.24 -.14 -.16 -.15')+ln('M-.04 -.19Q-.1 .02 -.04 .23M.2 -.18Q.15 .02 .2 .22',.1)+dot(-.27,.03,.045)+ln('M-.3 -.14Q-.4 -.28 -.5 -.28',.04),
 ladybug:()=>pt('M-.2 -.2Q-.16 -.42 0 -.42T.2 -.2Z',['#2B3B34','#1A2822'],.02,'')+pt(ci(0,0,.3),RED,0,'M-.19 -.08Q-.16 -.18 -.07 -.2')+ln('M0 -.29V.29',.05)+dot(-.14,.05,.055)+dot(.15,-.07,.055)+dot(.13,.13,.05)+dot(-.08,.2,.04),
 snail:c=>pt('M-.52 0Q-.6 -.12 -.42 -.13L.2 -.16Q.33 -.22 .35 -.44Q.38 -.6 .52 -.58Q.68 -.54 .64 -.32Q.58 0 .36 0Z',TAN,.46,'')+ln('M.45 -.57L.4 -.8M.57 -.56L.63 -.77',.055)+dot(.4,-.82,.055)+dot(.63,-.79,.055)+pt(ci(-.08,-.4,.34),[c,dk(c)],-.04,'M-.3 -.45Q-.27 -.58 -.16 -.62')+ln('M-.08 -.4m-.18 .02a.18 .18 0 1 1 .19 .17a.1 .1 0 1 1 .05 -.17',.055,mix(c,'#FFFFFF',.55))+ln('M.52 -.36Q.56 -.32 .6 -.36',.035)+dot(.5,-.42,.03),
 frog:c=>pt('M-.62 0Q-.62 -.12 -.42 -.12H.42Q.62 -.12 .62 0Z',LIME,.04,'',.9)+pt('M-.5 -.04Q-.62 -.56 0 -.58Q.62 -.56 .5 -.04Q0 .04 -.5 -.04Z',LIME,.04,'M-.41 -.3Q-.37 -.4 -.28 -.45')+[-1,1].map(k=>pt(ci(k*.27,-.6,.17),LIME,k*.27+.02,'',.9)+dot(k*.27,-.6,.085)+dot(k*.27-.03,-.63,.03,'#fff')+'<ellipse cx="'+k*.35+'" cy="-.25" rx=".09" ry=".055" fill="'+c+'"/>').join('')+ln('M-.15 -.32Q0 -.2 .15 -.32',.05),
 mushroom:()=>pt('M-.17 0Q-.13 -.2 -.15 -.42H.15Q.13 -.2 .17 0Q0 .06 -.17 0Z',CREAM,.02,'')+pt('M-.52 -.36Q-.5 -.92 0 -.92T.52 -.36Q0 -.24 -.52 -.36Z',RED,.03,'M-.39 -.56Q-.34 -.7 -.22 -.77')+'<ellipse cx="-.16" cy="-.52" rx=".1" ry=".085" fill="#FFF6DF"/><ellipse cx=".17" cy="-.68" rx=".1" ry=".09" fill="#FFF6DF"/><ellipse cx=".31" cy="-.44" rx=".07" ry=".055" fill="#FFF6DF"/>',
 teacup:c=>pt('M-.6 -.06Q-.6 -.15 0 -.15T.6 -.06Q.4 .06 0 .06T-.6 -.06Z',CREAM,.04,'',.9)+ln('M.36 -.5Q.64 -.52 .58 -.33Q.52 -.2 .3 -.22',.2)+ln('M.36 -.5Q.64 -.52 .58 -.33Q.52 -.2 .3 -.22',.07,CREAM[1])+pt('M-.43 -.6H.43Q.42 -.1 0 -.1T-.43 -.6Z',CREAM,.04,'M-.32 -.46Q-.3 -.34 -.25 -.28')+at(.02,-.34,0,.12,pt(HT,[c,dk(c)],0,'',5))+pt('M-.43 -.6Q-.42 -.69 0 -.69T.43 -.6Q.42 -.51 0 -.51T-.43 -.6Z',['#C98A4B','#9C6430'],.04,'',.9)+'<g class="cp-acc-steam">'+shine('M-.12 -.8Q-.2 -.9 -.12 -1T-.12 -1.18M.12 -.8Q.04 -.9 .12 -1T.12 -1.18',.05)+'</g>',
 strawberry:()=>at(0,0,10,1,pt('M0 .02C-.38 -.1 -.52 -.5 -.32 -.66Q0 -.8 .32 -.66C.52 -.5 .38 -.1 0 .02Z',RED,.02,'M-.3 -.45Q-.3 -.54 -.23 -.59')+[[-.12,-.46],[.12,-.5],[.24,-.38],[0,-.3],[-.18,-.26],[.13,-.18]].map(([x,y])=>'<ellipse cx="'+x+'" cy="'+y+'" rx=".025" ry=".04" fill="#FFE9A8"/>').join('')+[-64,-22,22,64].map(t=>'<g transform="translate(0 -.68) rotate('+t+')">'+pt('M0 .06C-.11 -.02 -.1 -.18 0 -.27C.1 -.18 .11 -.02 0 .06Z',LEAF,0,'',.7)+'</g>').join('')),
 flowers:(c,n)=>(n===4?[[0,-.84,.35,0],[-.88,.02,.29,20],[.88,.02,.29,-20]]:[[0,-1,.33,0],[-.68,-.38,.29,20],[.68,-.38,.29,-20]]).map(([x,y,z,t],i)=>at(x,y,t,z,sprig(-62)+sprig(62)+bloom(5,i?CREAM:[c,dk(c)],GOLD,2.5))).join(''),
 daisy:()=>[[-.1,-.18,.27,0],[.17,-.4,.27,25],[-.07,-.64,.27,50]].map(([x,y,z,t])=>at(x,y,t,z,bloom(6,['#FFFFFF','#D5E2EA'],GOLD,2.4))).join(''),
 caterpillar:c=>[[-1.02,-.3],[-1.07,-.5],[-1.02,-.7],[-.89,-.87]].map(([x,y],i)=>pt(ci(x,y,.135),i%2?['#D6F5A6','#A6DE6B']:LIME,x+.02,'',.85)).join('')+ln('M-.74 -1.16Q-.8 -1.32 -.9 -1.33M-.6 -1.18Q-.58 -1.34 -.48 -1.38',.045)+dot(-.9,-1.33,.04)+dot(-.48,-1.38,.04)+pt(ci(-.67,-1,.2),[c,dk(c)],-.64,'M-.8 -1.03Q-.78 -1.11 -.71 -1.13')+dot(-.68,-1,.03)+dot(-.56,-.99,.03)+ln('M-.67 -.92Q-.62 -.88 -.57 -.92',.035)};
const leafTop=(n,st)=>n===5&&st>1?[0,-1.16,6,.8]:st===1?[0,-.55,6,.95]:n===4?[.63,-.72,30,.92]:[0,-.95,8,.95];
const AT={halo:(n)=>['head',0,n===4?-1.22:-1.28,0,1],headphones:()=>['head',0,0,0,1],sunglasses:(n,st)=>n===5&&st>1?['head',0,-1.03,0,.66]:st===1?['head',0,-.5,0,.7]:n===4?['head',0,-.55,0,1]:['head',0,-.66,0,.74],flowers:()=>['head',0,0,0,1],daisy:()=>['stem',0,0,0,1],bow:()=>['stem',.05,-.55,-4,1],
 butterfly:(n,st)=>st===1?['head',.5,-.5,16,.8]:n===4?['head',.86,-.92,22,.88]:['head',.34,-1.02,18,.85],bee:(n)=>['side',1.28,n===4?-1.05:-.95,-8,.8],ladybug:(n,st)=>st===1?['head',-.4,-.3,-30,.7]:n===4?['head',-.52,-.6,-38,.9]:['head',.02,-.66,20,.82],caterpillar:(n,st)=>n===4?['head',0,0,0,1]:['head',.42,.02,8,.82],
 snail:()=>['ground',1.15,0,0,.92],frog:()=>['ground',1.1,0,0,.86],mushroom:()=>['ground',.95,0,5,.82],teacup:()=>['ground',1.12,-.02,0,.84],strawberry:()=>['ground',.95,0,0,.88]};
const NAME={bow:'Bow',crown:'Crown',hat:'Top hat',witchhat:'Witch hat',sunhat:'Sun hat',beanie:'Beanie',halo:'Halo',flowers:'Flower crown',daisy:'Daisy chain',headphones:'Headphones',sunglasses:'Sunglasses',butterfly:'Butterfly',bee:'Bee',ladybug:'Ladybug',caterpillar:'Caterpillar',snail:'Snail',frog:'Frog',mushroom:'Mushroom',teacup:'Teacup',strawberry:'Strawberry'};
const FUR=['#FFFDF6','#E6DDCB'],PK='#F7A8B8';
Object.assign(SH,{catears:c=>[-1,1].map(k=>at(k*.52,-.93,k*16,1,pt('M-.27 .1Q-.25 -.32 '+(-k*.02)+' -.46Q.25 -.32 .27 .1Q0 .2 -.27 .1Z',[c,dk(c)],.02,'',.95)+'<path d="M-.13 .05Q-.11 -.18 0 -.27Q.11 -.18 .13 .05Q0 .1 -.13 .05Z" fill="'+mix(c,'#FFFFFF',.6)+'"/>')).join(''),
bearears:()=>[-1,1].map(k=>at(k*.55,-.95,k*20,1,pt(ci(0,-.06,.25),['#B9794A','#8A5430'],.02,'M-.14 -.12Q-.1 -.22 -.02 -.23')+dot(0,-.03,.12,'#F0C79A'))).join(''),
horns:()=>[-1,1].map(k=>'<g transform="translate('+k*.5+' -.9) scale('+k+' 1)">'+pt('M-.16 .12C-.14 -.1 -.02 -.2 .06 -.5C.26 -.3 .26 -.02 .16 .14Q0 .2 -.16 .12Z',['#F0604F','#B52F3C'],.05,'M-.06 0Q-.02 -.12 .05 -.24')+'</g>').join(''),
propeller:c=>'<g transform="translate(0 -.63)"><g class="spin">'+pt('M0 0C-.1 -.13 -.5 -.15 -.52 0C-.5 .11 -.1 .1 0 0Z',['#FFE27A','#E9AE36'],-.26,'',.8)+pt('M0 0C.1 -.13 .5 -.15 .52 0C.5 .11 .1 .1 0 0Z',['#7FD4FF','#3F9BE0'],.26,'',.8)+'</g></g>'+ln('M0 -.6V-.44',.09)+pt('M-.45 .02C-.5 -.6 .5 -.6 .45 .02Q0 .12 -.45 .02Z',[c,dk(c)],.03,'M-.3 -.2Q-.24 -.32 -.14 -.37')+'<path d="M-.13 .06C-.2 -.2 -.12 -.42 0 -.45C.12 -.42 .2 -.2 .13 .06Z" fill="#FFF6DF"/>'+pt('M.1 -.04Q.62 -.08 .74 .1Q.46 .2 .1 .1Z',[dk(c,.1),dk(c,.36)],.44,'',.9),
pirate:c=>pt('M-.72 .1C-.74 -.16 -.5 -.14 -.4 -.3C-.28 -.62 .28 -.62 .4 -.3C.5 -.14 .74 -.16 .72 .1Q.36 -.04 0 .16Q-.36 -.04 -.72 .1Z',['#3A4152','#232937'],.04,'M-.27 -.34Q-.2 -.44 -.1 -.46')+ln('M-.6 .02Q-.32 -.1 0 .06Q.32 -.1 .6 .02',.05,'#F4C65E')+at(0,-.2,0,.13,pt(HT,[c,dk(c)],0,'',4)),
bunnyears:()=>[-1,1].map(k=>at(k*.48,-.92,k*13,1,pt('M-.17 .12C-.27 -.3 -.2 -.82 0 -.86C.2 -.82 .27 -.3 .17 .12Q0 .2 -.17 .12Z',FUR,.02,'',.95)+'<path d="M-.07 .02C-.11 -.24 -.09 -.6 0 -.64C.09 -.6 .11 -.24 .07 .02Z" fill="'+PK+'"/>')).join(''),
wings:()=>[-1,1].map(k=>'<g transform="scale('+k+' 1)"><g class="wg2">'+pt('M.35 .16C.7 -.5 1.3 -1.02 1.86 -.98C1.92 -.8 1.86 -.66 1.74 -.56C1.86 -.48 1.82 -.28 1.62 -.2C1.7 -.08 1.54 .12 1.36 .12C1.34 .3 .9 .44 .35 .16Z',['#FFFFFF','#D9E6F2'],1.18,'M.86 -.42Q1.1 -.7 1.4 -.82')+ln('M1.7 -.56Q1.42 -.46 1.22 -.44M1.58 -.2Q1.34 -.14 1.14 -.18',.045,'#9DB3C8')+'</g></g>').join(''),
scarf:c=>pt('M.04 .06L.28 .02L.4 .46L.16 .52Z',[c,dk(c)],.24,'',.9)+ln('M.09 .26L.33 .2M.13 .4L.37 .34',.05,'#FFF6DF')+pt('M-.34 -.14Q0 .0 .34 -.14L.33 .08Q0 .24 -.33 .08Z',[c,dk(c)],.03,'M-.24 -.04L-.24 .04')+ln('M-.1 -.05V.13M.1 -.05V.13',.05,'#FFF6DF'),
claypot:c=>pt('M-.43 -.4H.43L.31 -.02Q0 .05 -.31 -.02Z',['#E08C58','#B8623A'],.04,'M-.3 -.24L-.27 -.1')+at(0,-.19,0,.11,pt(HT,[c,dk(c)],0,'',5))+pt('M-.52 -.58H.52L.48 -.38H-.48Z',['#EB9C68','#C26E43'],.04,''),
cuppot:c=>pt('M-.66 -.05Q-.66 -.15 0 -.15T.66 -.05Q.44 .07 0 .07T-.66 -.05Z',CREAM,.04,'',.9)+ln('M.42 -.46Q.74 -.48 .68 -.27Q.6 -.14 .34 -.16',.21)+ln('M.42 -.46Q.74 -.48 .68 -.27Q.6 -.14 .34 -.16',.07,CREAM[1])+pt('M-.5 -.6H.5Q.5 -.08 0 -.08T-.5 -.6Z',CREAM,.04,'M-.37 -.46Q-.35 -.32 -.29 -.25')+ln('M-.47 -.44Q0 -.36 .47 -.44',.08,c),
basket:c=>pt('M-.46 -.46H.46L.36 -.02Q0 .05 -.36 -.02Z',['#E3B26B','#B98340'],.04,'')+ln('M-.42 -.32Q0 -.24 .42 -.32M-.39 -.18Q0 -.1 .39 -.18M-.24 -.44L-.2 -.01M0 -.42V.02M.24 -.44L.2 -.01',.045,'#8E5F2B')+pt('M-.52 -.58Q0 -.5 .52 -.58V-.42Q0 -.34 -.52 -.42Z',[c,dk(c)],.04,''),
bunny:c=>'<g class="pet">'+pt(ci(-.36,-.15,.12),FUR,-.34,'',.9)+pt('M-.32 0C-.46 -.4 -.2 -.56 .04 -.52C.32 -.48 .42 -.2 .36 0Z',FUR,.08,'')+[[-.02,-12],[.2,10]].map(([x,t])=>at(x+.06,-.84,t,1,pt('M-.08 .06C-.14 -.16 -.11 -.44 0 -.48C.11 -.44 .14 -.16 .08 .06Z',FUR,.01,'',.85)+'<path d="M-.03 0C-.06 -.14 -.04 -.32 0 -.34C.04 -.32 .06 -.14 .03 0Z" fill="'+PK+'"/>')).join('')+pt(ci(.16,-.64,.28),FUR,.2,'M-.02 -.7Q.01 -.8 .09 -.83')+dot(.08,-.66,.045)+dot(.29,-.66,.045)+dot(.185,-.585,.035,PK)+'<ellipse cx=".0" cy="-.56" rx=".055" ry=".035" fill="'+c+'"/><ellipse cx=".36" cy="-.56" rx=".055" ry=".035" fill="'+c+'"/></g>',
cat:c=>'<g class="pet">'+ln('M-.3 -.1Q-.66 -.1 -.6 -.46Q-.58 -.62 -.46 -.62',.21)+ln('M-.3 -.1Q-.66 -.1 -.6 -.46Q-.58 -.62 -.46 -.62',.09,'#E5883C')+pt('M-.32 0C-.44 -.4 -.16 -.58 .06 -.54C.32 -.5 .42 -.2 .36 0Z',['#FFB25E','#E5883C'],.08,'')+[[-.03,-18],[.35,18]].map(([x,t])=>at(x,-.86,t,1.45,pt('M-.12 .1L0 -.19L.12 .1Z',['#FFB25E','#E5883C'],.01,'',.85))).join('')+pt('M-.15 -.62C-.17 -.98 .49 -.98 .47 -.62C.46 -.34 -.14 -.34 -.15 -.62Z',['#FFB25E','#E5883C'],.2,'M-.06 -.72Q-.02 -.81 .05 -.83')+ln('M.16 -.88V-.77M.06 -.86V-.79M.26 -.86V-.79',.045,'#B9622A')+dot(.06,-.63,.045)+dot(.28,-.63,.045)+ln('M.11 -.53Q.14 -.49 .17 -.53Q.2 -.49 .23 -.53',.035)+at(.16,-.36,0,1,pt(ci(0,0,.065),GOLD,.01,'',.7))+'</g>',
dragon:c=>'<g class="pet">'+pt('M-.06 -.42C-.28 -.86 -.62 -.86 -.74 -.66C-.62 -.64 -.58 -.56 -.56 -.48C-.46 -.5 -.4 -.44 -.38 -.36C-.28 -.38 -.16 -.36 -.06 -.42Z',[mix(c,'#FFFFFF',.45),c],-.36,'',.85)+pt('M-.3 0C-.62 .02 -.76 -.14 -.7 -.32C-.6 -.2 -.44 -.2 -.3 -.2Z',[c,dk(c)],-.5,'',.9)+pt('M-.32 0C-.44 -.38 -.16 -.58 .08 -.52C.32 -.46 .4 -.2 .34 0Z',[c,dk(c)],.14,'')+'<path d="M.06 -.02C-.04 -.26 .1 -.44 .24 -.42C.32 -.3 .32 -.14 .28 -.02Z" fill="#FFF1C9"/>'+[[.0,-24],[.32,18]].map(([x,t])=>at(x,-.88,t,1,pt('M-.05 .05L0 -.17L.06 .05Z',CREAM,.01,'',.75))).join('')+pt('M-.14 -.66C-.14 -.98 .42 -1 .46 -.72C.58 -.66 .6 -.46 .44 -.42C.24 -.36 -.14 -.36 -.14 -.66Z',[c,dk(c)],.24,'M-.05 -.76Q0 -.86 .08 -.88')+dot(.1,-.68,.05)+dot(.32,-.68,.05)+dot(.085,-.7,.018,'#fff')+dot(.305,-.7,.018,'#fff')+ln('M.2 -.52Q.32 -.46 .44 -.53',.04)+'</g>'});
Object.assign(AT,{...Object.fromEntries(['catears','bunnyears','bearears','horns'].map(k=>[k,(n,st)=>st===1?['head',0,.02,0,.62]:n===4?['head',0,0,0,1]:['head',0,-.44,0,.58]])),wings:(n,st)=>['back',0,st===1?-.2:.05,0,st<4?.8:1],scarf:()=>['stem',.05,-.56,0,1.5],claypot:()=>['ground',0,0,0,1.05],cuppot:()=>['ground',0,0,0,1.05],basket:()=>['ground',0,0,0,1.05],bunny:()=>['ground',1.25,0,0,1],cat:()=>['ground',1.25,0,0,1],dragon:()=>['ground',1.3,0,0,1.05],
horseshoe:()=>['stem',.05,-.4,0,.86],umbrella:()=>['ground',1.34,0,7,.86],kite:()=>['head',1.3,-1.12,0,.92],fireflyjar:()=>['ground',1.16,0,0,.92],duckfloat:()=>['ground',0,0,0,1.05],icepop:()=>['ground',1.12,0,9,.92],pumpkin:()=>['ground',1.22,0,0,.98],maple:()=>['stem',.05,-.5,0,.84],earmuffs:()=>['head',0,0,0,1]});
const WOOD='#E0B25C';
const MAPLE=(()=>{const H=[[.08,-.5,.15,-.42],[.2,-.4,.27,-.44],[.24,-.3,.22,-.2],[.36,-.32,.46,-.36],[.47,-.28,.52,-.24],[.6,-.22,.68,-.22],[.6,-.1,.52,-.02],[.52,.05,.58,.12],[.4,.14,.28,.22],[.28,.28,.32,.36],[.16,.32,.05,.32]];let d='M0 -.66',b=[0,-.66];const back=[];for(const [x,y,u,v] of H){d+='Q'+x+' '+y+' '+u+' '+v;back.unshift([x,y,...b]);b=[u,v]}d+='L'+-b[0]+' '+b[1];for(const [x,y,u,v] of back)d+='Q'+-x+' '+y+' '+-u+' '+v;return d+'Z'})(),
HOLLY='M0 0Q-.1 -.09 -.17 -.06Q-.14 -.17 -.21 -.24Q-.12 -.25 -.11 -.36Q-.04 -.34 0 -.48Q.04 -.34 .11 -.36Q.12 -.25 .21 -.24Q.14 -.17 .17 -.06Q.1 -.09 0 0Z',
tuft=(x,y,r)=>{let d='';for(let i=0;i<9;i++){const p=q=>(x+Math.cos(q*Math.PI/4.5)*r).toFixed(3)+' '+(y+Math.sin(q*Math.PI/4.5)*r).toFixed(3);d+=(i?'':'M'+p(0))+'A'+(r*.4).toFixed(3)+' '+(r*.4).toFixed(3)+' 0 0 1 '+p(i+1)}return d+'Z'};
Object.assign(SH,{
horseshoe:c=>{const L='M-.29 -.42C-.52 .04 -.3 .34 0 .34',d=L+'S.52 .04 .29 -.42';return ln(d,.29)+ln(d,.16,'#B4C3D3')+ln(L,.16,'#E8EFF6')+[[-.37,-.2],[-.35,0],[-.23,.2],[.23,.2],[.35,0],[.37,-.2]].map(([x,y])=>dot(x,y,.032)).join('')+at(0,.36,0,.62,SH.bow(c))},
umbrella:c=>ln('M0 .02V-1.2',.17)+ln('M0 0V-1.2',.07,WOOD)+pt('M-.64 -.92Q-.6 -1.56 0 -1.6Q.6 -1.56 .64 -.92Q.48 -1.06 .32 -.92Q.16 -1.06 0 -.92Q-.16 -1.06 -.32 -.92Q-.48 -1.06 -.64 -.92Z',[c,dk(c)],.03,'M-.46 -1.16Q-.4 -1.36 -.23 -1.45')+ln('M-.32 -.94Q-.28 -1.36 0 -1.58Q.28 -1.36 .32 -.94',.04,dk(c,.5))+pt(ci(0,-1.64,.07),CREAM,.01,'',.8),
kite:c=>ln('M0 .44C.2 1.2 -.02 2.02 -1.2 2.2',.035,'#FFF4D8')+at(.075,.86,14,.34,SH.bow(mix(c,'#FFFFFF',.4)))+at(.02,1.32,30,.3,SH.bow(c))+at(0,0,14,1,pt('M0 -.56L.4 -.08L0 .48L-.4 -.08Z',[c,dk(c)],0,'')+'<path d="M0 -.56L.4 -.08H0ZM0 .48L-.4 -.08H0Z" fill="#FFF6DF" fill-opacity=".85"/>'+ln('M0 -.54V.46M-.38 -.08H.38',.035)+'<path d="M0 -.56L.4 -.08L0 .48L-.4 -.08Z" fill="none" stroke="'+O+'" stroke-width=".08" stroke-linejoin="round"/>'),
fireflyjar:c=>'<radialGradient id="jr'+(++uid)+'"><stop offset="0" stop-color="#D8FF6A" stop-opacity=".6"/><stop offset=".55" stop-color="#D8FF6A" stop-opacity=".22"/><stop offset="1" stop-color="#D8FF6A" stop-opacity="0"/></radialGradient><circle class="lkp" cy="-.36" r=".95" fill="url(#jr'+uid+')"/>'+pt('M-.3 -.7Q-.43 -.62 -.43 -.48V-.12Q-.43 .01 -.3 .01H.3Q.43 .01 .43 -.12V-.48Q.43 -.62 .3 -.7Z',['#3E6E5C','#2C5447'],.06,'M-.32 -.44V-.2')+[[-.14,-.24,.075],[.16,-.4,.085],[.05,-.14,.06],[-.08,-.52,.055]].map(([x,y,z],i)=>'<g class="gl'+i%3+'" style="transform-origin:'+x+'px '+y+'px"><circle cx="'+x+'" cy="'+y+'" r="'+z*2+'" fill="#E9FF7A" opacity=".45"/>'+dot(x,y,z,'#F9FFD0')+'</g>').join('')+pt('M-.35 -.86H.35V-.68H-.35Z',[c,dk(c)],.03,'')+ln('M-.3 -.8C-.3 -1.16 .3 -1.16 .3 -.8',.045,'#C7D3DE'),
duckfloat:c=>pt('M-.66 -.24C-.66 -.46 -.36 -.52 0 -.52S.66 -.46 .66 -.24S.36 .03 0 .03S-.66 -.02 -.66 -.24Z',['#FFE27A','#EDB336'],.06,'M-.5 -.26Q-.46 -.36 -.32 -.4')+'<ellipse cy="-.34" rx=".3" ry=".09" fill="#1A3A2B" stroke="'+O+'" stroke-width=".05"/>'+ln('M.02 -.33L.07 -.66',.24)+ln('M.02 -.33L.07 -.7',.12,'#1F6B45')+ln('M-.3 -.03L-.36 -.17M.3 -.03L.36 -.17M0 -.0V-.16',.09,c)+pt('M.3 -.4C.26 -.96 .74 -.98 .74 -.64C.74 -.44 .62 -.36 .6 -.24Z',['#FFE27A','#EDB336'],.56,'M.4 -.68Q.42 -.78 .5 -.8')+pt('M.68 -.76Q.98 -.74 1 -.6Q.86 -.5 .68 -.54Z',['#FF9A3D','#E0742A'],.86,'',.8)+dot(.55,-.7,.05),
icepop:c=>ln('M0 .02V-.36',.2)+ln('M0 0V-.36',.1,WOOD)+pt('M-.27 -.34V-.86Q-.27 -1.16 0 -1.16T.27 -.86V-.34Q.27 -.27 .2 -.27H-.2Q-.27 -.27 -.27 -.34Z',[c,dk(c)],.05,'')+'<path d="M-.23 -.72V-.86Q-.23 -1.12 0 -1.12T.23 -.86V-.68Q.16 -.6 .1 -.7Q.03 -.82 -.04 -.7Q-.1 -.58 -.16 -.68Q-.2 -.76 -.23 -.72Z" fill="#FFF6DF"/>'+shine('M-.14 -.9Q-.12 -1 -.04 -1.02')+ln('M-.1 -.4V-.5M.1 -.4V-.5',.045,dk(c,.5)),
acorncap:()=>ln('M0 -.5Q.02 -.68 .13 -.74',.19)+ln('M0 -.5Q.02 -.68 .13 -.74',.09,'#A66B3E')+pt('M-.54 .05C-.58 -.42 -.24 -.54 0 -.54S.58 -.42 .54 .05Q0 .24 -.54 .05Z',['#C08250','#8A5430'],.04,'')+ln('M-.36 -.34L.2 .13M-.12 -.5L.46 .06M-.5 -.1L-.14 .14M.36 -.34L-.2 .13M.12 -.5L-.46 .06M.5 -.1L.14 .14',.03,'#6B3F22')+shine('M-.4 -.2Q-.34 -.34 -.22 -.41')+at(.1,-.7,58,.32,pt('M0 0C-.42 -.3 -.4 -.9 0 -1.2C.4 -.9 .42 -.3 0 0Z',LEAF,0,'',2.6)),
pumpkin:()=>ln('M0 -.64Q.02 -.8 .14 -.86',.2)+ln('M0 -.64Q.02 -.8 .14 -.86',.1,'#4F9A4B')+[-1,1].map(k=>pt('M'+k*.1+' .02C'+k*.5+' .04 '+k*.62+' -.14 '+k*.6+' -.36C'+k*.58+' -.62 '+k*.36+' -.7 '+k*.1+' -.66Z',k<0?['#FBA04A','#F08A30']:['#E27A28','#CB6220'],k*.4,'')).join('')+pt('M0 .03C-.3 .03 -.34 -.68 0 -.7C.34 -.68 .3 .03 0 .03Z',['#FFA64F','#EB8630'],.04,'M-.13 -.5Q-.11 -.58 -.05 -.61')+'<path d="M-.34 -.34L-.2 -.52L-.08 -.34ZM.34 -.34L.2 -.52L.08 -.34ZM-.32 -.24Q0 -.1 .32 -.24Q.24 .0 0 .0T-.32 -.24Z" fill="#FFE27A" stroke="#4A2412" stroke-width=".05" stroke-linejoin="round"/>',
maple:()=>[-1,1].map(k=>pt('M'+k*.02+' .1L'+k*.16+' .6L'+k*.27+' .48L'+k*.42+' .54L'+k*.2+' .06Z',CREAM,k*.22,'',.9)).join('')+at(0,.06,0,1.28,[-1,1].map(k=>pt('M0 0C'+k*.2+' -.34 '+k*.66+' -.34 '+k*.64+' -.02C'+k*.62+' .26 '+k*.2+' .2 0 0Z',CREAM,k*.34,k<0?'M-.5 -.1Q-.46 -.18 -.36 -.19':'')).join(''))+at(0,.02,0,.68,pt(MAPLE,['#F39A4C','#CC5E28'],.02,'M-.42 -.2Q-.34 -.2 -.26 -.12',1.32)+ln('M0 .3V-.42M0 .12L.38 -.16M0 .12L-.38 -.16M0 .2L.34 .1M0 .2L-.34 .1',.04,'#963F1C')),
earmuffs:()=>{const d='M-1.03 -.1C-1.16 -1.52 1.16 -1.52 1.03 -.1';return ln(d,.27)+ln(d,.14,'#D8403F')+ln('M-.93 -.62C-.66 -1.14 .66 -1.14 .93 -.62',.035,'#FF9A8F')+[-1,1].map(k=>pt(tuft(k*1.05,.02,.33),['#FFFFFF','#D5E4EC'],k*1.05+.08,'')+[-52,52].map(t=>at(k*1.05,.1,t,.82,pt(HOLLY,['#2FA866','#1A7A4C'],0,'',1.1))).join('')+[[-.085,.13],[.085,.13],[0,0]].map(([x,y])=>pt(ci(k*1.05+x,y+.02,.085),['#F0483F','#B8262E'],k*1.05+x+.02,'',.7)).join('')).join('')}});
const SUBN={catears:'Cat ears',bunnyears:'Bunny ears',bearears:'Bear ears',horns:'Little horns',propeller:'Propeller cap',pirate:'Pirate hat',scarf:'Scarf',wings:'Wings',horseshoe:'Horseshoe',umbrella:'Umbrella',kite:'Kite',fireflyjar:'Firefly jar',duckfloat:'Duck float',icepop:'Ice pop',acorncap:'Acorn cap',pumpkin:'Pumpkin',maple:'Maple brooch',earmuffs:'Holly earmuffs'},
MONTH={scarf:'January',wings:'February',horseshoe:'March',umbrella:'April',kite:'May',fireflyjar:'June',duckfloat:'July',icepop:'August',acorncap:'September',pumpkin:'October',maple:'November',earmuffs:'December'},POT={claypot:'Clay pot',cuppot:'Teacup pot',basket:'Basket'},PET={bunny:'Bunny',cat:'Cat',dragon:'Baby dragon'};
const ZONE={halo:'air',headphones:'air',bee:'air',sunglasses:'face',flowers:'gaps',ladybug:'leaf',caterpillar:'leaf',bow:'stem',daisy:'stem',scarf:'stem',wings:'back',snail:'ground',frog:'ground',mushroom:'ground',teacup:'ground',strawberry:'ground',horseshoe:'stem',umbrella:'ground',kite:'air',fireflyjar:'ground',duckfloat:'ground',icepop:'ground',pumpkin:'ground',maple:'stem',earmuffs:'air'};
const PLACE={};for(const k in {...NAME,...SUBN})PLACE[k]=(AT[k]?AT[k](4,4):['head'])[0];
const place=(k,r,c,n=4,st=4,near=9)=>{W=Math.max(.08,1.6/r);let [layer,x,y,t,z]=AT[k]?AT[k](n,st):['head',...leafTop(n,st)];if(layer==='ground'&&x>.5&&near<2.4){const [a,,w]=BOX[k]||[-.56,0,1.1],lf=Math.min(.56,-a),rt=a+w;z=Math.min(z,Math.max(.6,(near-.28)/(lf+rt)));x=Math.max(.14+lf*z,Math.min(x,near-.14-rt*z))}return{layer,svg:'<g transform="scale('+f1(r*10)/10+')">'+at(x,y,t,z,SH[k](c,n))+'</g>'}};
const BOX={bunny:[-.56,-1.42,1.1,1.5],cat:[-.76,-1.24,1.34,1.3],dragon:[-.84,-1.14,1.5,1.2],hat:[-.72,-.86,1.44,1.16],witchhat:[-.8,-1.2,1.6,1.5],sunhat:[-.88,-.65,1.76,.95],beanie:[-.66,-.86,1.32,1.2],crown:[-.66,-.78,1.32,1.06],halo:[-.7,-.36,1.4,.72],headphones:[-1.35,-1.4,2.7,1.8],sunglasses:[-.95,-.42,1.9,.8],bow:[-.62,-.42,1.24,.96],butterfly:[-.7,-.58,1.4,1.12],bee:[-.68,-.85,1.3,1.3],ladybug:[-.42,-.52,.84,.92],snail:[-.68,-.95,1.44,1.05],frog:[-.74,-.88,1.48,.98],mushroom:[-.64,-1.02,1.28,1.12],teacup:[-.72,-1.25,1.5,1.36],strawberry:[-.6,-1.05,1.2,1.15],flowers:[-1.26,-1.28,2.52,1.72],daisy:[-.42,-.97,.92,1.12],caterpillar:[-1.28,-1.48,1.1,1.36]};
const PRIDE={rainbow:['Rainbow','#E40303 #FF8C00 #FFED00 #008026 #004DFF #750787'],progress:['Progress','#E40303 #FF8C00 #FFED00 #008026 #004DFF #750787','chevron'],trans:['Transgender','#5BCEFA #F5A9B8 #FFFFFF #F5A9B8 #5BCEFA'],nonbinary:['Nonbinary','#FFF433 #FFFFFF #9B59D0 #2D2D2D'],genderfluid:['Genderfluid','#FF75A2 #F5F5F5 #BE18D6 #2C2C2C #333EBD'],genderqueer:['Genderqueer','#B57EDC #FFFFFF #4A8123'],agender:['Agender','#000000 #BCC4C7 #FFFFFF #B7F684 #FFFFFF #BCC4C7 #000000'],intersex:['Intersex','#FFD800','ring'],lesbian:['Lesbian','#D52D00 #FF9A56 #FFFFFF #D362A4 #A30262'],gay:['Gay','#078D70 #98E8C1 #FFFFFF #7BADE2 #3D1A78'],bi:['Bisexual','#D60270*2 #9B4F96 #0038A8*2'],pan:['Pansexual','#FF218C #FFD800 #21B1FF'],ace:['Asexual','#000000 #A3A3A3 #FFFFFF #800080'],aro:['Aromantic','#3DA542 #A7D379 #FFFFFF #A9A9A9 #000000'],aroace:['Aroace','#E28C00 #ECCD00 #FFFFFF #62AEDC #203856'],demisexual:['Demisexual','#FFFFFF*5 #6E0070*2 #D2D2D2*5','triangle']};
const cloth=(k,m=-1)=>{const [,s,x]=PRIDE[k],w=1.02,h=.66,X=v=>(v*m).toFixed(3),edge=(y,q='M')=>q+X(0)+' '+y.toFixed(3)+'C'+X(w*.3)+' '+(y-.13).toFixed(3)+' '+X(w*.62)+' '+(y+.13).toFixed(3)+' '+X(w)+' '+(y-.02).toFixed(3),back=y=>'L'+X(w)+' '+(y-.02).toFixed(3)+'C'+X(w*.62)+' '+(y+.13).toFixed(3)+' '+X(w*.3)+' '+(y-.13).toFixed(3)+' '+X(0)+' '+y.toFixed(3)+'Z';
const L=s.split(' ').map(q=>{const [c,n]=q.split('*');return[c,+n||1]}),sum=L.reduce((a,b)=>a+b[1],0),id='pf'+(++uid),all=edge(0)+back(h);let y=0,g='';for(const [c,n] of L){const a=y/sum*h;y+=n;g+='<path d="'+edge(a)+back(y>=sum?h+.02:y/sum*h+.012)+'" fill="'+c+'"/>'}
const tri=(d,c)=>'<path d="M'+X(-.02)+' -.2L'+X(d)+' '+h/2+'L'+X(-.02)+' '+(h+.2)+'Z" fill="'+c+'"/>';if(x==='chevron')g+=[['#000000',.62],['#613915',.52],['#74D7EE',.42],['#FFAFC8',.32],['#FFFFFF',.22]].map(([c,d])=>'<path d="M'+X(-.3)+' '+(h/2-d).toFixed(3)+'L'+X(d)+' '+h/2+'L'+X(-.3)+' '+(h/2+d).toFixed(3)+'Z" fill="'+c+'"/>').join('');if(x==='triangle')g+=tri(.4,'#000000');if(x==='ring')g+='<circle cx="'+X(w/2)+'" cy="'+h/2+'" r=".17" fill="none" stroke="#7902AA" stroke-width=".075"/>';
return '<clipPath id="'+id+'"><path d="'+all+'"/></clipPath><g clip-path="url(#'+id+')">'+g+'<path d="M'+X(w*.3)+' -.3Q'+X(w*.42)+' '+h/2+' '+X(w*.3)+' 1L'+X(w*.56)+' 1Q'+X(w*.68)+' '+h/2+' '+X(w*.56)+' -.3Z" fill="'+O+'" opacity=".13"/></g><path d="'+all+'" fill="none" stroke="'+O+'" stroke-width="'+W.toFixed(3)+'" stroke-linejoin="round"/>'};
const pride=(k,r,st=4,right=false,off=.52)=>{if(!PRIDE[k])return '';W=Math.max(.08,1.6/r);const m=right?1:-1;return '<g class="flag" transform="scale('+f1(r*10)/10+') translate('+m*off+' .02) rotate('+m*9+')">'+ln('M0 0V-1.16',.17)+ln('M0 0V-1.14',.07,'#E0B25C')+'<g transform="translate(0 -1.06)"><g class="wav">'+cloth(k,m)+'</g></g>'+pt(ci(0,-1.18,.085),GOLD,.01,'',.7)+'</g>'};
const prideIcon=(k,h)=>{W=.055;return '<svg width="'+Math.round(h*1.44)+'" height="'+h+'" viewBox="-.12 -.12 1.27 .88">'+cloth(k,1)+'</svg>'};
const mini=(k,z,c)=>{W=Math.max(.08,1.1/z);return '<g transform="scale('+f1(z*10)/10+')">'+SH[k](c,4)+'</g>'};
const icon=(k,c,h)=>{const b=BOX[k];W=.08*Math.max(1,b[3]/1.1);return '<svg width="'+Math.round(Math.min(50,h*b[2]/b[3]))+'" height="'+h+'" viewBox="'+b.join(' ')+'">'+SH[k](c,4)+'</svg>'};
const heart=(s,fill)=>`<path d="M0 ${f1(s*.85)}C${f1(-s*1.25)} ${f1(-s*.05)} ${f1(-s*.75)} ${f1(-s*1.05)} 0 ${f1(-s*.45)}C${f1(s*.75)} ${f1(-s*1.05)} ${f1(s*1.25)} ${f1(-s*.05)} 0 ${f1(s*.85)}Z" fill="${fill}" stroke="${o}" stroke-width="${f1(Math.max(1,s*.2))}"/>`;
    const CHARM = {
      sub: (s) => `<path d="M${f1(-s * .85)} 0L${f1(-s * .95)} ${f1(-s * 1.15)}L${f1(-s * .42)} ${f1(-s * .62)}L0 ${f1(-s * 1.4)}L${f1(s * .42)} ${f1(-s * .62)}L${f1(s * .95)} ${f1(-s * 1.15)}L${f1(s * .85)} 0Z" fill="${P0.gold}" stroke="${o}" stroke-width="${sw(s, .14)}" stroke-linejoin="round"/>` +
        `<circle cy="${f1(-s * .38)}" r="${f1(s * .17)}" fill="#F28BA8" stroke="${o}" stroke-width="${sw(s, .08)}"/>`,
      gift: (s, t) => `<rect x="${f1(-s * .85)}" y="${f1(-s * 1.35)}" width="${f1(s * 1.7)}" height="${f1(s * 1.35)}" rx="${f1(s * .14)}" fill="#F28BA8" stroke="${o}" stroke-width="${sw(s, .14)}"/>` +
        `<rect x="${f1(-s * .17)}" y="${f1(-s * 1.35)}" width="${f1(s * .34)}" height="${f1(s * 1.35)}" fill="${P0.gold}" stroke="${o}" stroke-width="${sw(s, .08)}"/>` +
        `<ellipse cx="${f1(-s * .36)}" cy="${f1(-s * 1.55)}" rx="${f1(s * .38)}" ry="${f1(s * .24)}" transform="rotate(-25 ${f1(-s * .36)} ${f1(-s * 1.55)})" fill="${P0.gold}" stroke="${o}" stroke-width="${sw(s, .1)}"/>` +
        `<ellipse cx="${f1(s * .36)}" cy="${f1(-s * 1.55)}" rx="${f1(s * .38)}" ry="${f1(s * .24)}" transform="rotate(25 ${f1(s * .36)} ${f1(-s * 1.55)})" fill="${P0.gold}" stroke="${o}" stroke-width="${sw(s, .1)}"/>` +
        (t >= 2 ? [-1, 1].map((d) => `<path d="M${f1(d * s * .1)} ${f1(-s * 1.45)}Q${f1(d * s * 1.1)} ${f1(-s * 1.9)} ${f1(d * s * 1.3)} ${f1(-s * .9)}T${f1(d * s * 1.9)} ${f1(-s * .3)}" fill="none" stroke="${P0.gold}" stroke-width="${sw(s, .16)}" stroke-linecap="round"/>`).join('') : ''),
      tip: (s) => `<g transform="rotate(14)"><circle cy="${f1(-s * .9)}" r="${f1(s * .9)}" fill="${P0.gold}" stroke="${o}" stroke-width="${sw(s, .14)}"/>` +
        `<circle cy="${f1(-s * .9)}" r="${f1(s * .56)}" fill="none" stroke="#D9A23E" stroke-width="${sw(s, .12)}"/>` +
        `<path d="M${f1(-s * .45)} ${f1(-s * 1.35)}Q${f1(-s * .2)} ${f1(-s * 1.62)} ${f1(s * .15)} ${f1(-s * 1.6)}" fill="none" stroke="${P0.cream}" stroke-width="${sw(s, .12)}" stroke-linecap="round"/></g>`,
      gem: (s) => `<path d="M${f1(-s * .85)} ${f1(-s * 1.05)}L${f1(-s * .45)} ${f1(-s * 1.5)}H${f1(s * .45)}L${f1(s * .85)} ${f1(-s * 1.05)}L0 0Z" fill="#B3A4F5" stroke="${o}" stroke-width="${sw(s, .13)}" stroke-linejoin="round"/>` +
        `<path d="M${f1(-s * .85)} ${f1(-s * 1.05)}H${f1(s * .85)}M${f1(-s * .3)} ${f1(-s * 1.05)}L0 0L${f1(s * .3)} ${f1(-s * 1.05)}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="${sw(s, .08)}"/>` +
        `<path d="M${f1(-s * .45)} ${f1(-s * 1.5)}L${f1(-s * .3)} ${f1(-s * 1.05)}L0 ${f1(-s * 1.5)}L${f1(s * .3)} ${f1(-s * 1.05)}L${f1(s * .45)} ${f1(-s * 1.5)}" fill="#A6D6F8" fill-opacity=".7" stroke="${o}" stroke-width="${sw(s, .07)}"/>`,
      raid: (s) => `<path d="M0 0V${f1(-s * 2.3)}" stroke="${o}" stroke-width="${sw(s, .22)}" stroke-linecap="round"/><path d="M0 0V${f1(-s * 2.3)}" stroke="#B98A5E" stroke-width="${sw(s, .1)}" stroke-linecap="round"/>` +
        `<path d="M0 ${f1(-s * 2.25)}Q${f1(s * .7)} ${f1(-s * 2.45)} ${f1(s * 1.4)} ${f1(-s * 1.95)}Q${f1(s * .7)} ${f1(-s * 1.65)} 0 ${f1(-s * 1.45)}Z" fill="#8EC5E8" stroke="${o}" stroke-width="${sw(s, .12)}" stroke-linejoin="round"/>` +
        `<path d="M${f1(s * .3)} ${f1(-s * 1.95)}l${f1(s * .18)} ${f1(-s * .18)}l${f1(s * .18)} ${f1(s * .18)}l${f1(-s * .18)} ${f1(s * .18)}Z" fill="${P0.cream}"/>`,
      finder: (s) => `<path d="M${f1(s * .25)} ${f1(-s * .7)}L${f1(s * .85)} ${f1(-s * .05)}" stroke="${o}" stroke-width="${sw(s, .36)}" stroke-linecap="round"/><path d="M${f1(s * .25)} ${f1(-s * .7)}L${f1(s * .85)} ${f1(-s * .05)}" stroke="#B98A5E" stroke-width="${sw(s, .2)}" stroke-linecap="round"/>` +
        `<circle cx="${f1(-s * .2)}" cy="${f1(-s * 1.2)}" r="${f1(s * .68)}" fill="#E8F4FF" fill-opacity=".85" stroke="${P0.gold}" stroke-width="${sw(s, .2)}"/>` +
        `<circle cx="${f1(-s * .2)}" cy="${f1(-s * 1.2)}" r="${f1(s * .68)}" fill="none" stroke="${o}" stroke-width="${sw(s, .08)}"/>` +
        `<g transform="translate(${f1(-s * .2)} ${f1(-s * 1.2)})">${B.clover(s * .32, { leaves: 4, lucky: true, finish: 'rainbow', stem: false, builtin: true, rand: B.rng(3) })}</g>`
    };
const COAT={cat:['ginger','tuxedo','calico','white'],bunny:['cream','gray','chocolate','spotted']},PETS=Object.keys(PET);
const recolor=m=>s=>s.replace(/#[0-9A-F]{6}/gi,h=>m[h.toUpperCase()]||h),fur=(a,b)=>recolor({[FUR[0]]:a,[FUR[1]]:b}),coat3=(a,b)=>recolor({'#FFB25E':a,'#E5883C':b,'#B9622A':b}),onto=(eye,d)=>s=>s.replace(eye,d+eye),pa=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>',CATEYE='<circle cx="0.06" cy="-0.63"',BUNEYE='<circle cx="0.08" cy="-0.66"';
const DYE={'cat-tuxedo':s=>onto(CATEYE,pa('M.03 -.4Q.16 -.1 .02 -.02H.3Q.36 -.24 .28 -.4Z','#FFF6DF')+pa('M.16 -.86Q.09 -.62 -.0 -.5Q.16 -.36 .33 -.5Q.24 -.62 .16 -.86Z','#FFF6DF'))(coat3('#4C515C','#2E323B')(s)),
 'cat-calico':s=>onto(CATEYE,pa('M-.12 -.66C-.12 -.86 0 -.88 .1 -.87Q.12 -.72 .0 -.64Q-.08 -.6 -.12 -.66Z','#F2913D')+pa('M.24 -.87C.4 -.86 .46 -.74 .45 -.62Q.34 -.6 .26 -.72Z','#3B3F48')+pa('M-.3 -.14Q-.28 -.4 -.12 -.47Q-.02 -.34 -.1 -.2Q-.18 -.1 -.3 -.14Z','#F2913D')+pa('M.2 -.04Q.18 -.22 .32 -.24Q.36 -.12 .33 -.03Z','#3B3F48'))(coat3('#FFF9EC','#EBDCC4')(s)),
 'cat-white':coat3('#FFFFFF','#D9E3EA'),'bunny-gray':fur('#B9C2CC','#929DAA'),'bunny-chocolate':fur('#A06B45','#7C4D2E'),
 'bunny-spotted':onto(BUNEYE,pa('M-.1 -.7Q-.08 -.88 .08 -.91Q.16 -.78 .06 -.68Q-.02 -.6 -.1 -.7Z','#A06B45')+pa('M-.3 -.1Q-.32 -.36 -.14 -.44Q-.02 -.34 -.08 -.18Q-.16 -.06 -.3 -.1Z','#A06B45'))};
Object.entries(DYE).forEach(([k,dye])=>{const [p,t]=k.split('-');SH[k]=(c,n)=>dye(SH[p](c,n));AT[k]=AT[p];BOX[k]=BOX[p];PET[k]=t[0].toUpperCase()+t.slice(1)+' '+p});
return{mini,PRIDE,pride,prideIcon,SH,AT,PLACE,NAME,SUBN,MONTH,POT,PET,PETS,COAT,ZONE,CHARM,place,icon}})();

;
const CL=(()=>{const B=window.Botanical,O='#102C20',f=v=>(+v).toFixed(1);let uid=0;
const T=(...a)=>a.map(([base,shade,vein])=>({base,shade,vein}));
const GR0=T(['#19A76A','#1F6B45','#C7F0B5'],['#1D8958','#195440','#C7F0B5']);const GD=T(['#F6C445','#D6962A','#FFF6D6'],['#FBD465','#E0A63A','#FFF6D6']);const C0={rose:{n:'Rose gold',old:1,t:T(['#F6B8AE','#DE8E86','#FFEDE8'],['#F9C9BE','#E59C90','#FFEDE8'])},emerald:{n:'Emerald',old:1,t:T(['#16B99A','#0B8570','#FFD978'],['#22C9A9','#10967F','#FFD978'])},crystal:{n:'Crystal',old:1,t:T(['#B3A4F5','#8676DB','#EEF6FF'],['#A6D6F8','#73A9E2','#EEF6FF'])},silver:{n:'Silver',old:1,t:T(['#DCE6EF','#AABCCD','#FFFFFF'],['#C7D8EA','#93AAC3','#FFFFFF'])},
purple:{n:'Twitch purple',t:T(['#9146FF','#6726C9','#EDE2FF'],['#A264FF','#7533D6','#EDE2FF'])},sapphire:{n:'Sapphire',t:T(['#3392FF','#1B62CF','#D9EAFF'],['#4C9FFF','#2670DA','#D9EAFF'])},ruby:{n:'Ruby',t:T(['#E8294C','#A31235','#FFD3DB'],['#F03E5E','#B31D41','#FFD3DB'])},copper:{n:'Copper',t:T(['#F78B2D','#C25E10','#FFE6C7'],['#FA9B47','#CC6A1D','#FFE6C7'])},pink:{n:'Candy',t:T(['#FF8CC6','#E9579F','#FFF1F7'],['#FF9DCF','#EE69AB','#FFF1F7'])},ice:{n:'Ice',t:T(['#A5F1FF','#55CBE8','#2A8FB0'],['#B9F5FF','#69D3EC','#2A8FB0'])},cocoa:{n:'Cocoa',t:T(['#8C5A3C','#633B25','#F3D9C0'],['#99674A','#6E442D','#F3D9C0'])},midnight:{n:'Midnight',t:T(['#34406E','#20294C','#C9D4FF'],['#3F4C80','#28325A','#C9D4FF'])},
coral:{n:'Coral',t:T(['#FF757C','#DB4757','#FFE6E4'],['#FF888C','#E25664','#FFE6E4'])},peach:{n:'Peach',t:T(['#FFD9A8','#F2AE70','#FFFFFF'],['#FFE1BA','#F6BA82','#FFFFFF'])},lemon:{n:'Lemon',t:T(['#F4F58A','#CFD04A','#8C8D1E'],['#F8F9A2','#D8D95C','#8C8D1E'])},lime:{n:'Lime',t:T(['#B4E83F','#7DBB1C','#F8FFE2'],['#C1EE5A','#8AC62C','#F8FFE2'])},mint:{n:'Mint',t:T(['#B9F7D3','#74D9A6','#2B9468'],['#C8FADD','#85E0B2','#2B9468'])},teal:{n:'Teal',t:T(['#1789A6','#0C5A74','#CDF4FF'],['#2397B4','#126680','#CDF4FF'])},sky:{n:'Sky',t:T(['#86C5FF','#4E98E6','#F1F9FF'],['#98CEFF','#5EA4EC','#F1F9FF'])},lavender:{n:'Lavender',t:T(['#DDBEFF','#B384EE','#6B3CB0'],['#E6CDFF','#BE94F2','#6B3CB0'])},fuchsia:{n:'Fuchsia',t:T(['#E838C4','#A61A8E','#FFDDF7'],['#EF52CF','#B3279B','#FFDDF7'])},wine:{n:'Wine',t:T(['#8C1D49','#5C0E30','#FFC9DC'],['#9A2A57','#68163A','#FFC9DC'])},black:{n:'Black',t:T(['#2E2C2B','#161413','#D9D5CF'],['#3A3837','#201E1D','#D9D5CF'])},white:{n:'White',t:T(['#FFFFFF','#EDE5D6','#C9BCA3'],['#FFFFFF','#F2EBDE','#C9BCA3'])}};
let UP=false;
const C={};'rose coral ruby wine copper peach lemon lime mint emerald teal ice sky sapphire midnight crystal lavender purple fuchsia pink cocoa black silver white'.split(' ').forEach(k=>C[k]=C0[k]);
const PAL=[['red','Red','ruby'],['coral','Coral'],['orange','Orange','copper'],['peach','Peach'],['yellow','Yellow','lemon'],['lime','Lime'],['green','Green'],['emerald','Emerald'],['mint','Mint'],['teal','Teal'],['ice','Ice'],['sky','Sky'],['blue','Blue','sapphire'],['navy','Navy','midnight'],['purple','Purple'],['lavender','Lavender'],['magenta','Magenta','fuchsia'],['pink','Pink'],['rose','Rose'],['wine','Wine'],['brown','Brown','cocoa'],['black','Black'],['silver','Silver'],['white','White']];
C.gold={n:'Gold',t:T(['#F4C65E','#CF962C','#FFF6D6'],['#F9D377','#DBA540','#FFF6D6'])};
PAL.forEach(([k,n,old])=>{if(old)C[k]=C[old];if(C[k])C[k]={...C[k],n}});
const HEX=/^#[0-9a-f]{6}$/i,rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255),toHsl=h=>{const[a,b,c]=rgb(h),x=Math.max(a,b,c),n=Math.min(a,b,c),l=(x+n)/2,d=x-n;let q=0;if(d)q=x===a?((b-c)/d)%6:x===b?(c-a)/d+2:(a-b)/d+4;return[(q*60+360)%360,d?d/(1-Math.abs(2*l-1)):0,l]},fromHsl=(h,q,l)=>{const a=q*Math.min(l,1-l),t=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+t(0)+t(8)+t(4)};
const made={},tones=h=>made[h]||(made[h]=[0,.05].map(up=>{const[q,a,l]=toHsl(h),L=Math.min(.97,Math.max(.1,l+up*(l>.85?0:1)));return{base:fromHsl(q,a,L),shade:fromHsl(q,a*(l>.8?.75:1),L*(l>.8?.84:.7)),vein:l>.72?fromHsl(q,a*.8,L*.5):fromHsl(q,Math.min(1,a),.9)}}));
const CT=k=>C[k]?C[k].t:HEX.test(k)?tones(k.toLowerCase()):GR0,CN=k=>C[k]?C[k].n:HEX.test(k)?near(k):'Green',isC=k=>k==='green'||!!C[k]||HEX.test(k||'');
const lab=h=>{const c=rgb(h).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),l=Math.cbrt(.4122214708*c[0]+.5363325363*c[1]+.0514459929*c[2]),m=Math.cbrt(.2119034982*c[0]+.6806995451*c[1]+.1073969566*c[2]),q=Math.cbrt(.0883024619*c[0]+.2817188376*c[1]+.6299787005*c[2]);return[.2104542553*l+.793617785*m-.0040720468*q,1.9779984951*l-2.428592205*m+.4505937099*q,.0259040371*l+.7827717662*m-.808675766*q]};
const near=h=>{const a=lab(h);return[...PAL,['gold','Gold']].map(([k,n])=>{const b=lab(CT(k==='green'?'':k)[0].base);return[Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),n]}).sort((x,y)=>x[0]-y[0])[0][1]};
const BANDS=['#FF5A6E','#FF9A3D','#FFE14D','#57CE68','#3FB4FF','#A468FF'],RL=[{base:'#FF5A6E',shade:'#FF5A6E',vein:'#fff',rb:1}];const RB=T(['#F7A8A8','#E07F86','#FFF4D8'],['#F9D57E','#E2B24F','#FFF4D8'],['#A9E3A0','#78C374','#FFF4D8'],['#A3CBF6','#7AA6DE','#FFF4D8']),GR=T(['#19A76A','#1F6B45','#C7F0B5'],['#1D8958','#195440','#C7F0B5']),YG={base:'#7FD069',shade:'#4FA653',vein:'#E9FFD9'},LM=T(['#C4F542','#86CF1D','#FAFFE0'])[0];
const KIND={gift:['rose','Gifted subs'],tip:['emerald','Tipped'],bits:['crystal','Bits'],raid:['silver','Raided']};
const MARK={veins:['Veins',1],freckles:['Freckles',1],stripes:['Stripes',1],hearts:['Hearts',1],checks:['Checks',1],waves:['Waves',1],sprinkles:['Sprinkles',1],dipped:['Dipped',2],stars:['Stars',2],swirl:['Swirl',2],flowers:['Flowers',2],paws:['Paws',2],clovers:['Clovers',2],leopard:['Leopard',2],gem:['Gem cut',3],galaxy:['Galaxy',3],scales:['Scales',3],snowflakes:['Snowflakes',3],bolts:['Lightning',3]};
const EDGE={cream:['Cream','#FFF4D8'],blush:['Blush','#FF9DCF'],sky:['Sky','#7FD4FF'],lilac:['Lilac','#C4A6FF'],mint:['Mint','#8FF0C4'],night:['Night','#3A2A66'],red:['Red','#FF4D5E'],orange:['Orange','#FF8A35'],lime:['Lime','#BDEB3A'],teal:['Teal','#1FBDB0'],blue:['Blue','#3D86FF'],violet:['Violet','#8F45FF'],magenta:['Magenta','#F03CC0'],silver:['Silver','#A3AFBB']};
const AURA={sparkles:'Sparkles',fireflies:'Fireflies',petals:'Petals',orbit:'Little moons',bubbles:'Bubbles',love:'Hearts',snow:'Snowfall',butterflies:'Butterflies',music:'Music',autumn:'Autumn leaves',comet:'Comet',confetti:'Confetti'};
const P=(L,W)=>`M0 0C${f(-W*.18)} ${f(-L*.22)} ${f(-W*.6)} ${f(-L*.4)} ${f(-W*.53)} ${f(-L*.74)}C${f(-W*.46)} ${f(-L*1.03)} ${f(-W*.1)} ${f(-L*1.07)} 0 ${f(-L*.84)}C${f(W*.1)} ${f(-L*1.07)} ${f(W*.46)} ${f(-L*1.03)} ${f(W*.53)} ${f(-L*.74)}C${f(W*.6)} ${f(-L*.4)} ${f(W*.18)} ${f(-L*.22)} 0 0Z`;
const H=(L,W)=>`M0 0C${f(W*.18)} ${f(-L*.22)} ${f(W*.6)} ${f(-L*.4)} ${f(W*.53)} ${f(-L*.74)}C${f(W*.46)} ${f(-L*1.03)} ${f(W*.1)} ${f(-L*1.07)} 0 ${f(-L*.84)}Z`;
const hd=s=>`M0 ${f(s*.85)}C${f(-s*1.25)} ${f(-s*.05)} ${f(-s*.75)} ${f(-s*1.05)} 0 ${f(-s*.45)}C${f(s*.75)} ${f(-s*1.05)} ${f(s*1.25)} ${f(-s*.05)} 0 ${f(s*.85)}Z`;
const star=(x,y,r)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;d+=(i?'L':'M')+f(x+Math.cos(a)*q)+' '+f(y+Math.sin(a)*q)}return d+'Z'};
function marks(m,L,W,c,c2){const w=(k,o='')=>`fill="none" stroke="${c}" stroke-width="${f(L*k)}" stroke-linecap="round" stroke-linejoin="round" ${o}`;switch(m){
 case'freckles':return[[-.28,-.72,.085],[.28,-.74,.085],[-.2,-.46,.07],[.21,-.48,.07],[0,-.63,.085],[0,-.3,.055]].map(([x,y,r])=>`<circle cx="${f(W*x)}" cy="${f(L*y)}" r="${f(L*r)}" fill="${c}"/>`).join('');
 case'stripes':return`<path d="M${f(-W*.3)} ${f(-L*.36)}L0 ${f(-L*.16)}L${f(W*.3)} ${f(-L*.36)}M${f(-W*.44)} ${f(-L*.58)}L0 ${f(-L*.38)}L${f(W*.44)} ${f(-L*.58)}M${f(-W*.44)} ${f(-L*.82)}L0 ${f(-L*.61)}L${f(W*.44)} ${f(-L*.82)}" ${w(.085)}/>`;
 case'hearts':return[[-.25,-.7,.15],[.25,-.7,.15],[0,-.42,.15]].map(([x,y,s])=>`<path transform="translate(${f(W*x)} ${f(L*y)})" d="${hd(L*s)}" fill="${c}"/>`).join('');
 case'dipped':return`<path d="M${f(-W*.7)} ${f(-L*.56)}Q${f(-W*.32)} ${f(-L*.42)} 0 ${f(-L*.56)}T${f(W*.7)} ${f(-L*.56)}V${f(-L*1.2)}H${f(-W*.7)}Z" fill="${c}"/>`;
 case'stars':return`<path d="${star(-W*.24,-L*.7,L*.17)}${star(W*.25,-L*.66,L*.14)}${star(0,-L*.38,L*.12)}" fill="${c}"/>`;
 case'swirl':return[-1,1].map(d=>`<path d="M${f(d*W*.1)} ${f(-L*.3)}C${f(d*W*.55)} ${f(-L*.38)} ${f(d*W*.52)} ${f(-L*.88)} ${f(d*W*.24)} ${f(-L*.84)}C${f(d*W*.05)} ${f(-L*.8)} ${f(d*W*.12)} ${f(-L*.58)} ${f(d*W*.28)} ${f(-L*.64)}" ${w(.075)}/>`).join('');
 case'gem':return`<path d="M0 ${f(-L*.06)}L${f(W*.36)} ${f(-L*.6)}L0 ${f(-L*.84)}L${f(-W*.36)} ${f(-L*.6)}Z" fill="${c}" opacity=".38"/><path d="M0 ${f(-L*.06)}L${f(W*.36)} ${f(-L*.6)}L0 ${f(-L*.84)}L${f(-W*.36)} ${f(-L*.6)}ZM${f(-W*.36)} ${f(-L*.6)}H${f(W*.36)}M0 ${f(-L*.06)}V${f(-L*.84)}" ${w(.05)}/>`;
 case'galaxy':return`<path d="M${f(-W*.6)} ${f(-L*.72)}Q${f(-W*.1)} ${f(-L*.78)} 0 ${f(-L*.5)}T${f(W*.6)} ${f(-L*.3)}V${f(-L*.62)}Q${f(W*.2)} ${f(-L*.6)} ${f(W*.08)} ${f(-L*.8)}T${f(-W*.3)} ${f(-L*1.05)}Z" fill="${c}" opacity=".75"/><path d="${star(-W*.28,-L*.52,L*.1)}${star(W*.3,-L*.8,L*.12)}" fill="#fff"/><circle cx="${f(-W*.2)}" cy="${f(-L*.86)}" r="${f(L*.04)}" fill="#fff"/><circle cx="${f(W*.1)}" cy="${f(-L*.3)}" r="${f(L*.04)}" fill="#fff"/>`;
 case'checks':return`<g stroke="${c}" stroke-opacity=".5" stroke-width="${f(L*.13)}"><path d="M${f(-W*.27)} 0V${f(-L*1.2)}M${f(W*.27)} 0V${f(-L*1.2)}"/><path d="M${f(-W)} ${f(-L*.4)}H${f(W)}M${f(-W)} ${f(-L*.72)}H${f(W)}"/></g>`;
 case'waves':return`<path d="${[.3,.53,.76].map(y=>`M${f(-W*.75)} ${f(-L*y)}Q${f(-W*.56)} ${f(-L*(y+.13))} ${f(-W*.375)} ${f(-L*y)}T0 ${f(-L*y)}T${f(W*.375)} ${f(-L*y)}T${f(W*.75)} ${f(-L*y)}`).join('')}" ${w(.08)}/>`;
 case'sprinkles':return`<path d="${[[-.34,-.76,30],[-.08,-.72,-50],[.18,-.82,70],[.38,-.64,-20],[-.24,-.5,-70],[.1,-.52,20],[-.02,-.28,80]].map(([x,y,a])=>{const t=a*Math.PI/180,dx=Math.cos(t)*L*.065,dy=Math.sin(t)*L*.065;return`M${f(W*x-dx)} ${f(L*y-dy)}L${f(W*x+dx)} ${f(L*y+dy)}`}).join('')}" ${w(.085)}/>`;
 case'flowers':return[[-.25,-.71,.1],[.26,-.66,.09],[0,-.38,.085]].map(([x,y,z])=>`<g transform="translate(${f(W*x)} ${f(L*y)})">${[0,72,144,216,288].map(a=>`<circle transform="rotate(${a})" cy="${f(-L*z)}" r="${f(L*z*.72)}" fill="${c}"/>`).join('')}<circle r="${f(L*z*.55)}" fill="#F4C65E"/></g>`).join('');
 case'paws':return[[-.25,-.7,.15,-14],[.26,-.66,.14,14],[0,-.36,.125,0]].map(([x,y,z,a])=>`<g transform="translate(${f(W*x)} ${f(L*y)}) rotate(${a})" fill="${c}"><ellipse cy="${f(L*z*.38)}" rx="${f(L*z*.66)}" ry="${f(L*z*.52)}"/>${[[-.72,-.2],[0,-.55],[.72,-.2]].map(([p,q])=>`<circle cx="${f(L*z*p)}" cy="${f(L*z*q)}" r="${f(L*z*.3)}"/>`).join('')}</g>`).join('');
 case'clovers':return[[-.25,-.7,.088],[.26,-.66,.08],[0,-.36,.074]].map(([x,y,z])=>`<g transform="translate(${f(W*x)} ${f(L*y)}) rotate(45)" fill="${c}">${[0,90,180,270].map(a=>`<path transform="rotate(${a}) translate(0 ${f(-L*z)})" d="${hd(L*z)}"/>`).join('')}</g>`).join('');
 case'leopard':return[[-.3,-.76,.095,0],[.06,-.7,.085,120],[.35,-.64,.08,60],[-.18,-.48,.08,200],[.14,-.42,.075,300]].map(([x,y,z,a])=>`<circle transform="translate(${f(W*x)} ${f(L*y)}) rotate(${a})" r="${f(L*z)}" fill="none" stroke="${c}" stroke-width="${f(L*.062)}" stroke-dasharray="${f(L*z*2.3)} ${f(L*z*.8)}"/>`).join('')+[[-.02,-.88],[-.4,-.58],[.02,-.24],[.3,-.84]].map(([x,y])=>`<circle cx="${f(W*x)}" cy="${f(L*y)}" r="${f(L*.035)}" fill="${c}"/>`).join('');
 case'scales':{let d='';const z=L*.155;for(let j=0;j<6;j++)for(let i=-3;i<4;i++){const x=(i+(j%2?.5:0))*z*2;d+=`M${f(x-z)} ${f(-L*(.12+j*.17))}A${f(z)} ${f(z)} 0 0 1 ${f(x+z)} ${f(-L*(.12+j*.17))}`}return`<path d="${d}" ${w(.055)}/>`}
 case'snowflakes':return`<path d="${[[-.25,-.71,.15],[.26,-.66,.14],[0,-.36,.12]].map(([x,y,z])=>[0,60,120].map(a=>{const t=a*Math.PI/180+.26,p=Math.cos(t)*L*z,q=Math.sin(t)*L*z;return`M${f(W*x-p)} ${f(L*y-q)}L${f(W*x+p)} ${f(L*y+q)}`}).join('')).join('')}" ${w(.055)}/>`;
 case'bolts':return[[-.25,-.7,.19,-8],[.26,-.67,.18,10],[0,-.36,.15,0]].map(([x,y,z,a])=>`<path transform="translate(${f(W*x)} ${f(L*y)}) rotate(${a}) scale(${(L*z).toFixed(2)})" d="M.3 -1L-.6 .14H-.06L-.32 1L.62 -.26H.08Z" fill="${c}"/>`).join('');
 default:return`<path d="M${f(-W*.3)} ${f(-L*.64)}Q0 ${f(-L*.36)} ${f(W*.3)} ${f(-L*.64)}" ${w(m==='veins'?.085:.07,m==='veins'?'':'stroke-opacity=".75"')}/>`+(m==='veins'?`<path d="M${f(-W*.2)} ${f(-L*.4)}Q0 ${f(-L*.18)} ${f(W*.2)} ${f(-L*.4)}M0 ${f(-L*.1)}V${f(-L*.74)}" ${w(.06)}/>`:'')}}
const FIN={fade:'Fade',glitter:'Glitter',opal:'Opal',glass:'Stained glass',marble:'Marble',frost:'Frost',plush:'Plush',pixel:'Pixel',chrome:'Chrome',neon:'Neon',lava:'Lava'},FIN2=['fade','glass','marble','neon'],mx=(h,g,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.substr(i,2),16)*(1-k)+parseInt(g.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
function finish(k,L,W,t,tip,id){const box=`M${f(-W)} 0H${f(W)}V${f(-L*1.2)}H${f(-W)}Z`,half=`<path d="${H(L,W)}" fill="${O}" opacity=".13"/>`,gr=(a,s)=>`<linearGradient id="${id}f" gradientUnits="userSpaceOnUse" ${a}>${s.map((c,i)=>`<stop offset="${(i/(s.length-1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 if(k==='fade')return gr(`x1="0" y1="${f(-L*.12)}" x2="0" y2="${f(-L*.92)}"`,[t.base,mx(t.base,tip,.35),tip])+`<path d="${box}" fill="url(#${id}f)"/>`+half;
 if(k==='opal')return gr(`x1="${f(-W*.5)}" y1="${f(-L)}" x2="${f(W*.45)}" y2="${f(-L*.1)}"`,['#FF9FD6','#FFE08F','#8DF2CB','#8CCBFF','#C7A0FF'].map(c=>mx(c,t.base,.16)))+`<path d="${box}" fill="url(#${id}f)"/><path d="${H(L,W)}" fill="${O}" opacity=".06"/><path d="M${f(-W*.5)} ${f(-L*.42)}L${f(W*.3)} ${f(-L*1.02)}M${f(-W*.2)} ${f(-L*.32)}L${f(W*.5)} ${f(-L*.84)}" stroke="#fff" stroke-opacity=".6" stroke-width="${f(L*.075)}"/>`;
 if(k==='glass'){const c=[mx(t.base,'#FFFFFF',.42),t.base,mx(t.base,tip,.5),t.shade,mx(t.shade,'#FFFFFF',.24),mx(t.shade,tip,.35)],y1=f(-L*.36),y2=f(-L*.64),q=(x,a,b,z)=>`<path d="M0 ${a}H${f(x)}V${b}H0Z" fill="${z}"/>`,top=f(-L*1.2);return q(-W,y2,top,c[0])+q(-W,y1,y2,c[2])+q(-W,0,y1,c[1])+q(W,y2,top,c[4])+q(W,y1,y2,c[3])+q(W,0,y1,c[5])+`<path d="M0 0V${f(-L*.9)}M${f(-W*.7)} ${f(-L*.5)}Q${f(-W*.2)} ${f(-L*.28)} 0 ${y1}Q${f(W*.2)} ${f(-L*.28)} ${f(W*.7)} ${f(-L*.5)}M${f(-W*.7)} ${f(-L*.78)}Q${f(-W*.2)} ${f(-L*.56)} 0 ${y2}Q${f(W*.2)} ${f(-L*.56)} ${f(W*.7)} ${f(-L*.78)}" fill="none" stroke="${O}" stroke-width="${f(L*.06)}"/>`}
 if(k==='glitter')return[[-.24,-.78,.13],[.25,-.62,.15],[-.12,-.5,.1],[.1,-.88,.09],[.34,-.82,.08],[-.38,-.6,.085],[.08,-.34,.09],[-.02,-.68,.075],[.2,-.44,.07]].map(([x,y,z],i)=>`<g transform="translate(${f(W*x)} ${f(L*y)})"><g class="gl${i%3}"><path d="M0 ${f(-L*z)}Q0 0 ${f(L*z)} 0Q0 0 0 ${f(L*z)}Q0 0 ${f(-L*z)} 0Q0 0 0 ${f(-L*z)}Z" fill="${i%4===3?'#FFF1A8':'#fff'}" stroke="#fff" stroke-width="${f(L*.02)}"/></g></g>`).join('');
 const pa=(d,c,k,o=1)=>`<path d="${d.map(l=>l.map((q,i)=>(i?'L':'M')+f(W*q[0])+' '+f(L*q[1])).join('')).join('')}" fill="none" stroke="${c}" stroke-width="${f(L*k)}" stroke-opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`,same=tip===t.vein;
 if(k==='marble'){const c=same?t.base:tip,v=`M${f(-W*.6)} ${f(-L*.5)}C${f(-W*.3)} ${f(-L*.8)} ${f(-W*.12)} ${f(-L*.38)} ${f(W*.1)} ${f(-L*.62)}S${f(W*.42)} ${f(-L*.92)} ${f(W*.6)} ${f(-L*.74)}`,v2=`M${f(-W*.2)} ${f(-L*.02)}C${f(-W*.05)} ${f(-L*.3)} ${f(W*.18)} ${f(-L*.16)} ${f(W*.28)} ${f(-L*.44)}S${f(W*.5)} ${f(-L*.5)} ${f(W*.6)} ${f(-L*.42)}`,v3=`M${f(-W*.5)} ${f(-L*.88)}C${f(-W*.3)} ${f(-L*.76)} ${f(-W*.2)} ${f(-L*1.02)} ${f(W*.02)} ${f(-L*.9)}`;return`<path d="${box}" fill="${mx(same?t.base:t.base,'#FFFFFF',same?.74:.5)}"/><path d="${H(L,W)}" fill="${O}" opacity=".07"/><path d="${v}" fill="none" stroke="${c}" stroke-width="${f(L*.15)}" stroke-opacity=".32"/><path d="${v2}${v3}" fill="none" stroke="${c}" stroke-width="${f(L*.1)}" stroke-opacity=".28"/><path d="${v}${v2}${v3}" fill="none" stroke="${mx(c,O,.12)}" stroke-width="${f(L*.042)}" stroke-linecap="round"/>`}
 if(k==='frost')return gr(`x1="0" y1="${f(-L*.1)}" x2="0" y2="${f(-L*.86)}"`,[t.base,mx(t.base,'#DDF7FF',.4),'#F2FCFF'])+`<path d="${box}" fill="url(#${id}f)"/><path d="${H(L,W)}" fill="#2A8FB0" opacity=".13"/>`+pa([[[0,-.95],[0,-.34]],[[-.17,-.68],[0,-.54],[.17,-.68]],[[-.13,-.5],[0,-.4],[.13,-.5]],[[-.36,-.92],[-.32,-.56]],[[.36,-.92],[.32,-.56]],[[-.48,-.72],[-.33,-.64],[-.24,-.76]],[[.48,-.72],[.33,-.64],[.24,-.76]]],'#6CC6E4',.05)+pa([[[0,-.95],[0,-.34]],[[-.17,-.68],[0,-.54],[.17,-.68]]],'#FFFFFF',.022);
 if(k==='plush')return`<path d="${box}" fill="${mx(t.base,'#FFFFFF',.14)}"/><path d="${H(L,W)}" fill="${t.shade}" opacity=".4"/><path transform="translate(0 ${f(-L*.13)}) scale(.76)" d="${P(L,W)}" fill="none" stroke="${mx(t.vein,'#FFFFFF',.25)}" stroke-width="${f(L*.08)}" stroke-linecap="round" stroke-dasharray="${f(L*.13)} ${f(L*.15)}"/>`;
 if(k==='pixel'){const u=L*.165,z=[mx(t.base,'#FFFFFF',.42),t.base,mx(t.base,t.shade,.55),t.shade,mx(t.shade,O,.25)];let g='';const flat=UP;for(let j=-5;j<5;j++)for(let i=-5;i<5;i++){const px=(i+.5)*u,py=(j+.5)*u,lx=flat?px:(px+py)*.7071,ly=(flat?py:(py-px)*.7071)-L*.55;if(Math.abs(lx)>W*.75||ly>L*.12||ly<-L*1.2)continue;const n=(i*5+j*3+(i*j&3)+40)%4;g+=`<rect x="${f(i*u)}" y="${f(j*u)}" width="${f(u+.3)}" height="${f(u+.3)}" fill="${z[(lx<0?[0,1,1,2]:[1,2,3,4])[n]]}"/>`}return`<g transform="translate(0 ${f(-L*.55)}) ${flat?'':'rotate(-45)'}">${g}</g>`}
 if(k==='chrome')return gr(`x1="${f(-W*.12)}" y1="${f(-L)}" x2="${f(W*.12)}" y2="0"`,[mx(t.base,'#FFFFFF',.8),mx(t.base,'#FFFFFF',.35),mx(t.base,'#0C1420',.5),mx(t.base,'#0C1420',.3),mx(t.base,'#FFFFFF',.85),mx(t.base,'#FFFFFF',.3),mx(t.base,'#0C1420',.4)])+`<path d="${box}" fill="url(#${id}f)"/>`+half;
 if(k==='neon'){const c=same?mx(t.base,'#FFFFFF',.18):tip,q=`<path transform="translate(0 ${f(-L*.15)}) scale(.7)" d="${P(L,W)}" fill="none"`;return`<path d="${box}" fill="${mx(t.base,'#0A0C18',.84)}"/>${q} stroke="${c}" stroke-opacity=".4" stroke-width="${f(L*.32)}"/>${q} stroke="${c}" stroke-width="${f(L*.15)}"/>${q} stroke="${mx(c,'#FFFFFF',.72)}" stroke-width="${f(L*.055)}"/>`}
 if(k==='lava'){const d=[[[0,0],[.08,-.2],[-.12,-.38],[.06,-.56],[-.06,-.78],[.02,-1]],[[-.12,-.38],[-.34,-.48],[-.42,-.7],[-.56,-.76]],[[.06,-.56],[.28,-.6],[.36,-.84]],[[.08,-.2],[.28,-.36],[.5,-.44]],[[-.06,-.78],[-.24,-.88]]],hot=mx(t.base,'#FFFFFF',.12);return`<path d="${box}" fill="${mx('#2B1C1E',t.base,.1)}"/><path d="${H(L,W)}" fill="#000" opacity=".22"/>`+pa(d,hot,.2,.38)+pa(d,hot,.1)+pa(d,mx(t.base,'#FFFFFF',.72),.036)}
 return''}
function leaf(L,t,m,mc,rim,fin){const W=L*.98,d=P(L,W),s=Math.max(1.7,L*.08),id='c'+(++uid);
 return`<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${t.base}"/>${t.rb?`<g clip-path="url(#${id})">${BANDS.map((x,i)=>`<circle r="${f(L*[1.2,.84,.72,.6,.47,.33][i])}" fill="${x}"/>`).join("")}<path d="${H(L,W)}" fill="#102C20" opacity=".1"/></g>`:`<path d="${H(L,W)}" fill="${t.shade}"/><g clip-path="url(#${id})">${fin?finish(fin,L,W,t,mc||t.vein,id):''}${fin&&m==='plain'?'':marks(m,L,W,fin==='fade'?t.vein:mc||t.vein)}</g>`}<path d="M${f(-W*.42)} ${f(-L*.8)}Q${f(-W*.34)} ${f(-L*.98)} ${f(-W*.13)} ${f(-L*.95)}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="${f(L*.06)}" stroke-linecap="round"/>`+
 (rim?(rim.rb?`<linearGradient id="${id}r" gradientUnits="userSpaceOnUse" x1="${f(-W*.58)}" y1="${f(-L*.2)}" x2="${f(W*.58)}" y2="${f(-L*.9)}">${BANDS.map((x,i)=>`<stop offset="${(i/5)}" stop-color="${x}"/>`).join('')}</linearGradient>`:'')+`<path d="${d}" fill="none" stroke="${O}" stroke-width="${f(s*(rim.w?3.1:2.7))}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${rim.rb?`url(#${id}r)`:rim.c}" stroke-width="${f(s*(rim.w?1.75:1.35))}" stroke-linejoin="round"/>`:`<path d="${d}" fill="none" stroke="${O}" stroke-width="${f(s)}" stroke-linejoin="round"/>`)}
const own=s=>{if(!s.sub)return null;const l=s.look||{},w={};let cs=l.cs?l.cs.slice():l.c1===undefined&&l.c2===undefined?null:[l.c1===undefined?'purple':l.c1,l.c2||(l.c1===undefined?'purple':l.c1)];if(cs&&cs.length===2)cs=[cs[0],cs[1],cs[0],cs[1]];if(cs&&s.sub<2)cs=cs.map(()=>cs[0]);w.cs=cs||['purple','purple','purple','purple'];if(l.mark&&MARK[l.mark][1]<=s.sub)w.mark=l.mark;if(s.sub>1&&FIN[l.fin])w.fin=l.fin;if((w.mark||FIN2.includes(w.fin))&&(l.mc==='white'||isC(l.mc)))w.mc=l.mc;if(s.sub>2){if(l.edge)w.edge=l.edge;if(l.aura)w.aura=l.aura}w.custom=!!(l.cs||(cs&&cs.some(Boolean)&&(l.c1!==undefined||l.c2))||w.mark||w.edge||w.fin);return w};const designed=w=>w&&(w.custom||w.cs.some(Boolean)||w.mark||w.edge||w.fin);
const kinds=s=>['gift','tip','bits','raid'].filter(k=>s[k]);
const name=s=>{if(s.sub&&s.lucky&&s.gold)return'Jackpot Clover';const o=own(s),k=kinds(s);const u=o?[o.cs[3],o.cs[0],o.cs[1],o.cs[2]].filter((x,i,a)=>a.indexOf(x)===i):[];const c=o&&u.some(Boolean)?(u.length>2?u.length+'-colour':u.map((x,i)=>{const n=x?CN(x):'Green';return i?n.toLowerCase():n}).join(' & ')):k.length?C[KIND[k[0]][0]].n:s.gold?(s.gold>2?'Rainbow':'Golden'):'';return[s.gold&&(designed(o)||k.length)?'Gilded':'',c,s.lucky?'Lucky':'','Clover'].filter(Boolean).join(' ').replace(/^Clover$/,s.stage===1?'Seedling':'Green Clover')};
const SEASONS=[[3,'Ground leaves','leaves'],[10,'A flower','flower'],[25,'A braided vine','vine'],[50,'A vine arch','arch'],[100,'One leaf more','fifth']],MONTHS=[[3,'Small flower'],[6,'Full flower'],[12,'Double flower'],[24,'Double, with dew']];
const LY=(()=>{
 const two=(d,a,b,k,w)=>{const id='y'+(++uid);return`<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${a}"/><path clip-path="url(#${id})" d="M${f(k)} ${f(-999)}H999V999H${f(k)}Z" fill="${b}"/><path d="${d}" fill="none" stroke="${O}" stroke-width="${f(w)}" stroke-linejoin="round"/>`},W=r=>Math.max(1.6,r*.075);
 const leaves=r=>[-1,1].map(d=>`<g transform="translate(${f(d*r*.04)} ${f(r*.02)}) rotate(${d*63})">${two(`M0 0C${f(-r*.34)} ${f(-r*.2)} ${f(-r*.34)} ${f(-r*.66)} 0 ${f(-r*.86)}C${f(r*.34)} ${f(-r*.66)} ${f(r*.34)} ${f(-r*.2)} 0 0Z`,d<0?'#2DB673':'#1D8A58',d<0?'#1D8A58':'#2DB673',0,W(r))}<path d="M0 ${f(-r*.12)}V${f(-r*.62)}M0 ${f(-r*.3)}L${f(-r*.13)} ${f(-r*.44)}M0 ${f(-r*.3)}L${f(r*.13)} ${f(-r*.44)}" fill="none" stroke="#C7F0B5" stroke-width="${f(r*.045)}" stroke-linecap="round"/></g>`).join('');
 const flower=(r,c,x,y,z)=>`<g transform="translate(${f(x)} ${f(y)})">${B.flower(z*1.12,c)}</g>`;
 const stalk=(r,x,y)=>{const d=`M${f(r*.04)} ${f(-r*.1)}Q${f(x*.8)} ${f(-r*.06)} ${f(x)} ${f(y)}`;return`<path d="${d}" fill="none" stroke="${O}" stroke-width="${f(r*.19)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2DB673" stroke-width="${f(r*.085)}" stroke-linecap="round"/>`};
 const trunk=(r,y,c)=>{const t=y*.62,d=`M${f(-r*.36)} ${f(r*.05)}Q${f(-r*.17)} ${f(-r*.1)} ${f(-r*.15)} ${f(-r*.42)}L${f(-r*.1)} ${f(t)}H${f(r*.13)}L${f(r*.17)} ${f(-r*.42)}Q${f(r*.19)} ${f(-r*.1)} ${f(r*.4)} ${f(r*.05)}Q${f(r*.2)} ${f(r*.1)} ${f(r*.12)} ${f(0)}Q${f(r*.02)} ${f(r*.12)} ${f(-r*.08)} ${f(r*.01)}Q${f(-r*.18)} ${f(r*.1)} ${f(-r*.36)} ${f(r*.05)}Z`;return two(d,'#B57B4E','#83502F',r*.045,W(r)*1.05)+`<path d="M${f(-r*.07)} ${f(-r*.08)}Q${f(-r*.03)} ${f(-r*.2)} ${f(-r*.055)} ${f(-r*.27)}M${f(-r*.04)} ${f(-r*.64)}V${f(-r*.76)}" fill="none" stroke="#DDAE7E" stroke-width="${f(r*.045)}" stroke-linecap="round"/><path transform="translate(${f(r*.01)} ${f(-r*.44)})" d="${hd(r*.13)}" fill="${mx(c,'#FFFFFF',.15)}" stroke="#4A2A16" stroke-width="${f(r*.045)}" stroke-linejoin="round"/>`};
 const lantern=(r,y)=>{const x=-r*.62,t=-r*.83,h=r*.36;return`<path d="M${f(-r*.05)} ${f(-r*.62)}Q${f(-r*.32)} ${f(-r*.95)} ${f(x)} ${f(t)}" fill="none" stroke="${O}" stroke-width="${f(r*.18)}" stroke-linecap="round"/><path d="M${f(-r*.05)} ${f(-r*.62)}Q${f(-r*.32)} ${f(-r*.95)} ${f(x)} ${f(t)}" fill="none" stroke="#9A6540" stroke-width="${f(r*.085)}" stroke-linecap="round"/><radialGradient id="y${++uid}"><stop offset="0" stop-color="#D8FF6A" stop-opacity=".75"/><stop offset=".5" stop-color="#D8FF6A" stop-opacity=".25"/><stop offset="1" stop-color="#D8FF6A" stop-opacity="0"/></radialGradient><circle class="lkp" cx="${f(x)}" cy="${f(t+h*1.05)}" r="${f(r*.72)}" fill="url(#y${uid})"/><g transform="translate(${f(x)} ${f(t)})"><path d="M0 0V${f(h*.35)}" stroke="${O}" stroke-width="${f(r*.06)}"/>${two(`M${f(-h*.48)} ${f(h*.62)}Q0 ${f(h*.02)} ${f(h*.48)} ${f(h*.62)}Z`,'#B57B4E','#83502F',0,W(r)*.85)}${two(`M${f(-h*.4)} ${f(h*.62)}H${f(h*.4)}L${f(h*.32)} ${f(h*1.42)}H${f(-h*.32)}Z`,'#F4FFC2','#D3F26B',0,W(r)*.85)}${two(`M${f(-h*.44)} ${f(h*1.42)}H${f(h*.44)}V${f(h*1.62)}H${f(-h*.44)}Z`,'#B57B4E','#83502F',0,W(r)*.85)}<circle cx="${f(-h*.05)}" cy="${f(h*1.02)}" r="${f(h*.13)}" fill="#8CC63A"/></g>`};
 const heart0=(r,hs,c,mo)=>{let g='';const ring=(R,z,n,a0,a,b)=>{const at=Array.from({length:n},(_,i)=>a0+i*360/n),c=(q,fill,x='')=>`<circle transform="rotate(${q})" cy="${f(-R)}" r="${f(z)}" fill="${fill}" ${x}/>`;return at.map(q=>c(q,O,`stroke="${O}" stroke-width="${f(W(r)*1.5)}"`)).join('')+at.map((q,i)=>c(q,i%2?b:a)).join('')+at.map(q=>`<path transform="rotate(${q})" d="M0 ${f(-R+z*.2)}V${f(-R-z*.45)}" stroke="${mx(b,O,.18)}" stroke-width="${f(r*.035)}" stroke-linecap="round"/>`).join('')};if(mo>=24)g+=ring(r*.5,r*.175,8,22.5,mx(c,'#FFFFFF',.3),mx(c,'#FFFFFF',.05));if(mo>=6)g+=ring(r*(mo>=12?.375:.33),r*.15,8,0,'#FFFDF4','#F6E3BD');if(mo>=3)g+=`<path d="${hd(hs)}" fill="none" stroke="${O}" stroke-width="${f(hs*.78)}" stroke-linejoin="round"/><path d="${hd(hs)}" fill="none" stroke="#FFF4D8" stroke-width="${f(hs*.52)}" stroke-linejoin="round"/>`;return g};
 const gem=(h,c)=>`<path d="M${f(-h*.8)} ${f(-h*.3)}L0 ${f(-h*.12)}L0 ${f(h*.8)}Z" fill="${mx(c,'#FFFFFF',.35)}"/><path d="M${f(h*.8)} ${f(-h*.3)}L0 ${f(-h*.12)}L0 ${f(h*.8)}Z" fill="${mx(c,O,.3)}"/><path d="M${f(-h*.8)} ${f(-h*.3)}L${f(-h*.42)} ${f(-h*.62)}L0 ${f(-h*.4)}V${f(-h*.12)}Z" fill="#FFFFFF" opacity=".85"/><path d="M${f(h*.8)} ${f(-h*.3)}L${f(h*.42)} ${f(-h*.62)}L0 ${f(-h*.4)}V${f(-h*.12)}Z" fill="${mx(c,'#FFFFFF',.55)}"/>`;
 const VG=['#2FA86B','#1F6B45'],line=(d,r,w=1)=>`<path d="${d}" fill="none" stroke="${O}" stroke-width="${f(r*.17*w)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2FA86B" stroke-width="${f(r*.085*w)}" stroke-linecap="round"/>`,lf=(x,y,q,z,i=0)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${q})">${B.leaf(z,{base:i%2?'#19A76A':'#2FB878',shade:i%2?'#14784F':'#1F8A5B',hi:'#C7F0B5'},{builtin:true,w:.6})}</g>`,curl=(x,y,z,d,q=0)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${q})">${B.curl(z,d)}</g>`,FL=['#F7A8B8','#FFF4D8','#C9B8F2'];
 const pVine=(r,y,calm)=>{const T=-r*.92,A=r*.15,N=24,way=ph=>Array.from({length:N+1},(_,i)=>{const t=i/N;return(i?'L':'M')+f(Math.sin(t*Math.PI*3+ph)*A*(1-t*.25))+' '+f(T*t)}).join(''),st=(d,c)=>`<path d="${d}" fill="none" stroke="${O}" stroke-width="${f(r*.27)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${f(r*.15)}" stroke-linecap="round" stroke-linejoin="round"/>`,seg=(a,b,ph)=>{const n=8;return Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return(i?'L':'M')+f(Math.sin(t*Math.PI*3+ph)*A*(1-t*.25))+' '+f(T*t)}).join('')};return(calm?'':curl(-r*.42,-r*.52,r*.25,-1)+curl(r*.4,-r*.66,r*.2,1)+lf(-r*.1,-r*.38,-70,r*.42,1))+st(way(0),'#1F8A5B')+st(way(Math.PI),'#5CCB8A')+st(seg(.2,.46,0),'#1F8A5B')+st(seg(.86,1,0),'#1F8A5B')};
 const pArch=(r,y,tall)=>{const X=r*1.14,Y=r*(tall?1.36:1.13),on=q=>{const a=q*Math.PI/180;return[Math.cos(a)*X,y+Math.sin(a)*Y]};let g=line(`M${f(-X)} ${f(r*.02)}V${f(y)}A${f(X)} ${f(Y)} 0 0 1 ${f(X)} ${f(y)}V${f(r*.02)}`,r,.7);const[x,yy]=on(270);g+=lf(x,yy,-78,r*.3,0)+lf(x,yy,78,r*.3,1)+`<g transform="translate(${f(x)} ${f(yy)})">${B.flower(r*.2,FL[0])}</g>`;[[207,-1,1],[333,1,2]].forEach(([q,m,c],i)=>{const[a,b]=on(q);g+=lf(a,b,m*22,r*.29,i)+lf(a,b,m*158,r*.29,1-i)+`<g transform="translate(${f(a)} ${f(b)})">${B.flower(r*.175,FL[c])}</g>`});return g};
 const pHeart=(r,c,mo)=>{const lt=mx(c,'#FFFFFF',.35),cr='#FFF4D8',at=(z,k,n,rot)=>B.flower(r*z,k,{petals:n,rot});let g='';if(mo>=24)g+=at(.68,lt,8,22.5)+at(.54,cr,8,0);else if(mo>=12)g+=at(.62,lt,8,22.5)+at(.5,cr,8,0);else if(mo>=6)g+=at(.57,lt,8,22.5);else if(mo>=3)g+=at(.5,cr,5,36);return g};
 const pDew=(r,mo)=>mo>=24?[45,135,225,315].map(q=>`<g transform="rotate(${q}) translate(0 ${f(-r*.79)}) rotate(${-q})"><circle r="${f(r*.085)}" fill="#E9FBFF" stroke="${O}" stroke-width="${f(Math.max(.8,r*.035))}"/></g>`).join(''):'';
 return{pVine,pArch,pHeart,pDew,heart0,gem,two,W,leaves,flower,stalk,trunk,lantern}})();
const GROW=[0,.5,.6,.92,1.04],WHOLE=[0,.66,.76,.86,1.04];
const NOW=(()=>{const w=(z,k)=>f(z*k),RAIN=['#F7A8B8','#9ED8F5','#C9B8F2','#FFE27A'],
 pg=(p,z,c,k)=>`<path d="${p.map(([x,y],i)=>(i?'L':'M')+f(x*z)+' '+f(y*z)).join('')}Z" fill="${c}" stroke="${O}" stroke-width="${w(z,k)}" stroke-linejoin="round"/>`,
 BADGE={sub:z=>`<path d="${star(0,0,z)}" fill="#F4C65E" stroke="${O}" stroke-width="${w(z,.18)}" stroke-linejoin="round"/>`,
  vip:z=>pg([[-.9,-.3],[-.45,-.8],[.45,-.8],[.9,-.3],[0,.85]],z,'#F28BA8',.18)+`<path d="M${w(z,-.9)} ${w(z,-.3)}H${w(z,.9)}M${w(z,-.3)} ${w(z,-.3)}L0 ${w(z,.85)}L${w(z,.3)} ${w(z,-.3)}" fill="none" stroke="${O}" stroke-width="${w(z,.09)}"/>`,
  mod:z=>pg([[-.7,-.45],[.45,-.45],[.35,.7],[-.6,.7]],z,'#9ED8F5',.16)+[[O,.32],['#9ED8F5',.15]].map(([c,k])=>`<path d="M${w(z,.4)} ${w(z,-.2)}L${w(z,1.05)} ${w(z,-.75)}" stroke="${c}" stroke-width="${w(z,k)}" stroke-linecap="round"/>`).join('')+`<path d="M${w(z,-.62)} ${w(z,-.45)}Q${w(z,-.1)} ${w(z,-1.15)} ${w(z,.3)} ${w(z,-.45)}" fill="none" stroke="${O}" stroke-width="${w(z,.16)}"/>`},
 rosette=z=>[-1,1].map(d=>pg([[d*.2,.5],[d*.62,2],[d*.3,1.7],[d*.05,2.05],[-d*.1,.6]],z,d<0?'#F7A8B8':'#F28BA8',.14)).join('')+Array.from({length:10},(_,i)=>{const a=i*Math.PI/5;return`<circle cx="${w(z,Math.cos(a)*.78)}" cy="${w(z,Math.sin(a)*.78)}" r="${w(z,.38)}" fill="#F4C65E" stroke="${O}" stroke-width="${w(z,.12)}"/>`}).join('')+`<circle r="${w(z,.82)}" fill="#F4C65E"/><circle r="${w(z,.6)}" fill="#FFF4D8" stroke="${O}" stroke-width="${w(z,.1)}"/><path d="M${w(z,-.16)} ${w(z,-.2)}L${w(z,.06)} ${w(z,-.38)}V${w(z,.36)}M${w(z,-.14)} ${w(z,.36)}H${w(z,.26)}" fill="none" stroke="${O}" stroke-width="${w(z,.16)}" stroke-linecap="round" stroke-linejoin="round"/>`,
 at=(x,y,q,h)=>`<g transform="translate(${f(x)} ${f(y)})${q?` rotate(${q})`:''}">${h}</g>`,kick=z=>B.leaf(z,{base:'#53FC18',shade:'#2FB80C',hi:'#C8FFB0'},{builtin:true,w:.6});
 return(k,r,y,leaves,raised)=>{const bd=(k.badges||[]).filter(b=>BADGE[b]).slice(0,2),kl=k.plat==='kick';return{
  pre:kl&&!leaves?at(-r*.1,0,-58,kick(r*.6)):'',
  post:(kl&&leaves?at(r*.28,r*.03,66,kick(r*.56)):'')
   +bd.map((b,i)=>at((i-(bd.length-1)/2)*r*.46,-r*(raised?.2:.16),0,BADGE[b](r*.21))).join('')+(k.rain?at(-r*.3,-r*.66,0,B.flower(r*.19,RAIN[k.rain%4])):'')+(k.first?at(r*1.5,y-r*.2,10,rosette(r*.39)):'')}}})();
const ONTOP=k=>['air','gaps','leaf','top','face'].indexOf(ACCS.ZONE[k]||'top');
function plant(s,o={}){const R0=o.r||28,wa=own(s),w0=designed(wa)?wa:null,ks=kinds(s),big=s.lucky||s.gold||ks.length,st1=big?4:s.stage||4,st0=s.whole?4:st1,r=R0*(s.grow?(s.whole?WHOLE:GROW)[st1]:1),sn=s.seasons||0,mk=(k,need)=>sn>=need&&(!s.marks||s.marks.includes(k)),hun=mk('fifth',100),mL=mk('leaves',3),mF=mk('flower',10),mT=mk('vine',25),mN=mk('arch',50),mo=!s.marks||s.marks.includes('heart')?s.months||0:0,n=(st0<4?3:4)+(hun?1:0),rot=n===4&&!hun?45:0,tone=()=>{const h=s.color||'#F28BA8';return{base:mx(h,'#FFFFFF',.08),shade:mx(h,O,.24),vein:mx(h,'#FFFFFF',.7)}},y=-r*(st0===1?1.5:1.75);let g='';const lk=s.lucky?s.lk||'on':'',ring=lk==='eight';
 const gt=s.gold>2&&(s.rbow||'edge')!=='edge'?(s.rbow==='four'?RB:RL):GD,gm=s.gm||'half',half=s.gold&&gm==='half';const L=i=>{if(s.gold&&(gm==='full'||(!w0&&!ks.length)))return[gt[i%gt.length],'plain',null];if(half&&(ks.length&&w0&&!w0.custom?i===3:i%2))return[gt[i%gt.length],'plain',null];if(half&&!w0){const p=C[KIND[ks[(i/2)%ks.length]][0]].t;return[p[i/2],ks[(i/2)%ks.length]==='bits'?'gem':'plain',null]}const mine=w0&&(w0.custom||!(ks.length||half)||i%2===0);if(mine){const k=w0.cs[i%4],t=(k?CT(k):GR)[i%2];return[t,w0.mark||'plain',w0.mc&&w0.mc!==k?(w0.mc==='white'?'#FFFFFF':CT(w0.mc)[0].base):t.vein,w0.fin]}
  if(ks.length){const k=ks[w0?((i-1)/2)%ks.length:ks.length===1?0:ks.length===2?i%2:ks.length===3?[0,1,0,2][i]:i];const p=CT(KIND[k][0]);return[p[(w0?(i>1?1:0):i%2)],k==='bits'?'gem':'plain',null]}
  if(st0===2&&s.grow)return[i%2?{...YG,base:'#8FDA78'}:YG,'plain',null];return[GR[i%2],'plain',null]};
 const rim=s.gold?{c:'#FFD43B',w:1,rb:s.gold>2&&(s.rbow||'edge')==='edge'}:w0&&w0.edge?{c:base(w0.edge)}:null,jack=s.sub&&s.lucky&&s.gold,gl=jack?'#FFE27A':s.gold?'#FFD43B':ring?'#C4F542':wa&&wa.aura&&!lk?(wa.cs[0]?CT(wa.cs[0])[0].base:'#C7F0B5'):null,id='g'+(++uid);
 if(gl)g+=`<defs><radialGradient id="${id}"><stop offset="0" stop-color="${gl}" stop-opacity="${jack?.85:.5}"/><stop offset=".6" stop-color="${gl}" stop-opacity="${jack?.3:.16}"/><stop offset="1" stop-color="${gl}" stop-opacity="0"/></radialGradient></defs><circle cy="${f(y)}" r="${f(r*(jack?2.2:1.85))}" fill="url(#${id})"/>`;
 if(lk&&!ring){const mini=z=>[45,135,225,315].map((q,i)=>`<path d="${P(z,z)}" transform="rotate(${q})" fill="${i%2?'#A9E32E':'#C4F542'}" stroke="${O}" stroke-width="${f(Math.max(.8,z*.15))}" stroke-linejoin="round"/>`).join(''),lg='l'+(++uid);
  if(!s.gold)g+=`<defs><radialGradient id="${lg}"><stop offset="0" stop-color="#C4F542" stop-opacity=".75"/><stop offset=".55" stop-color="#C4F542" stop-opacity=".32"/><stop offset="1" stop-color="#C4F542" stop-opacity="0"/></radialGradient></defs><circle class="lkp" cy="${f(y)}" r="${f(r*2.05)}" fill="url(#${lg})"/>`;
  g+=[[-1.24,.27,0,1],[1.27,.24,-1.8,1],[-1.02,.2,-3.6,1],[-.6,.08,-2.4],[.62,.08,-4.4]].map(([x,z,d,c])=>`<g transform="translate(${f(r*x)} ${f(-r*.12)})"><g class="lkm" style="--ry:${f(-r*(c?2.35:1.2))}px;animation-delay:${d}s">${c?mini(r*z):`<circle r="${f(r*z)}" fill="#D8FF6A"/>`}</g></g>`).join('')}
 const st=`M0 0Q${f(r*.18)} ${f(y*.5)} 0 ${f(y)}`;const PS=s.set!=='tree';if(PS&&mN&&st0>1)g+=LY.pArch(r,y,hun);if(mL)g+=LY.leaves(r);if(st0>2&&!mF&&!mT)g+=`<g transform="translate(${f(r*.07)} ${f(y*.36)}) rotate(62)">${B.leaf(r*.62,{base:GR[0].base,shade:GR[0].shade,hi:GR[0].vein},{builtin:true,w:.6})}</g>`;const pot=(s.extra||[]).some(k=>ACCS.POT[k]),fx=r*.62,fy=-r*.5,up=st0>1;if(mF&&up&&!pot)g+=LY.stalk(r,fx,fy);g+=`<path d="${st}" fill="none" stroke="${O}" stroke-width="${f(r*.24)}" stroke-linecap="round"/><path d="${st}" fill="none" stroke="#1F6B45" stroke-width="${f(r*.12)}" stroke-linecap="round"/>`;if(mN&&up&&!PS)g+=LY.lantern(r,y);if(mT&&up)g+=PS?LY.pVine(r,y,mN):LY.trunk(r,y,s.color||'#F28BA8');if(mF&&up&&!pot)g+=LY.flower(r,s.color||'#F28BA8',fx,fy,r*.29);g+=`<g transform="translate(0 ${f(y)})">`;
 const EX=[s.acc==='shades'?'sunglasses':s.acc,...(s.extra||[])].filter(k=>k&&ACCS.SH[k]).sort((a,b)=>ONTOP(a)-ONTOP(b)).map(k=>ACCS.place(k,r,s.color||'#F28BA8',hun?5:n,st0,o.near)),PT=pot&&(mF||mT||mN)&&st0>1,ex=l=>{const h=EX.filter(e=>e.layer===l).map(e=>e.svg).join('');return PT&&l==='ground'?`<g transform="scale(.86)">${h}</g>${mF?LY.flower(r,s.color||'#F28BA8',r*.52,-r*.54,r*.24):''}`:h};g+=ex('back');
 if(ring)for(let i=0;i<4;i++)g+=`<g transform="rotate(${i*90})">${leaf(r*1.3,LM,'plain')}</g>`;
 if(st0===1){const t=w0&&w0.cs[0]?CT(w0.cs[0])[0]:YG;g+=[-58,58].map(q=>`<g transform="rotate(${q})">${B.leaf(r*1.15,{base:t.base,shade:t.shade,hi:t.vein},{builtin:true,w:.62})}</g>`).join('');if(hun)g+=leaf(r*.95,tone(),'plain')}else for(let q=0;q<n;q++){const i=hun?(q+1)%n:q,five=hun&&!i,[t,m,mc,fi]=five?[tone(),'plain',null]:L(hun?i-1:i);g+=`<g transform="rotate(${rot+i*360/n})${n===5?` scale(${five?.92:.86} ${five?1.07:1})`:''}">${leaf(r*1.02,t,m,mc,rim,fi)}</g>`}
 const gid='h'+(++uid),lp=P(r*1.02,r*1.02*.98),bp=P(r*1.3,r*1.3*.98);const glim=`<clipPath id="${gid}">${ring?[0,1,2,3].map(i=>`<path d="${bp}" transform="rotate(${i*90})"/>`).join(''):''}${Array.from({length:n},(_,i)=>`<path d="${lp}" transform="rotate(${rot+i*360/n})"/>`).join('')}</clipPath><linearGradient id="${gid}g"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><g clip-path="url(#${gid})"><g transform="rotate(24)"><rect class="glim" x="${f(-r*.6)}" y="${f(-r*2)}" width="${f(r*1.2)}" height="${f(r*4)}" fill="url(#${gid}g)" style="--gx:${f(r*1.9)}px"/></g></g>`;const hs=r*(st0===1?.42:mo>=12&&s.set==='tree'?.4:.34);if(st0>1)g+=glim;g+=(PS?st0>1?LY.pHeart(r,s.color||'#F28BA8',mo)+LY.pDew(r,mo):'':LY.heart0(r,hs,s.color||'#F28BA8',st0>1?mo:0))+`<path d="${hd(hs)}" fill="${s.color||'#F28BA8'}" stroke="${O}" stroke-width="${f(hs*.22)}" stroke-linejoin="round"/><ellipse cx="${f(-hs*.38)}" cy="${f(-hs*.38)}" rx="${f(hs*.22)}" ry="${f(hs*.13)}" fill="#fff" opacity=".8" transform="rotate(-35 ${f(-hs*.38)} ${f(-hs*.38)})"/>`;if(st0>1&&mo>=12&&!PS)g+=LY.gem(hs,s.color||'#F28BA8');g+=ex('head');const sd=ex('side');if(sd)g+=`<g class="fl">${sd}</g>`;g+='</g>'+ex('stem')+ex('ground');
 const sp=(x,yy,z,c)=>`<g class="tw ${c}" transform="translate(${f(x)} ${f(yy)})">${B.sparkle(z)}</g>`;const a=wa&&wa.aura;
 if(s.gold||a==='sparkles')g+=sp(r*1.3,y-r*1.05,r*.24,'a')+sp(-r*1.35,y-r*.8,r*.18,'b')+sp(r*1.35,y+r*.55,r*.14,'b');
 if(a==='fireflies')g+=[[1.35,-.7],[-1.4,-.2],[-.7,-1.55],[1.1,.75]].map(([x,q],i)=>`<g class="ff f${i}" transform="translate(${f(r*x)} ${f(y+r*q)})"><g><circle r="${f(r*.2)}" fill="#E9FF7A" opacity=".35"/><circle r="${f(r*.09)}" fill="#F6FFC0"/></g></g>`).join('');
 if(a==='petals')g+=[[1.35,-.8,20],[-1.35,-1,-40],[-1.2,.5,70],[1.25,.6,-15]].map(([x,q,t],i)=>`<g class="ff f${i}" transform="translate(${f(r*x)} ${f(y+r*q)}) rotate(${t})"><g><ellipse rx="${f(r*.1)}" ry="${f(r*.19)}" fill="${i%2?'#FFC2DD':'#FF9DCF'}" stroke="${O}" stroke-width="${f(r*.04)}"/></g></g>`).join('');
 if(a==='orbit')g+=`<g transform="translate(0 ${f(y)})"><g class="orb">${[0,120,240].map((q,i)=>`<circle transform="rotate(${q})" cx="${f(r*1.55)}" r="${f(r*(i?.12:.17))}" fill="${['#FFF4D8','#C4A6FF','#7FD4FF'][i]}" stroke="${O}" stroke-width="${f(r*.05)}"/>`).join('')}</g></g>`;
 const ar=(L,cls,fn)=>L.map(([x,q,z,d,t],i)=>`<g transform="translate(${f(r*x)} ${f(y+r*q)})"><g class="${cls}" style="--d:${f(r*.6)}px;animation-delay:${d}s"><g transform="rotate(${t||0})">${fn(r*z,i)}</g></g></g>`).join(''),ow=k=>`stroke="${O}" stroke-width="${f(Math.max(.9,r*k))}" stroke-linejoin="round" stroke-linecap="round"`;
 if(a==='bubbles')g+=ar([[-1.35,-.2,.2,0],[1.38,.2,.25,-1.5],[-1.1,-1.15,.13,-2.8],[1.2,-1.05,.17,-3.6],[-1.5,.75,.12,-.8]],'up',z=>`<circle r="${f(z)}" fill="#C9F1FF" fill-opacity=".5" ${ow(.035)}/><circle r="${f(z*.8)}" fill="none" stroke="#E9FBFF" stroke-width="${f(Math.max(.8,z*.2))}"/><path d="M${f(-z*.55)} ${f(-z*.05)}A${f(z*.55)} ${f(z*.55)} 0 0 1 ${f(-z*.05)} ${f(-z*.55)}" fill="none" stroke="#fff" stroke-width="${f(Math.max(1,z*.24))}" stroke-linecap="round"/>`);
 if(a==='love')g+=ar([[-1.4,-.05,.27,0,-12],[1.42,.25,.3,-1.6,10],[-1.15,-1.15,.2,-3,-16],[1.25,-1,.24,-3.8,14]],'up',(z,i)=>`<path d="${hd(z)}" fill="${['#FF6F9F','#FF9DCF','#F0475F','#FFC2DD'][i]}" ${ow(.045)}/>`);
 if(a==='snow')g+=ar([[-1.4,-.75,.18,0],[1.36,-1,.2,-1.3],[-1.15,.45,.14,-2.6],[1.42,.35,.15,-3.4],[.35,-1.5,.13,-.7],[-.6,-1.4,.12,-2]],'dn',z=>{const d=[0,60,120].map(q=>{const t=q*Math.PI/180;return`M${f(-Math.cos(t)*z)} ${f(-Math.sin(t)*z)}L${f(Math.cos(t)*z)} ${f(Math.sin(t)*z)}`}).join('');return`<path d="${d}" stroke="${O}" stroke-width="${f(z*.62)}" stroke-linecap="round"/><path d="${d}" stroke="#F4FCFF" stroke-width="${f(z*.32)}" stroke-linecap="round"/>`});
 if(a==='butterflies')g+=[[1.4,-.85,.62,8,'#FF9DCF'],[-1.42,-.3,.56,-14,'#7FD4FF'],[-1.0,-1.45,.44,6,'#FFD98A']].map(([x,q,z,t,c],i)=>`<g class="ff f${i}" transform="translate(${f(r*x)} ${f(y+r*q)}) rotate(${t})"><g>${ACCS.mini('butterfly',r*z,c)}</g></g>`).join('');
 if(a==='music')g+=ar([[-1.4,0,.26,0,-10],[1.38,.15,.28,-1.6,10],[-1.15,-1.15,.2,-3,-6],[1.25,-1.05,.22,-3.9,12]],'up',(z,i)=>{const d=i%2?`M${f(-z*.55)} ${f(z*.55)}V${f(-z*.7)}L${f(z*.65)} ${f(-z*.95)}V${f(z*.3)}`:`M${f(z*.1)} ${f(z*.55)}V${f(-z*.95)}Q${f(z*.2)} ${f(-z*.45)} ${f(z*.7)} ${f(-z*.3)}`,b=i%2?[[-.8,.55],[.4,.3]]:[[-.15,.55]],c=['#FFF4D8','#C4A6FF','#8FF0C4','#FF9DCF'][i];return`<path d="${d}" fill="none" stroke="${O}" stroke-width="${f(z*.56)}" stroke-linecap="round" stroke-linejoin="round"/>${b.map(([p,q])=>`<ellipse cx="${f(z*p)}" cy="${f(z*q)}" rx="${f(z*.36)}" ry="${f(z*.28)}" fill="${c}" stroke="${O}" stroke-width="${f(z*.36)}"/>`).join('')}<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(z*.22)}" stroke-linecap="round" stroke-linejoin="round"/>${b.map(([p,q])=>`<ellipse cx="${f(z*p)}" cy="${f(z*q)}" rx="${f(z*.36)}" ry="${f(z*.28)}" fill="${c}"/>`).join('')}`});
 if(a==='autumn')g+=ar([[-1.42,-.6,.28,0,-30],[1.4,-.9,.3,-1.5,35],[-1.15,.5,.24,-2.9,60],[1.4,.4,.25,-3.8,-20],[-.75,-1.45,.2,-.9,15]],'dn',(z,i)=>`<path d="M0 ${f(z)}C${f(-z*.95)} ${f(z*.3)} ${f(-z*.7)} ${f(-z*.6)} 0 ${f(-z)}C${f(z*.7)} ${f(-z*.6)} ${f(z*.95)} ${f(z*.3)} 0 ${f(z)}Z" fill="${['#F2913D','#D9502E','#E9B93A','#B5482F','#F2913D'][i]}" ${ow(.04)}/><path d="M0 ${f(z*1.35)}V${f(-z*.45)}" fill="none" stroke="${O}" stroke-width="${f(Math.max(.8,z*.13))}" stroke-linecap="round"/>`);
 if(a==='confetti')g+=ar([[-1.42,-.8,.13,0,20],[1.4,-1.05,.14,-.9,-30],[-1.2,.35,.13,-1.8,60],[1.45,.3,.13,-2.6,15],[-.7,-1.45,.12,-3.3,-20],[.45,-1.55,.13,-4,40],[1.2,-.35,.1,-2.2,70],[-1.5,-.15,.1,-1.2,-50]],'dn',(z,i)=>{const c=['#FF5A6E','#FFE14D','#3FB4FF','#57CE68','#A468FF','#FF9A3D','#FF9DCF','#FFFFFF'][i];return i%3===2?`<circle r="${f(z*.8)}" fill="${c}" ${ow(.035)}/>`:`<rect x="${f(-z)}" y="${f(-z*.6)}" width="${f(z*2)}" height="${f(z*1.2)}" fill="${c}" ${ow(.035)}/>`});
 if(a==='comet')g+=`<g transform="translate(0 ${f(y)})"><g class="orb fast">${(()=>{const R=r*1.52,at=q=>[Math.cos(q*Math.PI/180)*R,Math.sin(q*Math.PI/180)*R];const seg=(a0,a1,w0,c,o)=>{const p=at(a0),q=at(a1);return`<path d="M${f(p[0])} ${f(p[1])}A${f(R)} ${f(R)} 0 0 1 ${f(q[0])} ${f(q[1])}" fill="none" stroke="${c}" stroke-width="${f(r*w0)}" stroke-opacity="${o}" stroke-linecap="round"/>`},p=at(-32);return seg(-112,-32,.07,'#7FD4FF',.45)+seg(-88,-32,.12,'#A6E3FF',.6)+seg(-62,-32,.17,'#E6F8FF',.85)+`<path transform="translate(${f(p[0])} ${f(p[1])}) rotate(20)" d="${star(0,0,r*.27)}" fill="#FFE27A" ${ow(.05)}/>`})()}</g></g>`;
 if(jack)g+=sp(-r*.75,y-r*1.6,r*.2,'b')+sp(r*.55,y-r*1.75,r*.15,'a')+sp(-r*1.6,y+r*.3,r*.15,'a');
 const CH={gift:'gift',tip:'tip',bits:'gem',raid:'raid'};let front='';const tight=ks.length>1&&s.pride&&!s.baby;ks.forEach((k,i)=>{const h=ACCS.CHARM[CH[k]];if(h&&tight)front+=`<g transform="translate(${f(-r*(.72+i*.5))} ${f(r*.02)})">${h(r*.25,1)}</g>`;else if(h)g+=`<g transform="translate(${f(-r*(.62+i*.62))} 0)">${h(r*.3,1)}</g>`});if(s.fx){const pc={gift:q=>`<ellipse rx="${f(r*.11)}" ry="${f(r*.19)}" fill="${q%2?'#F28BA8':'#F9C9BE'}" stroke="${O}" stroke-width="${f(r*.04)}"/>`,tip:()=>`<circle r="${f(r*.17)}" fill="#F4C65E" stroke="${O}" stroke-width="${f(r*.045)}"/><circle r="${f(r*.09)}" fill="none" stroke="#D9A23E" stroke-width="${f(r*.035)}"/>`,bits:q=>`<path d="M0 ${f(-r*.22)}L${f(r*.16)} 0L0 ${f(r*.22)}L${f(-r*.16)} 0Z" fill="${q%2?'#A6D6F8':'#B3A4F5'}" stroke="${O}" stroke-width="${f(r*.04)}" stroke-linejoin="round"/>`,raid:()=>`<path d="M${f(-r*.13)} ${f(-r*.2)}L${f(r*.2)} ${f(-r*.08)}L${f(-r*.13)} ${f(r*.05)}Z" fill="#DCE6EF" stroke="${O}" stroke-width="${f(r*.04)}" stroke-linejoin="round"/>`,sub:q=>`<path d="${star(0,0,r*.19)}" fill="${q%2?'#A264FF':'#EDE2FF'}" stroke="${O}" stroke-width="${f(r*.04)}"/>`}[s.fx];g+=[-105,-72,-38,38,72,105].map((a,q)=>{const t=a*Math.PI/180,sx=Math.sin(t),cy=-Math.cos(t),k=[0,.12,.06][q%3];return`<g class="bst" style="--bx:${f(sx*r*.85)}px;--by:${f(cy*r*.85)}px;animation-delay:${k}s"><g transform="translate(${f(sx*r*.95)} ${f(y+cy*r*.95)}) rotate(${f(a*.6)}) scale(1.35)">${pc(q)}</g></g>`}).join('')}if(s.pride&&s.set!=='tree'&&mN&&st0>1)g+=ACCS.pride(s.pride,r,st0,!!s.baby,.8);else if(s.pride)g=ACCS.pride(s.pride,r,st0,!!s.baby,mN&&st0>1&&s.set==='tree'?.98:.52)+g;g+=front;
 if(s.baby)g=`<g transform="translate(${f(-r*1.16)} 0) rotate(-7)">${plant({sub:s.sub,look:{...s.look,aura:''},color:s.color,gold:s.gold},{r:r*.4,inner:1})}</g>`+g;if(o.today){const t=NOW(o.today,r,y,mL,pot||s.acc==='duckfloat'||(s.extra||[]).includes('duckfloat'));g=t.pre+g+t.post}if(o.inner)return g;const w=r*4.2,h=r*4;return`<svg class="pl" width="${f(w)}" height="${f(h)}" viewBox="${f(-w/2)} ${f(-h+r*.1)} ${f(w)} ${f(h)}"><g class="sw">${g}</g></svg>`}
const cmd=s=>{if(!s.sub)return'';const w=own(s),l=s.look||{},auto=!l.cs&&l.c1===undefined&&l.c2===undefined;const T4=[w.cs[3],w.cs[0],w.cs[1],w.cs[2]].map(k=>k||'green'),same=T4.every(k=>k===T4[0]),alt=T4[0]===T4[2]&&T4[1]===T4[3];const p=[...(auto?[]:same?[T4[0]]:alt?T4.slice(0,2):T4),...(FIN2.includes(w.fin)?[w.mark,w.fin]:[w.fin,w.mark]),w.mc,w.edge&&w.edge+' edge',w.aura&&(w.aura==='orbit'?'moons':w.aura)].filter(Boolean);return'!leaf '+(p.join(' ')||'auto')};
for(const k in C)C[k].w=k;const HEART={pink:'#F6B3C4',rose:'#F28BA8',red:'#F07167',peach:'#FFC09F',orange:'#F9A35B',gold:'#F4C65E',yellow:'#FBE38E',mint:'#C7F0B5',green:'#8FD16A',sky:'#9ED8F5',blue:'#7FA8F5',lilac:'#C9B8F2',purple:'#B48BE8',cream:'#FFF4D8',white:'#FFFFFF',ruby:'#D9264A',wine:'#8F2248',magenta:'#E546B8',violet:'#7D3FE0',navy:'#3A4E9C',aqua:'#6FE8DC',teal:'#1FA79B',lime:'#C6EE3C',brown:'#94603C',black:'#2C2F36'};
PAL.forEach(([k])=>{HEART[k]=CT(k)[0].base});const base=k=>HEX.test(k||'')?k:HEART[k]||(EDGE[k]&&EDGE[k][1])||CT(k)[0].base;
const one=(k,o={})=>{UP=true;try{return one_(k,o)}finally{UP=false}},one_=(k,o)=>{const t=(k?CT(k):GR)[0],z=o.size||44;return`<svg width="${z}" height="${z}" viewBox="-13 -23.5 26 26">${leaf(20,t,o.mark||'plain',o.mc?(o.mc==='white'?'#FFFFFF':CT(o.mc)[0].base):t.vein,o.edge?{c:base(o.edge)}:null,o.fin)}</svg>`};const hue=k=>(k?CT(k):GR)[0].base;
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),FOOT={pot:'claypot',cup:'cuppot',basket:'basket',baby:'baby'},MOVES={moons:'orbit'};for(const k in AURA)if(k!=='orbit')MOVES[k]=k;
const petAt=(ws,i)=>{const w=ws[i]==='grey'?'gray':ws[i],n=ws[i+1]==='grey'?'gray':ws[i+1],coat=(p,c)=>has(ACCS.COAT,p)&&ACCS.COAT[p].includes(c)?(ACCS.COAT[p][0]===c?p:p+'-'+c):'';
 if(has(ACCS.PET,w))return coat(w,n)&&ws[i+2]!=='edge'?[coat(w,n),2]:[w,1];return n&&!has(C,w)&&coat(n,w)&&!coat(n,ws[i+2]==='grey'?'gray':ws[i+2])?[coat(n,w),2]:null},petIn=ws=>{let p='';for(let i=0;i<ws.length;i++){const a=petAt(ws,i);if(a){p=a[0];i+=a[1]-1}}return p};
const read=words=>{const L={},r={look:L},cols=[],col=w=>w==='green'||has(C,w)||HEX.test(w);
 for(let i=0;i<words.length;i++){const w=words[i],pet=petAt(words,i);if(words[i+1]==='edge'&&(has(EDGE,w)||col(w))){L.edge=w;i++;continue}const mark=has(MARK,w),fin=has(FIN,w);
  if(mark||fin){if(mark)L.mark=w;else L.fin=w;const n=mark||FIN2.includes(w)?words[i+1]:'';if(n&&words[i+2]!=='edge'&&col(n)){L.mc=n;i++}}
  else if(col(w))cols.push(w==='green'?'':w);else if(w==='auto')r.auto=true;else if(has(MOVES,w))L.aura=MOVES[w];else if(has(FOOT,w)){r.base=FOOT[w];delete r.pet}else if(pet){r.pet=pet[0];i+=pet[1]-1;delete r.base}}
 if(cols.length){const[a,b,c,d]=cols;L.cs=cols.length===1?[a,a,a,a]:cols.length===2?[b,a,b,a]:[b,c,d||'',a]}return r};
const word=w=>HEX.test(w)?'x'+w.slice(1).toLowerCase():w,LOY=[...SEASONS.map(x=>x[2]),'heart'],step=(L,n)=>L.reduce((a,[k])=>n>=k?k:a,0),foot=Object.fromEntries(Object.entries(FOOT).map(([a,b])=>[b,a]));
const link=v=>{const q=['t='+(v.level||0)],L=v.look||{},add=(k,a)=>{a=a.filter(Boolean);if(a.length)q.push(k+'='+a.map(word).join('-'))};
 const leaf=L.cs||L.mark||L.fin||L.edge||L.aura?cmd({sub:3,look:L}).trim().split(' ').slice(1):[];add('leaf',[...leaf.filter(w=>w!=='auto'),foot[v.base],v.pet]);add('wear',v.acc||[]);add('heart',[v.heart]);if(HEX.test(v.color||''))add('chat',[v.color]);
 if(v.marks)add('marks',v.marks.length?v.marks:['off']);const s=step(SEASONS,v.seasons||0),m=step(MONTHS,v.months||0);if(s)q.push('s='+s);if(m)q.push('m='+m);if(v.whole)q.push('w=1');add('got',(v.items||[]).filter(k=>has(ACCS.MONTH,k)));return q.join('&')};
const unlink=text=>{const q={};String(text||'').replace(/^#/,'').slice(0,800).toLowerCase().split('&').forEach(p=>{const i=p.indexOf('=');if(i>0)q[p.slice(0,i)]=p.slice(i+1).split('-').map(w=>/^x[0-9a-f]{6}$/.test(w)?'#'+w.slice(1):w)});
 if(!has(q,'t'))return null;const g=k=>has(q,k)?q[k]:[],n=(L,k)=>{const x=Number(g(k)[0]);return L.some(e=>e[0]===x)?x:0},r=read(g('leaf')),h=g('heart')[0]||'',c=g('chat')[0]||'',v={level:[1,2,3].includes(Number(q.t[0]))?Number(q.t[0]):0,look:r.look,base:FOOT[g('leaf').filter(w=>has(FOOT,w)).pop()]||'',pet:r.pet||petIn(g('leaf'))};
 v.acc=[...new Set(g('wear').filter(w=>has(ACCS.NAME,w)||has(ACCS.SUBN,w)))].slice(0,2);v.heart=has(HEART,h)||HEX.test(h)?h:'';v.color=HEX.test(c)?c:'';if(has(q,'marks'))v.marks=LOY.filter(k=>q.marks.includes(k));v.seasons=n(SEASONS,'s');v.months=n(MONTHS,'m');if(g('w')[0]==='1')v.whole=true;v.items=[...new Set(g('got').filter(w=>has(ACCS.MONTH,w)))];return v};
const SETS=[['Cherry blossom',['rose','pink','white','lavender']],['Ocean breeze',['navy','teal','sky','ice']],['Campfire',['wine','red','orange','#f4c65e']],['Midnight garden',['navy','purple','silver','#5b6fae']],['Autumn harvest',['#b5482f','orange','brown','peach']],['Cotton candy',['pink','sky','lavender','white']],['Enchanted forest',['emerald','mint','green','yellow']]];
return{read,link,unlink,SETS,PAL,HEX,base,CN,isC,SEASONS,MONTHS,one,hue,P,FIN,FIN2,C,KIND,MARK,EDGE,AURA,HEART,plant,name,own,cmd}})();

;
const ROUND=2;
const $=i=>document.getElementById(i),X={sub:0,sel:-1,fx:'',look:{},acc:'',acc2:'',two:0,base:'',pet:'',pride:'',heart:'',stage:4,ev:{},bg:'',off:{},marks:null,tg:'heart',hue:'',fence:''};let KEEP=null,START=null;let tab='acc';
const hc=()=>X.heart?CL.base(X.heart):X.hue||'#F28BA8';
const LOCK='<svg class="lk" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 7V5a4 4 0 0 1 8 0v2h1v8H3V7zm2 0h4V5a2 2 0 0 0-4 0z"/></svg>',NONE='<svg class="x" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="15" fill="none" stroke="#CFE3D2" stroke-width="3.5"/><path d="M11.5 32.5l21-21" stroke="#CFE3D2" stroke-width="3.5"/></svg>';
const HP='M0 8.5C-12.5 -.5 -7.5 -10.5 0 -4.5C7.5 -10.5 12.5 -.5 0 8.5Z',heartSvg=(c,z=44)=>'<svg width="'+z+'" height="'+z+'" viewBox="-13 -13 26 26"><path d="'+HP+'" fill="'+c+'" stroke="#102C20" stroke-width="2" stroke-linejoin="round" transform="translate(0 1) scale(1.12)"/><path d="M-6.5 -3.5Q-5.5 -6 -3 -6" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.8" stroke-linecap="round"/></svg>';
let BARE=0;const crop=(s,r,z,b=[-1.9,-3.35,3.8,3.5])=>BARE?'':CL.plant(s,{r}).replace(/width="[^"]*" height="[^"]*" viewBox="[^"]*"/,'width="'+z+'" height="'+Math.round(z*b[3]/b[2])+'" viewBox="'+b.map(v=>(v*r).toFixed(1)).join(' ')+'"');
const ZOOM={head:[-1.62,-3.34,3.24,2.72],side:[-1.1,-3.34,3.24,2.72],stem:[-1.62,-2.6,3.24,2.72],ground:[-1.02,-2.6,3.24,2.72]};
const T={acc:['Wear',0],heart:['Colors',0],leaf:['Leaves',1],edge:['Extras',2],ev:['Live',0]};
const ACN={...ACCS.NAME,...ACCS.SUBN},POT={...ACCS.POT,baby:'Baby clover'},needs=()=>{const L=X.look,c=L.cs,q=[];const a=(t,n)=>q.push([t,n]);if(ACCS.SUBN[X.acc])a(1,ACN[X.acc]);if(X.acc2)a(3,'Two accessories');if(c&&c.some(x=>x!==c[0]))a(2,'A color for each leaf');else if(c)a(1,'Leaf color');if(L.mark)a(CL.MARK[L.mark][1],CL.MARK[L.mark][0]+' pattern');if(L.fin)a(2,CL.FIN[L.fin]+' leaves');if(X.base)a(2,POT[X.base]);if(L.edge)a(3,'Colored edge');if(L.aura)a(3,CL.AURA[L.aura]);if(X.pet)a(3,ACCS.PET[X.pet]);return q},lvl=()=>Math.max(X.sub,...needs().map(q=>q[0]));
const whole=()=>!!(X.saved||X.none||X.pride||(START?design()!==START.was||X.heart!==START.heart:X.acc||X.acc2||X.heart||X.base||X.pet||X.look.cs||Object.values(X.look).some(Boolean)));
const onGround=k=>(ACCS.ZONE[k]||'top')==='ground',foot=()=>X.pet?'':X.base,spec=()=>({sub:lvl(),look:X.look,acc:(X.pet||X.base)&&onGround(X.acc)?'':X.acc,extra:[(X.pet||X.base)&&onGround(X.acc2)?'':X.acc2,X.pet,foot()==='baby'?'':foot()].filter(Boolean),baby:foot()==='baby',pride:X.pride,color:hc(),stage:X.stage,grow:1,whole:whole(),fx:X.fx,...(X.marks?{marks:X.marks}:{}),...X.ev}),mine=()=>(CL.own({sub:3,look:X.look})||{}).cs,first=()=>mine().find(Boolean)||'sapphire',base=()=>({sub:lvl(),look:{...X.look,aura:'',edge:X.look.edge},color:hc()});
const icon=k=>({acc:ACCS.icon('crown','#F28BA8',30),heart:heartSvg(hc(),30),leaf:CL.one(lvl()?CL.own(spec()).cs[3]:'',{size:30}),edge:CL.one('sapphire',{fin:'opal',size:30}),ev:crop({lucky:1,color:'#FFF4D8'},12,32)}[k]);
const btn=(g,v,on,pic,t,need=0,tag='',how='')=>{if(v===''&&X.sub<need)on=false;return '<button data-g="'+g+'" data-v="'+v+'" data-n="'+need+'" aria-pressed="'+!!on+'" class="'+(on?'on ':'')+(X.sub<need?'lock':'')+(how==='gone'?' gone':'')+'">'+pic+'<span>'+t+'</span>'+(tag?'<i'+(how?' class="'+how+'"':'')+'>'+(X.sub<need&&!/only$/.test(tag)&&!how?LOCK:'')+tag+'</i>':'')+'</button>'};
const group=(t,need,h,c='',lab='')=>'<div class="grp'+(X.sub<need?' no':'')+'"><span>'+t+'</span><em>'+(X.sub<need?LOCK:'')+(lab||(need?(need<3?'Tier '+need+' and up':'Tier 3'):'Free'))+'</em></div><div class="opts '+c+'">'+h+'</div>';
const isLeaf=v=>['-1','0','1','2','3'].includes(String(v));
const curColor=()=>{const L=X.look,c=L.cs;if(X.tg==='heart')return X.heart||null;if(X.tg==='mc')return L.mc||null;if(X.tg==='edge')return L.edge||null;if(!c)return null;const v=X.tg==='-1'?c[0]:c[+X.tg];return X.tg==='-1'&&c.some(x=>x!==v)?undefined:v};
const four=(i,c=mine())=>'<svg width="46" height="46" viewBox="-19 -19 38 38">'+[0,1,2,3].map(q=>'<path d="'+CL.P(17,16.6)+'" transform="rotate('+(45+90*q)+')" fill="'+CL.hue(c[q])+'" stroke="#102C20" stroke-width="1.6" opacity="'+(i<0||i===q?1:.2)+'"/>').join('')+'</svg>';
const zoomOf=k=>ZOOM[ACCS.PLACE[k]]||(ACCS.PLACE[k]==='back'?[-2.05,-3.5,4.1,3.44]:ZOOM.head),accTile=(k,need,...tag)=>btn('acc',k,X.acc===k||X.acc2===k,crop({...base(),acc:k},26,96,zoomOf(k)),ACN[k],need,...tag);
const YEAR=Object.values(ACCS.MONTH),got=k=>!!START&&START.got.includes(k),monthTile=k=>{const m=ACCS.MONTH[k],i=YEAR.indexOf(m),n=new Date().getMonth(),s=m.slice(0,3);return accTile(k,1,...(!START?[m+' only']:got(k)?['\u2713 Yours','yours']:i===n?['Now: '+s,'now']:[(i>n?'From ':'')+s,'gone']))};
const sameSet=q=>!!X.look.cs&&setOf(q).every((c,i)=>c===X.look.cs[i]),setOf=q=>[q[1],q[2],q[3],q[0]].map(c=>c==='green'?'':c);
const act1=d=>'<svg class="act" width="48" height="48" viewBox="-16 -16 32 32"><path d="'+d+'" fill="#F4C65E" fill-rule="evenodd" stroke="#102C20" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const STAYS='<p class="who">Your design always stays. Gifts, tips, bits and raids add a short burst and a small token at its foot. A plant without a design changes color instead.</p>';
const panels={acc:()=>{const two=group('Two at once',3,btn('two','1',X.two,crop({...base(),acc:'sunglasses',extra:['bunnyears']},26,96,ZOOM.head),X.two?'Pick two below':'Wear two',3),'big'),ward=group('Sub wardrobe',1,Object.keys(ACCS.SUBN).filter(k=>!ACCS.MONTH[k]).map(k=>accTile(k,1)).join(''),'big')+group('One new each month',1,Object.keys(ACCS.MONTH).map(monthTile).join(''),'big')+'<p class="who">Chat while subbed in that month and it is yours to keep. You wear it while you are subbed.</p>',flags=group('Pride flag',0,btn('pride','',!X.pride,NONE,'None')+Object.entries(ACCS.PRIDE).map(([k,[t]])=>btn('pride',k,X.pride===k,ACCS.prideIcon(k,44),t)).join(''),'big')+'<p class="who">Goes with any accessory. To take only the flag off: !plant nopride</p>',free=group('Accessory',0,btn('acc','',!X.acc,crop(base(),26,96,ZOOM.head),'None')+Object.keys(ACCS.NAME).map(k=>accTile(k,0)).join(''),'big');return X.sub>2?two+ward+free+flags:X.sub?ward+free+flags+two:free+flags+ward+two},
heart:()=>{const L=X.look,cs=L.cs,TG=[['heart','Heart',0,heartSvg(hc(),40)],['-1','All leaves',1,four(-1)],['3','Top left',2,four(3)],['0','Top right',2,four(0)],['2','Bottom left',2,four(2)],['1','Bottom right',2,four(1)]];if(L.mark||CL.FIN2.includes(L.fin))TG.push(['mc',L.mark?'Pattern':'2nd color',L.mark?1:2,CL.one(first(),{mark:L.mark,fin:CL.FIN2.includes(L.fin)?L.fin:'',mc:L.mc===first()?'':L.mc,size:42})]);TG.push(['edge','Border',3,CL.one(first(),{edge:L.edge||'silver',size:42})]);if(!TG.some(x=>x[0]===X.tg))X.tg='heart';const me=TG.find(x=>x[0]===X.tg),leafy=isLeaf(X.tg),g=leafy?'col':X.tg,cur=curColor(),need=me[2],sp={heart:['','Chat color'],mc:['','Auto'],edge:['','No border']}[X.tg]||(X.sub?['auto','Auto']:null);
return group('What to color',0,TG.map(([k,t,n,pic])=>btn('tg',k,X.tg===k,pic,t,n)).join(''),'tiny tgs',' ')+group(leafy?(X.tg==='-1'?'Leaf color':me[1]+' leaf'):me[1]+(X.tg==='edge'?'':' color'),need,CL.PAL.map(([k,n])=>{const v=k==='green'&&g==='col'?'':k,on=cur===k||(k==='green'&&cur==='');return'<button class="dot'+(on?' on':'')+'" data-g="'+g+'" data-v="'+v+'" data-n="'+need+'" aria-pressed="'+on+'" aria-label="'+n+'" title="'+n+'" style="--c:'+CL.base(k)+'"></button>'}).join('')+(sp?'<button class="auto'+(cur===null?' on':'')+'" data-g="'+g+'" data-v="'+sp[0]+'" data-n="'+need+'" aria-pressed="'+(cur===null)+'">'+sp[1]+'</button>':''),'dots')+group('Ready color sets',2,CL.SETS.map(([t,q],i)=>btn('set',i,sameSet(q),four(-1,setOf(q)),t,2)).join(''),'sets')},
leaf:()=>group('Pattern',1,btn('mark','',!X.look.mark,NONE,'None',1)+Object.entries(CL.MARK).map(([k,[t,n]])=>btn('mark',k,X.look.mark===k,CL.one(first(),{mark:k,mc:X.look.mc===first()?'':X.look.mc}),t,n,n>1?'Tier '+n:'')).join(''))+group('Special leaves',2,btn('fin','',!X.look.fin,NONE,'None',2)+Object.entries(CL.FIN).map(([k,t])=>btn('fin',k,X.look.fin===k,CL.one(first(),{fin:k,mc:X.look.mc===first()?'':X.look.mc,size:58}),t,2)).join(''),'big'),
edge:()=>panels.more(),
more:()=>group('At its foot',2,btn('base','',!X.base,NONE,'Nothing',2)+Object.entries(POT).map(([k,t])=>btn('base',k,X.base===k,crop({...base(),...(k==='baby'?{baby:1}:{extra:[k]})},24,92,[-1.9,-2.75,3.8,2.95]),t,2)).join(''),'big')+(ROUND<2?'':group('Pet',3,btn('pet','',!X.pet,NONE,'None',3)+ACCS.PETS.map(k=>{const on=X.pet.split('-')[0]===k,v=on?X.pet:k;return btn('pet',v,on,ACCS.icon(v,hc(),70),ACCS.PET[k],3)}).join(''),'big')+(ACCS.COAT[X.pet.split('-')[0]]?group('Its coat',3,(p=>ACCS.COAT[p].map((c,i)=>btn('coat',i?p+'-'+c:p,X.pet===(i?p+'-'+c:p),ACCS.icon(i?p+'-'+c:p,hc(),70),c[0].toUpperCase()+c.slice(1),3)).join(''))(X.pet.split('-')[0]),'big'):'')+group('Moving around it',3,btn('aura','',!X.look.aura,NONE,'None',3)+Object.entries(CL.AURA).map(([k,t])=>btn('aura',k,X.look.aura===k,crop({sub:3,look:{...X.look,aura:k},color:'#FFF4D8'},19,86),t,3)).join(''),'big')),
ev:()=>(ROUND<2?'':group('What it does',1,[['chat','Chat','M-9 -8H9Q12 -8 12 -5V3Q12 6 9 6H0L-6 11V6H-9Q-12 6 -12 3V-5Q-12 -8 -9 -8Z',0],['enter','Arrive','M0 -12L3 -4L11 -4L5 1.500L7.500 10L0 5L-7.500 10L-5 1.500L-11 -4L-3 -4Z',1],['emote','Send an emote','M0 10C-14 0 -9 -12 0 -5C9 -12 14 0 0 10Z',1],['dance','!dance','M-5 8A3.500 3.500 0 1 1 -5.100 8V-9L9 -12V4A3.500 3.500 0 1 1 8.900 4V-6L-2 -4',1],['jump','!jump','M0 -12L9 -2H4V11H-4V-2H-9Z',1],['hug','!hug a friend','M-5 6C-14 0 -11 -8 -5 -4C1 -8 4 0 -5 6ZM6 10C-1 5 1 -1 6 2C11 -1 13 5 6 10Z',1]].map(([k,t,d,n])=>btn('do',k,false,act1(d),t,n,n?'':'Free')).join(''),'big')+STAYS)+group('Hugs from others',0,[['on','Put up a fence','M-12 -4L-9 -8L-6 -4V-1H-3V-4L0 -8L3 -4V-1H6V-4L9 -8L12 -4V10H6V7H3V10H-3V7H-6V10H-12ZM-6 2V4H-3V2ZM3 2V4H6V2Z'],['off','Hugs welcome','M0 10C-14 0 -9 -12 0 -5C9 -12 14 0 0 10Z']].map(([v,t,d])=>btn('fence',v,X.fence===v,act1(d),t)).join(''),'big','Your choice')+'<p class="who">'+(ROUND<2?'Hugs between clovers come later. With a fence, nobody will be able to touch yours.':'With a fence, nobody else can hug, bonk or touch your clover.')+' It stays up until you open it, and nobody is told.</p>'+group('How much you chatted',0,[[1,'First message'],[2,'3 messages'],[3,'15 messages'],[4,'35 messages']].map(([v,t])=>btn('stage',v,X.stage==v,crop(whole()?{...base(),acc:X.acc,stage:v,grow:1,whole:1}:{stage:v,grow:1,color:'#FFF4D8'},18,72),t)).join(''),'big')+'<p class="who">'+(whole()?'Your own clover is complete from your first message. Chatting makes it bigger.':'A new clover starts as a seedling. Once you pick a look, it comes back complete every stream and only grows bigger.')+'</p><p class="who"><p class="who">Loyalty has its own place on your clover, and no tier can buy it. Showing up grows the plant. Staying subbed grows the heart.</p>'+group('Streams you came to',0,CL.SEASONS.map(([k,t])=>btn('ev-seasons',k,X.ev.seasons===k,crop({...base(),seasons:k},24,96,[-1.9,-3.4,3.8,3.6]),t,0,k+' streams')).join(''),'big','Preview')+group('Months subbed',0,CL.MONTHS.map(([k,t])=>btn('ev-months',k,X.ev.months===k,crop({...base(),months:k},24,96,[-1.9,-3.4,3.8,3.6]),t,0,k+' months')).join(''),'big','Preview')+group('Which ones show',0,[...CL.SEASONS.map(([k,t,w])=>[w,t,{seasons:k}]),['heart','Heart',{months:12}]].map(([w,t,s])=>btn('marks',w,!X.marks||X.marks.includes(w),crop({...base(),...s,marks:[w]},24,96,[-1.9,-3.4,3.8,3.6]),t)).join(''),'big','Your choice')+group('Things you can earn',0,[['lucky',1,'Lucky Clover',{lucky:1}],['gold',1,'Golden clover',{gold:1}],['gold',3,'Rainbow: 3 finds',{gold:3}],['gift',1,'Gifted subs',{gift:1}],['tip',1,'Tipped',{tip:1}],['bits',1,'Bits',{bits:1}],['raid',1,'Raided',{raid:1}]].map(([k,v,t,s])=>btn('ev-'+k,v,X.ev[k]===v,crop({...s,color:'#FFF4D8'},18,72),t)).join(''),'big')+(ROUND<2?STAYS:'')};
const worn=()=>[X.acc,X.acc2].filter(Boolean).join(' ');
const plantCmd=()=>{const o=X.off,S=START||{},w=[!START||worn()!==S.acc||(X.none&&!S.saved)?worn()||(o.acc||S.acc?'none':''):'',!START||X.heart!==S.heart?X.heart||(o.heart||S.heart?'auto':''):'',X.pride||(o.pride?'nopride':'')].filter(Boolean);return w.length?'!plant '+w.join(' '):''};
const leafCmd=()=>{const xt=[X.base&&(X.base==='cuppot'?'cup':X.base==='claypot'?'pot':X.base),X.pet.replace('-',' ')].filter(Boolean);if(!X.sub)return'';const c=CL.cmd(spec()).trim(),auto=c==='!leaf auto';return!auto||xt.length?[auto?'!leaf':c,...xt].join(' '):(START?START.leaf:X.off.leaf)?X.wipe?'!leaf reset':c:''};
const waiting=lines=>{const W=START&&START.wait;if(!W||!lines.length)return'';const f=W.full,gone=[],p=lines.find(x=>x.startsWith('!plant ')),l=lines.find(x=>x.startsWith('!leaf ')),z=k=>ACCS.ZONE[k]||'top';if(l==='!leaf reset')gone.push(...W.names.filter(q=>!q[2]));else if(l){if(f.look.cs&&X.sub<2&&(X.look.cs||[])[3]!==f.look.cs[3])gone.push(...W.names.filter(q=>/leaf$/.test(q[1])));if(X.look.mark)gone.push(...W.names.filter(q=>/ pattern$/.test(q[1])))}if(p&&worn()!==START.acc)for(const k of [f.acc,f.acc2].filter(Boolean))if(!START.acc.includes(k)&&(!X.acc||!(f.acc2&&z(k)!==z(X.acc)&&k!==X.acc)))gone.push([0,ACN[k]]);
const lost=[...new Set(gone.map(q=>q[1]))].filter(t=>t!=='Two accessories'),keep=W.names.map(q=>q[1]).filter(t=>!lost.includes(t)&&!(t==='Two accessories'&&gone.some(q=>q[0]===0)));return(keep.length?'<p class="mon">Still saved for your next sub: '+keep.join(', ')+'.</p>':'')+(lost.length?'<p class="mon">This takes the place of what was waiting: '+lost.join(', ')+'.</p>':'')};
const marksCmd=()=>X.marks?'!marks '+(X.marks.join(' ')||'off'):X.off.marks||(START&&START.marks)?'!marks on':'';
const design=()=>JSON.stringify([X.acc,X.acc2,X.base,X.pet,Object.entries(X.look).filter(q=>q[1]).sort()]);
let shown='';function panel(){const key=tab+JSON.stringify([X.sub,base()]);if(tab!=='acc'||key!==shown){shown=key;$('op').innerHTML=panels[tab]();return}
BARE=1;const t=document.createElement('template');t.innerHTML=panels[tab]();BARE=0;const a=$('op').querySelectorAll('button'),b=t.content.querySelectorAll('button');if(a.length!==b.length){shown='';return panel()}b.forEach((q,i)=>{a[i].className=q.className;a[i].setAttribute('aria-pressed',q.getAttribute('aria-pressed'));const u=a[i].querySelector('span'),v=q.querySelector('span');if(u&&v&&u.textContent!==v.textContent)u.textContent=v.textContent})}
function draw(){$('un').hidden=!PAST.length;const s=spec(),f=document.activeElement,fk=f&&f.dataset&&f.closest('.lab')?['g','v','t','tab','copy'].filter(k=>f.dataset[k]!=null).map(k=>'[data-'+k+'="'+f.dataset[k]+'"]').join(''):'';$('st').className='stage '+X.bg;$('bg').textContent=X.bg?'Dark game':'Bright game';$('pl').innerHTML=CL.plant(s,{r:60});$('rl').innerHTML=CL.plant(s,{r:36});$('nm').textContent=CL.name(s);
$('ti').innerHTML=['Free','Tier 1','Tier 2','Tier 3'].map((t,i)=>'<button data-t="'+i+'" aria-pressed="'+(X.sub===i)+'" class="'+(X.sub===i?'on':'')+'">'+t+'</button>').join('');$('tb').innerHTML=Object.entries(T).map(([k,[t,n]])=>'<button data-tab="'+k+'" aria-pressed="'+(tab===k)+'" class="'+(tab===k?'on':'')+'">'+icon(k)+t+(X.sub<n?LOCK:'')+'</button>').join('');panel();const J={ev:[...(ROUND<2?[]:['What it does']),'Fence','Growing','Streams','Months','On or off','Earn'],acc:X.sub>2?['Wear two','Wardrobe','Monthly','Accessories','Pride']:X.sub?['Wardrobe','Monthly','Accessories','Pride','Wear two']:['Accessories','Pride','Wardrobe','Monthly','Wear two'],leaf:['Pattern','Special leaves'],heart:['What to color','Color','Ready sets'],edge:['At its foot','Pet','Around it']}[tab]||[];$('jp').innerHTML=J.slice(0,document.querySelectorAll('#op .grp').length).map((t,i)=>'<button data-j="'+i+'">'+t+'</button>').join('')+(tab==='leaf'&&(X.look.mark||CL.FIN2.includes(X.look.fin))?'<button data-go="mc">Pick its color</button>':'');own();
const L0=START||{},a=plantCmd(),b=leafCmd()===L0.leaf?'':leafCmd(),mk=marksCmd()===L0.marks?'':marksCmd(),fc=X.fence?'!fence'+(X.fence==='off'?' off':''):'',lines=[a,b,mk,fc].filter(Boolean),waits=START&&START.waits===design();const N=needs().filter(q=>q[0]>X.sub),nt=Math.max(0,...N.map(q=>q[0]));if(!nt)KEEP=JSON.stringify({acc:X.acc,acc2:X.acc2,two:X.two,base:X.base,pet:X.pet,look:X.look});$('tag').hidden=!nt;$('tag').innerHTML=nt?LOCK+'Trying on tier '+nt:'';if(nt)$('sy').innerHTML='<h3>'+(waits?'Your sub parts':'This look needs tier '+nt)+'</h3><p>'+(waits?'Saved, and back with your next sub: ':'')+[...new Set(N.map(q=>q[1]))].join(', ')+'</p><div class="get"><a href="https://www.twitch.tv/subs/luckybeepo" target="_blank" rel="noopener">Subscribe on Twitch</a><button id="strip">Back to my clover</button></div>';else $('sy').innerHTML='<h3>'+(lines.length>1?'Paste these in chat, one by one':lines.length||!START?'Paste this in chat':'Opened from your link')+'</h3>'+lines.map(c=>'<div class="row"><code>'+c+'</code><button data-copy="'+c+'">Copy</button></div>').join('')+([X.acc,X.acc2].filter(q=>ACCS.MONTH[q]&&!got(q)).map(q=>'<p class="mon">'+ACN[q]+' only if you chatted while subbed in '+ACCS.MONTH[q]+'.</p>').join(''))+waiting(lines)+(lines.length?'<small>To start over: !plant reset'+(X.sub?' and !leaf reset':'')+'</small>':START?'<p>This is your clover. Change something, and the line for it shows up here.</p><small>A pride flag is never part of the link. Yours stays on.</small>':'<p>'+(X.sub?'Nothing to paste yet. Your clover turns Twitch purple by itself.':'Pick something and your line shows up here.')+'</p>');if(fk){const e=document.querySelector('.lab '+fk);if(e)e.focus({preventScroll:true})}}
function put(v){const L=X.look;if(X.tg==='heart'){X.heart=v;X.off.heart=0}else if(X.tg==='mc')L.mc=v;else if(X.tg==='edge')L.edge=v;else if(X.tg==='-1')L.cs=[v,v,v,v];else{const c=(L.cs||(CL.own(spec())||{cs:['','','','']}).cs).slice();c[+X.tg]=v;L.cs=c}if(X.tg!=='heart'){X.off.leaf=1;X.wipe=0}return true}
function own(){const o=$('ow'),on=tab==='heart';o.hidden=!on;if(!on)return;const c=curColor(),h=c==null?'':c===''?CL.base('green'):CL.base(c);$('cw').value=(h||'#8a2be2').toLowerCase();$('cx').value=h.toUpperCase()}
function fitLevel(){const now={acc:X.acc,acc2:X.acc2,two:X.two,base:X.base,pet:X.pet,look:X.look};if(KEEP)Object.assign(X,JSON.parse(KEEP));if(!KEEP||needs().some(q=>q[0]>X.sub))Object.assign(X,now);const L=X.look,k=X.sub;if(k<1&&X.acc2&&ACCS.SUBN[X.acc]&&!ACCS.SUBN[X.acc2])X.acc=X.acc2;if(ACCS.SUBN[X.acc]&&k<1)X.acc='';if(k<3){X.acc2='';X.two=0;X.pet='';L.edge='';L.aura=''}if(k<2){X.base='';L.fin='';if(!L.mark)L.mc='';if(L.cs&&L.cs.some(x=>x!==L.cs[0]))L.cs=k?[L.cs[3],L.cs[3],L.cs[3],L.cs[3]]:undefined}if(L.mark&&CL.MARK[L.mark][1]>k){L.mark='';L.mc=''}if(!k)X.look={};if(X.pet||X.base){if(onGround(X.acc))X.acc='';if(X.pet)X.base=''}X.sel=-1}
function startOver(){X.fence='';X.none=X.saved=X.wipe=0;X.tg='heart';X.off={};X.marks=null;X.pride='';X.look={};X.acc2='';X.two=0;X.base='';X.pet='';X.acc='';X.heart='';X.ev={};X.stage=4;X.sel=-1}
function openLink(h=location.hash){const v=CL.unlink(h);if(!v)return;if(ROUND<2){v.pet='';delete v.look.aura}startOver();PAST=[];shown='';START=KEEP=null;const full={acc:v.acc[0]||'',acc2:v.acc[1]||'',base:v.base,pet:v.pet,look:v.look},put=()=>Object.assign(X,JSON.parse(JSON.stringify(full)));Object.assign(X,{sub:v.level,saved:v.whole?1:0,heart:v.heart,hue:v.color,marks:v.marks||null,ev:{seasons:v.seasons,months:v.months}});put();X.two=X.acc2?1:0;
const names=needs().filter(q=>q[0]>X.sub).map(q=>[...q,q[1]==='Two accessories'||q[1]===ACN[X.acc]||q[1]===ACN[X.acc2]]),locked=names.length>0,waits=locked?design():'',was=design();if(locked){fitLevel();KEEP=JSON.stringify({acc:X.acc,acc2:X.acc2,two:X.two,base:X.base,pet:X.pet,look:X.look})}START={got:v.items,waits,was,wait:locked?{full,names}:null,saved:X.saved,acc:worn(),heart:X.heart,leaf:leafCmd(),marks:marksCmd()};if(locked)put()}
const MEM='clover-last',memo=f=>{try{return f(localStorage)}catch(e){return null}},remember=()=>memo(m=>m.setItem(MEM,CL.link({level:X.sub,look:X.look,base:X.base,pet:X.pet,acc:[X.acc,X.acc2].filter(Boolean),heart:X.heart,marks:X.marks}))),forget=()=>memo(m=>m.removeItem(MEM));
function openMine(){const v=CL.unlink(memo(m=>m.getItem(MEM))||'');if(!v||CL.unlink(location.hash))return;if(ROUND<2){v.pet='';delete v.look.aura}startOver();Object.assign(X,{sub:v.level,look:v.look,base:v.base,pet:v.pet,acc:v.acc[0]||'',acc2:v.acc[1]||'',heart:v.heart,marks:v.marks||null});X.two=X.acc2?1:0;return design()!=='["","","","",[]]'||X.heart}
const PICK=['acc','acc2','two','base','pet','look','heart','pride','marks','fence'],snap=()=>({now:JSON.stringify(PICK.map(k=>X[k])),all:JSON.stringify([[...PICK,'off','none','saved','wipe'].map(k=>[k,X[k]]),KEEP])});let PAST=[],wheel='';
const keep=s=>{if(s.now===snap().now)return;PAST.push(s.all);if(PAST.length>40)PAST.shift()},undo=()=>{const s=PAST.pop();if(!s)return;const [L,k]=JSON.parse(s);for(const [n,v] of L)X[n]=v;KEEP=k;X.fx=''};
let tm;const say=t=>{const m=$('msg');clearTimeout(tm);if(!t){m.classList.remove('on');return}m.textContent=t;m.classList.add('on');tm=setTimeout(()=>m.classList.remove('on'),2600)};
document.querySelector('.lab').onclick=e=>{const v0=e.target.closest('#pl svg');if(v0&&X.stage===4){const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(v0.getScreenCTM().inverse()),r=60*1.04,cy=-r*1.75;if(Math.hypot(q.x,q.y-cy)<r*1.2){X.sel=q.x>0?(q.y<cy?0:1):(q.y<cy?3:2);tab='heart';X.tg=String(X.sel);draw()}return}const b=e.target.closest('button');if(!b)return;const d=b.dataset,s0=snap();say('');if(b.id==='un'){undo();draw();if(!PAST.length)$('rnd').focus({preventScroll:true});return}if(d.t!=null){X.sub=+d.t}else if(d.own){const v=$('cx').value.trim().replace(/^#?/,'#').replace(/^#(.)(.)(.)$/,'#$1$1$2$2$3$3').toLowerCase();if(!CL.HEX.test(v)){say('That is not a color code. It looks like #8A2BE2.');return}put(v);keep(s0);draw();return}else if(d.go){tab='heart';X.tg=d.go;draw()}else if(d.tab){tab=d.tab;draw();const jp=$('jp').firstChild?$('jp'):$('op');if(innerWidth<=780&&jp.getBoundingClientRect().top<290)jp.scrollIntoView();return}else if(b.id==='bg'){X.bg=X.bg?'':'bright'}else if(d.copy){remember();const ok=()=>say('Copied. Now paste it in chat.');const old=()=>{const t=document.createElement('textarea');t.value=d.copy;document.body.append(t);t.select();document.execCommand('copy');t.remove();ok()};navigator.clipboard&&isSecureContext?navigator.clipboard.writeText(d.copy).then(ok,old):old();return}
else if(d.j!=null){const g=document.querySelectorAll('#op .grp')[+d.j],bar=$('tb').getBoundingClientRect(),stuck=getComputedStyle($('tb')).position==='sticky';scrollTo({top:g.getBoundingClientRect().top+scrollY-(stuck?parseFloat(getComputedStyle($('tb')).top)+bar.height+12:20),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return}
else if(b.id==='strip')fitLevel();else if(b.id==='clr'){forget();const was=X.saved;startOver();X.saved=was;X.wipe=1}
else if(b.id==='rnd'){const k=o=>{const a=Object.keys(o);return a[Math.random()*a.length|0]},may=p=>Math.random()<p;X.acc2='';X.two=X.none=X.wipe=0;X.off={};X.acc=may(.8)?k(X.sub&&may(.5)?Object.fromEntries(Object.entries(ACCS.SUBN).filter(([q])=>!ACCS.MONTH[q])):ACCS.NAME):'';X.pet=ROUND>1&&X.sub>2&&may(.5)?k(ACCS.PET):'';X.base=X.sub>1&&!X.pet&&may(.5)?k(POT):'';if(ACCS.ZONE[X.acc]==='ground'){X.pet='';X.base=''}const pc=()=>CL.PAL[Math.random()*CL.PAL.length|0][0],lc=()=>{const c=pc();return c==='green'?'':c};X.heart=pc();const m=Object.keys(CL.MARK).filter(q=>CL.MARK[q][1]<=X.sub);X.look=X.sub?{cs:(q=>{const a=lc(),b=lc();return X.sub<2||q<.25?[a,a,a,a]:q<.6?[a,b,a,b]:[a,b,lc(),lc()]})(Math.random()),mark:may(.75)?m[Math.random()*m.length|0]:'',mc:may(.5)?pc():'',fin:X.sub>1&&may(.4)?k(CL.FIN):'',edge:X.sub>2&&may(.6)?pc():'',aura:ROUND>1&&X.sub>2&&may(.6)?k(CL.AURA):''}:X.look}
else if(d.g){const g=d.g,v=d.v,zone=k=>ACCS.ZONE[k]||'top',ground=k=>zone(k)==='ground',foot=()=>X.pet?ACCS.PET[X.pet]:X.base?POT[X.base]:ground(X.acc)?ACN[X.acc]:ground(X.acc2)?ACN[X.acc2]:'',FT=foot();if(g==='do'){act(v);return}if(g==='tg'){X.tg=v;X.sel=isLeaf(v)?+v:-1}else if(g==='two'){X.two=X.two?0:1;if(!X.two)X.acc2=''}else if(g==='acc'){if(!v){X.acc=X.acc2=''}else if(X.acc===v){X.acc=X.acc2;X.acc2=''}else if(X.acc2===v)X.acc2='';else if(!X.two||!X.acc)X.acc=v;else if(zone(X.acc)===zone(v))X.acc=v;else X.acc2=v;X.none=X.acc?0:1;if(v&&ground(v)&&(X.acc===v||X.acc2===v)){X.pet='';X.base=''}}else if(g==='marks'){const all=[...CL.SEASONS.map(x=>x[2]),'heart'],now=X.marks||all;X.marks=now.includes(v)?now.filter(k=>k!==v):all.filter(k=>k===v||now.includes(k));if(X.marks.length===all.length)X.marks=null;X.off.marks=1;if(!X.ev.seasons)X.ev.seasons=100;if(!X.ev.months)X.ev.months=12}else if(g==='heart'||g==='pride'||g==='fence')X[g]=X[g]===v?'':v;else if(g==='base'||g==='pet'){X[g]=X[g]===v?'':v;if(X[g]){if(ground(X.acc)){X.acc=X.acc2;X.acc2=''}if(X.acc2&&ground(X.acc2))X.acc2='';X[g==='pet'?'base':'pet']=''}}else if(g==='coat')X.pet=v;else if(g==='stage')X.stage=+v;else if(g==='sel')X.sel=+v;else if(g.startsWith('ev-')){const k=g.slice(3);X.ev[k]=X.ev[k]===+v?0:+v;X.fx=X.ev[k]&&['gift','tip','bits','raid'].includes(k)?k:''}else if(g==='set'){const q=CL.SETS[+v][1];if(sameSet(q))delete X.look.cs;else X.look.cs=setOf(q)}else if(g==='col'&&v==='auto'){delete X.look.cs;X.sel=-1}else if(g==='col'){const c=(CL.own(spec())||{cs:['','','','']}).cs.slice(),was=X.sel<0?c.every(x=>x===v):c[X.sel]===v,nv=was?'':v;if(X.sel<0&&was&&X.look.cs)delete X.look.cs;else X.look.cs=X.sel<0?[v,v,v,v]:c.map((x,i)=>i===X.sel?nv:x)}else X.look[g]=X.look[g]===v?'':v;for(const q of ['acc','heart','pride'])if(g===q)X.off[q]=X[q]?0:1;if(/^(col|set|mark|mc|fin|edge|aura|base|pet)$/.test(g)){X.off.leaf=1;X.wipe=0}if(v&&(ground(v)||g==='base'||g==='pet')&&FT&&foot()&&FT!==foot())say(foot()+' takes the place of '+FT.toLowerCase()+'.')}keep(s0);draw();X.fx=''};
$('cw').addEventListener('input',e=>{const s0=snap();if(!put(e.target.value))return;if(wheel!==X.tg){keep(s0);wheel=X.tg}const s=spec();$('pl').innerHTML=CL.plant(s,{r:60});$('rl').innerHTML=CL.plant(s,{r:36});$('cx').value=e.target.value.toUpperCase()});$('cw').addEventListener('change',()=>{wheel='';draw()});$('cx').addEventListener('keydown',e=>{if(e.key==='Enter')document.querySelector('[data-own]').click()});if(openMine())say('Your clover from last time.');openLink();draw();addEventListener('hashchange',()=>{if(CL.unlink(location.hash)){openLink();draw()}});
const svgOf=()=>$('pl').firstElementChild,anim=(e,k,o)=>e&&e.animate(k,{duration:900,easing:'ease-in-out',...o}),float=(html,x,d=0)=>{const e=document.createElement('div');e.className='flo';e.innerHTML=html;e.style.left=x;$('st').append(e);e.animate([{transform:'translate(-50%,20px) scale(.4)',opacity:0},{transform:'translate(-50%,-10px) scale(1.1)',opacity:1,offset:.2},{transform:'translate(-42%,-46px) scale(1)',opacity:1,offset:.75},{transform:'translate(-56%,-74px) scale(.9)',opacity:0}],{duration:2300,delay:d,fill:'both',easing:'ease-out'}).onfinish=()=>e.remove()};
function act(k){const v=svgOf(),b='50% 97%',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(!v)return;v.style.transformOrigin=b;const mid=innerWidth<=780?'50%':'42%';const pet=()=>{const p=v.querySelector('.pet');if(p&&!calm)anim(p,[{transform:'translateY(0)'},{transform:'translateY(-.42px)'},{transform:'translateY(0)'},{transform:'translateY(-.2px)'},{transform:'translateY(0)'}],{duration:800})};if(k==='chat'){v.classList.remove('hi');void v.getBoundingClientRect();v.classList.add('hi');pet()}else if(k==='enter'){X.fx='sub';draw();X.fx='';const n=svgOf();n.style.transformOrigin=b;anim(n,[{transform:'scale(0) rotate(-14deg)'},{transform:'scale(1.16) rotate(5deg)',offset:.55},{transform:'scale(.95) rotate(-2deg)',offset:.78},{transform:'scale(1)'}],{duration:1000});say('A sub just arrived on stream.')}else if(k==='emote'){float(heartSvg('#F28BA8',46),mid);float(CL.one('',{size:40}),'calc('+mid+' + 26px)',500);pet()}else if(k==='dance')anim(v,[0,-13,13,-13,13,-13,13,0].map((a,i)=>({transform:'rotate('+a+'deg) translateY('+(i%2?-7:0)+'px)'})),{duration:2400});else if(k==='jump')anim(v,[{transform:'none'},{transform:'scale(1.1,.86)',offset:.18},{transform:'translateY(-54px) scale(.95,1.07)',offset:.48},{transform:'scale(1.12,.86)',offset:.78},{transform:'none'}],{duration:950});else if(k==='hug'){const old=$('st').querySelector('.pal');if(old)old.remove();const e=document.createElement('div');e.className='pal';e.style.left='calc('+mid+' + 96px)';e.innerHTML=CL.plant({stage:4,color:'#9ED8F5',acc:'bow'},{r:46});$('st').append(e);const f=e.firstElementChild;f.style.transformOrigin=b;$('st').classList.add('hugging');e.animate([{opacity:0,transform:'translate(20%,0)'},{opacity:1,transform:'translate(-50%,0)',offset:.16},{opacity:1,transform:'translate(-50%,0)',offset:.86},{opacity:0,transform:'translate(20%,0)'}],{duration:3000,fill:'both'}).onfinish=()=>{e.remove();$('st').classList.remove('hugging')};anim(v,[{transform:'none'},{transform:'rotate(13deg)',offset:.3},{transform:'rotate(13deg)',offset:.75},{transform:'none'}],{duration:3000});anim(f,[{transform:'none'},{transform:'rotate(-14deg)',offset:.3},{transform:'rotate(-14deg)',offset:.75},{transform:'none'}],{duration:3000});[0,350,700].forEach((d,i)=>float(heartSvg(['#F28BA8','#9ED8F5','#F28BA8'][i],26),'calc('+mid+' + '+(30+i*20)+'px)',700+d))}}
const N=o=>Object.keys(o).length,pat=t=>Object.values(CL.MARK).filter(m=>m[1]===t).length;$('cd').innerHTML=[['Free',[{acc:'crown',color:'#C9B8F2'},{acc:'sunglasses',color:'#FFC09F'}],[N(ACCS.NAME)+' accessories',N(ACCS.PRIDE)+' pride flags, worn with anything','Marks for '+CL.SEASONS.map(x=>x[0]).join(', ').replace(/, (d+)$/,' and $1')+' streams that nobody can buy, each one on or off','Any heart color, or your chat color','A clover that grows as you chat, and comes back complete once you picked a look',...(ROUND<2?[]:['A soft glimmer when you chat']),'Channel points, the golden clover and the rainbow']],['Tier 1',[{sub:1,acc:'catears'},{sub:1,look:{c1:'sapphire',mark:'freckles'},acc:'wings'}],[...(ROUND<2?['Your clover arrives one step bigger']:['Your emotes float up from your clover','!dance, !jump and !hug','It arrives half grown, with an entrance']),'A heart that blossoms the longer you stay','6 sub-only accessories, and a new one every month to wear while subbed','Any leaf color, and '+pat(1)+' patterns in any color','Also yours with a gifted sub, or for gifting one']],['Tier 2',[{sub:2,look:{cs:['ice','pink','sapphire','emerald'],fin:'glass'},extra:['claypot']},{sub:2,look:{c1:'rose',fin:'opal'},baby:1,acc:'bearears'}],['Everything in tier 1, plus:',N(CL.FIN)+' special leaves, from glitter to lava','A color for each leaf, and '+pat(2)+' more patterns','A pot, or a baby clover beside it']],['Tier 3',[{sub:3,look:{c1:'midnight',mark:'galaxy',edge:'lilac'},acc:'wings',extra:[ROUND<2?'pirate':'dragon'],color:'#C9B8F2'},{sub:3,look:{c1:'purple',fin:'glitter',edge:'cream',aura:ROUND<2?'':'orbit'},acc:'sunglasses',extra:['bunnyears']}],['Everything in tier 2, plus:',...(ROUND<2?[]:['A pet that hops when you chat']),'Two accessories at once',pat(3)+' more patterns, and a border in any color',...(ROUND<2?[]:[N(CL.AURA)+' effects around it, from snow to comets'])]]].map(([t,p,l])=>'<div class="box card"><div class="v">'+p.map(s=>crop({color:'#F28BA8',...s},32,128)).join('')+'</div><h3>'+t+'</h3><ul>'+l.map(x=>'<li>'+x+'</li>').join('')+'</ul></div>').join('');
(()=>{const B=window.Botanical,big=matchMedia('(min-width:781px)');const corner=z=>'<svg width="'+z+'" height="'+z+'" viewBox="0 0 330 330">'+B.frame({W:900,H:900,x:62,y:44,w:700,h:700,band:'none',corners:'tl',cornerScale:1.05,density:.6,anim:.6,sparkles:true,seed:7}).replace(/^<svg[^>]*>|<\/svg>$/g,'')+'</svg>';const old=()=>document.querySelectorAll('.fr,.cor').forEach(e=>e.remove());const put=()=>{old();const pq=$('pq'),h=pq.offsetHeight,w=pq.offsetWidth,q=B.plaque(w,h,{seed:4,anim:.6,sprigs:true});pq.querySelectorAll('svg').forEach(e=>e.remove());pq.insertAdjacentHTML('afterbegin',q.svg);const v=pq.firstChild;v.style.left=-q.x+'px';v.style.top=-q.y+'px';for(const c of ['','r'])document.body.insertAdjacentHTML('afterbegin','<div class="cor '+c+'" aria-hidden="true">'+corner(big.matches?210:104)+'</div>');
if(big.matches)document.querySelectorAll('[data-fr]').forEach((e,i)=>{const p=70,w=e.offsetWidth,h=e.offsetHeight;e.insertAdjacentHTML('beforeend','<div class="fr" aria-hidden="true" style="left:'+-p+'px;top:'+-p+'px">'+B.frame({W:w+p*2,H:h+p*2,x:p,y:p,w,h,band:'panel',margin:10,r:14,sizeK:.44,cornerScale:.86,corners:e.dataset.fr,density:.55,anim:.6,sparkles:false,seed:i+11})+'</div>')})};put();document.fonts&&document.fonts.ready.then(put);let t,lw=innerWidth;const later=()=>{clearTimeout(t);t=setTimeout(put,120)};addEventListener('resize',()=>{if(innerWidth!==lw){lw=innerWidth;later()}});if(window.ResizeObserver){const r=document.querySelector('.right');let h=r.offsetHeight;new ResizeObserver(()=>{if(Math.abs(r.offsetHeight-h)>2){h=r.offsetHeight;if(big.matches)later()}}).observe(r)}})();