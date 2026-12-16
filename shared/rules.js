// Gift-list, RSVP and car-share rules, written once and used in two places: by the web in demo mode, and by
// the Google Apps Script backend, where this same file is pasted as reglas.gs.
// Plain functions only: nothing here may touch window, the DOM or SpreadsheetApp.
var Rules = (function () {
  "use strict";

  var FREE = "libre"; // giftId of a contribution that is not tied to any gift
  var NAME_MAX = 80;
  var MESSAGE_MAX = 280;
  var DIET_MAX = 200;
  var PHONE_MAX = 30;
  var ADDRESS_MAX = 250;
  var OTHERS_MAX = 400;
  var ADVICE_MAX = 600;
  // Bus answers: not needed, one way (church → finca), both ways, or only back at the end of the night.
  var BUS = ["no", "ida", "ida-vuelta", "vuelta"];
  var FREE_MAX = 10000; // euros; anything above is surely a typo
  var CONCEPT_MAX = 70; // short enough for any bank's transfer concept

  function line(text, max) {
    return String(text == null ? "" : text).replace(/\s+/g, " ").trim().slice(0, max);
  }

  function block(text, max) {
    return String(text == null ? "" : text).replace(/\r\n?/g, "\n").trim().slice(0, max);
  }

  // Whole euros only: "50" and 50 pass, "50,5", "abc" and 0 do not.
  function euros(value) {
    var n = Number(String(value == null ? "" : value).trim());
    return isFinite(n) && n >= 1 && Math.floor(n) === n ? n : NaN;
  }

  // For matching a returning guest's name: case, accents and spacing do not count.
  function sameName(name) {
    return line(name, NAME_MAX).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  // items: [{ id, price }]. entries: [{ giftId, kind: "money" | "buy", amount }].
  // What any guest may see per gift: how much has been pledged and whether someone bought it.
  function giftStatus(items, entries) {
    var out = {};
    items.forEach(function (g) {
      out[g.id] = { price: g.price, pledged: 0, bought: false };
    });
    entries.forEach(function (e) {
      var s = out[e.giftId];
      if (!s) return;
      if (e.kind === "buy") s.bought = true;
      else s.pledged += Number(e.amount) || 0;
    });
    Object.keys(out).forEach(function (id) {
      var s = out[id];
      s.left = s.bought ? 0 : Math.max(0, s.price - s.pledged);
      s.full = s.bought || s.left === 0;
    });
    return out;
  }

  // Rules 1 and 2. Each check returns null when the action is allowed, or { reason, ... } when not.
  function checkPledge(status, giftId, amount) {
    var s = status[giftId];
    if (!s) return { reason: "gift" };
    if (s.bought) return { reason: "bought" };
    if (s.left <= 0) return { reason: "full" };
    if (!(amount >= 1)) return { reason: "amount" };
    if (amount > s.left) return { reason: "too-much", left: s.left };
    return null;
  }

  // Buying covers the whole gift, so it is only possible while nobody has pledged money for it.
  function checkBuy(status, giftId) {
    var s = status[giftId];
    if (!s) return { reason: "gift" };
    if (s.bought) return { reason: "bought" };
    if (s.pledged > 0) return { reason: "has-pledges" };
    return null;
  }

  function checkFree(amount) {
    return amount >= 1 && amount <= FREE_MAX ? null : { reason: "amount" };
  }

  // The concept guests copy into their transfer, so the couple can match it to the sheet.
  function concept(giftName, name) {
    return line((giftName ? giftName : "Regalo") + " · " + line(name, NAME_MAX), CONCEPT_MAX);
  }

  // Each gift action, cleaned and checked. Returns { entry } or { reason, ... }.
  function gift(input, status, items) {
    var name = line(input.name, NAME_MAX);
    if (!name) return { reason: "name" };
    var message = block(input.message, MESSAGE_MAX);
    var giftId = line(input.giftId, NAME_MAX);
    var problem;

    if (input.action === "free") {
      var free = euros(input.amount);
      problem = checkFree(free);
      return problem || { entry: { giftId: FREE, kind: "money", name: name, amount: free, message: message } };
    }
    if (input.action === "buy") {
      problem = checkBuy(status, giftId);
      if (problem) return problem;
      var item = items.filter(function (g) { return g.id === giftId; })[0];
      return { entry: { giftId: giftId, kind: "buy", name: name, amount: item.price, message: message } };
    }
    if (input.action === "pledge") {
      var amount = euros(input.amount);
      problem = checkPledge(status, giftId, amount);
      return problem || { entry: { giftId: giftId, kind: "money", name: name, amount: amount, message: message } };
    }
    return { reason: "action" };
  }

  // Loose on purpose: digits and spaces, with an optional + for the country code, 6 to 15 digits.
  function phone(value) {
    var text = line(value, PHONE_MAX);
    if (!text) return "";
    var digits = text.replace(/\D/g, "").length;
    return /^\+?[\d ]+$/.test(text) && digits >= 6 && digits <= 15 ? text : null;
  }

  // One RSVP per guest, cleaned and checked. Returns { rsvp } or { reason, field }.
  // Phone, address and advice are asked of everyone; the rest only of those who are coming.
  function rsvp(input) {
    var name = line(input.name, NAME_MAX);
    if (!name) return { reason: "missing", field: "name" };
    if (input.coming !== "si" && input.coming !== "no") return { reason: "missing", field: "coming" };
    var tel = phone(input.phone);
    if (tel === null) return { reason: "invalid", field: "phone" };
    var out = {
      name: name,
      coming: input.coming,
      diet: "",
      bus: "",
      single: "",
      others: "",
      phone: tel,
      address: block(input.address, ADDRESS_MAX),
      advice: block(input.advice, ADVICE_MAX),
    };
    if (input.coming === "no") return { rsvp: out };

    out.diet = line(input.diet, DIET_MAX);
    out.bus = BUS.indexOf(input.bus) >= 0 ? input.bus : "";
    out.single = input.single === "si" || input.single === "no" ? input.single : "";
    out.others = block(input.others, OTHERS_MAX);
    return { rsvp: out };
  }

  // ---------- the car-share board ----------

  // A post: someone who offers seats in their car, or someone who would like one. Public to the
  // guests, so only what is needed: a short name, where from, which way, how many, a phone to write
  // to (shown only with the guest's consent), a note.
  var RIDE_KINDS = ["ofrece", "busca"];
  var RIDE_LEGS = ["ida", "vuelta", "ida-vuelta"];
  var RIDE_FROM_MAX = 60;
  var RIDE_WHEN_MAX = 80;
  var RIDE_NOTE_MAX = 280;
  var RIDE_SEATS_MAX = 8;

  // Returns { ride } or { reason, field }. An offer may be edited down to 0 seats: it then reads "full".
  function ride(input, editing) {
    var kind = RIDE_KINDS.indexOf(input.kind) >= 0 ? input.kind : "";
    if (!kind) return { reason: "missing", field: "kind" };
    var name = line(input.name, NAME_MAX);
    if (!name) return { reason: "missing", field: "name" };
    var from = line(input.from, RIDE_FROM_MAX);
    if (!from) return { reason: "missing", field: "from" };
    var legs = RIDE_LEGS.indexOf(input.legs) >= 0 ? input.legs : "";
    if (!legs) return { reason: "missing", field: "legs" };
    var seats = Number(String(input.seats == null ? "" : input.seats).trim());
    var least = kind === "ofrece" && editing ? 0 : 1;
    if (!(isFinite(seats) && Math.floor(seats) === seats && seats >= least && seats <= RIDE_SEATS_MAX)) {
      return { reason: "seats", field: "seats" };
    }
    var tel = phone(input.phone);
    if (!tel) return { reason: tel === null ? "phone" : "missing", field: "phone" };
    if (input.consent !== true && input.consent !== "si") return { reason: "consent", field: "consent" };
    return {
      ride: {
        kind: kind,
        name: name,
        from: from,
        legs: legs,
        seats: seats,
        when: line(input.when, RIDE_WHEN_MAX),
        note: block(input.note, RIDE_NOTE_MAX),
        phone: tel,
      },
    };
  }

  // "Desde Sevilla", "sevilla " and "Sevilla capital" are the same place for matching.
  function placeKey(from) {
    return sameName(from).replace(/^desde\s+/, "").replace(/[^a-z0-9ñ ]/g, "").trim();
  }

  function samePlace(a, b) {
    var ka = placeKey(a);
    var kb = placeKey(b);
    if (!ka || !kb) return false;
    return ka === kb || ka.indexOf(kb + " ") === 0 || kb.indexOf(ka + " ") === 0;
  }

  // "Ida y vuelta" meets either way; otherwise the same way.
  function legsMeet(a, b) {
    return a === "ida-vuelta" || b === "ida-vuelta" || a === b;
  }

  // The posts that could solve this one: the other kind, from the same place, the same way, and an
  // offer with at least one seat free.
  function rideMatches(post, all) {
    return all.filter(function (other) {
      if (other.id === post.id || other.kind === post.kind) return false;
      var offer = post.kind === "ofrece" ? post : other;
      return offer.seats > 0 && samePlace(post.from, other.from) && legsMeet(post.legs, other.legs);
    });
  }

  return {
    FREE: FREE,
    NAME_MAX: NAME_MAX,
    MESSAGE_MAX: MESSAGE_MAX,
    BUS: BUS,
    euros: euros,
    sameName: sameName,
    giftStatus: giftStatus,
    checkPledge: checkPledge,
    checkBuy: checkBuy,
    concept: concept,
    gift: gift,
    rsvp: rsvp,
    RIDE_KINDS: RIDE_KINDS,
    RIDE_LEGS: RIDE_LEGS,
    RIDE_SEATS_MAX: RIDE_SEATS_MAX,
    ride: ride,
    samePlace: samePlace,
    rideMatches: rideMatches,
  };
})();
