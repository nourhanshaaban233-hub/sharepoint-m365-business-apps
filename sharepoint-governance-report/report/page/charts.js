/* Small SVG charts: bars (side by side, stacked, lying), lines and rings, with a tooltip. No library to load.
   Labels are measured first, so a long name always gets the room it needs. */
const Draw = (() => {
  const NS = 'http://www.w3.org/2000/svg', FONT = '"Segoe UI",system-ui,Arial,sans-serif', pen = document.createElement('canvas').getContext('2d');
  const wide = (t, size, bold) => { pen.font = `${bold ? 700 : 400} ${size}px ${FONT}`; return pen.measureText(t).width; };
  const el = (name, at, parent, text) => { const e = document.createElementNS(NS, name); for (const k in at) if (at[k] != null) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; if (parent) parent.append(e); return e; };
  const num = (v) => typeof v === 'number' ? v.toLocaleString('en-US') : v;
  const nice = (max) => { const p = 10 ** Math.floor(Math.log10(max || 1)), m = [1, 2, 2.5, 5, 10].find((k) => k * p * 4 >= max) || 10; const s = Math.max(m * p, max >= 4 ? 1 : max / 4 || 1); return Array.from({ length: Math.ceil(max / s) + 1 }, (_, i) => +(i * s).toFixed(6)); };
  let tip;
  function hover(node, html) {
    const show = (e) => { if (!tip) { tip = document.createElement('div'); tip.className = 'chart-tip'; document.body.append(tip); } tip.innerHTML = html; tip.hidden = false; const b = tip.getBoundingClientRect(); tip.style.left = Math.max(6, Math.min(e.clientX + 12, innerWidth - b.width - 6)) + 'px'; tip.style.top = Math.max(6, e.clientY - b.height - 12) + 'px'; };
    node.addEventListener('pointermove', show); node.addEventListener('pointerleave', () => { if (tip) tip.hidden = true; });
  }
  const safe = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function react(id, series, o) {
    const box = document.getElementById(id), W0 = box.clientWidth; if (!W0) return;
    box.textContent = ''; box.classList.add('chart');
    const fs = W0 < 420 ? 10 : 11, ring = series[0].type === 'pie', flat = series[0].orientation === 'h';
    const cats = ring ? [] : flat ? series[0].y : series[0].x, W = flat || ring ? W0 : Math.max(W0, cats.length * 17 + 70), H = o.height;
    const svg = el('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': o.title }, box), T = (x, y, t, more, size) => el('text', Object.assign({ x, y, 'font-size': size || fs, fill: '#3A484B', 'font-family': FONT }, more), svg, t);
    T(4, 16, o.title, { fill: '#2F5553', 'font-weight': 700 }, 12.5);
    let top = 30;
    const named = ring ? series[0].labels.map((n, i) => ({ name: n, color: series[0].colors[i] })) : series.filter((s) => s.name);
    if (named.length) { let x = 4; named.forEach((s) => { const w = wide(s.name, fs) + 28; if (x + w > W0 && x > 4) { x = 4; top += 17; } if (s.type === 'line') el('line', { x1: x, x2: x + 12, y1: top + 1, y2: top + 1, stroke: s.color, 'stroke-width': 2.5 }, svg); else el('rect', { x, y: top - 5, width: 11, height: 11, rx: 2, fill: s.color }, svg); T(x + 16, top + 4.5, s.name); x += w; }); top += 18; }
    if (ring) {
      const s = series[0], all = s.values.reduce((a, b) => a + b, 0), cx = W / 2, r = Math.min(W * .3, (H - top - 34) / 2), cy = top + 14 + r; let a = -Math.PI / 2;
      s.values.forEach((v, i) => {
        if (!v) return; const b = a + v / all * Math.PI * 2 - (v === all ? .0001 : 0), at = (t, k) => [cx + Math.cos(t) * r * k, cy + Math.sin(t) * r * k], big = b - a > Math.PI ? 1 : 0, mid = (a + b) / 2;
        const p = el('path', { d: `M${at(a, 1)}A${r} ${r} 0 ${big} 1 ${at(b, 1)}L${at(b, .55)}A${r * .55} ${r * .55} 0 ${big} 0 ${at(a, .55)}Z`, fill: s.colors[i], stroke: '#FBFCFC', 'stroke-width': 2 }, svg);
        hover(p, `<b>${safe(s.labels[i])}</b><br>${num(v)} (${(100 * v / all).toFixed(1)}%)`);
        const [x, y] = at(mid, 1.1), side = Math.cos(mid) > .15 ? 'start' : Math.cos(mid) < -.15 ? 'end' : 'middle'; T(x, y + 4, `${num(v)} · ${Math.round(100 * v / all)}%`, { 'text-anchor': side, 'font-weight': 600 }); a = b;
      });
      T(cx, cy + 2, num(all), { 'text-anchor': 'middle', 'font-weight': 700, fill: '#2F5553' }, 20); T(cx, cy + 18, o.unit || '', { 'text-anchor': 'middle', fill: '#5C6E70' }); return;
    }
    const main = series.filter((s) => !s.right), right = series.find((s) => s.right), val = (s, i) => (flat ? s.x : s.y)[i] || 0;
    const top1 = o.max || Math.max(1, ...cats.map((_, i) => o.stack ? main.reduce((a, s) => a + val(s, i), 0) : Math.max(...main.map((s) => val(s, i)))));
    const ticks = nice(top1), end = o.max || ticks.at(-1);
    if (flat) {
      const s = main[0], left = Math.ceil(Math.max(...cats.map((c) => wide(c, fs)))) + 14, room = Math.ceil(Math.max(...(s.text || ['']).map((t) => wide(num(t), fs, 1)))) + 14, base = H - 36, w = Math.max(40, W - left - room), h = (base - top) / cats.length, X = (v) => left + v / end * w;
      ticks.filter((t) => t <= end).forEach((t) => { el('line', { x1: X(t), x2: X(t), y1: top, y2: base, stroke: '#E3EAE9' }, svg); T(X(t), base + 14, num(t), { 'text-anchor': 'middle', fill: '#5C6E70' }); });
      T(left + w / 2, H - 5, o.x, { 'text-anchor': 'middle', fill: '#5C6E70' });
      cats.forEach((c, i) => { const y = top + i * h, b = Math.min(22, h * .72), v = val(s, i); T(left - 8, y + h / 2 + 4, c, { 'text-anchor': 'end' }); const r = el('rect', { x: left, y: y + (h - b) / 2, width: Math.max(v ? 1.5 : 0, X(v) - left), height: b, rx: 2, fill: Array.isArray(s.color) ? s.color[i] : s.color }, svg); T(X(v) + 6, y + h / 2 + 4, num(s.text ? s.text[i] : v), { 'font-weight': 600 }); hover(r, `<b>${safe(c)}</b><br>${s.tip ? s.tip(i) : `${o.x}: ${num(v)}`}`); });
      return;
    }
    const slant = cats.some((c) => wide(c, fs) > (W - 80) / cats.length - 6), long = Math.max(...cats.map((c) => wide(c, fs))), foot = slant ? Math.ceil(long * .77) + 18 : 26;
    let left = Math.max(...ticks.map((t) => wide(num(t), fs))) + 28;
    /* A slanted name starts to the left of its bar. Make room for the one that needs the most. */
    if (slant) for (let k = 0; k < 4; k++) { const s = (W - left - (right ? 52 : 12)) / cats.length; left = Math.max(left, ...cats.map((c, i) => wide(c, fs) * .66 + 6 - s * (i + .5))); }
    const rightRoom = right ? 52 : 12, base = H - foot - 16, w = W - left - rightRoom, step = w / cats.length, Y = (v) => base - v / end * (base - top - 6);
    ticks.filter((t) => t <= end).forEach((t) => { el('line', { x1: left, x2: left + w, y1: Y(t), y2: Y(t), stroke: '#E3EAE9' }, svg); T(left - 6, Y(t) + 4, num(t), { 'text-anchor': 'end', fill: '#5C6E70' }); });
    T(12, (top + base) / 2, o.y, { 'text-anchor': 'middle', fill: '#5C6E70', transform: `rotate(-90 12 ${(top + base) / 2})` }); T(left + w / 2, H - 4, o.x, { 'text-anchor': 'middle', fill: '#5C6E70' });
    const bars = main.filter((s) => s.type !== 'line'), b = Math.min(o.stack || bars.length < 2 ? 46 : 22, step * .8 / (o.stack ? 1 : bars.length || 1));
    cats.forEach((c, i) => {
      const x = left + step * (i + .5); let up = 0;
      bars.forEach((s, k) => { const v = val(s, i); if (!v) return; const r = el('rect', { x: o.stack ? x - b / 2 : x + (k - bars.length / 2) * b, y: Y(up + v), width: Math.max(1, b - (o.stack ? 0 : 1)), height: Y(up) - Y(up + v), fill: Array.isArray(s.color) ? s.color[i] : s.color, stroke: o.stack ? '#FBFCFC' : null, 'stroke-width': o.stack ? 1 : null }, svg); if (s.text) T(x, Y(up + v) - 5, num(s.text[i]), { 'text-anchor': 'middle', 'font-weight': 600 }); hover(r, `<b>${safe(c)}</b><br>${s.name ? safe(s.name) + ': ' : ''}${num(v)}${o.unit || ''}`); if (o.stack) up += v; });
      const at = [x + 4, base + 13]; T(slant ? at[0] : x, at[1], c, slant ? { 'text-anchor': 'end', transform: `rotate(-50 ${at})` } : { 'text-anchor': 'middle' });
    });
    series.filter((s) => s.type === 'line').forEach((s) => {
      const Z = s.right ? (v) => base - v / 100 * (base - top - 6) : Y, pts = cats.map((_, i) => [left + step * (i + .5), Z(val(s, i))]);
      if (s.fill) el('path', { d: `M${pts[0][0]} ${base}L${pts.join('L')}L${pts.at(-1)[0]} ${base}Z`, fill: s.fill }, svg);
      el('path', { d: 'M' + pts.join('L'), fill: 'none', stroke: s.color, 'stroke-width': 2.5, 'stroke-dasharray': s.dash || null }, svg);
      pts.forEach((p, i) => { const d = el('circle', { cx: p[0], cy: p[1], r: 4, fill: s.color, stroke: '#FBFCFC', 'stroke-width': 1.5 }, svg); hover(d, `<b>${safe(cats[i])}</b><br>${s.name ? safe(s.name) : o.y}: ${num(val(s, i))}`); });
    });
    if (right) { [0, 25, 50, 75, 100].forEach((t) => T(left + w + 6, base - t / 100 * (base - top - 6) + 4, t, { fill: '#3A484B' })); T(W - 14, (top + base) / 2, right.axis, { 'text-anchor': 'middle', transform: `rotate(90 ${W - 14} ${(top + base) / 2})` }); }
  }
  return { react };
})();
