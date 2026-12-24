/* Roman Itineraries: search page and map. Reads data/itineraries.json. */
(() => {
  const $ = id => document.getElementById(id);
  const PAGE = 100, FIELDS = ['q', 'it', 'road', 'prov', 'm', 'c', 's', 'g'];
  const TILES = 'https://winchesterrtt-sudo.github.io/Roman-Maps/tiles/map_files/';   // tiles of the Empire map, AD 125
  const MAP = { width: 20426, height: 14174, tile: 512 };
  const COL = ['#c4302b', '#1f6fb5', '#e0a100', '#2b8a3e', '#7b3fa0', '#d9661f', '#0f8f8f', '#5a5a5a', '#c2378f', '#7a5a1e', '#2f2fa8'];
  const SHORT = ['Antonine, land', 'Antonine, sea', 'Vicarello cups', 'Bordeaux', 'Peutinger map', 'Ravenna', 'Arrian, Black Sea', 'Stone, clay and wood', 'Rutilius', 'Horace', 'Papyrus'];
  let D, HAY = [], found = [], shown = 0, viewer, ctx, cv, dots = [], lines = [], picked = -1;

  const fold = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/j/g, 'i').replace(/v/g, 'u');
  const words = s => fold(s).match(/[a-z0-9]+/g) || [];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // stop fields: itinerary, part, number, name, reference, distance, unit, match, place, notes, next stops, confidence, reasoning, previous and next placed stop [name, km, km in the text, km allowed, fits, ground], 1 where the ground explains a short line, status
  const place = s => s[8] == null ? null : D.places[s[8]];
  const roadName = p => { const t = D.parts[p][2].replace(/^First stop (.*), last stop (.*)$/, '$1 to $2'); return D.parts[p][0] === 2 ? 'Cup ' + D.parts[p][1] + ': ' + t : t; };
  const dist = s => s[5] === '' ? '' : Number(s[5]).toLocaleString('en-GB') + ' ' + D.units[s[6]];
  const hasRoads = i => i !== '' && D.parts.some(p => p[0] === +i && p[1] !== '');

  function fillRoads(want) {
    const i = $('it').value, r = $('road');
    if (!hasRoads(i)) { r.innerHTML = `<option value="">${i === '' ? 'Choose an itinerary first' : 'Not divided into sections'}</option>`; r.disabled = true; return; }
    r.disabled = false;
    r.innerHTML = '<option value="">All road sections</option>' + D.parts.map((p, k) => p[0] === +i ? `<option value="${esc(p[1])}">${esc((p[0] < 2 ? p[1] + '. ' : '') + roadName(k))}</option>` : '').join('');
    r.value = want || ''; if (r.selectedIndex < 0) r.value = '';
  }

  async function init() {
    const res = await fetch(new URL('data/itineraries.json', location.href));
    if (!res.ok) throw new Error('data file not found');
    D = await res.json();
    HAY = D.stops.map(s => { const p = place(s) || []; return ' ' + words([s[3], p[0], p[1]].join(' ')).join(' '); });
    $('it').insertAdjacentHTML('beforeend', D.itineraries.map((x, k) => `<option value="${k}">${esc(x[0])}</option>`).join(''));
    const pv = [...new Set(D.places.map(p => p[3]))].filter(Boolean).sort();
    $('prov').insertAdjacentHTML('beforeend', pv.map(x => `<option>${esc(x)}</option>`).join(''));
    $('key').innerHTML = SHORT.map((n, k) => `<span style="--c:${COL[k]}">${n}</span>`).join('') + '<span class="d" style="--c:#555">Doubtful</span><span class="l">Passes over a stop with no known place</span>';
    const p = new URLSearchParams(location.search);
    ['q', 'it', 'prov', 'm', 'c', 's', 'g'].forEach(f => { if (p.get(f)) $(f).value = p.get(f); });
    fillRoads(p.get('road'));
    startMap();
    $('go').disabled = false;
    $('state').textContent = `Ready: ${D.stops.length.toLocaleString('en-GB')} stops loaded. Type a name or choose an itinerary, then press Search.`;
    if (FIELDS.some(f => p.get(f))) search();
  }

  function search() {
    const q = words($('q').value), it = $('it').value, road = $('road').value, prov = $('prov').value, m = $('m').value, c = $('c').value, st = $('s').value, g = $('g').value;
    found = [];
    D.stops.forEach((s, k) => {
      if (it !== '' && s[0] !== +it) return;
      if (st !== '' && s[16] !== +st) return;
      if (road !== '' && D.parts[s[1]][1] !== road) return;
      if (m !== '' && s[7] !== +m) return;
      if (c !== '' && s[11] !== +c) return;
      if (g && !s[15]) return;
      if (prov && (place(s) || [])[3] !== prov) return;
      if (q.length && !q.every(w => HAY[k].includes(' ' + w))) return;
      found.push(k);
    });
    $('rows').innerHTML = ''; shown = 0; render();
    const un = found.filter(k => D.stops[k][7] === 2).length, off = found.filter(k => { const p = place(D.stops[k]); return p && p[8] == null; }).length;
    $('state').textContent = !found.length ? 'No matches. Try fewer letters or remove a filter.' :
      `${found.length.toLocaleString('en-GB')} ${found.length === 1 ? 'stop' : 'stops'} found` + (un ? `, ${un.toLocaleString('en-GB')} with no known place` : '') + (off ? `, ${off} beyond the edge of the map` : '') + '.';
    const p = new URLSearchParams();
    FIELDS.forEach(f => { if ($(f).value) p.set(f, $(f).value); });
    try { history.replaceState(null, '', p.toString() ? '?' + p : location.pathname); } catch (e) {}
    drawFound();
  }

  function render() {
    const part = found.slice(shown, shown + PAGE);
    $('rows').insertAdjacentHTML('beforeend', part.map(rowHtml).join(''));
    shown += part.length; $('more').hidden = shown >= found.length;
    $('more').textContent = `Show more (${(found.length - shown).toLocaleString('en-GB')} left)`;
  }

  const para = (l, s) => s ? `<p><b>${l}:</b> ${esc(s)}</p>` : '';
  const near = (n, w) => n ? `<b>${esc(n[0])}</b><div class="sub">${n[1].toLocaleString('en-GB')} km; allowed ${esc(n[3])}</div><div class="sub ${n[4] ? 'yes' : 'no'}">${n[4] ? 'Fits' : 'Does not fit'}</div>` : '<span class="sub">-</span>';
  const legs = s => { const L = [['Previous', s[13]], ['Next', s[14]]].filter(x => x[1]); return L.length ? `<table class="legs"><tr><th>Placed stop</th><th>Straight line</th><th>Text</th><th>Allowed</th><th>Ground</th><th>Result</th></tr>${L.map(([w, n]) => `<tr><td>${w}: ${esc(n[0])}</td><td>${n[1].toLocaleString('en-GB')} km</td><td>about ${esc(n[2])} km</td><td>${esc(n[3])} km</td><td>${esc(n[5]) || '-'}</td><td class="${n[4] ? 'yes' : 'no'}">${n[4] ? 'Fits' : 'Does not fit'}</td></tr>`).join('')}</table>` : ''; };
  const why = s => s[12] ? `<div class="why"><b>${s[7] === 2 ? 'Why it is not placed' : 'Why this place'}</b>${s[12].split(/ (?=(?:Name|Distance|Order|Ground|Reason noted): |Marked doubtful: |No other known place has)/).map(x => `<p>${esc(x)}</p>`).join('')}${legs(s)}</div>` : '';
  function rowHtml(k) {
    const s = D.stops[k], p = place(s), pt = D.parts[s[1]], I = D.itineraries[s[0]];
    const where = p ? `<b>${esc(p[0] || p[1])}</b>${s[7] === 1 ? ' <span class="no">(doubtful)</span>' : ''}<div class="sub">${esc([p[0] ? p[1] : '', p[2]].filter(Boolean).join(', '))}</div>` : '<span class="no">Not placed</span>';
    return `<tr class="hit" tabindex="0" data-k="${k}"><td>${s[2]}</td><td>${esc(s[3])}</td><td>${esc(dist(s)) || '-'}</td><td>${where}</td><td>${D.confidence[s[11]] || '-'}</td><td class="wide">${near(s[13])}</td><td class="wide">${near(s[14])}</td><td class="wide">${pt[1] ? esc(roadName(s[1])) : '-'}</td><td class="it">${SHORT[s[0]]}</td></tr>
<tr class="det" hidden><td colspan="9">${para('Itinerary', I[0] + ' (' + I[1] + ')')}${pt[1] ? para('Road section', roadName(s[1])) : ''}${para('Heading in the text', pt[3])}${para('Section distance (from the stop before, as the text gives it)', dist(s))}${para('Next stops on the map', s[10])}${p ? para('Place', [p[0], p[1], p[2]].filter(Boolean).join(', ')) + para('Province in AD 125', p[3]) + para('Type', p[6]) + para('Position', p[4] + ', ' + p[5] + (p[7] ? ' (confidence in the position: ' + p[7].toLowerCase() + ')' : '')) : '<p>No known place fits this name and its neighbours.</p>'}${para('Confidence in the match', D.confidence[s[11]])}${para('Status', D.status[s[16]])}${why(s)}${para('Reference', s[4] && s[0] < 2 ? 'Wesseling ' + s[4] : s[4])}${para('Note', s[9])}
<button type="button" class="alt" data-road="${s[1]}">${pt[1] ? 'Show the whole road section' : 'Show the whole itinerary'}</button>${p && p[8] != null ? `<button type="button" class="alt" data-go="${k}">Show on the map</button>` : ''}</td></tr>`;
  }

  // map -------------------------------------------------------------
  function startMap() {
    if (!window.OpenSeadragon) { $('map').insertAdjacentText('afterbegin', 'The map could not be loaded; the list still works.'); return; }
    viewer = OpenSeadragon({
      element: $('map'), prefixUrl: 'https://cdn.jsdelivr.net/npm/openseadragon@4.1.1/build/openseadragon/images/',
      tileSources: { width: MAP.width, height: MAP.height, tileSize: MAP.tile, minLevel: 8, maxLevel: 15, getTileUrl: (l, x, y) => `${TILES}${l}/${x}_${y}.webp` },
      showNavigator: false, showRotationControl: false, showFullPageControl: true, maxZoomPixelRatio: 1.5, visibilityRatio: 0.6, constrainDuringPan: true, animationTime: 0.6, springStiffness: 9,
      gestureSettingsMouse: { clickToZoom: false, dblClickToZoom: true }, crossOriginPolicy: false
    });
    cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;pointer-events:none'; viewer.canvas.appendChild(cv); ctx = cv.getContext('2d');
    ['update-viewport', 'open', 'resize', 'animation'].forEach(e => viewer.addHandler(e, paint));
    viewer.addHandler('open', () => { if (dots.length) fit(); });
    viewer.addHandler('canvas-click', e => { if (e.quick) pick(e.position); });
    // a plain scroll moves the page; Ctrl (or Cmd) and scroll zooms the map
    const key = /Mac|iPhone|iPad/.test(navigator.platform) ? '\u2318' : 'Ctrl'; let t;
    $('hint').textContent = `Use ${key} + scroll to zoom the map`;
    viewer.addHandler('canvas-scroll', e => {
      if (e.originalEvent.ctrlKey || e.originalEvent.metaKey) return;
      e.preventDefaultAction = true; e.preventDefault = false;
      $('hint').classList.add('show'); clearTimeout(t); t = setTimeout(() => $('hint').classList.remove('show'), 1200);
    });
  }

  function drawFound() {
    dots = []; lines = []; picked = -1; $('pop').hidden = true;
    const seen = new Map();
    found.forEach(k => {
      const s = D.stops[k], p = place(s); if (!p || p[8] == null) return;
      const id = s[8] + '/' + s[0]; if (seen.has(id)) { seen.get(id).ks.push(k); return; }
      const d = { x: p[8], y: p[9], c: COL[s[0]], doubt: s[7] === 1, ks: [k] }; seen.set(id, d); dots.push(d);
    });
    const it = $('it').value, plain = !$('q').value && !$('prov').value && $('m').value === '' && $('c').value === '' && !$('s').value && !$('g').value;
    if (plain && it !== '') {
      const at = k => { const p = place(D.stops[k]); return p && p[8] != null ? p : null; };
      if (+it === 4) D.links.forEach(l => { const a = at(l[0]), b = at(l[1]); if (a && b) lines.push([a[8], a[9], b[8], b[9], l[3] === 2, COL[4]]); });
      else if (+it !== 5) { let last = null, gap = false, part = -1;
        found.forEach(k => { const s = D.stops[k], p = at(k); if (s[1] !== part) { part = s[1]; last = null; gap = false; }
          if (!p) { gap = true; return; } if (last) lines.push([last[8], last[9], p[8], p[9], gap, COL[s[0]]]); last = p; gap = false; }); }
    }
    fit();
  }

  function fit() {
    if (!viewer || !viewer.world.getItemCount()) return;
    if (!dots.length) { viewer.viewport.goHome(); paint(); return; }
    const x = dots.map(d => d.x), y = dots.map(d => d.y), mn = a => a.reduce((p, c) => Math.min(p, c)), mx = a => a.reduce((p, c) => Math.max(p, c));
    let x0 = mn(x), x1 = mx(x), y0 = mn(y), y1 = mx(y); const pad = Math.max(300, (x1 - x0) * .08, (y1 - y0) * .08);
    viewer.viewport.fitBounds(viewer.viewport.imageToViewportRectangle(x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad)); paint();
  }

  const scr = (x, y) => viewer.viewport.pixelFromPoint(viewer.viewport.imageToViewportCoordinates(x, y), true);
  function paint() {
    if (!viewer || !viewer.world.getItemCount()) return;
    const w = viewer.canvas.clientWidth, h = viewer.canvas.clientHeight, r = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
    ctx.setTransform(r, 0, 0, r, 0, 0); ctx.clearRect(0, 0, w, h);
    const many = dots.length > 700, z = scr(0, 0), u = scr(10000, 0).x - z.x, X = x => z.x + x * u / 10000, Y = y => z.y + y * u / 10000;
    const rad = many ? 2.6 : dots.length > 150 ? 3.6 : 5.2;
    for (const [wd, white] of [[many ? 2.6 : 4.6, true], [many ? 1.4 : 2.4, false]]) lines.forEach(l => {
      ctx.beginPath(); ctx.moveTo(X(l[0]), Y(l[1])); ctx.lineTo(X(l[2]), Y(l[3])); ctx.lineWidth = wd; ctx.setLineDash(!white && l[4] ? [6, 5] : []); ctx.strokeStyle = white ? 'rgba(255,255,255,.75)' : l[5]; ctx.stroke(); });
    ctx.setLineDash([]);
    dots.forEach(d => { const a = X(d.x), b = Y(d.y); if (a < -9 || b < -9 || a > w + 9 || b > h + 9) return;
      ctx.beginPath(); ctx.arc(a, b, rad, 0, 7); ctx.fillStyle = d.doubt ? '#fff' : d.c; ctx.fill(); ctx.lineWidth = d.doubt ? 2.4 : 1; ctx.strokeStyle = d.doubt ? d.c : '#222'; ctx.stroke(); });
    if (picked >= 0) { const d = dots[picked], a = X(d.x), b = Y(d.y), P = $('pop'); ctx.beginPath(); ctx.arc(a, b, rad + 5, 0, 7); ctx.lineWidth = 2.5; ctx.strokeStyle = '#000'; ctx.stroke();
      const on = a > 0 && b > 0 && a < w && b < h; P.hidden = !on; if (on) { P.style.left = Math.max(4, Math.min(a + 12, w - P.offsetWidth - 4)) + 'px'; P.style.top = Math.max(4, b - P.offsetHeight - 12) + 'px'; } }
  }

  function choose(n) {
    picked = n; if (n < 0) { $('pop').hidden = true; paint(); return; }
    const d = dots[n], p = place(D.stops[d.ks[0]]), names = [...new Set(d.ks.map(k => D.stops[k][3]))];
    $('pop').innerHTML = `<b>${esc(p[0] || p[1])}</b><br>${esc([p[0] ? p[1] : '', p[2]].filter(Boolean).join(', '))}<div class="sub">In the text: ${esc(names.slice(0, 5).join('; '))}${names.length > 5 ? ' and others' : ''}${d.doubt ? '. Doubtful' : ''}</div>`;
    $('pop').hidden = false; paint();
  }
  function pick(pos) {
    let best = -1, bd = 14;
    dots.forEach((d, n) => { const s = scr(d.x, d.y), q = Math.hypot(s.x - pos.x, s.y - pos.y); if (q < bd) { bd = q; best = n; } });
    choose(best);
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b && b.dataset.road) { const pt = D.parts[+b.dataset.road]; $('form').reset(); $('it').value = pt[0]; fillRoads(pt[1]); search(); $('state').scrollIntoView({ block: 'start' }); return; }
    if (b && b.dataset.go) { const k = +b.dataset.go, s = D.stops[k], p = place(s); choose(dots.findIndex(d => d.ks.includes(k)));
      if (viewer) { viewer.viewport.fitBounds(viewer.viewport.imageToViewportRectangle(p[8] - 500, p[9] - 350, 1000, 700)); $('map').scrollIntoView({ block: 'center' }); } return; }
    const r = e.target.closest('tr.hit'); if (!r) return;
    const d = r.nextElementSibling; d.hidden = !d.hidden; r.classList.toggle('open', !d.hidden);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('tr.hit')) e.target.click(); });
  $('form').addEventListener('submit', e => { e.preventDefault(); if (D) search(); });
  $('it').addEventListener('change', () => fillRoads());
  $('more').addEventListener('click', render);
  $('clear').addEventListener('click', () => { $('form').reset(); fillRoads(); $('rows').innerHTML = ''; $('more').hidden = true; found = []; shown = 0; dots = []; lines = []; choose(-1); if (viewer) viewer.viewport.goHome(); try { history.replaceState(null, '', location.pathname); } catch (e) {} $('state').textContent = 'Ready.'; });
  init().catch(e => { $('state').textContent = 'Could not load the data: ' + e.message; });
})();
