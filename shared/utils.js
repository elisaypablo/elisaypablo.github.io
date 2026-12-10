// Helpers shared by the three prototypes. Plain script (no modules) so pages also open from file://.
(function () {
  "use strict";

  const LONG_DATE = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const SHORT_DATE = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long" });
  const EUROS = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

  // Parse "2027-06-19" as local midnight; new Date("2027-06-19") would be UTC and can shift the day.
  function parseDay(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function longDate(iso) {
    return LONG_DATE.format(parseDay(iso));
  }

  function shortDate(iso) {
    return SHORT_DATE.format(parseDay(iso));
  }

  function daysUntil(iso, now = new Date()) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((parseDay(iso) - today) / 86400000);
  }

  function euros(amount) {
    return EUROS.format(amount);
  }

  // With an empty phone, wa.me opens WhatsApp's contact picker with the text already filled in.
  function whatsappLink(phone, text) {
    const digits = String(phone || "").replace(/\D/g, "");
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }

  // Unsplash crops and resizes on its side, so each layout asks for the exact size it shows.
  // Any other photo (say, one the couple links from the sheet) is used as it is.
  function photo(src, width, height) {
    if (!/^https:\/\/images\.unsplash\.com\//.test(src)) return src;
    const size = height ? `&w=${width}&h=${height}` : `&w=${width}`;
    return `${src}?auto=format&fit=crop${size}&q=60`;
  }

  const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => ENTITIES[c]);
  }

  // The line under a programme: nothing once every time is known.
  function timesNote(schedule) {
    const missing = schedule.filter((s) => !s.time).length;
    if (!missing) return "";
    return missing === schedule.length ? "Las horas están por confirmar." : "Las demás horas están por confirmar.";
  }

  // A link that opens in a new tab. URL and label come from content.js or the sheet: both escaped.
  function external(url, label, className = "") {
    return `<a${className ? ` class="${className}"` : ""} href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  }

  // The clipboard API needs a secure page; older phones get the old textarea trick.
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text));
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    area.remove();
    return ok;
  }

  window.WeddingUtils = { longDate, shortDate, daysUntil, euros, whatsappLink, photo, esc, external, copy, timesNote };
})();
