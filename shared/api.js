// Everything that needs a server: the gift list, contributions, RSVPs and the car-share board.
// With WEDDING.backend.url empty it runs in demo mode: same rules (rules.js), but stored in this
// browser only. With the Apps Script URL it talks to the wedding's Google sheet instead.
// Both modes answer the same way, so the pages never need to know which one is running.
(function () {
  "use strict";

  const W = window.WEDDING;
  const ENDPOINT = (W.backend && W.backend.url) || "";
  // The couple's look at their own list while the web is still a demo: opened with ?lista=hoja, the
  // gifts and the hotel discounts come from the sheet. Only those two, and only reading: whatever is
  // tried on the page (contributions, RSVPs) stays in this browser, apart from the demo's own data.
  const PREVIEW = !ENDPOINT && /[?&]lista=hoja(&|$)/.test(location.search) ? (W.backend && W.backend.previewUrl) || "" : "";
  const DEMO_KEY = PREVIEW ? "boda-vista-previa-v1" : "boda-prototipo-v3"; // v3: one RSVP per guest
  const GUEST_KEY = "boda-invitado-v1";
  const RIDES_DEMO_KEY = "boda-coches-demo-v1";
  const MY_RIDES_KEY = "boda-mis-coches-v1"; // { id: secret } of the posts made on this phone
  const TIMEOUT = 20000; // the Apps Script can take a few seconds to wake up

  // ---------- this guest, remembered on their phone ----------

  function guest() {
    try {
      const data = JSON.parse(localStorage.getItem(GUEST_KEY) || "null");
      return data && data.name ? data : null;
    } catch (e) {
      return null;
    }
  }

  function remember(name, result) {
    if (!result.ok) return result;
    try {
      localStorage.setItem(GUEST_KEY, JSON.stringify({ name: result.party || name, iban: result.iban || "", holder: result.holder || "" }));
    } catch (e) {
      // Private mode: the account number shows now but will not be remembered.
    }
    return result;
  }

  // ---------- the car-share posts made on this phone ----------
  // The secret that lets its author change or delete a post. Kept here, so nobody has to copy a code;
  // the link they can send themselves carries it to another phone (claimRide).

  function myRides() {
    try {
      const data = JSON.parse(localStorage.getItem(MY_RIDES_KEY) || "{}");
      return data && typeof data === "object" ? data : {};
    } catch (e) {
      return {};
    }
  }

  function keepRide(id, token) {
    const mine = myRides();
    if (token) mine[id] = token;
    else delete mine[id];
    try {
      localStorage.setItem(MY_RIDES_KEY, JSON.stringify(mine));
    } catch (e) {
      // Private mode: the post can still be changed with the link.
    }
  }

  // ---------- demo mode ----------

  let sheetGifts = null; // the couple's real gifts, once the preview has read them

  function catalog() {
    return (sheetGifts || W.gifts.items).map((g) => ({ id: g.id, name: g.name, price: g.price, blurb: g.blurb, photo: g.photo || "", url: g.url || "" }));
  }

  function loadDemo() {
    try {
      const data = JSON.parse(localStorage.getItem(DEMO_KEY) || "null");
      if (data && Array.isArray(data.entries) && Array.isArray(data.rsvps)) return data;
    } catch (e) {
      // Blocked or corrupt storage: start again from the seed.
    }
    // The invented contributions belong to the invented gifts: the preview starts without them.
    return PREVIEW ? { rsvps: [], entries: [] } : JSON.parse(JSON.stringify(W.demo.seed));
  }

  function saveDemo(data) {
    try {
      localStorage.setItem(DEMO_KEY, JSON.stringify(data));
    } catch (e) {
      // Private mode: changes last until the page is closed.
    }
  }

  // A short pause, so the demo shows the same "sending" state the real backend will.
  function later(value) {
    return new Promise((resolve) => setTimeout(() => resolve(value), 350));
  }

  // The demo board: invented posts, then whatever is added in this browser. Here the secret is kept
  // as it is; the sheet keeps only its fingerprint.
  function loadRides() {
    try {
      const data = JSON.parse(localStorage.getItem(RIDES_DEMO_KEY) || "null");
      if (Array.isArray(data)) return data;
    } catch (e) {
      // Start again from the seed.
    }
    return JSON.parse(JSON.stringify(W.demo.rides || []));
  }

  function saveRides(list) {
    try {
      localStorage.setItem(RIDES_DEMO_KEY, JSON.stringify(list));
    } catch (e) {
      // Private mode: changes last until the page is closed.
    }
  }

  function randomHex(bytes) {
    const a = new Uint8Array(bytes);
    crypto.getRandomValues(a);
    return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  const publicRide = (r) => ({ id: r.id, kind: r.kind, name: r.name, from: r.from, legs: r.legs, seats: r.seats, when: r.when, note: r.note, phone: r.phone, at: r.at });

  function demoRide(action, body) {
    const list = loadRides();
    if (action === "coches") return later({ ok: true, items: list.map(publicRide) });
    if (action === "coche") {
      const checked = Rules.ride(body, false);
      if (!checked.ride) return later(Object.assign({ ok: false }, checked));
      const id = randomHex(5);
      const token = randomHex(16);
      list.push(Object.assign({ id, at: new Date().toISOString(), key: token }, checked.ride));
      saveRides(list);
      return later({ ok: true, id, token });
    }
    const i = list.findIndex((r) => r.id === String(body.id || ""));
    if (i < 0) return later({ ok: false, reason: "not-found" });
    if (!body.token || list[i].key !== body.token) return later({ ok: false, reason: "not-yours" });
    if (action === "coche-borrar") {
      list.splice(i, 1);
      saveRides(list);
      return later({ ok: true });
    }
    const checked = Rules.ride(body, true);
    if (!checked.ride) return later(Object.assign({ ok: false }, checked));
    Object.assign(list[i], checked.ride);
    saveRides(list);
    return later({ ok: true });
  }

  // Mirrors backend/codigo.js action by action.
  function demo(action, body) {
    if (body.website) return later({ ok: true });
    if (/^coche/.test(action)) return demoRide(action, body);
    const data = loadDemo();
    const bank = { iban: W.demo.bank.iban, holder: W.demo.bank.holder };

    if (action === "regalos") {
      const items = catalog();
      return later({ ok: true, items, status: Rules.giftStatus(items, data.entries) });
    }
    // The couple write these in the sheet's "Descuentos" tab; the demo shows invented ones.
    if (action === "descuentos") return later({ ok: true, items: W.demo.discounts.slice() });
    if (action === "lookup") {
      const wanted = Rules.sameName(body.name);
      if (!wanted) return later({ ok: false, reason: "name" });
      const found = data.rsvps.filter((r) => Rules.sameName(r.name) === wanted)[0];
      return later(found ? Object.assign({ ok: true, party: found.name }, bank) : { ok: false, reason: "not-found" });
    }
    if (action === "rsvp") {
      const checked = Rules.rsvp(body);
      if (!checked.rsvp) return later(Object.assign({ ok: false }, checked));
      data.rsvps.push(Object.assign({ at: new Date().toISOString() }, checked.rsvp));
      saveDemo(data);
      return later(Object.assign({ ok: true }, bank));
    }
    const items = catalog();
    const checked = Rules.gift(Object.assign({}, body, { action }), Rules.giftStatus(items, data.entries), items);
    if (!checked.entry) return later(Object.assign({ ok: false }, checked));
    data.entries.push(Object.assign({ at: new Date().toISOString() }, checked.entry));
    saveDemo(data);
    return later({ ok: true });
  }

  // ---------- real backend ----------

  function remote(action, body, url = ENDPOINT) {
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller && setTimeout(() => controller.abort(), TIMEOUT);
    // A plain-text body keeps this a "simple" request: Apps Script cannot answer a CORS preflight.
    const request = action === "regalos" || action === "descuentos" || action === "coches"
      ? fetch(`${url}?action=${action}`, { signal: controller && controller.signal })
      : fetch(url, { method: "POST", body: JSON.stringify(Object.assign({ action }, body)), signal: controller && controller.signal });
    return request
      .then((res) => res.json())
      .catch(() => ({ ok: false, reason: "network" }))
      .finally(() => clearTimeout(timer));
  }

  // The preview reads the two lists the couple write; everything else is the demo.
  function preview(action, body) {
    if (action === "descuentos") return remote(action, body, PREVIEW);
    if (action !== "regalos") return demo(action, body);
    return remote(action, body, PREVIEW).then((data) => {
      if (!data.ok) return data;
      sheetGifts = data.items;
      return demo(action, body);
    });
  }

  const send = ENDPOINT ? remote : PREVIEW ? preview : demo;

  // ---------- what the pages use ----------

  window.Api = {
    mode: ENDPOINT ? "remote" : "demo",
    preview: !!PREVIEW,
    guest,
    giftList: () => send("regalos", {}),
    discounts: () => send("descuentos", {}),
    pledge: (fields) => send("pledge", fields),
    buy: (fields) => send("buy", fields),
    free: (fields) => send("free", fields),
    rsvp: (fields) => send("rsvp", fields).then((r) => remember(Rules.rsvp(fields).rsvp?.name ?? fields.name, r)),
    lookup: (fields) => send("lookup", fields).then((r) => remember(fields.name, r)),

    // The car-share board. Changing or deleting a post sends the secret this phone keeps for it.
    rides: () => send("coches", {}),
    rideCreate: (fields) => send("coche", fields).then((r) => {
      if (r.ok && r.id && r.token) keepRide(r.id, r.token);
      return r;
    }),
    rideEdit: (id, fields) => send("coche-editar", Object.assign({}, fields, { id, token: myRides()[id] || "" })),
    rideDelete: (id) => send("coche-borrar", { id, token: myRides()[id] || "" }).then((r) => {
      if (r.ok) keepRide(id, "");
      return r;
    }),
    isMine: (id) => !!myRides()[id],
    myRideIds: () => Object.keys(myRides()),
    // The link a guest sends themselves: opening it on any phone makes the post theirs there too.
    rideLink: (id) => {
      const token = myRides()[id];
      return token ? `${location.href.split("#")[0]}#coche=${id}.${token}` : "";
    },
    claimRide: (id, token) => keepRide(id, token),

    // Demo only: what the couple would see in the sheet. In the real web they open the sheet.
    ledger: () => Promise.resolve(loadDemo()),
    resetDemo() {
      try {
        localStorage.removeItem(DEMO_KEY);
        localStorage.removeItem(GUEST_KEY);
        localStorage.removeItem(RIDES_DEMO_KEY);
        localStorage.removeItem(MY_RIDES_KEY);
      } catch (e) {
        // Nothing stored.
      }
      return Promise.resolve();
    },
  };
})();
