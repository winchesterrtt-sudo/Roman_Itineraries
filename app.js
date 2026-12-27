/* Roman Itineraries: search page and map. Reads data/itineraries.json. */
(() => {
  const $ = id => document.getElementById(id);
  const PAGE = 100, FIELDS = ['q', 'it', 'road', 'prov', 'm', 'c', 's', 'g'];
  const TILES = 'https://winchesterrtt-sudo.github.io/Roman-Maps/tiles/map_files/';   // tiles of the Empire map, AD 125
  const MAP = { width: 20426, height: 14174, tile: 512 };
  const COL = ['#c4302b', '#1f6fb5', '#e0a100', '#2b8a3e', '#7b3fa0', '#d9661f', '#0f8f8f', '#5a5a5a', '#c2378f', '#7a5a1e', '#2f2fa8', '#127fc4', '#8f3f2a', '#4f7a1a', '#a0306a', '#b5651d', '#3a5f7d', '#6a7f00', '#a8325a'];
  const ROADS = new Set([0, 2, 3, 7, 9, 10]);   // itineraries by road; the others go by sea or have no course
  const SHORT = ['Antonine, land', 'Antonine, sea', 'Vicarello cups', 'Bordeaux', 'Peutinger map', 'Ravenna', 'Arrian, Black Sea', 'Stone, clay and wood', 'Rutilius', 'Horace', 'Papyrus', 'Stadiasmus, sea', 'Menippus, Black Sea', 'Isidore, Parthia', 'Marcian, Outer Sea', 'Erythraean Sea', 'Anonymous, Black Sea', 'Pseudo-Scylax', 'Hadrian\'s Wall cups'];
  let D, HAY = [], found = [], shown = 0, viewer, ctx, cv, dots = [], lines = [], picked = -1;

  const fold = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/j/g, 'i').replace(/v/g, 'u');
  const words = s => fold(s).match(/[a-z0-9]+/g) || [];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // stop fields: itinerary, part, number, name, reference, distance, unit, match, place, notes, next stops, confidence, reasoning, previous and next placed stop [name, km, km in the text, km allowed, fits, ground, km along the road], 1 where the ground explains a short line, status
  const place = s => s[8] == null ? null : D.places[s[8]];
  let NO = [];   // number of each road section in the menu
  const roadName = p => { const t = D.parts[p][2].replace(/^First stop (.*), last stop (.*)$/, '$1 to $2'); return D.parts[p][0] === 2 ? 'Cup ' + D.parts[p][1] + ': ' + t : t; };
  const dist = s => s[5] === '' ? '' : Number(s[5]).toLocaleString('en-GB') + ' ' + D.units[s[6]];
  // Every filter narrows the others: a menu lists only the choices that still give a stop, with the number of stops.
  let ANY = {};
  const val = f => $(f).value;
  function fails(s, k, q) {   // the filters that this stop does not pass
    const x = [], p = place(s);
    if (q.length && !q.every(w => HAY[k].includes(' ' + w))) x.push('q');
    if (val('it') !== '' && s[0] !== +val('it')) x.push('it');
    if (val('road') !== '' && s[1] !== +val('road')) x.push('road');
    if (val('prov') && (!p || p[3] !== val('prov'))) x.push('prov');
    if (val('m') !== '' && s[7] !== +val('m')) x.push('m');
    if (val('c') !== '' && s[11] !== +val('c')) x.push('c');
    if (val('s') !== '' && s[16] !== +val('s')) x.push('s');
    if (val('g') && !s[15]) x.push('g');
    return x;
  }
  const own = { it: s => s[0], road: s => D.parts[s[1]][1] === '' ? null : s[1], prov: s => (place(s) || [])[3], m: s => s[7], c: s => s[11] || null, s: s => s[16] || null, g: s => s[15] ? 1 : null };
  function refine() {
    const q = words(val('q')), N = {}; let all = 0;
    Object.keys(own).forEach(f => { N[f] = new Map(); });
    D.stops.forEach((s, k) => {
      const x = fails(s, k, q); if (!x.length) all++;
      for (const f in own) {
        if (!x.every(y => y === f || (f === 'it' && y === 'road'))) continue;   // another itinerary can be chosen while a road is set
        const v = own[f](s); if (v != null && v !== '') N[f].set(String(v), (N[f].get(String(v)) || 0) + 1);
      }
    });
    const n = x => (x || 0).toLocaleString('en-GB');
    for (const f in own) {
      const now = val(f), opt = (v, l) => N[f].has(String(v)) || String(v) === now ? `<option value="${esc(v)}">${esc(l)} (${n(N[f].get(String(v)))})</option>` : '';
      if (f === 'road') {
        const G = D.itineraries.map((x, i) => (val('it') === '' || +val('it') === i) ? D.parts.map((p, k) => p[0] === i && p[1] !== '' ? opt(k, (NO[k] ? NO[k] + '. ' : '') + roadName(k)) : '').join('') : '');
        const some = G.some(Boolean);
        $(f).innerHTML = `<option value="">${some ? 'All road sections' : val('it') !== '' ? 'Not divided into sections' : 'None'}</option>` + G.map((x, i) => x && (val('it') === '' ? `<optgroup label="${esc(D.itineraries[i][0])}">${x}</optgroup>` : x)).join('');
        $(f).disabled = !some;
      } else $(f).innerHTML = '<option value="">Any</option>' + ANY[f].map(([v, l]) => opt(v, l)).join('');
      $(f).value = now;
    }
    return all;
  }
  function tell() {
    const n = refine();
    $('state').textContent = n ? `${n.toLocaleString('en-GB')} ${n === 1 ? 'stop fits' : 'stops fit'} these choices. Press Search to list ${n === 1 ? 'it' : 'them'}.` : 'No stop fits these choices. Try fewer letters or remove a filter.';
  }
  const setRoad = (i, no) => { refine(); const k = D.parts.findIndex(p => p[0] === +i && p[1] === no); if (i !== '' && no && k >= 0) { $('road').value = k; refine(); } };

  async function init() {
    const res = await fetch(new URL('data/itineraries.json', location.href));
    if (!res.ok) throw new Error('data file not found');
    D = await res.json();
    // the roads of the Antonine Itinerary are numbered 1, 2, 3 in the menu, in the order of the text; parts without stops get no number
    const full = new Set(D.stops.map(s => s[1])), run = {}; NO = D.parts.map((p, k) => p[0] < 2 && p[1] !== '' && full.has(k) ? run[p[0]] = (run[p[0]] || 0) + 1 : 0);
    HAY = D.stops.map(s => { const p = place(s) || []; return ' ' + words([s[3], p[0], p[1]].join(' ')).join(' '); });
    ['m', 'c', 's', 'g'].forEach(f => { ANY[f] = [...$(f).options].slice(1).map(o => [o.value, o.textContent]); });
    ANY.it = D.itineraries.map((x, k) => [k, x[0]]);
    ANY.prov = [...new Set(D.places.map(p => p[3]))].filter(Boolean).sort().map(x => [x, x]);
    refine();
    $('key').innerHTML = SHORT.map((n, k) => `<span style="--c:${COL[k]}">${n}</span>`).join('') + '<span class="d" style="--c:#555">Doubtful</span><span class="i" style="--c:#555">Interpolated: site not found</span><span class="l">Passes over a stop with no known place</span><span class="t">Thin straight line: no road traced</span>';
    const p = new URLSearchParams(location.search);
    ['q', 'it', 'prov', 'm', 'c', 's', 'g'].forEach(f => { if (p.get(f)) $(f).value = p.get(f); if ($(f).selectedIndex < 0) $(f).value = ''; });
    setRoad(val('it'), p.get('road'));
    completeness();
    startMap();
    $('go').disabled = false;
    $('state').textContent = `Ready: ${D.stops.length.toLocaleString('en-GB')} stops loaded. Type a name or choose an itinerary, then press Search.`;
    if (FIELDS.some(f => p.get(f))) search();
  }

  // the table of matched and unmatched stops, counted from the data
  function completeness() {
    const n = x => x.toLocaleString('en-GB'), T = D.itineraries.map(x => [x[0], 0, 0, 0, 0, 0]);   // name, stops, high, medium, low, estimated point
    D.stops.forEach(s => { const t = T[s[0]]; t[1]++; if (s[7] < 2) t[1 + s[11]]++; else if (s[7] === 3) t[5]++; });
    const add = (name, L) => L.reduce((a, t) => a.map((v, i) => i ? v + t[i] : v), [name, 0, 0, 0, 0, 0]);
    const all = add('All itineraries', T), rest = add('All except Ravenna', T.filter(t => !t[0].startsWith('Ravenna')));
    const row = (t, c) => { const m = t[2] + t[3] + t[4], p = (100 * m / t[1]).toFixed(1); return `<tr${c}><td>${esc(t[0])}</td><td>${n(t[1])}</td><td>${n(m)}</td><td>${n(t[1] - m)}</td><td><span class="bar"><i style="width:${p}%"></i></span>${p}%</td><td>${n(t[2])}</td><td>${n(t[3])}</td><td>${n(t[4])}</td><td>${n(t[5])}</td></tr>`; };
    $('fullrows').innerHTML = T.map(t => row(t, '')).join('') + row(all, ' class="sum"') + row(rest, ' class="sum"');
    const m = all[2] + all[3] + all[4];
    const u = D.updated || '';
    $('updated').textContent = u ? `Last updated: ${u.slice(8, 10)}/${u.slice(5, 7)}/${u.slice(0, 4)} ${u.slice(11, 16)}` : '';
    $('fullsum').textContent = `${n(m)} of ${n(all[1])} stops (${(100 * m / all[1]).toFixed(1)}%) are matched to a place.`;
  }

  function search() {
    const q = words(val('q'));
    refine(); found = [];
    D.stops.forEach((s, k) => { if (!fails(s, k, q).length) found.push(k); });
    $('rows').innerHTML = ''; shown = 0; render();
    const un = found.filter(k => D.stops[k][7] === 2).length, ip = found.filter(k => D.stops[k][7] === 3).length, off = found.filter(k => { const p = place(D.stops[k]); return p && p[8] == null; }).length;
    $('state').textContent = !found.length ? 'No matches. Try fewer letters or remove a filter.' :
      `${found.length.toLocaleString('en-GB')} ${found.length === 1 ? 'stop' : 'stops'} found` + (un ? `, ${un.toLocaleString('en-GB')} with no known place` : '') + (ip ? `, ${ip.toLocaleString('en-GB')} with an interpolated point only` : '') + (off ? `, ${off} beyond the edge of the map` : '') + '.';
    const p = new URLSearchParams();
    FIELDS.forEach(f => { if (val(f)) p.set(f, f === 'road' ? D.parts[+val(f)][1] : val(f)); });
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
  const near = (n, w) => n ? `<b>${esc(n[0])}</b><div class="sub">${n[1].toLocaleString('en-GB')} km${n[6] ? `, by road ${n[6].toLocaleString('en-GB')} km` : ''}; allowed ${esc(n[3])}</div><div class="sub ${n[4] ? 'yes' : 'no'}">${n[4] ? 'Fits' : 'Does not fit'}</div>` : '<span class="sub">-</span>';
  const legs = s => { const L = [['Previous', s[13]], ['Next', s[14]]].filter(x => x[1]); return L.length ? `<table class="legs"><tr><th>Placed stop</th><th>Straight line</th><th>Along the road</th><th>Text</th><th>Allowed</th><th>Ground</th><th>Result</th></tr>${L.map(([w, n]) => `<tr><td>${w}: ${esc(n[0])}</td><td>${n[1].toLocaleString('en-GB')} km</td><td>${n[6] ? n[6].toLocaleString('en-GB') + ' km' : '-'}</td><td>about ${esc(n[2])} km</td><td>${esc(n[3])} km</td><td>${esc(n[5]) || '-'}</td><td class="${n[4] ? 'yes' : 'no'}">${n[4] ? 'Fits' : 'Does not fit'}</td></tr>`).join('')}</table>` : ''; };
  const why = s => s[12] ? `<div class="why"><b>${s[7] === 2 ? 'Why it is not placed' : s[7] === 3 ? 'How this point was worked out' : 'Why this place'}</b>${s[12].split(/ (?=(?:Name|Distance|Order|Ground|Reason noted): |Marked doubtful: |Confidence in the exact position: |Local terrain: |Modern name: |Known nearby: |Corrected figure used: |Searched: |No other known place has)/).map(x => `<p>${esc(x)}</p>`).join('')}${legs(s)}</div>` : '';
  function rowHtml(k) {
    const s = D.stops[k], p = place(s), pt = D.parts[s[1]], I = D.itineraries[s[0]];
    const where = p ? `<b>${esc(p[0] || p[1])}</b>${s[7] === 1 ? ' <span class="no">(doubtful)</span>' : s[7] === 3 ? ' <span class="no">(interpolated, site not found)</span>' : ''}<div class="sub">${esc((s[7] === 3 ? 'near ' : '') + [p[0] ? p[1] : '', p[2]].filter(Boolean).join(', '))}</div>` : '<span class="no">Not placed</span>';
    return `<tr class="hit" tabindex="0" data-k="${k}"><td>${s[2]}</td><td>${esc(s[3])}</td><td>${esc(dist(s)) || '-'}</td><td>${where}</td><td>${D.confidence[s[11]] || '-'}</td><td class="wide">${near(s[13])}</td><td class="wide">${near(s[14])}</td><td class="wide">${pt[1] ? esc(roadName(s[1])) : '-'}</td><td class="it">${SHORT[s[0]]}</td></tr>
<tr class="det" hidden><td colspan="9">${para('Itinerary', I[0] + ' (' + I[1] + ')')}${pt[1] ? para('Road section', roadName(s[1])) : ''}${para('Heading in the text', pt[3])}${para('Section distance (from the stop before, as the text gives it)', dist(s))}${para('Next stops on the map', s[10])}${p ? para(s[7] === 3 ? 'Estimated point, near' : 'Place', (s[7] === 3 ? [p[1], p[2]] : [p[0], p[1], p[2]]).filter(Boolean).join(', ')) + para('Province in AD 125', p[3]) + para('Type', p[6]) + para('Position', p[4] + ', ' + p[5] + (p[7] ? ' (confidence in the position: ' + p[7].toLowerCase() + ')' : '')) : '<p>No known place fits this name and its neighbours.</p>'}${para('Confidence in the match', D.confidence[s[11]])}${para('Status', D.status[s[16]])}${why(s)}${para('Reference', s[4] && s[0] < 2 ? 'Wesseling ' + s[4] : s[4])}${para('Note', s[9])}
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

  // the course between two places: along the traced road where there is one, otherwise a straight line
  function way(a, b, sea) {
    const p = D.places[a], q = D.places[b], r = sea ? null : D.roads[Math.min(a, b) + '_' + Math.max(a, b)];
    if (!r) return [p[8], p[9], q[8], q[9]];
    const o = [r[0], r[1]]; for (let i = 2; i < r.length; i += 2) o.push(o[i - 2] + r[i], o[i - 1] + r[i + 1]);
    return o;
  }

  function drawFound() {
    dots = []; lines = []; picked = -1; $('pop').hidden = true;
    const seen = new Map();
    found.forEach(k => {
      const s = D.stops[k], p = place(s); if (!p || p[8] == null) return;
      const id = s[8] + '/' + s[0] + (s[7] === 3 ? 'i' : ''); if (seen.has(id)) { seen.get(id).ks.push(k); return; }
      const d = { x: p[8], y: p[9], c: COL[s[0]], doubt: s[7] === 1, est: s[7] === 3, ks: [k] }; seen.set(id, d); dots.push(d);
    });
    const it = $('it').value, plain = !$('q').value && !$('prov').value && $('m').value === '' && $('c').value === '' && !$('s').value && !$('g').value;
    if (plain && it !== '') {
      const at = k => { const p = place(D.stops[k]); return p && p[8] != null && D.stops[k][7] !== 3 ? p : null; };   // a road never runs to an interpolated point
      if (+it === 4) D.links.forEach(l => { const a = at(l[0]), b = at(l[1]); if (a && b) lines.push([way(D.stops[l[0]][8], D.stops[l[1]][8], l[3] === 1), l[3] === 2, COL[4], l[3] === 1]); });
      else if (+it !== 5) { let last = null, gap = false, part = -1; const sea = !ROADS.has(+it);
        found.forEach(k => { const s = D.stops[k], p = at(k); if (s[1] !== part) { part = s[1]; last = null; gap = false; }
          if (!p) { gap = true; return; } if (last !== null) lines.push([way(last, s[8], sea), gap, COL[s[0]], sea]); last = s[8]; gap = false; }); }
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
      const q = l[0], thin = q.length === 4 && !l[3] ? .55 : 1; ctx.beginPath(); ctx.moveTo(X(q[0]), Y(q[1])); for (let i = 2; i < q.length; i += 2) ctx.lineTo(X(q[i]), Y(q[i + 1]));
      ctx.lineWidth = wd * thin; ctx.setLineDash(!white && l[1] ? [6, 5] : []); ctx.strokeStyle = white ? 'rgba(255,255,255,.75)' : l[2]; ctx.stroke(); });
    ctx.setLineDash([]);
    dots.forEach(d => { const a = X(d.x), b = Y(d.y); if (a < -9 || b < -9 || a > w + 9 || b > h + 9) return;
      ctx.beginPath(); if (d.est) ctx.rect(a - rad, b - rad, 2 * rad, 2 * rad); else ctx.arc(a, b, rad, 0, 7); ctx.fillStyle = d.doubt || d.est ? '#fff' : d.c; ctx.fill(); ctx.lineWidth = d.doubt || d.est ? 2.4 : 1; ctx.strokeStyle = d.doubt || d.est ? d.c : '#222'; ctx.setLineDash(d.est ? [3, 2] : []); ctx.stroke(); ctx.setLineDash([]); });
    if (picked >= 0) { const d = dots[picked], a = X(d.x), b = Y(d.y), P = $('pop'); ctx.beginPath(); ctx.arc(a, b, rad + 5, 0, 7); ctx.lineWidth = 2.5; ctx.strokeStyle = '#000'; ctx.stroke();
      const on = a > 0 && b > 0 && a < w && b < h; P.hidden = !on; if (on) { P.style.left = Math.max(4, Math.min(a + 12, w - P.offsetWidth - 4)) + 'px'; P.style.top = Math.max(4, b - P.offsetHeight - 12) + 'px'; } }
  }

  function choose(n) {
    picked = n; if (n < 0) { $('pop').hidden = true; paint(); return; }
    const d = dots[n], p = place(D.stops[d.ks[0]]), names = [...new Set(d.ks.map(k => D.stops[k][3]))];
    $('pop').innerHTML = `<b>${esc(p[0] || p[1])}</b><br>${esc([p[0] ? p[1] : '', p[2]].filter(Boolean).join(', '))}<div class="sub">In the text: ${esc(names.slice(0, 5).join('; '))}${names.length > 5 ? ' and others' : ''}${d.doubt ? '. Doubtful' : d.est ? '. Interpolated: site not found' : ''}</div>`;
    $('pop').hidden = false; paint();
  }
  function pick(pos) {
    let best = -1, bd = 14;
    dots.forEach((d, n) => { const s = scr(d.x, d.y), q = Math.hypot(s.x - pos.x, s.y - pos.y); if (q < bd) { bd = q; best = n; } });
    choose(best);
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b && b.dataset.road) { const pt = D.parts[+b.dataset.road]; $('form').reset(); refine(); $('it').value = pt[0]; setRoad(pt[0], pt[1]); search(); $('state').scrollIntoView({ block: 'start' }); return; }
    if (b && b.dataset.go) { const k = +b.dataset.go, s = D.stops[k], p = place(s); choose(dots.findIndex(d => d.ks.includes(k)));
      if (viewer) { viewer.viewport.fitBounds(viewer.viewport.imageToViewportRectangle(p[8] - 500, p[9] - 350, 1000, 700)); $('map').scrollIntoView({ block: 'center' }); } return; }
    const r = e.target.closest('tr.hit'); if (!r) return;
    const d = r.nextElementSibling; d.hidden = !d.hidden; r.classList.toggle('open', !d.hidden);
  });
  let wait;
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('tr.hit')) e.target.click(); });
  $('form').addEventListener('submit', e => { e.preventDefault(); clearTimeout(wait); if (D) search(); });
  $('q').addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(() => { if (D) tell(); }, 200); });
  $('it').addEventListener('change', () => { $('road').value = ''; tell(); });
  $('road').addEventListener('change', () => { if (val('road') !== '') $('it').value = D.parts[+val('road')][0]; tell(); });
  ['prov', 'm', 'c', 's', 'g'].forEach(f => $(f).addEventListener('change', tell));
  $('more').addEventListener('click', render);
  $('clear').addEventListener('click', () => { clearTimeout(wait); $('form').reset(); refine(); $('rows').innerHTML = ''; $('more').hidden = true; found = []; shown = 0; dots = []; lines = []; choose(-1); if (viewer) viewer.viewport.goHome(); try { history.replaceState(null, '', location.pathname); } catch (e) {} $('state').textContent = 'Ready.'; });
  init().catch(e => { $('state').textContent = 'Could not load the data: ' + e.message; });
})();
