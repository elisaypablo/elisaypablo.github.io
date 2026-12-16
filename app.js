// Prototype B · Relato: the wedding day told as one long page, from the envelope to the night.
// Look: the couple's moodboard (cotton paper, ink botanicals, candles) over the marsh of El Puerto.
// Content comes from shared/content.js; the gift list and the RSVP are shared/ui.js, as in A.
(function () {
  "use strict";

  const W = window.WEDDING;
  const U = window.WeddingUtils;
  const UI = window.WeddingUI;
  const { esc, external } = U;

  const root = document.documentElement;
  const main = document.getElementById("main");
  const still = root.classList.contains("still"); // prefers-reduced-motion, decided in <head>
  const ENVELOPE_KEY = "boda-b-sobre-v1";

  const [nameA, nameB] = W.couple.names;
  const coupleText = `${nameA} y ${nameB}`;

  // "Elisa y Pablo" and "E y P", with the y in a calmer italic than the script around it.
  function couple(a = nameA, b = nameB) {
    return `${esc(a)} <span class="y">y</span> ${esc(b)}`;
  }

  // ---------- the monogram ----------
  // The couple's logo, chosen on sellos.html: their initials in Great Vibes, the second down and to the
  // right of the first, interlaced. It can only be set once the font is in: the second letter is placed
  // by the first one's measured box, and every copy is centred on the ink (a script capital's type box
  // is mostly empty below, so centring the box lifts the letters off centre).
  const MONO = { family: "'Great Vibes', 'Pinyon Script', cursive", across: 0.36, down: 0.44 };
  const monoA = nameA[0];
  const monoB = nameB[0];
  let monoShape = null;

  function measureMonogram() {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("style", "position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden");
    svg.setAttribute("aria-hidden", "true");
    const g = document.createElementNS(NS, "g");
    g.setAttribute("font-family", MONO.family);
    g.setAttribute("font-size", "100");
    svg.appendChild(g);
    document.body.appendChild(svg);
    const letter = (ch) => {
      const t = document.createElementNS(NS, "text");
      t.textContent = ch;
      g.appendChild(t);
      return t.getBBox();
    };
    const eb = letter(monoA);
    const pb = letter(monoB);
    svg.remove();
    const bx = eb.x + eb.width * MONO.across - pb.x;
    const by = eb.height * MONO.down;
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.font = `100px ${MONO.family}`;
    const ma = ctx.measureText(monoA);
    const mb = ctx.measureText(monoB);
    const left = Math.min(-ma.actualBoundingBoxLeft, bx - mb.actualBoundingBoxLeft);
    const right = Math.max(ma.actualBoundingBoxRight, bx + mb.actualBoundingBoxRight);
    const top = Math.min(-ma.actualBoundingBoxAscent, by - mb.actualBoundingBoxAscent);
    const bottom = Math.max(ma.actualBoundingBoxDescent, by + mb.actualBoundingBoxDescent);
    return { bx, by, cx: (left + right) / 2, cy: (top + bottom) / 2, side: Math.max(right - left, bottom - top) };
  }

  const r2 = (n) => Math.round(n * 1000) / 1000;

  // The two letters, their ink centred on (cx, cy), the longer side of the ink `size` units long.
  function monoGroup(cx, cy, size, fill, cls = "") {
    const m = monoShape;
    const s = size / m.side;
    return `<g class="mono-ink${cls}" fill="${fill}" font-family="${MONO.family}" font-size="100" transform="translate(${r2(cx)} ${r2(cy)}) scale(${r2(s)}) translate(${r2(-m.cx)} ${r2(-m.cy)})"><text x="0" y="0">${esc(monoA)}</text><text x="${r2(m.bx)}" y="${r2(m.by)}">${esc(monoB)}</text></g>`;
  }

  // Pressed into wax or paper: a light edge below, a darker one above, the letters on top.
  function monoPressed(cx, cy, size, edge, colours) {
    return monoGroup(cx, cy + edge, size, colours.light, " mono-edge") +
      monoGroup(cx, cy - edge * 0.64, size, colours.dark, " mono-edge") +
      monoGroup(cx, cy, size, colours.ink);
  }

  const WAX_INK = { ink: "#6A4D1B", dark: "rgba(70, 48, 12, 0.4)", light: "rgba(255, 241, 205, 0.75)" };

  function monogramSvg(kind) {
    if (!monoShape) return "";
    const inner = kind === "wax"
      ? monoPressed(50, 50, 48, 1.2, WAX_INK)
      : kind === "night"
        ? monoPressed(50, 50, 84, 1, { ink: "#D9C08A", dark: "rgba(0, 0, 0, 0.45)", light: "rgba(255, 244, 214, 0.18)" })
        : monoGroup(50, 50, 56, "currentColor");
    return `<svg class="mono-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${inner}</svg>`;
  }

  // The tab's icon: drawn on a canvas with the font already loaded (an SVG icon cannot load fonts).
  function monoIcon() {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#E6E0D5";
    ctx.beginPath();
    ctx.arc(32, 32, 32, 0, Math.PI * 2);
    ctx.fill();
    const m = monoShape;
    const s = 43 / m.side;
    ctx.translate(32, 32);
    ctx.scale(s, s);
    ctx.translate(-m.cx, -m.cy);
    ctx.fillStyle = "#4E4A43";
    ctx.font = `100px ${MONO.family}`;
    ctx.fillText(monoA, 0, 0);
    ctx.fillText(monoB, m.bx, m.by);
    let icon = document.querySelector('link[rel="icon"]');
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.type = "image/png";
    icon.href = canvas.toDataURL("image/png");
  }

  // Every place the monogram goes. Safe to call again: it redraws what is there.
  function drawMonograms() {
    if (!monoShape) return;
    document.querySelectorAll(".seal-face").forEach((face) => { face.innerHTML = monogramSvg("wax"); });
    document.querySelectorAll(".bar-mark").forEach((mark) => { mark.innerHTML = monogramSvg("line"); });
    document.querySelectorAll(".closing-mono").forEach((mark) => { mark.innerHTML = monogramSvg("night"); });
    document.querySelectorAll(".rsvp-stamp").forEach((stamp) => { stamp.innerHTML = sealSvg("sello-confirmado"); });
    monoIcon();
    root.classList.add("mono-ready");
  }

  function setMonograms() {
    monoShape = measureMonogram();
    drawMonograms();
  }

  // One effect failing must never take the rest of the page with it. The error still surfaces
  // (asynchronously), so it shows in the console and in tests/ui-b.html.
  function safe(fn) {
    try {
      fn();
    } catch (err) {
      setTimeout(() => { throw err; });
    }
  }

  function debounce(fn, ms) {
    let timer = 0;
    return () => {
      clearTimeout(timer);
      timer = setTimeout(fn, ms);
    };
  }

  function capitalise(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function countdown() {
    const days = U.daysUntil(W.date);
    if (days > 1) return `Faltan ${days} días`;
    if (days === 1) return "Falta un día";
    if (days === 0) return "Es hoy";
    return "Gracias por acompañarnos";
  }

  function venue(id) {
    return W.venues.find((v) => v.id === id);
  }

  // ---------- drawings: our own line art, stroked with currentColor ----------

  const LINE = `fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`;

  const ART = {
    // A whitewashed church front with its bell gable, cross, oculus and arched door.
    church: `<svg viewBox="0 0 160 120" ${LINE}>
      <path d="M6 112h148"/>
      <path d="M42 112V52h76v60"/>
      <path d="M42 52c4-6 12-6 16-10s6-16 22-16 18 12 22 16 12 4 16 10"/>
      <path d="M73 44v-7a7 7 0 0 1 14 0v7z"/><path d="M80 40v2.5"/>
      <path d="M80 26V10M74.5 15.5h11"/>
      <path d="M50 112V58M110 112V58"/>
      <circle cx="80" cy="62" r="5.5"/>
      <path d="M62 78l18-7 18 7"/><path d="M64 112V80h32v32"/>
      <path d="M70 112V92a10 10 0 0 1 20 0v20"/>
      <path d="M118 112V74h26v38M42 112V78H18v34"/>
      <path d="M127 96v-8a4 4 0 0 1 8 0v8zM26 98v-8a4 4 0 0 1 8 0v8z"/>
    </svg>`,
    // The finca: a long cortijo with a tiled roof, arcade and lookout, an olive and a cypress.
    cortijo: `<svg viewBox="0 0 160 120" ${LINE}>
      <path d="M4 112h152"/>
      <path d="M32 112V72h90v40"/>
      <path d="M26 74l10-13h82l10 13"/>
      <path d="M46 64v6M58 64v6M70 64v6M82 64v6M108 64v6"/>
      <path d="M40 112V96a7 7 0 0 1 14 0v16M60 112V96a7 7 0 0 1 14 0v16M80 112V96a7 7 0 0 1 14 0v16"/>
      <path d="M104 84h10v10h-10z"/>
      <path d="M92 61V44h20v17"/><path d="M89 45l13-9 13 9"/><path d="M98 58v-6a4 4 0 0 1 8 0v6"/>
      <path d="M17 112c1-7 1-13-2-21"/>
      <path d="M5 89c-2-7 5-12 11-10 2-6 12-6 14 0 6 0 8 7 3 10-3 4-10 4-13 1-5 3-13 3-15-1z"/>
      <path d="M143 112V104M143 104c-7-8-8-22-5-34 2-8 4-14 5-18 1 4 3 10 5 18 3 12 2 26-5 34z"/>
      <path d="M143 60v40M139 74l4 4 4-4M139 88l4 4 4-4"/>
    </svg>`,
    // The cocktail: a faceted green-glass goblet and a little bowl of olives.
    cocktail: `<svg viewBox="0 0 120 90" ${LINE}>
      <path d="M30 14h30c0 16-5 28-15 30-10-2-15-14-15-30z"/>
      <path d="M31 22h28M36 14l-3 16M45 14v28M54 14l3 16"/>
      <path d="M45 44v22M45 50l-3 3 3 3 3-3z"/>
      <path d="M33 72c0-4 6-6 12-6s12 2 12 6z"/>
      <path d="M70 66c0 9 8 12 17 12s17-3 17-12z"/>
      <ellipse cx="80" cy="62" rx="4" ry="5" fill="currentColor" fill-opacity=".25"/>
      <ellipse cx="89" cy="60" rx="4" ry="5" fill="currentColor" fill-opacity=".25"/>
      <ellipse cx="97" cy="63" rx="4" ry="5" fill="currentColor" fill-opacity=".25"/>
      <path d="M89 55l8-14M95 44l6 2"/>
    </svg>`,
    // The ceremony: two wedding rings, one with a small stone.
    rings: `<svg viewBox="0 0 120 90" ${LINE}>
      <circle cx="48" cy="52" r="20"/><circle cx="48" cy="52" r="16"/>
      <circle cx="74" cy="52" r="20"/><circle cx="74" cy="52" r="16"/>
      <path d="M68 29l6-7 6 7-6 4z"/>
      <path d="M30 20l3 3M88 18l-3 4M60 12v5"/>
    </svg>`,
    // Dinner: a plate between fork and knife.
    table: `<svg viewBox="0 0 120 90" ${LINE}>
      <circle cx="60" cy="46" r="22"/><circle cx="60" cy="46" r="14"/>
      <path d="M24 24v12M28 24v12M32 24v12M24 36c0 3 2 5 4 5s4-2 4-5M28 41v29"/>
      <path d="M90 24c5 4 7 12 5 20h-5zM92 44v26"/>
    </svg>`,
    // The party: candles on a log slice under a string of lights.
    party: `<svg viewBox="0 0 120 90" ${LINE}>
      <path d="M6 14q54 22 108 0"/>
      <path d="M22 19.5v3M40 24.5v3M60 27v3M80 24.5v3M98 19.5v3"/>
      <circle cx="22" cy="25" r="2.6"/><circle cx="40" cy="30" r="2.6"/><circle cx="60" cy="32.5" r="2.6"/><circle cx="80" cy="30" r="2.6"/><circle cx="98" cy="25" r="2.6"/>
      <ellipse cx="60" cy="80" rx="40" ry="6"/>
      <path d="M38 79V54h12v25M54 80V46h12v34M70 79V60h12v19"/>
      <path d="M44 54v-4M60 46v-4M76 60v-4"/>
      <path d="M44 44c2 2 2.6 3.4 2.6 4.4a2.6 2.6 0 0 1-5.2 0c0-1 .6-2.4 2.6-4.4zM60 36c2 2 2.6 3.4 2.6 4.4a2.6 2.6 0 0 1-5.2 0c0-1 .6-2.4 2.6-4.4zM76 50c2 2 2.6 3.4 2.6 4.4a2.6 2.6 0 0 1-5.2 0c0-1 .6-2.4 2.6-4.4z"/>
    </svg>`,
    car: `<svg viewBox="0 0 64 40" ${LINE}>
      <path d="M5 29v-5c0-2 1-3 3-3l6-1 6-8h20l8 8 7 1c2 0 4 2 4 4v4h-6M11 29h-6M23 29h18"/>
      <circle cx="17" cy="29" r="5"/><circle cx="47" cy="29" r="5"/>
      <path d="M23 19l4-5h7v5zM38 14h2l5 5h-7z"/>
    </svg>`,
    sunset: `<svg viewBox="0 0 48 32" ${LINE}>
      <path d="M3 26h42M10 30h28"/><path d="M14 26a10 10 0 0 1 20 0"/>
      <path d="M24 7v4M11 12l3 3M37 12l-3 3M6 20h3M39 20h3"/>
    </svg>`,
    // A country coach, side on, for the bus stops.
    bus: `<svg viewBox="0 0 64 40" ${LINE}>
      <path d="M6 30V12c0-3 2-5 5-5h40c4 0 7 3 8 7l1 6v10z"/>
      <path d="M6 30h54M11 12h9v8h-9zM24 12h9v8h-9zM37 12h9v8h-9zM50 12h4l3 8h-7z"/>
      <circle cx="18" cy="31" r="4.5"/><circle cx="48" cy="31" r="4.5"/>
      <path d="M6 24h3M57 24h3"/>
    </svg>`,
    moon: `<svg viewBox="0 0 40 40"><path d="M24 9.5a11 11 0 1 0 6.5 17 9 9 0 0 1-6.5-17z"/></svg>`,
    arrow: `<svg viewBox="0 0 24 24" ${LINE}><path d="M12 4v16M5 13l7 7 7-7"/></svg>`,
    out: `<svg viewBox="0 0 24 24" ${LINE}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>`,
  };

  const r1 = (n) => Math.round(n * 10) / 10;

  // A point on the quadratic curve p0 → p1 → p2, and the curve's direction there (degrees).
  function onCurve(p0, p1, p2, t) {
    const u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
    const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
    const dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
    return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
  }

  function stem(p0, p1, p2) {
    return `<path d="M${p0}Q${p1} ${p2}"/>`;
  }

  // A pointed leaf (or petal, or grain) from (x, y) towards angle, len long.
  function leaf(x, y, angle, len, width, extra = "") {
    const w = r1(width);
    return `<path${extra} transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(angle)})" d="M0 0C${r1(len * 0.3)} ${-w} ${r1(len * 0.7)} ${-w} ${r1(len)} 0C${r1(len * 0.7)} ${w} ${r1(len * 0.3)} ${w} 0 0Z"/>`;
  }

  // The five plants of the moodboard, drawn in ink: margarita, olivo, trigo, eucalipto, paniculata.
  // Each is a sprig lying on its side in a 120 × 40 box, stem starting at the left.
  const PLANTS = {
    olivo() {
      const c = [[4, 24], [60, 28], [116, 16]];
      let out = stem(...c);
      for (let i = 0; i < 8; i++) {
        const p = onCurve(...c, 0.14 + i * 0.105);
        out += leaf(p.x, p.y, p.angle + (i % 2 ? 38 : -38), 19 - i, 3.2);
      }
      const end = onCurve(...c, 1);
      out += leaf(end.x, end.y, end.angle, 12, 2.8);
      const a = onCurve(...c, 0.42);
      const b = onCurve(...c, 0.66);
      out += `<ellipse cx="${r1(a.x + 2)}" cy="${r1(a.y + 7)}" rx="3" ry="4" class="fill"/><ellipse cx="${r1(b.x + 1)}" cy="${r1(b.y + 7)}" rx="3" ry="4" class="fill"/>`;
      return out;
    },
    trigo() {
      let out = stem([4, 28], [40, 27], [64, 22]);
      for (let i = 0; i < 8; i++) {
        const x = 62 + i * 6;
        const y = 22 - i * 0.9;
        out += leaf(x, y, -32, 9, 2.4) + leaf(x, y, 32, 9, 2.4);
        out += `<path d="M${r1(x + 7.5)} ${r1(y - 4.5)}l9 -7M${r1(x + 7.5)} ${r1(y + 4.5)}l9 7"/>`;
      }
      out += leaf(110, 14.8, -8, 9, 2.4) + `<path d="M119 13.5l12 -2"/>`;
      return out;
    },
    eucalipto() {
      const c = [[4, 26], [60, 12], [116, 22]];
      let out = stem(...c);
      for (let i = 0; i < 8; i++) {
        const p = onCurve(...c, 0.12 + i * 0.115);
        const side = i % 2 ? 1 : -1;
        const rad = 7 - i * 0.45;
        const off = rad + 2;
        const a = ((p.angle + 90 * side) * Math.PI) / 180;
        out += `<path d="M${r1(p.x)} ${r1(p.y)}l${r1(Math.cos(a) * 2)} ${r1(Math.sin(a) * 2)}"/>`;
        out += `<circle cx="${r1(p.x + Math.cos(a) * off)}" cy="${r1(p.y + Math.sin(a) * off)}" r="${r1(rad)}"/>`;
      }
      return out;
    },
    margarita() {
      const c = [[4, 30], [44, 34], [88, 20]];
      let out = stem(...c);
      const l = onCurve(...c, 0.4);
      out += leaf(l.x, l.y, l.angle - 40, 16, 3.4) + leaf(l.x + 12, l.y - 1, l.angle + 35, 12, 3);
      for (let i = 0; i < 14; i++) out += leaf(98 + 0, 17, i * (360 / 14), 13, 2.3, ' class="petal"');
      out += `<circle cx="98" cy="17" r="4.2" class="fill core"/>`;
      return out;
    },
    paniculata() {
      const c = [[4, 30], [50, 30], [100, 18]];
      let out = stem(...c);
      const tips = [[0.35, 50, 12], [0.5, 70, 33], [0.62, 78, 8], [0.78, 96, 30], [0.86, 108, 8], [1, 116, 18]];
      tips.forEach(([t, x, y]) => {
        const p = onCurve(...c, t);
        out += `<path d="M${r1(p.x)} ${r1(p.y)}L${x} ${y}"/>`;
        out += `<circle cx="${x}" cy="${y}" r="1.7"/><circle cx="${x + 3.2}" cy="${y - 1.6}" r="1.5"/><circle cx="${x - 1}" cy="${y - 3.4}" r="1.5"/>`;
      });
      return out;
    },
  };

  function plant(name, className = "plant") {
    return `<svg class="${className} plant-${name}" viewBox="0 0 132 40" aria-hidden="true" ${LINE}>${PLANTS[name]()}</svg>`;
  }

  // All five tied together: the divider over the questions, and the goodbye.
  function bouquet() {
    const names = ["paniculata", "trigo", "olivo", "eucalipto", "margarita"];
    const sprigs = names.map((name, i) => {
      const angle = -90 + (i - 2) * 24;
      return `<g transform="translate(130 150) rotate(${angle}) translate(-4 -24)">${PLANTS[name]()}</g>`;
    }).join("");
    return `<svg class="bouquet" viewBox="0 0 260 170" aria-hidden="true" ${LINE}>${sprigs}
      <path d="M122 146c-14-8-22 2-12 8 6 3 12-2 12-8zM138 146c14-8 22 2 12 8-6 3-12-2-12-8zM124 150c-4 8-8 12-14 16M136 150c4 8 8 12 14 16"/>
    </svg>`;
  }

  // Two translucent washes of one leaf, a little apart, the first edged darker where the pigment
  // pools. Used for olive leaves in the wreath.
  function wash(x, y, angle, len, width, tone) {
    return leaf(x, y, angle, len, width, ` class="w1 ${tone}"`) + leaf(x + 0.8, y + 0.6, angle + 7, len * 0.9, width * 0.85, ` class="w2 ${tone}"`);
  }

  // The wreath in watercolour: olive, eucalyptus and gypsophila round an oval, open at the top.
  // One turbulence filter makes every edge bleed; it is applied once and never animated. The
  // "bloom" when the envelope opens is a mask growing over it (style.css), so iOS stays smooth.
  function wreath() {
    const cx = 160;
    const cy = 138;
    const rx = 126;
    const ry = 116;
    let stems = "";
    let washes = "";
    let florets = "";
    [1, -1].forEach((side) => {
      const point = (deg) => {
        const a = (deg * Math.PI) / 180;
        return [cx + side * rx * Math.cos(a), cy + ry * Math.sin(a)];
      };
      // Direction of growth: along the oval, away from the bottom.
      const along = (deg) => {
        const a = (deg * Math.PI) / 180;
        const d = (Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) * 180) / Math.PI;
        return side > 0 ? d : 180 - d;
      };
      const pts = [];
      for (let deg = 96; deg <= 262; deg += 4) pts.push(point(deg));
      stems += `<path class="stem" d="M${pts.map((pt) => pt.map(r1).join(" ")).join("L")}"/>`;
      for (let k = 0, deg = 101; deg <= 258; deg += 7.5, k++) {
        const [x, y] = point(deg);
        const dir = along(deg);
        const scale = 1 - k * 0.022;
        const kind = ["olive", "olive", "eucalyptus", "olive", "gypsophila"][k % 5];
        if (kind === "olive") {
          washes += wash(x, y, dir - 38 * side, 25 * scale, 5, "olive");
          washes += wash(x, y, dir + 36 * side, 22 * scale, 4.6, "olive-2");
        } else if (kind === "eucalyptus") {
          [-1, 1].forEach((out) => {
            const a = ((dir + 90 * out * side) * Math.PI) / 180;
            const r = 8 * scale;
            const ex = x + Math.cos(a) * (r + 2);
            const ey = y + Math.sin(a) * (r + 2);
            washes += `<circle class="w1 euca" cx="${r1(ex)}" cy="${r1(ey)}" r="${r1(r)}"/><circle class="w2 euca" cx="${r1(ex + 1.2)}" cy="${r1(ey + 1)}" r="${r1(r * 0.8)}"/>`;
          });
        } else {
          // A spray of gypsophila: three hair-thin stems, each ending in a few white florets.
          [-50, -15, 25].forEach((spread, j) => {
            const a = ((dir + spread * side) * Math.PI) / 180;
            const len = (20 + j * 4) * scale;
            const ex = x + Math.cos(a) * len;
            const ey = y + Math.sin(a) * len;
            stems += `<path class="hair" d="M${r1(x)} ${r1(y)}L${r1(ex)} ${r1(ey)}"/>`;
            florets += `<circle cx="${r1(ex)}" cy="${r1(ey)}" r="2.3"/><circle cx="${r1(ex + 3)}" cy="${r1(ey - 2)}" r="1.8"/><circle cx="${r1(ex - 2)}" cy="${r1(ey - 3)}" r="1.7"/>`;
          });
        }
      }
      // Two olives low on each side.
      [124, 196].forEach((deg) => {
        const [x, y] = point(deg);
        washes += `<ellipse class="w1 fruit" cx="${r1(x + side * -7)}" cy="${r1(y + 5)}" rx="4" ry="5.2"/>`;
      });
    });
    return `<svg class="wreath" viewBox="0 0 320 270" aria-hidden="true">
      <defs>
        <filter id="acuarela" x="-6%" y="-6%" width="112%" height="112%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="7"/>
          <feDisplacementMap in="SourceGraphic" scale="3.4" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
      <g filter="url(#acuarela)">${stems}${washes}
        <path class="ribbon" d="M150 252c-10-4-18 2-10 7 5 3 10-2 10-7zM170 252c10-4 18 2 10 7-5 3-10-2-10-7zM154 255c-3 6-6 9-10 12M166 255c3 6 6 9 10 12"/>
      </g>
      <g class="florets">${florets}</g>
    </svg>`;
  }

  // The little olive sprig the tail of the "y" ends in.
  const Y_SPRIG = `<svg class="y-sprig" viewBox="0 0 40 24" aria-hidden="true">
    <path d="M38 4C28 8 16 14 3 21" fill="none" stroke="#5F7560" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M28 8c-3-5-9-6-12-5 3 3 8 5 12 5zM19 13c-1-6-6-8-9-8 1 4 5 7 9 8zM24 10c2 5 8 7 11 6-2-3-6-6-11-6zM14 16c2 5 7 7 10 6-2-3-6-6-10-6z" fill="#8FA48D" fill-opacity=".85" stroke="#5F7560" stroke-width=".6"/>
    <ellipse cx="9" cy="20.5" rx="2.6" ry="3.2" fill="#6F846D"/>
  </svg>`;

  // The wax seal as a drawing, for the stamp on a confirmed RSVP. Same gold as the seal, same monogram.
  function sealSvg(id) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <defs><radialGradient id="${id}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#F0DA9C"/><stop offset=".5" stop-color="#CFA954"/><stop offset="1" stop-color="#9C7A31"/></radialGradient></defs>
      <path fill="url(#${id})" d="M32 2c6 0 9 3 14 4s9 5 11 10 5 9 5 16-3 11-5 16-6 9-11 11-8 3-14 3-10-2-15-4S8 52 6 47 2 38 2 32s2-11 4-16S12 7 17 5s9-3 15-3z"/>
      <circle cx="32" cy="32" r="22" fill="none" stroke="#7A5A1E" stroke-opacity=".45" stroke-width="1.6"/>
      <circle cx="32" cy="32" r="19.5" fill="none" stroke="#FFF3D0" stroke-opacity=".45" stroke-width="1"/>
      ${monoShape ? monoPressed(32, 32, 27, 0.7, WAX_INK) : ""}
    </svg>`;
  }

  // A white pillar candle on a slice of log. Lit (.is-lit on its step), the flame shows and glows.
  function candle(height = 36) {
    const top = 70 - height;
    return `<svg class="candle" viewBox="0 0 48 84" aria-hidden="true">
      <path class="c-log-side" d="M2 72v5c0 3.3 9.8 6 22 6s22-2.7 22-6v-5"/>
      <ellipse class="c-log" cx="24" cy="72" rx="22" ry="6"/>
      <ellipse class="c-ring" cx="24" cy="72" rx="14" ry="3.6"/>
      <ellipse class="c-ring" cx="24" cy="72" rx="7" ry="1.8"/>
      <path class="c-wax" d="M14 ${top}v${height}c0 1.4 4.5 2.5 10 2.5s10-1.1 10-2.5V${top}z"/>
      <ellipse class="c-wax-top" cx="24" cy="${top}" rx="10" ry="2.5"/>
      <path class="c-wick" d="M24 ${top}v-5"/>
      <g class="c-fire">
        <path class="c-flame" d="M24 ${top - 23}c4 6 6.5 9.5 6.5 13a6.5 6.5 0 0 1-13 0c0-3.5 2.5-7 6.5-13z"/>
        <path class="c-core" d="M24 ${top - 13}c1.6 2.4 2.6 3.8 2.6 5.2a2.6 2.6 0 0 1-5.2 0c0-1.4 1-2.8 2.6-5.2z"/>
      </g>
    </svg>`;
  }

  // Candles of slightly different heights, so the row on the page does not look printed.
  const CANDLE_HEIGHTS = [36, 30, 40, 33, 38, 28];

  // ---------- sections ----------

  // Each chapter title sits on one of the five plants, like a letterpress ornament.
  function chapter(id, kicker, title, lead, sprig) {
    return `<header class="chapter">
      <p class="kicker">${esc(kicker)}</p>
      <h2 id="${id}-title">${esc(title)}</h2>
      ${sprig ? plant(sprig, "ornament") : ""}
      ${lead ? `<p class="lead">${esc(lead)}</p>` : ""}
    </header>`;
  }

  function hero() {
    return `<div class="hero-text">
        <div class="invite paper">
          <p class="kicker">Nos casamos</p>
          <div class="wreath-wrap">
            ${wreath()}
            <h1 class="names" id="nombres" tabindex="-1" aria-label="${esc(coupleText)}">
              <span class="ink ink-1" aria-hidden="true">${esc(nameA)}</span>
              <span class="ink ink-2 amp" aria-hidden="true"><span class="y">y</span>${Y_SPRIG}</span>
              <span class="ink ink-3" aria-hidden="true">${esc(nameB)}</span>
            </h1>
          </div>
          <p class="date">${esc(capitalise(U.longDate(W.date)))}</p>
          <p class="town">${esc(W.town)} · ${esc(W.region)}</p>
        </div>
        <p class="countdown">${esc(countdown())}</p>
        <a class="btn" href="#confirmar">Confirmar asistencia</a>
      </div>
      <div class="land" aria-hidden="true">
        ${stillMarsh("tarde")}
        ${SALT.map(([left, bottom, width]) => `<svg class="salt" viewBox="0 0 64 16" style="left: ${left}%; bottom: ${bottom}%; width: ${width}rem">${SALT_PILES}</svg>`).join("")}
        <canvas class="land-canvas"></canvas>
      </div>
      <svg class="heron" viewBox="0 0 120 60" aria-hidden="true">${HERON}</svg>`;
  }

  // A little egret, the white heron of the marsh, flying: neck tucked, legs trailing.
  const HERON = `<g fill="#FBFAF5" stroke="#6F7D73" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round">
      <path class="heron-wing far" d="M58 30C52 18 44 8 30 4c6 10 12 20 22 28z"/>
      <path d="M34 32c10-6 26-8 40-4 6 2 10 6 12 10-14 2-34 2-46 0-4-1-7-3-6-6z"/>
      <path d="M84 33c6-4 10-10 18-10 4 0 6 2 6 4-4 0-8 2-10 6-4 4-10 6-14 4z"/>
      <path d="M108 26l11 1-11 2" fill="#C9A24E" stroke="#8C6E2E"/>
      <path d="M36 36L8 40M37 37L9 43" fill="none"/>
      <path class="heron-wing near" d="M62 31C60 18 56 6 44 0c2 12 4 24 10 34z"/>
    </g>`;

  // The salt piles of the old salinas, far off on the horizon: left %, width in rem.
  // Salt from the old salinas: low, wide piles, warm white with a shaded side, on the earth wall
  // of a salt pan. Two groups far off on the horizon, one nearer, so it reads as salt.
  const SALT_PILES = `<path class="salt-wall" d="M0 12.5c12-1.2 40-1.4 64-0.4V16H0z"/>
    <path class="salt-pile" d="M4 12.6C8 9.6 12 8 16 8s8 1.6 12 4.6z"/><path class="salt-shade" d="M16 8c4 0 8 1.6 12 4.6H18z"/>
    <path class="salt-pile" d="M24 12.8C29 8.6 34 6.8 39 6.8s10 1.8 15 6z"/><path class="salt-shade" d="M39 6.8c5 0 10 1.8 15 6H41z"/>
    <path class="salt-pile" d="M50 12.6c3-2 5-3 7.5-3s4.5 1 7 3z"/><path class="salt-shade" d="M57.5 9.6c2.5 0 4.5 1 7 3H58.5z"/>`;

  // Where the salt pans stand: left %, bottom % of the marsh, width in rem.
  const SALT = [[14, 69.5, 2.6], [74, 69.5, 3], [30, 49, 5.2]];

  // Colours of the marsh at three moments: afternoon (0), sunset (1) and night (2). The water is
  // the sky upside down, a little deeper; the banks of samphire darken with the light.
  const MARSH = [
    { sky: [201, 217, 231], waterTop: [222, 231, 236], waterLow: [170, 194, 214], bank: [167, 188, 166], bankEdge: [110, 132, 109], far: [150, 164, 152], glint: [255, 255, 255], plant: [117, 134, 117] },
    { sky: [236, 196, 160], waterTop: [245, 216, 178], waterLow: [206, 160, 136], bank: [154, 164, 130], bankEdge: [112, 112, 84], far: [146, 140, 118], glint: [255, 236, 190], plant: [104, 118, 96] },
    { sky: [31, 43, 35], waterTop: [58, 74, 68], waterLow: [24, 36, 30], bank: [50, 64, 50], bankEdge: [30, 40, 32], far: [42, 54, 44], glint: [236, 240, 226], plant: [74, 92, 76] },
  ];

  function tone(phase, key) {
    const i = Math.min(1, Math.floor(phase));
    const f = phase - i;
    return MARSH[i][key].map((c, n) => c + (MARSH[i + 1][key][n] - c) * f);
  }

  const rgba = (c, a = 1) => `rgba(${c.map(Math.round).join(",")}, ${a})`;

  // The marsh without animation, for reduced motion, no canvas, or before the canvas starts:
  // flat horizon, esteros (channels and sheets of water that mirror the sky) and samphire banks.
  function stillMarsh(time) {
    const i = time === "noche" ? 2 : 0;
    const m = MARSH[i];
    const id = `agua-${time}`;
    let clumps = "";
    for (let n = 0; n < 34; n++) {
      const x = r1(4 + n * 11.5 + ((n * 37) % 7));
      const y = r1(118 + ((n * 53) % 34));
      const red = n % 5 === 2;
      clumps += `<path stroke="${rgba(red ? [160, 97, 74] : m.plant, 0.85)}" d="M${x} ${y}l-3 -9M${x} ${y}l0 -11M${x} ${y}l3 -8M${x} ${y}l6 -6"/>`;
    }
    return `<svg class="marsh-still" viewBox="0 0 400 160" preserveAspectRatio="none">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rgba(m.waterTop)}"/><stop offset="1" stop-color="${rgba(m.waterLow)}"/></linearGradient></defs>
      <rect x="0" y="48" width="400" height="112" fill="url(#${id})"/>
      <path fill="${rgba(m.far)}" d="M0 46h60l20-1h90l30 1h200v4H0z"/>
      <path fill="${rgba(m.bank, 0.92)}" d="M-5 62C60 60 120 63 170 61L176 65C120 67 60 66-5 66z"/>
      <path fill="${rgba(m.bank, 0.92)}" d="M210 70C270 68 330 71 405 69V76C330 78 270 77 205 75z"/>
      <path fill="${rgba(m.bank, 0.92)}" d="M-5 86C80 82 150 88 240 84L250 94C150 98 80 96-5 97z"/>
      <path fill="${rgba(m.bank, 0.92)}" d="M120 112C220 106 310 112 405 108V128C300 132 220 130 110 126z"/>
      <path fill="${rgba(m.bank, 0.92)}" d="M-5 130C90 124 200 132 405 128V160H-5z"/>
      <g fill="none" stroke="${rgba(m.glint, 0.6)}" vector-effect="non-scaling-stroke"><path d="M40 55h18M230 57h26M300 80h16M30 75h22M180 102h24M60 118h20"/></g>
      <g class="still-plants" fill="none" stroke-width="1.6" stroke-linecap="round" vector-effect="non-scaling-stroke">${clumps}</g>
    </svg>`;
  }

  function day() {
    const items = [];
    const sunsetAfter = W.schedule.findIndex((s) => s.title === "Cóctel");
    W.schedule.forEach((s, i) => {
      items.push(step(s, i));
      const next = W.schedule[i + 1];
      if (next && next.venue !== s.venue && W.transfer) {
        const out = W.buses && W.buses.outbound;
        items.push(`<li class="interlude"><span class="interlude-art" aria-hidden="true">${ART.car}</span><div>
          <p>${esc(W.transfer)}</p>
          ${out ? `<p class="pills"><span class="pill">Autobús a la finca: ${out.time ? `a las ${esc(out.time)}` : "hora por confirmar"}</span></p>` : ""}
        </div></li>`);
      }
      if (i === sunsetAfter && W.sunset) {
        items.push(`<li class="sunset" id="ocaso">
          <span class="sunset-art" aria-hidden="true">${ART.sunset}</span>
          <p><strong>${esc(W.sunset)}</strong> · se pone el sol</p>
        </li>`);
      }
    });
    items.push(busesBack(), afterParty());
    return `${chapter("el-dia", capitalise(U.longDate(W.date).split(",")[0]) + ", " + U.shortDate(W.date), "El día", "De la iglesia a la finca, y de la tarde a la noche.", "trigo")}
      ${U.timesNote(W.schedule) ? `<p class="note center times-note">${esc(U.timesNote(W.schedule))}</p>` : ""}
      <div class="day">
        <ol class="timeline" id="timeline">${items.join("")}</ol>
        <div class="sun-track" aria-hidden="true">
          <span class="sun"><svg viewBox="0 0 40 40">
            <g class="sun-rays" fill="none" stroke-width="2" stroke-linecap="round"><path d="M20 2v5M20 33v5M2 20h5M33 20h5M7.3 7.3l3.5 3.5M29.2 29.2l3.5 3.5M7.3 32.7l3.5-3.5M29.2 10.8l3.5-3.5"/></g>
            <circle class="sun-disc" cx="20" cy="20" r="9"/>
            <path class="moon-disc" d="M24 9.5a11 11 0 1 0 6.5 17 9 9 0 0 1-6.5-17z"/>
          </svg></span>
          <span class="moon-end"><svg viewBox="0 0 40 40"><path class="moon-disc" d="M24 9.5a11 11 0 1 0 6.5 17 9 9 0 0 1-6.5-17z"/></svg></span>
        </div>
      </div>`;
  }

  // After the party: the buses back, a stop on the same line, with their times as pills.
  function busesBack() {
    const back = W.buses && W.buses.back;
    if (!back) return "";
    const from = venue(back.from);
    return `<li class="bus-stop">
      <span class="bus-wrap" aria-hidden="true">${ART.bus}</span>
      <div class="step-card">
        <p class="step-time">Vuelta</p>
        <h3>Autobuses de vuelta</h3>
        <p class="step-place">${from ? `De ${esc(from.name)} a` : "Hasta"} la ${esc(back.to)}${back.toNote ? ` <span class="tentative">· ${esc(back.toNote)}</span>` : ""}</p>
        <ul class="pills" aria-label="Horarios de vuelta">${back.times.length
          ? back.times.map((t) => `<li class="pill">${esc(t)}</li>`).join("")
          : `<li class="pill pill-tbc">Horarios por confirmar</li>`}</ul>
      </div>
    </li>`;
  }

  // The last stop: the candles are out and the line goes on, dotted, to a little piece of night sky.
  function afterParty() {
    const a = W.afterParty;
    if (!a) return "";
    return `<li class="afterparty">
      <span class="after-mark" aria-hidden="true">${ART.moon}</span>
      <div class="after-card">
        <p class="after-lead">Y para los que aguantan: la fiesta sigue en <strong>${esc(a.name)}</strong></p>
        <p class="after-address">${esc(a.address)}</p>
        ${a.map ? external(a.map, "Abrir en Google Maps", "btn btn-night") : ""}
      </div>
    </li>`;
  }

  const STEP_ART = { "Llegada a la iglesia": ART.church, Ceremonia: ART.rings, "Cóctel": ART.cocktail, Cena: ART.table, Fiesta: ART.party };

  function step(s, i) {
    const v = venue(s.venue);
    return `<li class="step">
      <span class="candle-wrap">${candle(CANDLE_HEIGHTS[i % CANDLE_HEIGHTS.length])}</span>
      <div class="step-card">
        <p class="step-time">${s.time ? `${esc(s.time)}${s.note ? ` <span class="tentative">· ${esc(s.note)}</span>` : ""}` : "Hora por confirmar"}</p>
        <h3>${esc(s.title)}</h3>
        ${v ? `<p class="step-place">${esc(v.name)}</p>` : ""}
        ${STEP_ART[s.title] ? `<span class="step-art" aria-hidden="true">${STEP_ART[s.title]}</span>` : ""}
      </div>
    </li>`;
  }

  function places() {
    const cards = W.venues.map((v) => `<article class="venue">
      <div class="venue-art" aria-hidden="true">${v.id === "iglesia" ? ART.church : ART.cortijo}</div>
      <p class="kicker">${esc(v.role)}</p>
      <h3>${esc(v.name)}</h3>
      <p class="venue-when">${v.time ? `A las ${esc(v.time)}` : "Hora por confirmar"}</p>
      <p>${esc(v.address)}<br>${esc(v.town)}</p>
      ${v.parking ? `<p class="venue-parking"><span class="parking-sign" aria-hidden="true">P</span><span>${esc(v.parking)}</span></p>` : ""}
      ${busMark(v)}
      ${external(v.mapsUrl, "Abrir en el mapa", "btn")}
    </article>`);
    const road = `<div class="road">
      <p class="road-ends" aria-hidden="true"><span>Iglesia</span><span>Finca</span></p>
      <div class="road-track" aria-hidden="true"><span class="road-bus">${ART.bus}</span></div>
      ${W.transfer ? `<p class="road-text">${esc(W.transfer)}</p>` : ""}
    </div>`;
    return `${chapter("lugares", "Un mismo día, dos lugares", "Los lugares", "", "olivo")}
      <div class="venues">${cards.join(road)}</div>`;
  }

  // A bus-stop sign on the venue the buses leave from or go back from.
  function busMark(v) {
    const b = W.buses;
    if (!b) return "";
    const sign = `<span class="bus-sign" aria-hidden="true">${ART.bus}</span>`;
    if (b.outbound && b.outbound.from === v.id) {
      return `<p class="bus-mark">${sign}<span>Aquí sale el autobús a la finca · <strong>${b.outbound.time ? `a las ${esc(b.outbound.time)}` : "hora por confirmar"}</strong></span></p>`;
    }
    if (b.back && b.back.from === v.id) {
      const times = b.back.times.length ? b.back.times.map(esc).join(" · ") : "por confirmar";
      return `<p class="bus-mark">${sign}<span>Vuelta: <strong>${times}</strong>, hasta la ${esc(b.back.to)}${b.back.toNote ? ` (${esc(b.back.toNote)})` : ""}</span></p>`;
    }
    return "";
  }

  function travel() {
    return `${chapter("como-llegar", "El camino", "Cómo llegar", "Según desde dónde vengáis.", "eucalipto")}
      <div class="tabs" role="tablist" aria-label="Desde dónde venís">
        ${W.travel.map((g, i) => `<button type="button" role="tab" id="viaje-tab-${i}" aria-controls="viaje-${i}"
          aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-tab="${i}">${esc(g.from)}</button>`).join("")}
      </div>
      ${W.travel.map((g, i) => `<div class="tab-panel" role="tabpanel" id="viaje-${i}" aria-labelledby="viaje-tab-${i}"${i ? " hidden" : ""}>
        <ul class="options">${g.options.map((o) => `<li>
          <p class="mode"><span class="badge">${esc(o.mode)}</span>${o.duration ? ` <span>${esc(o.duration)}</span>` : ""}</p>
          <h3>${esc(o.title)}</h3>
          <p>${esc(o.text)}</p>
          ${o.url ? external(o.url, "Más información", "more") : ""}
        </li>`).join("")}</ul>
      </div>`).join("")}`;
  }

  function stay() {
    return `${chapter("estancia", "Si os quedáis unos días", "Estancia", W.stay.intro + ".", "margarita")}
      <div class="stay">
        ${W.stay.categories.map((c) => `<details class="stay-cat" id="estancia-${esc(c.id)}">
          <summary><span class="stay-title">${esc(c.title)}</span><span class="stay-teaser">${esc(c.teaser)}</span></summary>
          <div class="stay-body">
            ${c.intro ? `<p>${esc(c.intro)}</p>` : ""}
            ${c.id === "dormir" ? UI.discountsHtml() : ""}
            ${c.legend ? `<p class="note">${esc(c.legend)}</p>` : ""}
            ${c.groups
              ? c.groups.map((g) => `<h3 class="zone">${esc(g.zone)}</h3><ul class="places">${g.items.map(place).join("")}</ul>`).join("")
              : `<ul class="places">${c.items.map(place).join("")}</ul>`}
          </div>
        </details>`).join("")}
      </div>
      <p class="note center">${esc(W.stay.disclaimer)}</p>`;
  }

  function place(p) {
    const meta = [
      p.stars ? `<span aria-label="${p.stars} estrellas">${"★".repeat(p.stars)}</span>` : "",
      p.kind === "apartamentos" ? "Apartamentos" : "",
      esc(p.style ?? ""),
      esc(p.price ?? ""),
      esc(p.duration ?? ""),
    ].filter(Boolean).join(" · ");
    const distances = [p.toChurch && `Iglesia: ${p.toChurch}`, p.toVenue && `Finca: ${p.toVenue}`]
      .filter(Boolean).map(esc).join(" · ");
    const name = p.url
      ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.name)}${ART.out}</a>`
      : esc(p.name);
    return `<li>
      <p class="place-name">${name}</p>
      ${meta ? `<p class="meta">${meta}</p>` : ""}
      ${p.blurb ? `<p>${esc(p.blurb)}</p>` : ""}
      ${distances ? `<p class="note">${distances}</p>` : ""}
    </li>`;
  }

  function gifts() {
    return `${chapter("regalos", "Si queréis tener un detalle", "Lista de bodas", W.gifts.intro, "paniculata")}
      ${UI.giftsHtml()}
      ${window.Api.mode === "demo" ? `<details class="ledger-box" id="ledger-box">
        <summary>Ver lo que verían los novios</summary>
        <p class="note">En la web real esto no existe: ${esc(nameA)} y ${esc(nameB)} lo ven en su hoja de Google.</p>
        <h3>Aportaciones</h3>
        <ul class="ledger" id="ledger-gifts"><li class="note">Cargando…</li></ul>
        <h3>Confirmaciones</h3>
        <ul class="ledger" id="ledger-rsvp"></ul>
      </details>` : ""}`;
  }

  function rsvp() {
    return `${chapter("confirmar", "Contad con nosotros", "Confirmar asistencia", `Nos ayudaría mucho que confirmarais antes del ${U.shortDate(W.rsvp.deadline)}.`, "olivo")}
      <div class="rsvp-wrap">
        <div class="rsvp-card" id="rsvp-slot">${UI.rsvpHtml()}</div>
        <div class="rsvp-stamp" aria-hidden="true">${sealSvg("sello-confirmado")}</div>
      </div>`;
  }

  function faq() {
    return `<div class="night-in" aria-hidden="true">${bouquet()}</div>
      ${chapter("preguntas", "Por si acaso", "Preguntas", "Lo que más nos vais a preguntar.")}
      <div class="faq">
        ${W.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}${f.see === "buses" ? ` <a href="#lugares">Ver los horarios del autobús</a>` : ""}</p></details>`).join("")}
      </div>`;
  }

  function closing() {
    return `<div class="closing-sky" aria-hidden="true">
        ${stillMarsh("noche")}
        <svg class="closing-moon" viewBox="0 0 40 40"><path d="M24 9.5a11 11 0 1 0 6.5 17 9 9 0 0 1-6.5-17z"/></svg>
        <canvas class="night-canvas"></canvas>
      </div>
      <div class="closing-candles is-lit" aria-hidden="true">${candle(30)}${candle(42)}${candle(34)}</div>
      <p class="closing-script">Os esperamos</p>
      <p class="closing-names">${couple()}</p>
      <p>${esc(capitalise(U.longDate(W.date)))}<br>${esc(W.town)} · ${esc(W.region)}</p>
      <p>${external(U.whatsappLink(W.contact.whatsapp, `¡Hola, ${nameA} y ${nameB}! Tengo una duda sobre la boda: `), "¿Dudas? Escribidnos por WhatsApp", "btn btn-night")}</p>
      <span class="closing-mono" role="img" aria-label="${esc(monoA)} y ${esc(monoB)}"></span>
      <p class="note">${esc(W.credits)}</p>
      `;
  }

  function render() {
    document.getElementById("inicio").innerHTML = hero();
    document.getElementById("el-dia").innerHTML = day();
    document.getElementById("lugares").innerHTML = places();
    document.getElementById("como-llegar").innerHTML = travel();
    document.getElementById("estancia").innerHTML = stay();
    document.getElementById("regalos").innerHTML = gifts();
    document.getElementById("confirmar").innerHTML = rsvp();
    document.getElementById("preguntas").innerHTML = faq();
    document.getElementById("cierre").innerHTML = closing();
    document.querySelector(".envelope-names").innerHTML = couple();
    document.querySelector(".envelope-date").textContent = W.date.split("-").reverse().join(" · ");
    document.querySelector(".envelope-letter").insertAdjacentHTML("beforeend", plant("olivo", "envelope-sprig"));
    document.title = `${coupleText} · Prototipo B`;
    drawMonograms();
  }

  // ---------- the envelope ----------

  function envelope() {
    const box = document.getElementById("envelope");
    const page = document.getElementById("page");
    if (!root.classList.contains("has-envelope")) {
      box.remove();
      writeNames();
      return;
    }
    const seal = document.getElementById("seal");
    let state = "closed"; // → opening or skipping → done

    // While it is closed the page behind is out of reach, for the keyboard and screen readers too.
    page.inert = true;
    page.setAttribute("aria-hidden", "true");

    function finish() {
      if (state === "done") return;
      state = "done";
      try {
        localStorage.setItem(ENVELOPE_KEY, "abierto");
      } catch (e) {
        // Private mode: the envelope will show again next time.
      }
      document.removeEventListener("keydown", onKey);
      root.classList.remove("has-envelope");
      page.inert = false;
      page.removeAttribute("aria-hidden");
      box.remove();
      document.getElementById("nombres")?.focus({ preventScroll: true });
      writeNames();
    }

    // The timings follow the transitions in style.css (the envelope block).
    function open() {
      if (state !== "closed") return;
      state = "opening";
      box.classList.add("is-breaking");
      setTimeout(() => box.classList.add("is-open"), 350);
      setTimeout(() => box.classList.add("is-out"), 1350);
      setTimeout(finish, 1950);
    }

    function skip() {
      if (state === "done" || state === "skipping") return;
      state = "skipping";
      box.classList.add("is-out");
      setTimeout(finish, 450);
    }

    function onKey(e) {
      if (e.key !== "Escape") return;
      e.preventDefault();
      skip();
    }

    seal.addEventListener("click", open);
    document.getElementById("envelope-skip").addEventListener("click", skip);
    document.addEventListener("keydown", onKey);
    // Focus goes to the envelope itself: screen readers announce it, and Tab reaches the seal next.
    box.tabIndex = -1;
    box.focus({ preventScroll: true });
  }

  // The names are written in ink once they can be seen: with the font loaded and the envelope open.
  function writeNames() {
    const names = document.getElementById("nombres");
    if (!names || !root.classList.contains("ink-pending")) return;
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    // A slow font must not keep the names hidden: after a second and a half, write with what there is.
    Promise.race([fonts, new Promise((resolve) => setTimeout(resolve, 1500))]).then(() => {
      centreNames();
      names.classList.add("is-writing");
      root.classList.remove("ink-pending");
      // Once, as the envelope opens: an egret crosses the sky over the marsh.
      document.getElementById("inicio").classList.add("heron-go");
    });
  }

  // Script letters start and end in long flourishes, so a word centred by its box looks off centre:
  // "Elisa" and "Pablo" both lean right. Each line moves by what its ink is off the wreath's centre.
  // The ink of a word comes from the canvas (actualBoundingBox). The y's sprig is left out: the eye
  // centres the letter, and the sprig hangs off it like a flourish.
  function centreNames() {
    const names = document.getElementById("nombres");
    const wreath = document.querySelector(".wreath-wrap .wreath");
    if (!names || !wreath) return;
    const target = wreath.getBoundingClientRect();
    const centre = target.left + target.width / 2;
    const ctx = document.createElement("canvas").getContext("2d");
    names.querySelectorAll(".ink").forEach((line) => {
      line.style.translate = "";
      let left = Infinity;
      let right = -Infinity;
      const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const start = range.getBoundingClientRect().left;
        const style = getComputedStyle(node.parentElement);
        ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const m = ctx.measureText(node.textContent);
        left = Math.min(left, start - m.actualBoundingBoxLeft);
        right = Math.max(right, start + m.actualBoundingBoxRight);
      }
      if (!isFinite(left)) return;
      const shift = Math.round((centre - (left + right) / 2) * 10) / 10;
      if (Math.abs(shift) > 0.5) line.style.translate = `${shift}px 0`;
    });
  }

  // ---------- nav and mood ----------

  function nav() {
    const bar = document.querySelector(".bar");
    const button = bar.querySelector(".bar-menu");

    function setMenu(open) {
      button.setAttribute("aria-expanded", String(open));
      bar.classList.toggle("is-open", open);
    }

    button.addEventListener("click", () => setMenu(button.getAttribute("aria-expanded") !== "true"));
    bar.querySelector(".bar-links").addEventListener("click", (e) => {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("click", (e) => {
      if (!bar.contains(e.target)) setMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !bar.classList.contains("is-open")) return;
      setMenu(false);
      button.focus();
    });
  }

  // The section crossing a line near the top of the screen sets the light of the whole page
  // (afternoon, golden hour, dusk, night) and the name shown in the bar.
  function mood() {
    if (!("IntersectionObserver" in window)) return;
    const links = Array.from(document.querySelectorAll(".bar-links a"));
    const here = document.querySelector(".bar-here");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const section = entry.target;
        root.dataset.mood = section.dataset.mood;
        here.textContent = section.id === "inicio" ? "" : section.dataset.title;
        links.forEach((a) => {
          if (a.getAttribute("href") === `#${section.id}`) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-15% 0px -84% 0px" });
    document.querySelectorAll("[data-mood]").forEach((section) => io.observe(section));
  }

  // ---------- the day: candles and sun clock ----------

  function timeline() {
    const list = document.getElementById("timeline");
    const day = list.parentElement;
    const steps = Array.from(list.querySelectorAll(".step"));
    const sunset = document.getElementById("ocaso");
    const track = day.querySelector(".sun-track");

    if (!("IntersectionObserver" in window)) {
      steps.forEach((s) => s.classList.add("is-lit"));
      return;
    }
    // A candle lights once its item rises past 60 % of the screen, and goes out going back up.
    const lights = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle("is-lit", e.boundingClientRect.top < window.innerHeight * 0.6));
    }, { rootMargin: "0px 0px -40% 0px" });
    steps.forEach((s) => lights.observe(s));

    // Past the last bus the candles are out: the night goes on somewhere else.
    const late = list.querySelector(".afterparty");
    if (late) {
      new IntersectionObserver(([e]) => {
        list.classList.toggle("is-late", e.boundingClientRect.top < window.innerHeight * 0.6);
      }, { rootMargin: "0px 0px -40% 0px" }).observe(late);
    }

    // With reduced motion the sun stays at the top of the margin and the moon waits at the bottom.
    if (still || !sunset) return;

    // The sun rides the middle of the screen (position: sticky) and turns into the moon once it
    // has gone past the sunset line. Only listens to scrolling while the day is on screen.
    let ticking = false;
    let active = false;
    function update() {
      ticking = false;
      const half = window.innerHeight / 2;
      const below = sunset.getBoundingClientRect().top - half; // how far below the sun the sunset line still is
      track.style.setProperty("--dusk", Math.max(0, Math.min(1, 1 - below / (half * 1.2))).toFixed(3));
      track.classList.toggle("is-night", below < 0);
      list.classList.toggle("is-night", below < 0);
    }
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === active) return;
      active = entry.isIntersecting;
      if (active) {
        window.addEventListener("scroll", onScroll, { passive: true });
        update();
      } else {
        window.removeEventListener("scroll", onScroll);
      }
    }).observe(day);
    track.classList.add("is-live");
  }

  // ---------- the marsh, in watercolour ----------

  // The same marsh on every visit: a small seeded generator instead of Math.random().
  function seeded(seed) {
    let n = seed;
    return () => {
      n = (n * 16807) % 2147483647;
      return n / 2147483647;
    };
  }

  function marshLayout(width, height, seed) {
    const rand = seeded(seed);
    const horizon = height * 0.3;
    const deep = height - horizon;
    const banks = [];
    for (let k = 0; k < 5; k++) {
      const top = horizon + deep * (0.1 + 0.82 * Math.pow(k / 4, 1.25));
      const thick = deep * (0.04 + 0.05 * k);
      const from = k === 4 ? -40 : rand() * width * 0.5 - width * 0.25;
      const to = k === 4 ? width + 40 : from + width * (0.4 + rand() * 0.5);
      const wave = 0.8 + rand() * 1.5;
      const pts = [];
      for (let x = from; x <= to; x += 8) {
        const u = (x - from) / (to - from || 1);
        // Rounded ends: the bank thins out to a point of mud at each side.
        const taper = k === 4 ? 1 : Math.pow(Math.sin(Math.PI * u), 0.45);
        const upper = top + Math.sin(x * 0.02 * wave + k) * (1 + k * 0.6) + (rand() - 0.5) * 1.2;
        pts.push([x, upper + (1 - taper) * thick * 0.5, thick * taper]);
      }
      banks.push({ top, thick, pts, k });
    }
    const streaks = [];
    for (let i = 0; i < 7; i++) {
      streaks.push({ y: horizon + deep * (0.05 + rand() * 0.9), x: rand() * width * 0.6 - width * 0.1, w: width * (0.3 + rand() * 0.6), h: 1.5 + rand() * 3, light: rand() < 0.5 });
    }
    const clumps = [];
    banks.slice(2).forEach((b) => {
      const first = b.pts[0][0];
      const span = b.pts[b.pts.length - 1][0] - first;
      for (let x = first + span * 0.08; x < first + span * 0.92; x += 30 - b.k * 3 + rand() * 26) {
        clumps.push({ x, y: b.top + b.thick * (0.3 + rand() * 0.45), size: 4 + b.k * 2.6 + rand() * 3, red: rand() < 0.22, phase: rand() * 6.28 });
      }
    });
    const glints = [];
    for (let i = 0; i < width / 14; i++) {
      glints.push({ x: rand() * width, y: horizon + 3 + rand() * deep * 0.9, len: 6 + rand() * 16, phase: rand() * 6.28 });
    }
    const stars = [];
    for (let i = 0; i < width / 18; i++) stars.push({ x: rand() * width, y: rand() * horizon * 0.92, r: 0.5 + rand() * 0.9 });
    return { horizon, banks, clumps, glints, stars, streaks };
  }

  function drawMarsh(ctx, L, width, height, phase, t) {
    const { horizon } = L;
    ctx.clearRect(0, 0, width, height);
    const glow = tone(phase, "glint");

    // In the sky: the sun going down, then stars and the moon. Mirrored in the water below.
    const sunA = phase <= 1 ? Math.max(0, (phase - 0.4) / 0.6) : Math.max(0, (1.6 - phase) / 0.6);
    const nightA = Math.max(0, Math.min(1, (phase - 1.4) / 0.6));
    const bodyX = width * 0.72;
    const sunR = Math.max(8, horizon * 0.42);
    const moonR = Math.max(9, horizon * 0.28);
    if (nightA) {
      ctx.fillStyle = rgba(glow, 0.8 * nightA);
      L.stars.forEach((s) => {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (0.8 + 0.3 * Math.sin(t * 0.002 + s.x)), 0, 6.283);
        ctx.fill();
      });
      // A crescent moon: a pale disc with the night bitten out of it.
      const moonY = horizon * 0.42;
      ctx.fillStyle = rgba([246, 242, 230], nightA);
      ctx.beginPath();
      ctx.arc(bodyX, moonY, moonR, 0, 6.283);
      ctx.fill();
      ctx.fillStyle = rgba(tone(phase, "sky"));
      ctx.beginPath();
      ctx.arc(bodyX + moonR * 0.45, moonY - moonR * 0.2, moonR * 0.85, 0, 6.283);
      ctx.fill();
    }
    if (sunA) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, width, horizon);
      ctx.clip();
      ctx.fillStyle = rgba([232, 160, 96], 0.85 * sunA);
      ctx.beginPath();
      ctx.arc(bodyX, horizon + sunR * 0.35, sunR, 0, 6.283);
      ctx.fill();
      ctx.restore();
    }

    // The water: the sky upside down.
    const water = ctx.createLinearGradient(0, horizon, 0, height);
    water.addColorStop(0, rgba(tone(phase, "waterTop")));
    water.addColorStop(1, rgba(tone(phase, "waterLow")));
    ctx.fillStyle = water;
    ctx.fillRect(0, horizon, width, height - horizon);

    // The sun's or the moon's path on the water: short strokes that wobble with the ripples.
    const pathA = Math.max(sunA * 0.8, nightA * 0.55);
    if (pathA) {
      const colour = sunA > nightA ? [240, 176, 112] : [236, 240, 226];
      const r = sunA > nightA ? sunR : moonR;
      for (let y = horizon + 2; y < height; y += 4) {
        const f = (y - horizon) / (height - horizon);
        const w = r * (1.2 - f * 0.6) * (0.7 + 0.3 * Math.sin(t * 0.003 + y * 0.4));
        ctx.strokeStyle = rgba(colour, pathA * (1 - f * 0.7));
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const dx = Math.sin(t * 0.0021 + y * 0.25) * 3;
        ctx.moveTo(bodyX - w / 2 + dx, y);
        ctx.lineTo(bodyX + w / 2 + dx, y);
        ctx.stroke();
      }
    }

    // Streaks in the water, lighter and darker, the way a wash dries unevenly.
    const low = tone(phase, "waterLow");
    L.streaks.forEach((st) => {
      ctx.fillStyle = st.light ? rgba(glow, 0.14) : rgba(low.map((c) => c * 0.85), 0.16);
      ctx.fillRect(st.x, st.y, st.w, st.h);
    });

    // Glints of light on the esteros, coming and going.
    L.glints.forEach((g) => {
      const a = 0.15 + 0.45 * Math.max(0, Math.sin(t * 0.0013 + g.phase));
      ctx.strokeStyle = rgba(glow, a);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(g.x, g.y);
      ctx.lineTo(g.x + g.len, g.y);
      ctx.stroke();
    });

    // The far shore, flat and hazy.
    ctx.fillStyle = rgba(tone(phase, "far"), 0.55);
    ctx.fillRect(0, horizon - 2, width, 3);
    ctx.fillStyle = rgba(tone(phase, "far"), 0.25);
    ctx.fillRect(0, horizon - 4, width, 2);

    // Banks of marsh, wider as they come closer, edged darker like a watercolour wash.
    const bank = tone(phase, "bank");
    const edge = tone(phase, "bankEdge");
    const shade = low.map((c) => c * 0.8);
    const light = bank.map((c) => c + (255 - c) * 0.25);
    L.banks.forEach((b) => {
      const outline = (lift, grow) => {
        ctx.beginPath();
        b.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y - lift) : ctx.moveTo(x, y - lift)));
        for (let i = b.pts.length - 1; i >= 0; i--) ctx.lineTo(b.pts[i][0], b.pts[i][1] + b.pts[i][2] * grow - lift);
        ctx.closePath();
      };
      // Its reflection: a darker band of water just below.
      ctx.save();
      ctx.translate(0, b.thick * 0.55);
      outline(0, 0.7);
      ctx.fillStyle = rgba(shade, 0.22);
      ctx.fill();
      ctx.restore();
      // Two washes, the second lighter and a touch higher, then the pigment edge on top.
      outline(0, 1);
      ctx.fillStyle = rgba(bank, 0.9);
      ctx.fill();
      outline(1.5, 0.6);
      ctx.fillStyle = rgba(light, 0.35);
      ctx.fill();
      ctx.beginPath();
      b.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.strokeStyle = rgba(edge, 0.4);
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Samphire: little jointed stems, sage with a few reddish ones, rocking in the breeze.
    const plant = tone(phase, "plant");
    const red = [160, 97, 74].map((c, i) => c + (plant[i] - c) * Math.max(0, phase - 1));
    ctx.lineCap = "round";
    L.clumps.forEach((c) => {
      const sway = 0.07 * Math.sin(t * 0.0016 + c.x * 0.03) + 0.02 * Math.sin(t * 0.004 + c.phase);
      // A soft mat under the stems, as samphire grows.
      ctx.fillStyle = rgba(c.red ? red : plant, 0.28);
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.size * 0.9, c.size * 0.28, 0, 0, 6.283);
      ctx.fill();
      ctx.strokeStyle = rgba(c.red ? red : plant, 0.9);
      ctx.lineWidth = 1.6;
      for (let s = -3; s <= 3; s++) {
        const a = s * 0.3 + sway;
        const len = c.size * (0.9 - Math.abs(s) * 0.12);
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        // Two joints per stem, the samphire's segments.
        const x1 = c.x + Math.sin(a) * len * 0.5;
        const y1 = c.y - Math.cos(a) * len * 0.5;
        ctx.lineTo(x1, y1);
        ctx.lineTo(x1 + Math.sin(a * 1.4) * len * 0.5, y1 - Math.cos(a * 1.4) * len * 0.5);
        ctx.stroke();
      }
    });
  }

  // One marsh canvas: its own layout, ~30 frames a second, at most twice the screen's pixels, and
  // nothing while it is off screen or the tab is hidden. phase() says what time of day it shows.
  function marsh(canvas, phase, seed, onStart) {
    if (still || !canvas || !canvas.getContext || !("IntersectionObserver" in window)) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = 0;
    let height = 0;
    let layout = null;
    let frame = 0;
    let last = 0;
    let visible = false;

    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layout = marshLayout(width, height, seed);
      if (!visible) drawMarsh(ctx, layout, width, height, phase(), performance.now());
    }

    function loop(t) {
      frame = requestAnimationFrame(loop);
      if (t - last < 33) return;
      last = t;
      drawMarsh(ctx, layout, width, height, phase(), t);
    }

    function run(on) {
      if (on === Boolean(frame)) return;
      if (on) frame = requestAnimationFrame(loop);
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }

    resize();
    onStart();
    window.addEventListener("resize", debounce(resize, 150));
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run(visible && !document.hidden);
    }).observe(canvas);
    document.addEventListener("visibilitychange", () => run(visible && !document.hidden));
  }

  // The hero's marsh follows the page's sky: as the guest scrolls the first screen away, the
  // afternoon turns to sunset (in the sky, through --warm, and in the water). The closing's is night.
  function marshes() {
    const hero = document.getElementById("inicio");
    let heroPhase = 0;
    function onScroll() {
      heroPhase = Math.max(0, Math.min(1, window.scrollY / (hero.offsetHeight || 1)));
      hero.style.setProperty("--warm", heroPhase.toFixed(3));
    }
    if (!still) {
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
    marsh(hero.querySelector(".land-canvas"), () => heroPhase, 13062027, () => hero.classList.add("land-live"));
    const night = document.querySelector(".closing-sky");
    marsh(night.querySelector(".night-canvas"), () => 2, 19062027, () => night.classList.add("marsh-live"));
  }

  // ---------- the bus on its way to the finca, once ----------

  function road() {
    const track = document.querySelector(".road-track");
    if (still || !track || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      const bus = track.querySelector(".road-bus");
      track.style.setProperty("--travel", `${track.clientWidth - bus.offsetWidth}px`);
      track.classList.add("go");
      io.disconnect();
    }, { threshold: 0.6 });
    io.observe(track);
  }

  // ---------- a few gypsophila florets drifting down ----------

  // Very sparse: one every 8 to 16 seconds, never while the envelope is closed or the tab hidden.
  // Purely decorative (aria-hidden, pointer-events: none) and never with reduced motion.
  function florets() {
    if (still) return;
    const shape = `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="3"/><circle cx="5.5" cy="7" r="2.4"/><circle cx="14.5" cy="7.5" r="2.4"/><circle cx="7" cy="14.5" r="2.4"/><circle cx="13.5" cy="14" r="2.4"/></svg>`;
    function drop() {
      setTimeout(drop, 8000 + Math.random() * 8000);
      if (document.hidden || root.classList.contains("has-envelope")) return;
      const el = document.createElement("span");
      el.className = "floret";
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = shape;
      el.style.left = `${4 + Math.random() * 92}%`;
      el.style.setProperty("--drift", `${(Math.random() * 2 - 1) * 4}rem`);
      el.style.setProperty("--size", `${0.9 + Math.random() * 0.6}rem`);
      el.style.animationDuration = `${16 + Math.random() * 8}s`;
      el.addEventListener("animationend", () => el.remove());
      document.body.appendChild(el);
    }
    setTimeout(drop, 3000);
  }

  // ---------- travel tabs ----------

  function tabs() {
    const section = document.getElementById("como-llegar");
    const all = Array.from(section.querySelectorAll('[role="tab"]'));

    function select(index) {
      all.forEach((tab, i) => {
        tab.setAttribute("aria-selected", String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
        document.getElementById(`viaje-${i}`).hidden = i !== index;
      });
    }

    section.addEventListener("click", (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (tab) select(Number(tab.dataset.tab));
    });
    section.addEventListener("keydown", (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (!tab || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
      const next = (all.indexOf(tab) + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length;
      select(next);
      all[next].focus();
    });
  }

  // ---------- gift list and RSVP (shared/ui.js) ----------

  // On one page the RSVP and the gift list are both on screen, so a guest found by "¿Ya
  // confirmasteis…?" (or a demo reset) repaints both.
  function guestChanged(form) {
    const slot = document.getElementById("rsvp-slot");
    const fromRsvp = form && slot.contains(form);
    slot.innerHTML = UI.rsvpHtml();
    UI.paintGuestBox();
    if (fromRsvp) {
      const already = slot.querySelector(".already");
      if (already) {
        already.tabIndex = -1;
        already.focus();
      }
    }
  }

  function giftList() {
    UI.bind(main);
    UI.paintGifts();
    UI.paintDiscounts();
    const ledger = document.getElementById("ledger-box");
    if (ledger) ledger.addEventListener("toggle", () => { if (ledger.open) UI.paintLedger(); });
  }

  // ---------- start ----------

  UI.setup({ rsvpHref: "#confirmar", giftsHref: "#regalos", coupleHref: null, photo: [480, 360], busHref: "#lugares", onGuestChange: guestChanged });
  safe(render);
  try {
    envelope();
  } catch (err) {
    root.classList.remove("has-envelope", "ink-pending");
    document.getElementById("page").inert = false;
    document.getElementById("page").removeAttribute("aria-hidden");
    setTimeout(() => { throw err; });
  }
  window.__relato = true; // the failsafe in <head> can stand down
  safe(nav);
  safe(mood);
  safe(timeline);
  safe(marshes);
  safe(road);
  safe(florets);
  safe(tabs);
  safe(giftList);
  // The names sit on their ink, not their box: again once the fonts are in, and on every resize.
  safe(centreNames);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => safe(centreNames));
  window.addEventListener("resize", debounce(() => safe(centreNames), 150));
  // The monogram, once its font is in. A slow font must not leave the seal blank: after three seconds
  // it is set with what there is, and set again if the font arrives later.
  const monoFont = document.fonts ? document.fonts.load(`100px ${MONO.family}`) : Promise.resolve();
  Promise.race([monoFont, new Promise((resolve) => setTimeout(resolve, 3000))]).then(() => safe(setMonograms));
  monoFont.then(() => { if (monoShape) safe(setMonograms); }, () => {});
})();
