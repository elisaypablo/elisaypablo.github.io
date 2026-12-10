// Gift-list and RSVP rules, written once and used in two places: by the web in demo mode, and by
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
  };
})();
