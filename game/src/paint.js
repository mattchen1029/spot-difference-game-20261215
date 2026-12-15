// Scene painters for Double Take. Every scene is drawn from scratch on canvas
// with flat shapes and a fixed seed, so the two panels render identically
// except where a difference id in `changed` flips one detail. No images,
// no fonts, no network: pure vector drawing in a 640x480 picture space.
import { W, H } from './scenes.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function circ(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function ell(c, x, y, rx, ry, fill) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function poly(c, pts, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function text(c, str, x, y, size, fill, align = 'center', weight = 800) {
  c.fillStyle = fill; c.font = `${weight} ${size}px "Trebuchet MS", sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y);
}
function sky(c, top, bottom) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function cloud(c, x, y, s, fill = 'rgba(255,255,255,.92)') {
  ell(c, x, y, 34 * s, 15 * s, fill); ell(c, x - 26 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ell(c, x + 27 * s, y + 5 * s, 26 * s, 12 * s, fill);
}
function bird(c, x, y, s, stroke = '#33506e') {
  c.strokeStyle = stroke; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
  c.beginPath(); c.arc(x + 8 * s, y, 8 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
}
function cat(c, x, y, body, opts = {}) {
  const s = opts.s || 1;
  c.strokeStyle = body; c.lineWidth = 7 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 22 * s, y + 12 * s);
  c.quadraticCurveTo(x + 44 * s, y + 6 * s, x + 40 * s, y - 18 * s); c.stroke();
  ell(c, x, y + 8 * s, 27 * s, 18 * s, body);
  circ(c, x - 20 * s, y - 8 * s, 16 * s, body);
  poly(c, [[x - 33 * s, y - 18 * s], [x - 30 * s, y - 32 * s], [x - 20 * s, y - 21 * s]], body);
  poly(c, [[x - 14 * s, y - 22 * s], [x - 6 * s, y - 33 * s], [x - 4 * s, y - 18 * s]], body);
  if (opts.stripes) { line(c, x - 4 * s, y - 6 * s, x - 4 * s, y + 4 * s, 'rgba(0,0,0,.25)', 3 * s); line(c, x + 8 * s, y - 8 * s, x + 8 * s, y + 3 * s, 'rgba(0,0,0,.25)', 3 * s); }
  if (opts.eyesOpen) { circ(c, x - 26 * s, y - 9 * s, 2.6 * s, '#222'); circ(c, x - 15 * s, y - 9 * s, 2.6 * s, '#222'); }
  else { line(c, x - 29 * s, y - 9 * s, x - 23 * s, y - 9 * s, '#222', 2 * s); line(c, x - 18 * s, y - 9 * s, x - 12 * s, y - 9 * s, '#222', 2 * s); }
  circ(c, x - 20 * s, y - 3 * s, 2 * s, '#e56b8c');
  if (opts.bow) {
    poly(c, [[x - 8 * s, y - 26 * s], [x + 4 * s, y - 32 * s], [x + 4 * s, y - 20 * s]], '#ff5d8f');
    poly(c, [[x - 8 * s, y - 26 * s], [x - 20 * s, y - 32 * s], [x - 20 * s, y - 20 * s]], '#ff5d8f');
    circ(c, x - 8 * s, y - 26 * s, 3.4 * s, '#ffd166');
  }
}
function tree(c, x, y, s, leaf = '#3e9b4f', trunk = '#7a4a2b') {
  rect(c, x - 6 * s, y - 46 * s, 12 * s, 48 * s, trunk);
  circ(c, x, y - 78 * s, 36 * s, leaf); circ(c, x - 30 * s, y - 56 * s, 26 * s, leaf);
  circ(c, x + 30 * s, y - 56 * s, 26 * s, leaf); circ(c, x - 12 * s, y - 92 * s, 24 * s, leaf);
  circ(c, x + 16 * s, y - 88 * s, 22 * s, leaf);
}
function windowPane(c, x, y, w, h, glass = '#bfe6f5', frame = '#ffffff') {
  rect(c, x - 3, y - 3, w + 6, h + 6, frame); rect(c, x, y, w, h, glass);
  line(c, x + w / 2, y, x + w / 2, y + h, frame, 3); line(c, x, y + h / 2, x + w, y + h / 2, frame, 3);
  poly(c, [[x + 4, y + h - 4], [x + w * 0.45, y + 4], [x + w * 0.65, y + 4], [x + w * 0.25, y + h - 4]], 'rgba(255,255,255,.45)');
}
function clockFace(c, x, y, r, hourAngle, minAngle, rim = '#5b3a29') {
  circ(c, x, y, r + 4, rim); circ(c, x, y, r, '#fff8e7');
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(c, x + Math.sin(a) * (r - 6), y - Math.cos(a) * (r - 6), x + Math.sin(a) * (r - 2), y - Math.cos(a) * (r - 2), '#8a6d4f', 2);
  }
  line(c, x, y, x + Math.sin(hourAngle) * r * 0.52, y - Math.cos(hourAngle) * r * 0.52, '#333', 4);
  line(c, x, y, x + Math.sin(minAngle) * r * 0.78, y - Math.cos(minAngle) * r * 0.78, '#333', 3);
  circ(c, x, y, 3.5, '#b23a5e');
}

/* ---------------- Scene 1: Lantern Lane Market ---------------- */
function paintLane(c, ch) {
  sky(c, '#7ec8f7', '#dff4ff');
  circ(c, 66, 62, 30, '#ffd93d'); circ(c, 66, 62, 40, 'rgba(255,217,61,.3)');
  cloud(c, 190, 56, 1); cloud(c, 470, 44, 0.8); cloud(c, 580, 96, 0.65);
  bird(c, 300, 70, 1); bird(c, 345, 92, 0.8); bird(c, 130, 110, 0.7);
  // clock tower behind the shops
  rect(c, 292, 80, 56, 206, '#e8b4a0'); poly(c, [[284, 84], [320, 36], [356, 84]], '#8e4a5b');
  circ(c, 320, 34, 6, '#ffd166');
  clockFace(c, 320, 108, 23, ch.has('clock') ? 2.6 : 0.55, ch.has('clock') ? 5.2 : 0.1);
  windowPane(c, 308, 142, 24, 30, '#a8d8ea');
  // three shops
  const shops = [
    { x: 24, w: 208, wall: '#ffe3ba', roof: '#c65d3b', sign: 'BAKERY', signBg: '#8a4b2a' },
    { x: 240, w: 176, wall: '#f7c8d8', roof: '#7b4b94', sign: 'BOOKS', signBg: '#4a3566' },
    { x: 424, w: 192, wall: '#cdeac0', roof: '#3e7d5b', sign: 'TEA HOUSE', signBg: '#2e5b45' },
  ];
  for (const s of shops) {
    rect(c, s.x, 170, s.w, 196, s.wall);
    poly(c, [[s.x - 8, 174], [s.x + s.w / 2, 128], [s.x + s.w + 8, 174]], s.roof);
    rr(c, s.x + 18, 186, s.w - 36, 34, 8); c.fillStyle = s.signBg; c.fill();
    text(c, s.sign, s.x + s.w / 2, 204, 21, '#ffe9b8');
  }
  // bakery awning (difference) + window with bread
  const awn = ch.has('awning') ? ['#2a9d8f', '#eafaf7'] : ['#e63950', '#fff3e2'];
  for (let i = 0; i < 4; i++) {
    poly(c, [[42 + i * 30, 230], [72 + i * 30, 230], [78 + i * 30, 258], [48 + i * 30, 258]], awn[i % 2]);
    ell(c, 63 + i * 30, 258, 15, 7, awn[i % 2]);
  }
  windowPane(c, 52, 272, 96, 66, '#ffe9c9');
  ell(c, 78, 318, 20, 11, '#d98e4a'); ell(c, 112, 318, 20, 11, '#c97b3a'); ell(c, 95, 300, 18, 10, '#e8a65c');
  rect(c, 168, 272, 44, 94, '#8a4b2a'); circ(c, 202, 320, 4, '#ffd166'); windowPane(c, 176, 284, 28, 30);
  // bookshop window: rows of book spines
  windowPane(c, 262, 240, 132, 96, '#e8f4ff');
  const bookCols = ['#e63950', '#2a9d8f', '#f4a261', '#4361ee', '#9b5de5', '#06d6a0'];
  const rb = rng(7);
  for (let shelf = 0; shelf < 2; shelf++) {
    let bx = 270;
    while (bx < 382) { const bw = 8 + rb() * 7; rect(c, bx, 256 + shelf * 42, bw, 30, bookCols[Math.floor(rb() * 6)]); bx += bw + 2; }
    rect(c, 266, 288 + shelf * 42, 124, 5, '#7a4a2b');
  }
  // tea house door + wreath (difference), window
  windowPane(c, 520, 244, 72, 62, '#dff7e8');
  ell(c, 556, 292, 14, 8, '#5b8c5a'); rect(c, 548, 292, 16, 12, '#b5654d');
  rect(c, 436, 252, 56, 114, '#2e5b45'); windowPane(c, 446, 264, 36, 40);
  circ(c, 482, 318, 4, '#ffd166');
  if (!ch.has('wreath')) {
    c.strokeStyle = '#2f7d4f'; c.lineWidth = 9; c.beginPath(); c.arc(452, 300, 15, 0, 7); c.stroke();
    circ(c, 440, 288, 4, '#e63950'); circ(c, 464, 290, 4, '#e63950'); circ(c, 452, 316, 4, '#ffd166');
    poly(c, [[452, 318], [442, 330], [452, 328]], '#e63950'); poly(c, [[452, 318], [462, 330], [452, 328]], '#e63950');
  }
  // upper windows with flower boxes
  windowPane(c, 60, 140, 40, 34); windowPane(c, 150, 140, 40, 34);
  rect(c, 56, 176, 48, 10, '#b5654d'); rect(c, 146, 176, 48, 10, '#b5654d');
  for (let i = 0; i < 5; i++) { circ(c, 64 + i * 10, 174, 4.5, i % 2 ? '#ff8fa3' : '#ffd166'); circ(c, 154 + i * 10, 174, 4.5, i % 2 ? '#ffd166' : '#ff8fa3'); }
  // cobbled street
  rect(c, 0, 366, W, 114, '#cbb59a');
  const rc = rng(11);
  for (let i = 0; i < 90; i++) ell(c, rc() * W, 374 + rc() * 100, 16 + rc() * 14, 6 + rc() * 4, rc() > .5 ? '#bfa586' : '#d8c3a5');
  rect(c, 0, 366, W, 6, '#a98f6d');
  // fruit stall with apple crates (difference: green apples)
  rect(c, 168, 388, 92, 12, '#8a4b2a'); rect(c, 176, 400, 8, 34, '#7a4a2b'); rect(c, 244, 400, 8, 34, '#7a4a2b');
  rect(c, 172, 356, 84, 34, '#b5654d');
  for (let i = 0; i < 4; i++) line(c, 172, 364 + i * 8, 256, 364 + i * 8, 'rgba(0,0,0,.18)', 2);
  const ra = rng(3);
  for (let i = 0; i < 14; i++) {
    const ax = 184 + (i % 7) * 11, ay = 352 - Math.floor(i / 7) * 11 + ra() * 3;
    const green = i % 3 === 0 && !ch.has('apples');
    circ(c, ax, ay, 7.5, green ? '#7bc950' : '#e63950'); line(c, ax, ay - 7, ax + 2, ay - 11, '#5b3a29', 2);
  }
  rect(c, 262, 372, 52, 30, '#d9a05b');
  for (let i = 0; i < 6; i++) circ(c, 272 + (i % 3) * 15, 366 - Math.floor(i / 3) * 10, 8, '#ff9e2c');
  // lantern string across the street (difference: one lantern missing)
  c.strokeStyle = '#5b4a3a'; c.lineWidth = 2.5; c.beginPath();
  c.moveTo(10, 66); c.quadraticCurveTo(320, 128, 630, 60); c.stroke();
  const lanternCols = ['#ff5d8f', '#ffd166', '#06d6a0', '#ff8c42', '#8ecae6', '#ff5d8f', '#ffd166', '#06d6a0', '#ff8c42'];
  for (let i = 0; i < 9; i++) {
    if (i === 6 && ch.has('lantern')) continue;
    const t = 0.06 + i * 0.11;
    const lx = 10 + t * 620, ly = 66 + Math.sin(t * Math.PI) * 34 - t * 6;
    line(c, lx, ly, lx, ly + 10, '#5b4a3a', 2);
    ell(c, lx, ly + 24, 13, 15, lanternCols[i]);
    line(c, lx - 13, ly + 24, lx + 13, ly + 24, 'rgba(0,0,0,.15)', 2);
    rect(c, lx - 5, ly + 8, 10, 4, '#8a4b2a'); rect(c, lx - 5, ly + 37, 10, 4, '#8a4b2a');
  }
  // balloons by the tea house (difference: one colour)
  const balloonCols = ['#e63950', ch.has('balloons') ? '#06d6a0' : '#4361ee', '#ffd166'];
  const bpos = [[556, 158], [584, 140], [574, 182]];
  bpos.forEach(([bx, by], i) => {
    line(c, bx, by + 24, 566, 262, 'rgba(60,40,60,.55)', 1.6);
    ell(c, bx, by, 19, 24, balloonCols[i]);
    ell(c, bx - 6, by - 8, 5, 9, 'rgba(255,255,255,.55)');
  });
  tree(c, 34, 452, 0.95);
  cat(c, 512, 402, ch.has('cat') ? '#e8873a' : '#5a5a72', { stripes: ch.has('cat') });
  // bunting + chalkboard
  rect(c, 330, 392, 46, 52, '#33504a'); rect(c, 326, 388, 54, 6, '#8a4b2a');
  text(c, 'FRESH', 353, 406, 13, '#eafaf7'); text(c, 'PIES!', 353, 424, 13, '#ffd166');
  ell(c, 420, 452, 26, 7, 'rgba(0,0,0,.12)'); ell(c, 120, 456, 30, 7, 'rgba(0,0,0,.10)');
}

/* ---------------- Scene 2: Harbor at Dawn ---------------- */
function paintHarbor(c, ch) {
  sky(c, '#ffb37e', '#ffe8c9');
  circ(c, 520, 86, 34, '#ffdf6b'); circ(c, 520, 86, 48, 'rgba(255,190,90,.35)');
  cloud(c, 330, 62, 0.9, 'rgba(255,240,225,.95)'); cloud(c, 120, 48, 0.7, 'rgba(255,240,225,.9)');
  // gulls (difference: one missing)
  bird(c, 238, 84, 1.1, '#6b4a5e'); bird(c, 292, 60, 0.85, '#6b4a5e');
  if (!ch.has('gull')) bird(c, 206, 112, 0.8, '#6b4a5e');
  bird(c, 420, 104, 0.9, '#6b4a5e');
  // distant hills + headland
  poly(c, [[0, 268], [150, 210], [300, 268]], '#c98a9b');
  poly(c, [[380, 268], [520, 222], [640, 268]], '#b87a90');
  // sea
  const g = c.createLinearGradient(0, 268, 0, H);
  g.addColorStop(0, '#4fb3c9'); g.addColorStop(1, '#1d6f8e');
  c.fillStyle = g; c.fillRect(0, 268, W, H - 268);
  const rw = rng(21);
  for (let i = 0; i < 46; i++) {
    const wx = rw() * W, wy = 282 + rw() * 180, wl = 14 + rw() * 30;
    line(c, wx, wy, wx + wl, wy, rw() > .6 ? 'rgba(255,220,160,.65)' : 'rgba(255,255,255,.4)', 3);
  }
  for (let i = 0; i < 12; i++) ell(c, 500 + (rw() - .5) * 70, 286 + i * 15, 22 - i, 3.5, 'rgba(255,205,110,.55)');
  // lighthouse on rocks (differences: stripe, lamp light)
  poly(c, [[36, 330], [180, 330], [152, 288], [66, 288]], '#7d6a72');
  ell(c, 80, 318, 30, 14, '#8d7a82'); ell(c, 140, 322, 26, 12, '#6d5a62');
  const stripe = ch.has('lighthouse') ? '#2a9d8f' : '#e63950';
  poly(c, [[84, 292], [92, 150], [124, 150], [132, 292]], '#ffffff');
  poly(c, [[88, 248], [90, 214], [126, 214], [128, 248]], stripe);
  poly(c, [[92, 182], [93, 158], [123, 158], [124, 182]], stripe);
  rect(c, 100, 262, 16, 30, '#5b3a29'); windowPane(c, 101, 196, 14, 18);
  rect(c, 86, 138, 44, 12, '#33506e');
  rect(c, 94, 112, 28, 28, ch.has('window') ? '#5a6a7a' : '#ffe27a');
  if (!ch.has('window')) { circ(c, 108, 126, 26, 'rgba(255,226,122,.4)'); circ(c, 108, 126, 9, '#fff3b0'); }
  poly(c, [[88, 112], [108, 88], [128, 112]], '#33506e'); circ(c, 108, 86, 4, '#e63950');
  // big sailboat (difference: sail stripe)
  line(c, 330, 176, 330, 306, '#6b4a2f', 5);
  poly(c, [[338, 182], [338, 292], [402, 292]], '#ffffff');
  if (ch.has('sail')) poly(c, [[338, 232], [338, 256], [372, 256], [358, 232]], '#e63950');
  poly(c, [[322, 196], [322, 292], [268, 292]], '#ffe8c9');
  poly(c, [[330, 176], [356, 184], [330, 194]], '#ffd166');
  poly(c, [[252, 306], [416, 306], [388, 338], [282, 338]], '#8a4b2a');
  rect(c, 252, 300, 164, 10, '#6b3a20');
  circ(c, 310, 322, 7, '#ffd166'); circ(c, 344, 322, 7, '#ffd166'); circ(c, 378, 322, 7, '#ffd166');
  ell(c, 334, 346, 88, 8, 'rgba(255,255,255,.35)');
  // harbour flag pole on the pier (difference: flag colour)
  rect(c, 404, 392, 236, 16, '#8a6d4f');
  for (let i = 0; i < 6; i++) rect(c, 418 + i * 38, 408, 10, 40, '#6b5238');
  for (let i = 0; i < 7; i++) line(c, 404 + i * 36, 392, 404 + i * 36, 408, 'rgba(0,0,0,.2)', 2);
  line(c, 470, 392, 470, 128, '#5b4a3a', 5);
  poly(c, [[470, 132], [522, 146], [470, 166]], ch.has('flag') ? '#4361ee' : '#e63950');
  circ(c, 470, 124, 6, '#ffd166');
  // fish crates on pier (difference: crate colour)
  rect(c, 512, 356, 62, 36, '#b5654d'); rect(c, 520, 324, 52, 32, ch.has('crates') ? '#2a9d8f' : '#d9a05b');
  for (let i = 0; i < 3; i++) { line(c, 512, 366 + i * 10, 574, 366 + i * 10, 'rgba(0,0,0,.18)', 2); line(c, 520, 333 + i * 9, 572, 333 + i * 9, 'rgba(0,0,0,.18)', 2); }
  ell(c, 540, 320, 16, 6, '#9fd8e8'); poly(c, [[554, 320], [564, 314], [564, 326]], '#9fd8e8'); circ(c, 530, 318, 2, '#33506e');
  // barrels + rope coil
  rect(c, 424, 352, 34, 40, '#9c6644'); ell(c, 441, 352, 17, 6, '#b57e52');
  line(c, 424, 364, 458, 364, '#6b4a2f', 4); line(c, 424, 380, 458, 380, '#6b4a2f', 4);
  c.strokeStyle = '#d9c39a'; c.lineWidth = 5;
  c.beginPath(); c.ellipse(492, 386, 20, 7, 0, 0, 7); c.stroke();
  c.beginPath(); c.ellipse(492, 380, 15, 6, 0, 0, 7); c.stroke();
  // rowboat (difference: hull colour)
  poly(c, [[140, 352], [256, 352], [232, 380], [162, 380]], ch.has('boat') ? '#9b5de5' : '#2a9d8f');
  rect(c, 140, 344, 116, 10, '#6b4a2f');
  rect(c, 182, 330, 34, 16, '#d9a05b'); line(c, 226, 348, 258, 322, '#8a6d4f', 5);
  ell(c, 198, 386, 62, 7, 'rgba(255,255,255,.35)');
  // buoys (difference: one missing)
  const buoy = (x, y, col) => {
    poly(c, [[x - 14, y + 16], [x + 14, y + 16], [x + 8, y - 12], [x - 8, y - 12]], col);
    rect(c, x - 11, y - 2, 22, 8, '#ffffff'); circ(c, x, y - 18, 5, '#ffd166');
    ell(c, x, y + 20, 22, 5, 'rgba(255,255,255,.4)');
  };
  buoy(548, 372, '#e63950');
  if (!ch.has('buoy')) buoy(96, 412, '#ff8c42');
  buoy(330, 424, '#ffd166');
  // small distant boat + harbour houses
  poly(c, [[566, 262], [566, 232], [590, 262]], '#ffffff');
  poly(c, [[552, 266], [604, 266], [594, 278], [562, 278]], '#5b4a6e');
  const houses = [[196, '#f7c8d8'], [232, '#ffe3ba'], [268, '#cdeac0']];
  houses.forEach(([hx, col], i) => {
    rect(c, hx, 238 - i * 4, 32, 30, col);
    poly(c, [[hx - 3, 240 - i * 4], [hx + 16, 222 - i * 4], [hx + 35, 240 - i * 4]], '#8e4a5b');
    windowPane(c, hx + 10, 246 - i * 4, 12, 14, '#ffe27a');
  });
}

/* ---------------- Scene 3: The Cozy Bookshop ---------------- */
function paintBookshop(c, ch) {
  rect(c, 0, 0, W, 380, '#f3e2c7');
  const wp = rng(31);
  for (let i = 0; i < 60; i++) circ(c, wp() * W, wp() * 360, 2.2, 'rgba(190,150,100,.35)');
  rect(c, 0, 380, W, 100, '#a9744f');
  for (let i = 0; i < 8; i++) line(c, 0, 392 + i * 12, W, 392 + i * 12, 'rgba(0,0,0,.14)', 2);
  rect(c, 0, 374, W, 8, '#8a5a3a');
  // rug
  ell(c, 320, 436, 210, 36, '#b23a5e'); ell(c, 320, 436, 178, 28, '#d45d7e'); ell(c, 320, 436, 140, 20, '#e88ca5');
  // tall bookshelf left (difference: one spine colour)
  rect(c, 36, 56, 216, 330, '#7a4a2b'); rect(c, 48, 68, 192, 306, '#5f3a20');
  const cols = ['#e63950', '#2a9d8f', '#f4a261', '#4361ee', '#9b5de5', '#06d6a0', '#e9c46a', '#ef476f'];
  const rbook = rng(42);
  for (let shelf = 0; shelf < 4; shelf++) {
    let bx = 56; const by = 84 + shelf * 76;
    while (bx < 226) {
      const bw = 11 + rbook() * 9, bh = 44 + rbook() * 14;
      let col = cols[Math.floor(rbook() * cols.length)];
      if (shelf === 1 && bx > 128 && bx < 150) col = ch.has('book') ? '#ffd60a' : '#4361ee';
      rect(c, bx, by + 58 - bh, bw, bh, col);
      rect(c, bx + 2, by + 64 - bh, bw - 4, 4, 'rgba(255,255,255,.5)');
      bx += bw + 2.5;
    }
    rect(c, 48, by + 58, 192, 8, '#7a4a2b');
  }
  // ladder leaning on shelf
  line(c, 238, 386, 196, 92, '#9c6644', 7); line(c, 268, 386, 226, 92, '#9c6644', 7);
  for (let i = 0; i < 6; i++) line(c, 232 - i * 6.5, 340 - i * 44, 262 - i * 6.5, 340 - i * 44, '#b57e52', 5);
  // wall clock (difference: time)
  clockFace(c, 330, 92, 30, ch.has('clock') ? 4.4 : 1.15, ch.has('clock') ? 2.2 : 5.6, '#7a4a2b');
  // painting (difference: moon)
  rect(c, 420, 62, 104, 84, '#8a5a3a'); rect(c, 428, 70, 88, 68, '#274156');
  if (!ch.has('picture')) { circ(c, 492, 92, 13, '#ffe9a8'); circ(c, 486, 88, 11, '#274156'); }
  const rstar = rng(9);
  for (let i = 0; i < 16; i++) circ(c, 434 + rstar() * 76, 76 + rstar() * 40, 1.8, '#ffffff');
  poly(c, [[428, 138], [462, 104], [492, 138]], '#3e7d5b'); poly(c, [[462, 138], [492, 112], [516, 138]], '#2e5b45');
  // arched window with curtains, centre
  rr(c, 286, 150, 104, 150, 46); c.fillStyle = '#8a5a3a'; c.fill();
  rr(c, 294, 158, 88, 134, 40); c.fillStyle = '#bfe6f5'; c.fill();
  circ(c, 356, 190, 15, '#ffd93d'); cloud(c, 322, 214, 0.55);
  poly(c, [[294, 292], [330, 246], [362, 292]], '#7bc950'); poly(c, [[336, 292], [366, 256], [382, 292]], '#5da843');
  line(c, 338, 158, 338, 292, '#8a5a3a', 5);
  poly(c, [[286, 150], [312, 150], [304, 300], [286, 300]], '#b23a5e');
  poly(c, [[390, 150], [364, 150], [372, 300], [390, 300]], '#b23a5e');
  circ(c, 300, 262, 6, '#ffd166'); circ(c, 376, 262, 6, '#ffd166');
  // armchair + cushion (difference: cushion colour)
  rr(c, 96, 316, 108, 84, 22); c.fillStyle = '#7b4b94'; c.fill();
  rr(c, 84, 348, 34, 58, 14); c.fillStyle = '#6a3f82'; c.fill();
  rr(c, 182, 348, 34, 58, 14); c.fillStyle = '#6a3f82'; c.fill();
  rr(c, 112, 352, 76, 40, 12); c.fillStyle = '#8a5aa8'; c.fill();
  rr(c, 126, 336, 50, 44, 10); c.fillStyle = ch.has('cushion') ? '#06d6a0' : '#ffd166'; c.fill();
  circ(c, 151, 358, 5, 'rgba(0,0,0,.2)');
  rect(c, 104, 404, 12, 18, '#5f3a20'); rect(c, 186, 404, 12, 18, '#5f3a20');
  // plant (difference: flower appears)
  poly(c, [[58, 372], [110, 372], [100, 420], [68, 420]], '#b5654d');
  rect(c, 54, 362, 60, 14, '#9c5540');
  const leaves = [[84, 318], [62, 336], [106, 336], [72, 306], [98, 308]];
  leaves.forEach(([lx, ly]) => { ell(c, lx, ly, 13, 22, '#3e9b4f'); line(c, 84, 364, lx, ly + 14, '#2f7d4f', 3); });
  if (ch.has('plant')) {
    for (let i = 0; i < 5; i++) { const a = i * 1.257; ell(c, 84 + Math.cos(a) * 10, 306 + Math.sin(a) * 10, 8, 8, '#ff8fa3'); }
    circ(c, 84, 306, 6, '#ffd166');
  }
  // side table + teapot (difference: stripes) + cup + book stack
  rect(c, 404, 378, 104, 10, '#7a4a2b'); rect(c, 414, 388, 8, 40, '#5f3a20'); rect(c, 490, 388, 8, 40, '#5f3a20');
  ell(c, 452, 356, 27, 21, '#2a9d8f');
  if (!ch.has('teapot')) { line(c, 430, 348, 474, 348, '#ffffff', 4); line(c, 428, 360, 476, 360, '#ffffff', 4); }
  poly(c, [[476, 350], [494, 340], [478, 362]], '#2a9d8f');
  c.strokeStyle = '#1d7874'; c.lineWidth = 5; c.beginPath(); c.arc(424, 354, 11, Math.PI * 0.6, Math.PI * 1.5); c.stroke();
  circ(c, 452, 334, 6, '#1d7874');
  c.strokeStyle = 'rgba(140,140,160,.7)'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(488, 330); c.quadraticCurveTo(482, 318, 488, 306); c.stroke();
  rect(c, 486, 362, 20, 14, '#ffffff'); ell(c, 496, 362, 10, 3.5, '#8a5a3a');
  rect(c, 408, 362, 34, 8, '#e63950'); rect(c, 412, 352, 28, 8, '#4361ee'); rect(c, 416, 343, 22, 8, '#f4a261');
  // floor lamp (difference: shade colour) + glow
  circ(c, 540, 206, 62, 'rgba(255,214,120,.28)');
  line(c, 540, 428, 540, 238, '#5b4a3a', 6); ell(c, 540, 432, 26, 7, '#5b4a3a');
  poly(c, [[508, 238], [524, 182], [556, 182], [572, 238]], ch.has('lamp') ? '#2a9d8f' : '#ff9e57');
  ell(c, 540, 238, 32, 7, 'rgba(255,240,200,.9)');
  // globe on stand (difference: ocean colour)
  line(c, 560, 428, 560, 366, '#7a4a2b', 6); ell(c, 560, 432, 24, 6, '#7a4a2b');
  circ(c, 560, 330, 34, ch.has('globe') ? '#9b5de5' : '#4fb3c9');
  ell(c, 546, 318, 15, 10, '#7bc950'); ell(c, 574, 342, 12, 9, '#5da843'); ell(c, 566, 312, 8, 6, '#7bc950');
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(560, 330, 34, 12, 0, 0, 7); c.stroke();
  c.beginPath(); c.ellipse(560, 330, 14, 34, 0, 0, 7); c.stroke();
  // sleeping cat on rug (difference: eyes open)
  cat(c, 286, 414, '#e8a65c', { s: 1.15, stripes: true, eyesOpen: ch.has('cat') });
  text(c, 'Z z', 246, 384, 17, '#8a7bb8');
  // hanging pendant + bunting
  line(c, 470, 0, 470, 34, '#5b4a3a', 3); poly(c, [[446, 58], [462, 32], [478, 32], [494, 58]], '#33506e');
  circ(c, 470, 62, 7, '#ffe27a');
}

/* ---------------- Scene 4: Night Festival Garden ---------------- */
function paintFestival(c, ch) {
  sky(c, '#141b3d', '#3b2a5e');
  const rs = rng(77);
  for (let i = 0; i < 110; i++) circ(c, rs() * W, rs() * 300, rs() * 1.9 + 0.6, `rgba(255,255,255,${0.35 + rs() * 0.65})`);
  if (!ch.has('star')) {
    const sx = 238, sy = 66;
    poly(c, [[sx, sy - 17], [sx + 4.5, sy - 4.5], [sx + 17, sy], [sx + 4.5, sy + 4.5], [sx, sy + 17], [sx - 4.5, sy + 4.5], [sx - 17, sy], [sx - 4.5, sy - 4.5]], '#fff3b0');
    circ(c, sx, sy, 4, '#ffffff');
  }
  // moon (difference: crater shadow)
  circ(c, 556, 74, 34, '#f7ead1'); circ(c, 556, 74, 46, 'rgba(247,234,209,.18)');
  circ(c, 542, 62, 7, '#e3d3ae'); circ(c, 568, 88, 5.5, '#e3d3ae');
  if (ch.has('moon')) { circ(c, 556, 78, 13, '#cbb98f'); circ(c, 550, 72, 5, '#b3a078'); }
  cloud(c, 140, 60, 0.9, 'rgba(90,80,140,.55)'); cloud(c, 420, 44, 0.7, 'rgba(90,80,140,.5)');
  // ferris wheel (difference: one cabin colour)
  const wx = 452, wy = 196, wr = 104;
  line(c, wx, wy, wx - 62, 392, '#8a7bb8', 7); line(c, wx, wy, wx + 62, 392, '#8a7bb8', 7);
  c.strokeStyle = '#cfc6f5'; c.lineWidth = 4;
  c.beginPath(); c.arc(wx, wy, wr, 0, 7); c.stroke();
  c.beginPath(); c.arc(wx, wy, wr * 0.68, 0, 7); c.stroke();
  const cabinCols = ['#ff5d8f', '#ffd166', '#06d6a0', '#8ecae6', '#ff8c42', '#9b5de5', '#ff5d8f', '#ffd166'];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + 0.4;
    const cxp = wx + Math.cos(a) * wr, cyp = wy + Math.sin(a) * wr;
    line(c, wx, wy, cxp, cyp, 'rgba(207,198,245,.7)', 3);
    let col = cabinCols[i];
    if (i === 2 && ch.has('wheel')) col = '#4361ee';
    rr(c, cxp - 15, cyp - 4, 30, 26, 7); c.fillStyle = col; c.fill();
    rect(c, cxp - 10, cyp + 2, 20, 11, 'rgba(255,255,255,.75)');
    circ(c, cxp, cyp - 6, 3.5, '#ffe9a8');
  }
  circ(c, wx, wy, 13, '#ffd166'); circ(c, wx, wy, 6, '#b23a5e');
  // ground
  rect(c, 0, 392, W, 88, '#22402e');
  const rg = rng(55);
  for (let i = 0; i < 70; i++) line(c, rg() * W, 404 + rg() * 68, rg() * W, 396 + rg() * 68, 'rgba(110,200,130,.35)', 2);
  ell(c, 320, 452, 240, 26, '#2c5238');
  // big tree with owl (difference: one eye closed)
  rect(c, 84, 250, 22, 150, '#4a3220');
  line(c, 95, 280, 48, 224, '#4a3220', 10); line(c, 95, 262, 148, 210, '#4a3220', 10);
  circ(c, 95, 168, 66, '#1f4d33'); circ(c, 44, 208, 44, '#27603f'); circ(c, 148, 204, 46, '#27603f');
  circ(c, 70, 128, 40, '#2c6e48'); circ(c, 126, 132, 38, '#2c6e48');
  const rap = rng(8);
  for (let i = 0; i < 12; i++) circ(c, 40 + rap() * 115, 120 + rap() * 110, 4.5, '#ff5d8f');
  // owl on branch
  ell(c, 96, 178, 17, 21, '#9c6644'); ell(c, 96, 186, 11, 13, '#e8cfa8');
  poly(c, [[82, 164], [86, 150], [94, 162]], '#9c6644'); poly(c, [[110, 164], [106, 150], [98, 162]], '#9c6644');
  circ(c, 89, 172, 7, '#ffffff'); circ(c, 103, 172, 7, '#ffffff');
  if (ch.has('owl')) { line(c, 98, 172, 108, 172, '#333', 3); } else circ(c, 103, 172, 3.4, '#222');
  circ(c, 89, 172, 3.4, '#222');
  poly(c, [[92, 180], [100, 180], [96, 186]], '#ff9e2c');
  // striped tent (difference: stripe colour)
  poly(c, [[118, 392], [196, 252], [274, 392]], '#f7ead1');
  const tentStripe = ch.has('tent') ? '#2a9d8f' : '#e63950';
  poly(c, [[150, 392], [196, 252], [196, 392]], tentStripe);
  poly(c, [[196, 392], [196, 252], [242, 392]], tentStripe);
  poly(c, [[172, 392], [196, 322], [220, 392]], '#3b2a5e');
  line(c, 196, 252, 196, 226, '#cfc6f5', 4);
  poly(c, [[196, 226], [226, 234], [196, 244]], '#ffd166');
  for (let i = 0; i < 7; i++) circ(c, 128 + i * 23, 390, 5, i % 2 ? '#ffd166' : '#ff8fa3');
  // market stall with sign (difference: star -> heart-ish moon)
  rect(c, 286, 368, 96, 56, '#6b4a2f'); rect(c, 278, 356, 112, 14, '#8a5a3a');
  line(c, 292, 368, 292, 316, '#6b4a2f', 6); line(c, 376, 368, 376, 316, '#6b4a2f', 6);
  for (let i = 0; i < 5; i++) poly(c, [[282 + i * 21, 316], [303 + i * 21, 316], [308 + i * 21, 336], [287 + i * 21, 336]], i % 2 ? '#f7ead1' : '#9b5de5');
  rr(c, 306, 338, 56, 40, 8); c.fillStyle = '#2e2560'; c.fill();
  if (ch.has('sign')) { circ(c, 340, 356, 11, '#ffe9a8'); circ(c, 334, 352, 9, '#2e2560'); }
  else {
    const sx = 334, sy = 358;
    poly(c, [[sx, sy - 14], [sx + 4, sy - 4], [sx + 14, sy - 4], [sx + 6, sy + 3], [sx + 9, sy + 13], [sx, sy + 7], [sx - 9, sy + 13], [sx - 6, sy + 3], [sx - 14, sy - 4], [sx - 4, sy - 4]], '#ffd166');
  }
  for (let i = 0; i < 5; i++) { circ(c, 298 + i * 18, 350, 7, ['#ff5d8f', '#ffd166', '#06d6a0', '#ff8c42', '#8ecae6'][i]); }
  // string lights (difference: one bulb out)
  const strings = [[8, 120, 320, 168, 632, 104]];
  for (const [x1, y1, mx, my, x2, y2] of strings) {
    c.strokeStyle = 'rgba(220,210,255,.65)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my + 60, x2, y2); c.stroke();
    const bulbCols = ['#ffd166', '#ff8fa3', '#8ecae6', '#06d6a0', '#ff8c42'];
    for (let i = 0; i < 13; i++) {
      const t = 0.04 + i * 0.077;
      const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
      const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (my + 60) + t * t * y2;
      const out = i === 6 && ch.has('lights');
      circ(c, bx, by + 9, out ? 5 : 11, out ? 'rgba(120,120,140,.25)' : 'rgba(255,220,140,.3)');
      circ(c, bx, by + 9, 5.5, out ? '#5a5a72' : bulbCols[i % 5]);
    }
  }
  // balloons bunch (difference: one missing)
  const bCols = ['#ff5d8f', '#ffd166', '#06d6a0', '#8ecae6'];
  const bPos = [[522, 300], [550, 282], [566, 312], [540, 326]];
  bPos.forEach(([bx, by], i) => {
    if (i === 1 && ch.has('balloon')) return;
    line(c, bx, by + 22, 544, 392, 'rgba(230,220,255,.6)', 1.6);
    ell(c, bx, by, 17, 22, bCols[i]); ell(c, bx - 5, by - 7, 4.5, 8, 'rgba(255,255,255,.55)');
  });
  // fireflies (difference: cluster moved)
  const ff = ch.has('firefly') ? [[196, 396], [214, 414], [184, 424], [228, 402]] : [[132, 398], [152, 414], [140, 430], [166, 404]];
  ff.forEach(([fx, fy]) => { circ(c, fx, fy, 9, 'rgba(220,255,140,.3)'); circ(c, fx, fy, 3.2, '#eaff8a'); });
  const rff = rng(66);
  for (let i = 0; i < 14; i++) { const fx = rff() * W, fy = 330 + rff() * 130; circ(c, fx, fy, 2.2, 'rgba(234,255,138,.8)'); }
  // festival cat with bow (difference: bow gone)
  ell(c, 452, 448, 42, 8, 'rgba(255,230,160,.18)');
  cat(c, 452, 424, '#8a8ab5', { bow: !ch.has('cat') });
  // path lanterns
  [240, 420, 600].forEach((lx) => {
    line(c, lx, 448, lx, 410, '#5b4a3a', 5);
    rr(c, lx - 11, 388, 22, 24, 6); c.fillStyle = '#ffd166'; c.fill();
    circ(c, lx, 400, 20, 'rgba(255,209,102,.25)');
    poly(c, [[lx - 14, 390], [lx, 378], [lx + 14, 390]], '#8e4a5b');
  });
}

const PAINTERS = { lane: paintLane, harbor: paintHarbor, bookshop: paintBookshop, festival: paintFestival };

export function paintScene(ctx, sceneId, changed) {
  ctx.clearRect(0, 0, W, H);
  PAINTERS[sceneId](ctx, changed);
}
