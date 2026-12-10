// Prototype B · Relato: the wedding day told as one long page, from the envelope to the night.
// Look: the couple's moodboard. Countryside, olive and wheat, cotton paper, ink botanicals, candles.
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
  const initials = `${nameA[0]}&${nameB[0]}`;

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

  // An olive wreath, open at the top like the letterpress invitation on the moodboard. Leaves carry
  // their order (--i), so they can grow in one by one after the names are written.
  function wreath() {
    const cx = 160;
    const cy = 136;
    const rx = 128;
    const ry = 118;
    let branches = "";
    let leaves = "";
    let n = 0;
    [1, -1].forEach((side) => {
      const point = (deg) => {
        const a = (deg * Math.PI) / 180;
        return [cx + side * rx * Math.cos(a), cy + ry * Math.sin(a)];
      };
      const pts = [];
      for (let deg = 96; deg <= 258; deg += 4) pts.push(point(deg));
      branches += `<path d="M${pts.map((pt) => pt.map(r1).join(" ")).join("L")}"/>`;
      for (let k = 0, deg = 100; deg <= 252; deg += 8, k++) {
        const [x, y] = point(deg);
        const a = (deg * Math.PI) / 180;
        // Direction of growth: along the ellipse, away from the bottom.
        let along = (Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) * 180) / Math.PI;
        if (side < 0) along = 180 - along;
        const len = 24 - k * 0.6;
        leaves += leaf(x, y, along + (k % 2 ? 40 : -40) * side, len, 4.2, ` style="--i: ${n++}"`);
        if (k === 5 || k === 12) {
          leaves += `<ellipse cx="${r1(x - side * 6)}" cy="${r1(y + 4)}" rx="3.6" ry="4.6" class="fill" style="--i: ${n++}"/>`;
        }
      }
    });
    return `<svg class="wreath" viewBox="0 0 320 270" aria-hidden="true" ${LINE}>
      ${branches}<g class="leaves">${leaves}</g>
      <path d="M150 252c-10-4-18 2-10 7 5 3 10-2 10-7zM170 252c10-4 18 2 10 7-5 3-10-2-10-7zM154 255c-3 6-6 9-10 12M166 255c3 6 6 9 10 12"/>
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
            <h1 class="names" id="nombres" tabindex="-1" aria-label="${esc(nameA)} y ${esc(nameB)}">
              <span class="ink ink-1" aria-hidden="true">${esc(nameA)}</span>
              <span class="ink ink-2 amp" aria-hidden="true">&amp;</span>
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
        ${stillLand()}
        ${OLIVE_TREES.map(([left, bottom, width]) => `<svg class="tree" viewBox="0 0 60 52" style="left: ${left}%; bottom: ${bottom}%; width: ${width}rem">${TREE}</svg>`).join("")}
        <canvas class="land-canvas"></canvas>
      </div>
      <a class="scroll-cue" href="#el-dia">Así será el día ${ART.arrow}</a>`;
  }

  // An olive tree in watercolour: a twisted trunk and a silvery, uneven crown.
  const TREE = `<path d="M29 52c1-6-3-9 0-16 2-4 6-5 4-10M31 36c3-3 8-3 10-7M27 40c-3-2-7-2-9-5" fill="none" stroke="#6E6450" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="19" cy="20" rx="15" ry="10" fill="#8FA48D" fill-opacity=".72"/>
    <ellipse cx="36" cy="15" rx="15" ry="11" fill="#A7BCA6" fill-opacity=".8"/>
    <ellipse cx="29" cy="25" rx="21" ry="8" fill="#7F957D" fill-opacity=".6"/>
    <ellipse cx="46" cy="24" rx="11" ry="8" fill="#9AB09A" fill-opacity=".75"/>
    <path d="M6 22c6-10 20-14 30-10s20 8 18 16" fill="none" stroke="#6F846D" stroke-opacity=".45"/>`;

  // Where the trees stand on the hills: left %, bottom %, width in rem.
  const OLIVE_TREES = [[4, 54, 3.4], [21, 60, 2.4], [63, 58, 2.8], [80, 50, 4], [93, 58, 2.2]];

  // The countryside without animation: hills, a wheat field and still stalks. The canvas draws
  // swaying wheat over it (land() below); with reduced motion or no canvas this is all there is.
  function stillLand() {
    let stalks = "";
    for (let i = 0; i < 70; i++) {
      const x = r1(3 + i * 5.7 + ((i * 37) % 5));
      const h = 26 + ((i * 53) % 22);
      const bend = ((i * 29) % 7) - 3;
      stalks += `<path d="M${x} 162Q${x} ${162 - h / 2} ${r1(x + bend)} ${162 - h}"/><path class="ear" d="M${r1(x + bend)} ${162 - h}l${r1(bend * 0.3)} -9"/>`;
    }
    return `<svg class="land-still" viewBox="0 0 400 160" preserveAspectRatio="none">
      <path fill="#A7BCA6" fill-opacity=".55" d="M0 46C50 30 110 40 170 32S290 22 340 34 400 40 400 40V160H0z"/>
      <path fill="#8FA48D" fill-opacity=".55" d="M0 70C60 56 120 66 190 58S320 50 400 62V160H0z"/>
      <path fill="#E4D4A8" fill-opacity=".9" d="M0 92C80 84 160 96 240 88S360 82 400 90V160H0z"/>
      <path fill="#CFB480" fill-opacity=".9" d="M0 116C90 108 180 120 270 112S370 108 400 114V160H0z"/>
      <path fill="none" stroke="#758675" stroke-opacity=".35" vector-effect="non-scaling-stroke" d="M0 70C60 56 120 66 190 58S320 50 400 62"/>
      <g class="still-wheat" fill="none" stroke="#A88C4E" stroke-opacity=".7" stroke-linecap="round" vector-effect="non-scaling-stroke">${stalks}</g>
    </svg>`;
  }

  function day() {
    const items = [];
    const sunsetAfter = W.schedule.findIndex((s) => s.title === "Cóctel");
    W.schedule.forEach((s, i) => {
      items.push(step(s, i));
      const next = W.schedule[i + 1];
      if (next && next.venue !== s.venue && W.transfer) {
        items.push(`<li class="interlude"><span class="interlude-art" aria-hidden="true">${ART.car}</span><p>${esc(W.transfer)}</p></li>`);
      }
      if (i === sunsetAfter && W.sunset) {
        items.push(`<li class="sunset" id="ocaso">
          <span class="sunset-art" aria-hidden="true">${ART.sunset}</span>
          <p><strong>${esc(W.sunset)}</strong> · se pone el sol</p>
        </li>`);
      }
    });
    return `${chapter("el-dia", capitalise(U.longDate(W.date).split(",")[0]) + ", " + U.shortDate(W.date), "El día", "De la iglesia a la finca, y de la tarde a la noche.", "trigo")}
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
      </div>
      ${U.timesNote(W.schedule) ? `<p class="note center">${esc(U.timesNote(W.schedule))}</p>` : ""}`;
  }

  const STEP_ART = { "Llegada a la iglesia": ART.church, Ceremonia: ART.rings, "Cóctel": ART.cocktail, Cena: ART.table, Fiesta: ART.party };

  function step(s, i) {
    const v = venue(s.venue);
    return `<li class="step">
      <span class="candle-wrap">${candle(CANDLE_HEIGHTS[i % CANDLE_HEIGHTS.length])}</span>
      <div class="step-card">
        <p class="step-time">${s.time ? `${esc(s.time)}${s.note ? ` · ${esc(s.note)}` : ""}` : "Hora por confirmar"}</p>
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
      ${external(v.mapsUrl, "Abrir en el mapa", "btn")}
    </article>`);
    const road = W.transfer ? `<p class="road"><span class="road-art" aria-hidden="true">${ART.car}</span>${esc(W.transfer)}</p>` : "";
    return `${chapter("lugares", "Un mismo día, dos lugares", "Los lugares", "", "olivo")}
      <div class="venues">${cards.join(road)}</div>`;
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
      <div class="rsvp-card" id="rsvp-slot">${UI.rsvpHtml()}</div>`;
  }

  function faq() {
    return `<div class="night-in" aria-hidden="true">${bouquet()}</div>
      ${chapter("preguntas", "Por si acaso", "Preguntas", "Lo que más nos vais a preguntar.")}
      <div class="faq">
        ${W.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}
      </div>`;
  }

  function closing() {
    return `<div class="closing-sky" aria-hidden="true">
        <svg class="closing-moon" viewBox="0 0 40 40"><path d="M24 9.5a11 11 0 1 0 6.5 17 9 9 0 0 1-6.5-17z"/></svg>
        <div class="closing-candles is-lit">${candle(30)}${candle(42)}${candle(34)}</div>
      </div>
      <p class="closing-script">Os esperamos</p>
      <p class="closing-names">${esc(nameA)} &amp; ${esc(nameB)}</p>
      <p>${esc(capitalise(U.longDate(W.date)))}<br>${esc(W.town)} · ${esc(W.region)}</p>
      <p>${external(U.whatsappLink(W.contact.whatsapp, `¡Hola, ${nameA} y ${nameB}! Tengo una duda sobre la boda: `), "¿Dudas? Escribidnos por WhatsApp", "btn btn-night")}</p>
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
    document.querySelector(".bar-mark").textContent = initials;
    document.querySelectorAll(".seal-face").forEach((face) => { face.textContent = initials; });
    document.querySelector(".envelope-names").textContent = `${nameA} & ${nameB}`;
    document.querySelector(".envelope-date").textContent = W.date.split("-").reverse().join(" · ");
    document.querySelector(".envelope-letter").insertAdjacentHTML("beforeend", plant("olivo", "envelope-sprig"));
    document.title = `${nameA} & ${nameB} · Prototipo B`;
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
      names.classList.add("is-writing");
      root.classList.remove("ink-pending");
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

  // ---------- the countryside, in watercolour ----------

  // Wheat swaying in the wind over the still countryside. A gust travels along the field, so
  // neighbouring stalks move together. Same rules as before: about 30 frames a second, at most
  // twice the screen's pixels, and nothing while the hero is off screen or the tab is hidden.
  function land() {
    const hero = document.getElementById("inicio");
    const canvas = hero.querySelector(".land-canvas");
    if (still || !canvas || !canvas.getContext || !("IntersectionObserver" in window)) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let stalks = [];
    let frame = 0;
    let last = 0;
    let visible = false;

    // The same field on every visit: a small seeded generator instead of Math.random().
    function seeded(seed) {
      let n = seed;
      return () => {
        n = (n * 16807) % 2147483647;
        return n / 2147483647;
      };
    }

    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const rand = seeded(19062027);
      stalks = [];
      // A back row, shorter and paler, then the front row.
      [[0.8, 0.16, 0.26, 0.5, 7], [1.02, 0.3, 0.46, 0.85, 5]].forEach(([base, min, max, alpha, gap]) => {
        for (let x = -4; x < width + 8; x += gap) {
          stalks.push({
            x: x + rand() * gap,
            base: height * base + rand() * 6,
            len: height * (min + rand() * (max - min)),
            alpha,
            phase: rand() * 6.28,
          });
        }
      });
      if (!visible) draw(performance.now());
    }

    function draw(t) {
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      stalks.forEach((s) => {
        const sway = 0.09 * Math.sin(t * 0.0011 - s.x * 0.011) + 0.025 * Math.sin(t * 0.0029 + s.phase);
        const tipX = s.x + Math.sin(sway) * s.len;
        const tipY = s.base - Math.cos(sway) * s.len;
        ctx.strokeStyle = `rgba(168, 140, 78, ${s.alpha * 0.8})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(s.x, s.base);
        ctx.quadraticCurveTo(s.x, s.base - s.len * 0.5, tipX, tipY);
        ctx.stroke();
        // The ear: a short, thick stroke continuing the stalk.
        ctx.strokeStyle = `rgba(184, 150, 82, ${s.alpha})`;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX + Math.sin(sway * 1.3) * s.len * 0.2, tipY - Math.cos(sway * 1.3) * s.len * 0.2);
        ctx.stroke();
      });
    }

    function loop(t) {
      frame = requestAnimationFrame(loop);
      if (t - last < 33) return;
      last = t;
      draw(t);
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
    hero.classList.add("land-live");
    window.addEventListener("resize", debounce(resize, 150));
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run(visible && !document.hidden);
    }).observe(canvas);
    document.addEventListener("visibilitychange", () => run(visible && !document.hidden));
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

  UI.setup({ rsvpHref: "#confirmar", giftsHref: "#regalos", coupleHref: null, photo: [480, 360], onGuestChange: guestChanged });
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
  safe(land);
  safe(florets);
  safe(tabs);
  safe(giftList);
})();
