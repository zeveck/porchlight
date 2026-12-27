// Controllers: reading one, and the names and shapes of its buttons.
// What each button does is in main.js ("controller").

// Standard layout: 0 bottom face button (✕ / A), 1 right (○ / B), 2 left (□ / X), 3 top (△ / Y),
// 4 and 5 L1 and R1, 9 Options / Menu, 12 to 15 the d-pad.
const DPAD = { 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
const DEAD = 0.25, FULL = 0.95;                 // the walking stick: nothing below, full speed above
const PUSH = 0.5, LET_GO = 0.35;                // in menus: how far counts as a push, and as let go
const REPEAT_WAIT = 350, REPEAT = 120;          // ms, moving through menus with a direction held

function stickDir(x, y, was) {
  const ax = Math.abs(x), ay = Math.abs(y), len = Math.hypot(x, y);
  if (len < (was ? LET_GO : PUSH)) return null;
  const d = ax > ay ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up');
  // near a diagonal, keep the direction already pushed, so one push is one move
  if (was && d !== was && (len < PUSH || Math.max(ax, ay) < 1.7 * Math.min(ax, ay))) return was;
  return d;
}

// The controller in use: the last one with a button down or a stick moved, else the first. A browser can
// list one controller twice, the first a copy that never changes.
let padIndex = null;
const lastAxes = {};
function activePad() {
  let pads = [];
  try { pads = [...(navigator.getGamepads?.() || [])].filter(p => p?.connected); } catch { /* not allowed here */ }
  // A stick counts when it moves, not where it rests (one can rest off-centre).
  const used = pads.find(p => p.buttons.some(b => b.pressed)
    || p.axes.some((a, i) => Math.abs(a - (lastAxes[p.index]?.[i] ?? a)) > 0.5));
  for (const p of pads) if (!lastAxes[p.index] || p === used) lastAxes[p.index] = [...p.axes];
  if (used) padIndex = used.index;
  return pads.find(p => p.index === padIndex) || pads[0] || null;
}

export const pad = {
  id: '', family: 'xbox', standard: true, connected: false,
  x: 0, y: 0,              // walking, from the stick or the d-pad
  held: [], stick: null, nextRepeat: 0, waitLetGo: false,

  setId(id) {
    this.id = id;
    // Xbox first: "Xbox Wireless Controller" also has PlayStation's "wireless controller" in it.
    this.family = /045e|xbox|xinput/i.test(id) ? 'xbox'
      : /057e|pro controller|joy-con/i.test(id) ? 'nintendo'
      : /054c|dualsense|dualshock|playstation|wireless controller/i.test(id) ? 'ps' : 'xbox';
  },
  // Once a frame. What's new: pressed buttons, the direction to move a menu's focus, whether it
  // was used at all, whether any button went down, and whether the controller has just gone.
  poll(ms) {
    const out = { pressed: [], dir: null, used: false, button: false, lost: false };
    const p = activePad();
    if (!p) {
      out.lost = this.connected;
      this.connected = false; this.x = this.y = 0; this.held = []; this.stick = null;
      return out;
    }
    const fresh = !this.connected;
    this.connected = true;
    if (p.id !== this.id) this.setId(p.id);
    this.standard = p.mapping === 'standard';
    const held = Array.from(p.buttons, b => b.pressed);
    let x = p.axes[0] || 0, y = p.axes[1] || 0;
    const stick = stickDir(x, y, fresh ? null : this.stick);
    const len = Math.hypot(x, y);
    if (len < DEAD) x = y = 0;
    else { const k = Math.min(1, (len - DEAD) / (FULL - DEAD)) / len; x *= k; y *= k; }
    const dx = (held[15] ? 1 : 0) - (held[14] ? 1 : 0), dy = (held[13] ? 1 : 0) - (held[12] ? 1 : 0);
    if (dx || dy) { const m = Math.hypot(dx, dy); x = dx / m; y = dy / m; }
    this.x = x; this.y = y;
    const down = DPAD[[12, 13, 14, 15].find(i => held[i])] || stick;
    if (!down) this.waitLetGo = false;
    // The press that shows the browser a controller only says "I'm here": it presses nothing.
    if (fresh) out.used = out.button = held.some(Boolean);
    else {
      let dir = null;
      held.forEach((h, i) => {
        if (!h || this.held[i]) return;
        out.used = out.button = true;
        if (DPAD[i]) dir = DPAD[i]; else out.pressed.push(i);
      });
      if (!dir && stick && stick !== this.stick) dir = stick;
      if (x || y) out.used = true;
      if (dir) this.nextRepeat = ms + REPEAT_WAIT;
      else if (down && ms >= this.nextRepeat) { dir = down; this.nextRepeat = ms + REPEAT; }
      if (!this.waitLetGo) out.dir = dir;
    }
    this.held = held; this.stick = stick;
    return out;
  },
};

// ---------- button names and shapes ----------
// Each button is one private-use character, so it can sit inside any line ui.text draws.
export const BTN = { bottom: '', right: '', left: '', top: '', l1: '', r1: '', options: '', create: '' };
const POS = Object.fromEntries(Object.entries(BTN).map(([k, v]) => [v, k]));
const NAMES = {
  ps: { l1: 'L1', r1: 'R1', options: 'Options', create: 'Create' },
  xbox: { bottom: 'A', right: 'B', left: 'X', top: 'Y', l1: 'LB', r1: 'RB', options: 'Menu', create: 'View' },
  nintendo: { bottom: 'B', right: 'A', left: 'Y', top: 'X', l1: 'L', r1: 'R', options: '+', create: '-' },
};
export const hasButtons = s => /[-]/.test(s);
export const splitButtons = s => s.split(/([-])/).filter(Boolean);
export const isButton = s => s in POS;
const radius = size => size * 0.66;
const nameFont = r => `${r * 1.3}px Pixelify, monospace`;

function shapeWidth(g, ch, size) {
  const r = radius(size), name = NAMES[pad.family][POS[ch]];
  if (!name || name.length === 1) return r * 2;
  g.save(); g.font = nameFont(r);
  const w = Math.max(r * 2, g.measureText(name).width + r * 1.2);
  g.restore();
  return w;
}
// How much room a button takes in a line of text of this size: itself, and a sliver each side.
export const buttonWidth = (g, ch, size) => shapeWidth(g, ch, size) + size * 0.4;
// One button, its room's left edge at x, on a line of text whose baseline is y.
// PlayStation's symbols are drawn as shapes: fonts often lack them.
export function drawButton(g, ch, x, y, size) {
  const r = radius(size), w = shapeWidth(g, ch, size), pos = POS[ch], name = NAMES[pad.family][pos];
  const cx = x + size * 0.2 + w / 2, cy = y - size * 0.33;
  g.save();
  g.beginPath();
  g.arc(cx - w / 2 + r, cy, r, Math.PI / 2, Math.PI * 1.5);
  g.arc(cx + w / 2 - r, cy, r, -Math.PI / 2, Math.PI / 2);
  g.closePath();
  g.fillStyle = '#140f24'; g.fill();
  g.strokeStyle = g.fillStyle = '#f2ead8'; g.lineWidth = Math.max(0.5, r * 0.12); g.stroke();
  if (name) {
    g.font = nameFont(r); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillText(name, cx, cy + r * 0.44);
  } else {
    g.lineWidth = r * 0.2; g.lineCap = g.lineJoin = 'round';
    const k = r * 0.42;
    g.beginPath();
    if (pos === 'bottom') { g.moveTo(cx - k, cy - k); g.lineTo(cx + k, cy + k); g.moveTo(cx + k, cy - k); g.lineTo(cx - k, cy + k); }
    else if (pos === 'right') g.arc(cx, cy, r * 0.5, 0, Math.PI * 2);
    else if (pos === 'left') g.rect(cx - k, cy - k, k * 2, k * 2);
    else { g.moveTo(cx, cy - r * 0.55); g.lineTo(cx + r * 0.52, cy + r * 0.36); g.lineTo(cx - r * 0.52, cy + r * 0.36); g.closePath(); }
    g.stroke();
  }
  g.restore();
}
