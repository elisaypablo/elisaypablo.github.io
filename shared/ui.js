// The working parts every prototype shares: the gift list, the gift dialog, the RSVP form and the
// "¿Ya confirmasteis desde otro móvil?" lookup. Each prototype puts the HTML where it wants and
// styles it with its own CSS; the ids, class names and data attributes below are the contract that
// the stylesheets and tests/ui*.html rely on. Plain script, like the rest, so it opens from file://.
(function () {
  "use strict";

  const W = window.WEDDING;
  const U = window.WeddingUtils;
  const A = window.Api;
  const { esc, external } = U;

  const [nameA, nameB] = W.couple.names;

  // Overridden by setup(): where links point and what each prototype does when the guest changes.
  let opts = {
    rsvpHref: "#/confirmar",
    giftsHref: "#/regalos",
    coupleHref: "#/novios", // null leaves the demo link out
    photo: [720, 540], // gift photo size asked from Unsplash
    onGuestChange: null, // after a lookup or a demo reset; by default only the guest box is repainted
    busHref: null, // where the bus times are on the page; null leaves the link out (A has none)
  };

  let giftData = null; // last answer from Api.giftList(): { items, status }
  let dialogMode = null; // { action: "pledge" | "buy" | "free", gift }

  const TRY_AGAIN = "No hemos podido enviarlo. Inténtalo de nuevo en un momento o escríbenos por WhatsApp.";

  function setup(options) {
    opts = Object.assign({}, opts, options);
    A.onForget = () => guestChanged(null);
  }

  function pending(text) {
    return text ? esc(text) : `<span class="tbc">por confirmar con ${esc(nameA)} y ${esc(nameB)}.</span>`;
  }

  function giftById(id) {
    return W.gifts.items.find((g) => g.id === id);
  }

  function guestChanged(form) {
    if (opts.onGuestChange) opts.onGuestChange(form);
    else paintGuestBox();
  }

  // ---------- gift list ----------

  // Everything under the gift list's heading: the heading itself belongs to each prototype.
  function giftsHtml() {
    const g = W.gifts;
    return `${A.mode === "demo" ? `<p class="demo-note">Prototipo: todo se guarda solo en este navegador.</p>` : ""}
      <p class="how">${esc(g.howItWorks)}</p>
      <div class="guest-box" id="guest-box"></div>
      <ul class="gift-grid" id="gift-grid" aria-busy="true"><li class="note center">Cargando la lista…</li></ul>
      <p class="note center">Si algún regalo no llega a completarse: ${pending(g.incompleteNote)}</p>
      ${A.mode === "demo" ? `<p class="demo-links">
        ${opts.coupleHref ? `<a href="${esc(opts.coupleHref)}">Ver lo que verían los novios</a>` : ""}
        <button type="button" class="link" data-action="reset">Reiniciar la demo</button>
      </p>` : ""}
      ${giftDialog()}`;
  }

  // Before the RSVP: an invitation to confirm. After it: the account number.
  function paintGuestBox() {
    const box = document.getElementById("guest-box");
    if (!box) return;
    const g = A.guest();
    if (!g) {
      box.innerHTML = `<p>Para ver el número de cuenta, confirmad antes vuestra asistencia, también si no podéis venir.</p>
        <p><a class="btn small" href="${esc(opts.rsvpHref)}">Confirmar asistencia</a></p>
        ${lookupForm()}`;
      return;
    }
    box.innerHTML = `<h2 class="section-title">Número de cuenta</h2>
      ${g.iban
        ? `<p class="iban">${esc(g.iban)}</p>
          ${g.holder ? `<p class="note">Titular: ${esc(g.holder)}</p>` : ""}
          <p><button type="button" class="btn small" data-copy="${esc(g.iban)}">Copiar el número</button></p>`
        : `<p>Os lo pasamos por WhatsApp: ${external(U.whatsappLink(W.contact.whatsapp, `¡Hola, ${nameA} y ${nameB}! ¿Me pasáis el número de cuenta para el regalo?`), "pedírnoslo")}.</p>`}
      <p>${esc(W.gifts.freeText)}</p>
      <p><button type="button" class="link" data-action="free">Avisar de una aportación libre</button></p>`;
  }

  function lookupForm() {
    return `<details class="lookup">
      <summary>¿Ya confirmaste desde otro móvil?</summary>
      <form data-form="lookup" novalidate>
        <label>Tu nombre y apellidos, como los pusiste
          <input name="name" maxlength="80" autocomplete="off">
        </label>
        <p class="form-error" role="alert"></p>
        <button type="submit" class="btn small">Buscar</button>
      </form>
    </details>`;
  }

  function paintGifts() {
    paintGuestBox();
    return A.giftList().then((data) => {
      const grid = document.getElementById("gift-grid");
      if (!grid) return; // the guest left the page while it loaded
      grid.removeAttribute("aria-busy");
      if (!data.ok) {
        grid.innerHTML = `<li class="note center">No hemos podido cargar la lista. Recarga la página en un momento.</li>`;
        return;
      }
      giftData = data;
      grid.innerHTML = data.items.map((g) => giftCard(g, data.status[g.id])).join("") ||
        `<li class="note center">Todavía no hay regalos en la lista.</li>`;
    });
  }

  function giftCard(g, s) {
    const stamp = s.bought ? "Regalado" : s.full ? "Completo" : "";
    const progress = s.bought ? "Ya lo ha comprado alguien. ¡Gracias!"
      : s.full ? "¡Completo! Gracias a todos."
      : s.pledged ? `Llevamos ${U.euros(s.pledged)} de ${U.euros(s.price)}: faltan ${U.euros(s.left)}.`
      : "Todavía nadie ha aportado.";
    const width = s.bought ? 100 : Math.min(100, (s.pledged / s.price) * 100);
    return `<li class="gift${stamp ? " is-taken" : ""}" data-id="${esc(g.id)}">
      <figure data-stamp="${stamp}">${g.photo
        ? `<img src="${esc(U.photo(g.photo, opts.photo[0], opts.photo[1]))}" alt="" loading="lazy">`
        : `<div class="no-photo" aria-hidden="true">${esc(g.name[0])}</div>`}</figure>
      <div class="gift-body">
        <h3>${esc(g.name)}</h3>
        ${g.blurb ? `<p class="blurb">${esc(g.blurb)}</p>` : ""}
        <p class="price">Unos ${U.euros(g.price)}</p>
        <div class="progress" aria-hidden="true"><span style="width: ${width.toFixed(1)}%"></span></div>
        <p class="note">${progress}</p>
        ${g.url ? `<p class="note">${external(g.url, "Ver dónde comprarlo")}</p>` : ""}
        ${stamp ? "" : `<div class="gift-actions">
          <button type="button" class="btn small" data-action="pledge">Aportar</button>
          ${s.pledged ? "" : `<button type="button" class="link" data-action="buy">Lo compro yo</button>`}
        </div>`}
      </div>
    </li>`;
  }

  function giftDialog() {
    return `<dialog id="gift-dialog" aria-labelledby="gift-dialog-title">
      <form id="gift-form" novalidate>
        <h2 id="gift-dialog-title"></h2>
        <p class="dialog-sub"></p>
        <p class="note dialog-extra"></p>
        <label>Tu nombre
          <input name="name" maxlength="80" autocomplete="name">
        </label>
        <label class="amount-field">¿Cuánto quieres aportar? (€)
          <input name="amount" type="number" min="1" step="1" inputmode="numeric">
        </label>
        <label>Un mensaje para los novios <span class="hint">Opcional</span>
          <textarea name="message" rows="3" maxlength="280"></textarea>
        </label>
        <input class="trap" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="form-error" role="alert"></p>
        <p><button type="button" class="btn small" data-action="split" hidden></button></p>
        <div class="dialog-actions">
          <button type="button" class="link" data-action="close">Cancelar</button>
          <button type="submit" class="btn small"></button>
        </div>
      </form>
      <div class="dialog-gate" hidden>
        <h2>Antes, confirmad</h2>
        <p>Para aportar dinero hace falta el número de cuenta, y os lo enseñamos al confirmar asistencia, también si no podéis venir. Es un minuto.</p>
        <a class="btn small" href="${esc(opts.rsvpHref)}">Confirmar asistencia</a>
        ${lookupForm()}
        <button type="button" class="link" data-action="close">Cerrar</button>
      </div>
      <div class="dialog-done" hidden>
        <h2>¡Gracias!</h2>
        <p class="done-text"></p>
        <div class="done-more"></div>
        <a class="btn small done-whatsapp" target="_blank" rel="noopener">Avisar por WhatsApp</a>
        <button type="button" class="link" data-action="close">Cerrar</button>
      </div>
    </dialog>`;
  }

  // <dialog> needs Safari 15.4; older phones get it shown in place, styled by .is-fallback.
  function openDialog(dialog) {
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    dialog.classList.toggle("is-fallback", typeof dialog.showModal !== "function");
  }

  function closeDialog(dialog) {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  const ACTIONS = {
    pledge: { sub: (gift, s) => `Faltan ${U.euros(s.left)}. Di cuánto quieres aportar y te damos el número de cuenta y el concepto para la transferencia.`, submit: "Apuntar aportación" },
    buy: { sub: () => "Lo apuntamos a tu nombre para que nadie más lo compre ni aporte para él.", submit: "Lo compro yo" },
    free: { sub: () => "Dinos cuánto, para poder daros las gracias. No va a ningún regalo en concreto.", submit: "Apuntar" },
  };

  // Money needs the account number, so it waits for the RSVP. Buying a gift does not.
  function openGift(action, gift) {
    const dialog = document.getElementById("gift-dialog");
    const form = dialog.querySelector("#gift-form");
    const gated = action !== "buy" && !A.guest();
    dialogMode = { action, gift };
    form.hidden = gated;
    dialog.querySelector(".dialog-gate").hidden = !gated;
    dialog.querySelector(".dialog-done").hidden = true;

    if (!gated) {
      form.reset();
      dialog.querySelector("#gift-dialog-title").textContent = gift ? gift.name : "Aportación libre";
      dialog.querySelector(".dialog-sub").textContent = ACTIONS[action].sub(gift, gift && giftData.status[gift.id]);
      dialog.querySelector(".dialog-extra").innerHTML = action === "buy" ? `Cómo hacérselo llegar: ${pending(W.gifts.buyNote)}` : "";
      dialog.querySelector(".amount-field").hidden = action === "buy";
      dialog.querySelector('[type="submit"]').textContent = ACTIONS[action].submit;
      dialog.querySelector('[data-action="split"]').hidden = true;
      form.querySelector(".form-error").textContent = "";
      form.elements.namedItem("name").value = A.guest() ? A.guest().name : "";
    }
    if (!dialog.open) openDialog(dialog);
  }

  const GIFT_ERRORS = {
    name: () => "Escribe tu nombre para que los novios sepan de quién es.",
    amount: () => "Indica una cantidad en euros, sin céntimos.",
    "too-much": (r) => `Para completarlo solo faltan ${U.euros(r.left)}.`,
    full: () => "Vaya, este regalo se acaba de completar. Elige otro, que hay más.",
    bought: () => "Vaya, alguien acaba de comprarlo. Elige otro, que hay más.",
    "has-pledges": () => "Ya hay gente aportando para este regalo, así que solo se puede aportar dinero.",
    gift: () => "Este regalo ya no está en la lista.",
  };

  function giftFields(form) {
    const data = new FormData(form);
    return {
      giftId: dialogMode.gift ? dialogMode.gift.id : "",
      name: String(data.get("name") || "").trim(),
      amount: data.get("amount"),
      message: data.get("message"),
      website: data.get("website"),
    };
  }

  function submitGift(form) {
    const { action, gift } = dialogMode;
    const fields = giftFields(form);
    const error = form.querySelector(".form-error");
    error.textContent = "";
    form.querySelector('[data-action="split"]').hidden = true;
    if (!fields.name) {
      error.textContent = GIFT_ERRORS.name();
      return;
    }
    // Rule 2 is checked here too, so the guest is offered the split without waiting for the server.
    const amount = Rules.euros(fields.amount);
    if (action === "pledge" && amount > giftData.status[gift.id].left) {
      offerSplit(form, amount, giftData.status[gift.id].left);
      return;
    }
    busy(form, true);
    A[action](fields).then((result) => {
      busy(form, false);
      if (!result.ok) return giftFailed(form, result, amount);
      giftDone(action, gift, fields.name, amount);
      paintGifts();
    });
  }

  function offerSplit(form, amount, left) {
    const split = form.querySelector('[data-action="split"]');
    form.querySelector(".form-error").textContent = GIFT_ERRORS["too-much"]({ left });
    split.textContent = `Poner ${U.euros(left)} al regalo y ${U.euros(amount - left)} como aportación libre`;
    split.dataset.left = left;
    split.dataset.rest = amount - left;
    split.hidden = false;
  }

  // Rule 2's way out: the gift gets what it still needs and the rest goes in as a free contribution.
  function submitSplit(form, button) {
    const fields = giftFields(form);
    const left = Number(button.dataset.left);
    const rest = Number(button.dataset.rest);
    button.hidden = true;
    busy(form, true);
    A.pledge(Object.assign({}, fields, { amount: left })).then((result) => {
      if (!result.ok) {
        busy(form, false);
        return giftFailed(form, result, left + rest);
      }
      return A.free(Object.assign({}, fields, { giftId: "", amount: rest })).then((freeResult) => {
        busy(form, false);
        giftDone("pledge", dialogMode.gift, fields.name, freeResult.ok ? left + rest : left);
        paintGifts();
      });
    });
  }

  function giftFailed(form, result, amount) {
    if (result.reason === "too-much") return offerSplit(form, amount, result.left);
    const message = GIFT_ERRORS[result.reason];
    form.querySelector(".form-error").textContent = message ? message(result) : TRY_AGAIN;
    if (["full", "bought", "has-pledges", "gift"].includes(result.reason)) paintGifts();
  }

  function giftDone(action, gift, name, amount) {
    const dialog = document.getElementById("gift-dialog");
    const what = gift ? `«${gift.name}»` : "vuestra aportación libre";
    const more = dialog.querySelector(".done-more");
    dialog.querySelector(".done-text").textContent = action === "buy"
      ? `Hemos apuntado ${what} a tu nombre.`
      : `Hemos apuntado ${U.euros(amount)} para ${what}. Para que llegue, haz esta transferencia:`;
    more.innerHTML = action === "buy"
      ? `<p class="note">Cómo hacérselo llegar: ${pending(W.gifts.buyNote)}</p>`
      : transferBox(amount, Rules.concept(gift && gift.name, name));
    dialog.querySelector(".done-whatsapp").href = U.whatsappLink(
      W.contact.whatsapp,
      action === "buy"
        ? `¡Hola, ${nameA} y ${nameB}! Soy ${name}: os regalo ${what} 🎁`
        : `¡Hola, ${nameA} y ${nameB}! Soy ${name}: os he hecho una transferencia de ${U.euros(amount)} para ${what} 🎁`,
    );
    dialog.querySelector("#gift-form").hidden = true;
    dialog.querySelector(".dialog-done").hidden = false;
    dialog.querySelector(".done-whatsapp").focus();
  }

  function transferBox(amount, concept) {
    const g = A.guest() || {};
    if (!g.iban) {
      return `<p>El número de cuenta os lo pasamos por WhatsApp. Usad este concepto: «${esc(concept)}».</p>`;
    }
    return `<dl class="transfer">
      <div><dt>Importe</dt><dd>${U.euros(amount)}</dd></div>
      <div><dt>Cuenta</dt><dd><span class="iban">${esc(g.iban)}</span>
        <button type="button" class="link" data-copy="${esc(g.iban)}">Copiar</button></dd></div>
      ${g.holder ? `<div><dt>Titular</dt><dd>${esc(g.holder)}</dd></div>` : ""}
      <div><dt>Concepto</dt><dd>${esc(concept)}
        <button type="button" class="link" data-copy="${esc(concept)}">Copiar</button></dd></div>
    </dl>`;
  }

  function busy(form, on) {
    const button = form.querySelector('[type="submit"]');
    if (on) button.dataset.label = button.textContent;
    button.disabled = on;
    button.textContent = on ? "Enviando…" : button.dataset.label;
  }

  // ---------- couple view (demo only: in the real web this is their Google sheet) ----------

  // Fills #ledger-gifts and #ledger-rsvp, wherever the prototype put them.
  function paintLedger() {
    if (A.mode !== "demo") return;
    const when = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    return A.ledger().then((data) => {
      const gifts = document.getElementById("ledger-gifts");
      const rsvps = document.getElementById("ledger-rsvp");
      if (!gifts || !rsvps) return;
      const entries = data.entries.slice().sort((a, b) => b.at.localeCompare(a.at));
      gifts.innerHTML = entries.length
        ? entries.map((e) => `<li>
            <p><strong>${esc(e.giftId === Rules.FREE ? "Aportación libre" : giftById(e.giftId)?.name ?? e.giftId)}</strong>
              · ${U.euros(e.amount)} · ${e.kind === "buy" ? "lo compra" : "transferencia"}</p>
            <p>${esc(e.name)} <span class="note">· ${esc(when.format(new Date(e.at)))}</span></p>
            ${e.message ? `<p class="blurb">«${esc(e.message)}»</p>` : ""}
          </li>`).join("")
        : `<li class="note">Todavía no hay aportaciones.</li>`;
      const list = data.rsvps.slice().sort((a, b) => b.at.localeCompare(a.at));
      rsvps.innerHTML = list.length
        ? list.map((r) => `<li>
            <p><strong>${esc(r.name)}</strong> · ${r.coming === "si" ? "viene" : "no podrá ir"}</p>
            ${ledgerDetails(r) ? `<p class="note">${ledgerDetails(r)}</p>` : ""}
            ${r.others ? `<p>También confirma por: ${esc(r.others)}</p>` : ""}
            ${r.advice ? `<p class="blurb">Consejo: «${esc(r.advice)}»</p>` : ""}
          </li>`).join("")
        : `<li class="note">Todavía no hay confirmaciones.</li>`;
    });
  }

  function ledgerDetails(r) {
    return [
      r.diet && `alergias: ${esc(r.diet)}`,
      r.bus && `autobús: ${BUS_LEDGER[r.bus]}`,
      r.single && `soltero/a: ${r.single === "si" ? "sí" : "no"}`,
      r.phone && `tel. ${esc(r.phone)}`,
      r.address && esc(r.address),
    ].filter(Boolean).join(" · ");
  }

  // ---------- hotel discounts (the sheet's "Descuentos" tab, through Api.discounts()) ----------

  const NO_DISCOUNTS = `<p class="tbc">Aquí pondremos los descuentos que nos han dado los hoteles.</p>`;

  // A panel for the top of "Dónde dormir". It says the discounts are coming until paintDiscounts()
  // has them, and keeps saying so if there are none yet or the sheet cannot be reached.
  function discountsHtml() {
    return `<section class="discounts" aria-label="Descuentos en hoteles">
      <h3 class="discounts-title">Descuentos para invitados</h3>
      <div class="discounts-body">${NO_DISCOUNTS}</div>
    </section>`;
  }

  function paintDiscounts() {
    return A.discounts().then((data) => {
      const bodies = document.querySelectorAll(".discounts-body");
      const items = data.ok && Array.isArray(data.items) ? data.items : [];
      if (!items.length) return; // nothing yet, or no answer: the friendly placeholder stays
      const intro = W.stay.discounts && W.stay.discounts.intro;
      const html = `${intro ? `<p>${esc(intro)}</p>` : ""}
        <ul class="discount-list">${items.map((h) => `<li>
          <p class="discount-name"><strong>${esc(h.name)}</strong>${h.discount ? ` · ${esc(h.discount)}` : ""}</p>
          ${h.code ? `<p>Código: <span class="discount-code">${esc(h.code)}</span>
            <button type="button" class="link" data-copy="${esc(h.code)}">Copiar</button></p>` : ""}
          ${h.howToBook ? `<p>${esc(h.howToBook)}</p>` : ""}
          ${h.deadline ? `<p class="note">${/^\d{4}-\d{2}-\d{2}$/.test(h.deadline) ? `Hasta el ${esc(U.shortDate(h.deadline))}` : `Hasta: ${esc(h.deadline)}`}</p>` : ""}
          ${h.url ? `<p>${external(h.url, "Reservar")}</p>` : ""}
        </li>`).join("")}</ul>`;
      bodies.forEach((body) => { body.innerHTML = html; });
    });
  }

  // ---------- RSVP ----------

  const BUS_CHOICES = [
    ["no", "No lo necesito"],
    ["ida", "Solo ida"],
    ["ida-vuelta", "Ida y vuelta"],
    ["vuelta", "Solo vuelta"],
  ];

  // How the couple read each answer in the demo ledger (the sheet uses the same words).
  const BUS_LEDGER = { no: "no lo necesita", ida: "solo ida", "ida-vuelta": "ida y vuelta", vuelta: "solo vuelta" };

  function choices(name, list) {
    return list.map(([value, label]) => `<label class="choice"><input type="radio" name="${name}" value="${esc(value)}"> ${esc(label)}</label>`).join("");
  }

  // Everything under the RSVP heading. One form per guest: each person confirms for themselves,
  // and for children or anyone without a phone in "¿Confirmas también por alguien más?".
  function rsvpHtml() {
    const r = W.rsvp;
    const g = A.guest();
    return `${g ? `<div class="already">
        <p>Ya tenemos la confirmación de «${esc(g.name)}». Si cambia algo, escríbenos por WhatsApp.</p>
        <p><a href="${esc(opts.giftsHref)}">Ir a la lista de bodas</a> · <button type="button" class="link" data-action="another">Confirmar otra persona</button></p>
      </div>` : ""}
      <form class="rsvp" id="rsvp-form" novalidate${g ? " hidden" : ""}>
        <p class="rsvp-intro">Una confirmación por persona: si venís varios, que cada uno rellene la suya.</p>
        <label>Nombre y apellidos
          <input name="name" maxlength="80" autocomplete="name">
        </label>
        <fieldset>
          <legend>¿Vendrás?</legend>
          ${choices("coming", [["si", "Sí, allí estaré"], ["no", "No podré ir"]])}
        </fieldset>
        <div class="if-coming" hidden>
          <label>Alergias o intolerancias <span class="hint">Opcional</span>
            <input name="diet" maxlength="200" placeholder="Ninguna, sin gluten…">
          </label>
          ${r.askBus ? `<fieldset>
            <legend>${esc(r.busQuestion)}</legend>
            ${opts.busHref ? `<p class="hint bus-hint"><a href="${esc(opts.busHref)}">Ver los horarios del autobús</a></p>` : ""}
            ${choices("bus", BUS_CHOICES)}
          </fieldset>` : ""}
          <fieldset>
            <legend>¿Vienes soltero o soltera? <span class="hint">Opcional</span></legend>
            ${choices("single", [["si", "Sí"], ["no", "No"]])}
          </fieldset>
          <label>¿Confirmas también por alguien más? <span class="hint">Opcional. Niños o alguien sin móvil: su nombre y, si tiene, sus alergias.</span>
            <textarea name="others" rows="2" maxlength="400"></textarea>
          </label>
        </div>
        <label>Teléfono <span class="hint">Opcional, pero nos vendría muy bien tenerlo, por si hay que avisarte de algo.</span>
          <input name="phone" type="tel" maxlength="30" autocomplete="tel" inputmode="tel" placeholder="+34 600 000 000">
        </label>
        <label>Dirección postal <span class="hint">Opcional, pero nos gustaría tenerla.</span>
          <textarea name="address" rows="2" maxlength="250" autocomplete="street-address"></textarea>
        </label>
        <div class="advice">
          <p class="advice-to" aria-hidden="true">Para ${esc(nameA)} y ${esc(nameB)}</p>
          <label>Un consejo para los futuros esposos
            <span class="hint">Opcional. Lo que a ti te ha servido, o lo que te habría gustado saber. Lo guardaremos con cariño.</span>
            <textarea name="advice" rows="4" maxlength="600"></textarea>
          </label>
        </div>
        <input class="trap" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="form-error" role="alert"></p>
        <button class="btn" type="submit">Enviar confirmación</button>
      </form>
      ${g ? "" : `<div class="rsvp">${lookupForm()}</div>`}
      <div class="rsvp-done" id="rsvp-done" hidden>
        <h2 tabindex="-1"></h2>
        <p class="done-text"></p>
        <p>Ya puedes ver el número de cuenta en la <a href="${esc(opts.giftsHref)}">lista de bodas</a>.</p>
        ${A.mode === "demo" ? `<p class="note">Prototipo: se ha guardado solo en este navegador. En la web real, ${esc(nameA)} y ${esc(nameB)} lo verían en su hoja al momento.</p>` : ""}
        <p><button type="button" class="link" data-action="another">Confirmar otra persona</button></p>
      </div>`;
  }

  const RSVP_ERRORS = {
    name: "Escribe tu nombre y apellidos.",
    coming: "Cuéntanos si podrás venir.",
    phone: "Revisa el teléfono: solo números y espacios, con el + del prefijo si hace falta.",
  };

  function submitRsvp(form) {
    const fields = Object.fromEntries(new FormData(form));
    const error = form.querySelector(".form-error");
    const checked = Rules.rsvp(fields);
    error.textContent = checked.rsvp ? "" : RSVP_ERRORS[checked.field];
    if (!checked.rsvp) return;

    busy(form, true);
    A.rsvp(fields).then((result) => {
      busy(form, false);
      if (!result.ok) {
        error.textContent = RSVP_ERRORS[result.field] || TRY_AGAIN;
        return;
      }
      const first = checked.rsvp.name.split(" ")[0];
      const done = document.getElementById("rsvp-done");
      const title = done.querySelector("h2");
      title.textContent = fields.coming === "si" ? `¡Qué alegría, ${first}!` : `Te echaremos de menos, ${first}`;
      done.querySelector(".done-text").textContent = fields.coming === "si"
        ? `Ya contamos contigo${checked.rsvp.others ? " y con quienes vienen contigo" : ""}. Si cambia algo, escríbenos.`
        : "Gracias por avisar con tiempo.";
      form.hidden = true;
      done.hidden = false;
      title.focus();
      paintGuestBox(); // a one-page prototype shows the account number right away
    });
  }

  // A guest who confirmed on another phone: the backend finds the RSVP and returns the account number.
  function submitLookup(form) {
    const name = String(new FormData(form).get("name") || "").trim();
    const error = form.querySelector(".form-error");
    error.textContent = name ? "" : RSVP_ERRORS.name;
    if (!name) return;

    busy(form, true);
    A.lookup({ name }).then((result) => {
      busy(form, false);
      if (!result.ok) {
        error.textContent = result.reason === "not-found"
          ? "No encontramos esa confirmación. Prueba con el nombre y los apellidos tal como los pusiste, o confirma de nuevo."
          : TRY_AGAIN;
        return;
      }
      const dialog = document.getElementById("gift-dialog");
      if (dialog && dialog.hasAttribute("open") && dialogMode) openGift(dialogMode.action, dialogMode.gift);
      guestChanged(form);
    });
  }

  // ---------- events ----------

  // One set of listeners on the element that holds the gift list and the RSVP (the page's <main>).
  function bind(root) {
    root.addEventListener("click", (e) => {
      // A link inside the dialog that stays on this page (say, "Confirmar asistencia") closes it.
      const inPage = e.target.closest('dialog a[href^="#"]');
      if (inPage) closeDialog(inPage.closest("dialog"));

      const el = e.target.closest("[data-action], [data-copy]");
      if (!el) return;
      if (el.hasAttribute("data-copy")) return copyFrom(el);
      const action = el.dataset.action;
      if (action === "pledge" || action === "buy") {
        const id = el.closest(".gift").dataset.id;
        openGift(action, giftData.items.find((g) => g.id === id));
      }
      if (action === "free") openGift("free", null);
      if (action === "split") submitSplit(el.closest("form"), el);
      if (action === "close") closeDialog(el.closest("dialog"));
      if (action === "reset") A.resetDemo().then(() => { paintGifts(); guestChanged(null); });
      // Someone else on the same phone (say, the other half of a couple): a fresh, empty form.
      if (action === "another") {
        const form = document.getElementById("rsvp-form");
        form.reset();
        form.querySelector(".if-coming").hidden = true;
        form.querySelector(".form-error").textContent = "";
        form.hidden = false;
        document.getElementById("rsvp-done").hidden = true;
        el.closest(".already")?.setAttribute("hidden", "");
        form.elements.namedItem("name").focus();
      }
    });

    root.addEventListener("submit", (e) => {
      e.preventDefault();
      if (e.target.id === "gift-form") submitGift(e.target);
      if (e.target.id === "rsvp-form") submitRsvp(e.target);
      if (e.target.dataset.form === "lookup") submitLookup(e.target);
    });

    root.addEventListener("change", (e) => {
      if (e.target.name === "coming") {
        e.target.form.querySelector(".if-coming").hidden = e.target.value !== "si";
      }
    });
  }

  function copyFrom(button) {
    const label = button.textContent;
    U.copy(button.getAttribute("data-copy")).then((ok) => {
      button.textContent = ok ? "Copiado" : "No se ha podido copiar";
      setTimeout(() => { button.textContent = label; }, 1600);
    });
  }

  window.WeddingUI = {
    setup,
    bind,
    giftsHtml,
    rsvpHtml,
    discountsHtml,
    paintDiscounts,
    paintGifts,
    paintGuestBox,
    paintLedger,
    openDialog,
    closeDialog,
  };
})();
