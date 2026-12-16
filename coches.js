// The car-share board, under "Cómo llegar": guests who have seats in their car, and guests who would
// like one, find each other here and arrange it between them on WhatsApp. No bookings: whoever offers
// lowers their free seats when they fill up.
//
// No accounts either. A new post gets a long secret that this phone keeps (api.js), so its author can
// change or delete it from here without copying any code. For another phone, they can send themselves
// a link that carries the secret: one tap to WhatsApp. If both are lost, the couple edit the sheet.
(function () {
  "use strict";

  const W = window.WEDDING;
  const U = window.WeddingUtils;
  const A = window.Api;
  const box = document.getElementById("coches");
  if (!box || !A || !A.rides || !W.rides) return;

  const esc = U.esc;
  const [nameA, nameB] = W.couple.names;
  const LEGS = { ida: "Ida", vuelta: "Vuelta", "ida-vuelta": "Ida y vuelta" };
  const FIELDS = { kind: "qué publicas", name: "tu nombre", from: "desde dónde", legs: "el trayecto", phone: "el teléfono" };

  let rides = [];
  let state = "loading"; // → ready | error
  let filter = "todo"; // todo | ofrece | busca
  let editing = null; // "new", the id of a post being changed, or null
  let deleting = null; // the id of a post waiting for "Sí, borrar"
  let posted = null; // the id just published: shows how to keep the link
  let claimed = null; // the id that arrived by link on this phone

  // ---------- small pieces ----------

  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  // "Desde Sevilla" typed in full should not read "Desde Desde Sevilla".
  const place = (from) => String(from).replace(/^\s*desde\s+/i, "");
  const firstName = (name) => String(name).split(/[\s(]/)[0];
  const isFull = (r) => r.kind === "ofrece" && r.seats === 0;

  function kindLine(r) {
    if (r.kind === "busca") return `Busca sitio para ${r.seats}`;
    return r.seats > 0 ? `Ofrece ${plural(r.seats, "plaza", "plazas")}` : "Completo";
  }

  function choices(name, list, value) {
    return list.map(([v, label]) => `<label class="choice"><input type="radio" name="${name}" value="${esc(v)}"${v === value ? " checked" : ""}> ${esc(label)}</label>`).join("");
  }

  function contactLink(r) {
    const ask = r.kind === "ofrece"
      ? `¿te queda sitio en el coche desde ${place(r.from)}?`
      : `tengo sitio en el coche desde ${place(r.from)}, por si te viene bien.`;
    return U.whatsappLink(r.phone, `¡Hola, ${firstName(r.name)}! Te escribo por el tablón de coches de la boda de ${nameA} y ${nameB}: ${ask}`);
  }

  function selfLink(id) {
    const link = A.rideLink(id);
    return `https://wa.me/?text=${encodeURIComponent(`Mi publicación en el tablón de coches de la boda de ${nameA} y ${nameB}. Para cambiarla o borrarla desde cualquier móvil: ${link}`)}`;
  }

  // ---------- drawing ----------

  function summary() {
    const offers = rides.filter((r) => r.kind === "ofrece").reduce((n, r) => n + r.seats, 0);
    const wanted = rides.filter((r) => r.kind === "busca").reduce((n, r) => n + r.seats, 0);
    return `<p class="rides-count"><span><strong>${offers}</strong> ${offers === 1 ? "plaza libre" : "plazas libres"} en coches</span>
      <span><strong>${wanted}</strong> ${wanted === 1 ? "persona busca" : "personas buscan"} sitio</span></p>`;
  }

  // The twist: a guest's own posts are matched with the ones that could solve them.
  function matchesForMe() {
    const mine = rides.filter((r) => A.isMine(r.id));
    const found = [];
    mine.forEach((r) => Rules.rideMatches(r, rides).forEach((m) => { if (found.indexOf(m) < 0) found.push(m); }));
    if (!found.length) return "";
    return `<div class="rides-match" role="status">
      <p><strong>${found.length === 1 ? "Hay una publicación que encaja" : `Hay ${found.length} publicaciones que encajan`} con la tuya:</strong>
      ${found.map((m) => `<a href="#coche-${esc(m.id)}">${esc(m.name)}, desde ${esc(place(m.from))}</a>`).join(" · ")}</p>
    </div>`;
  }

  function savedNote(id) {
    if (!A.rideLink(id)) return "";
    return `<div class="ride-saved" role="status" tabindex="-1">
      <p><strong>Publicado.</strong> Este móvil lo recuerda: desde aquí podrás cambiarlo o borrarlo cuando quieras.</p>
      <p>Por si cambias de móvil, mándate el enlace a ti mismo (en WhatsApp, tu propio chat sale como «Tú»). Así no tienes que apuntar nada.</p>
      <p class="ride-saved-actions">
        <a class="btn small" href="${esc(selfLink(id))}" target="_blank" rel="noopener">Enviármelo por WhatsApp</a>
        <button type="button" class="link" data-ride="copy" data-id="${esc(id)}">Copiar el enlace</button>
        <span class="ride-copied" aria-live="polite"></span>
      </p>
    </div>`;
  }

  function card(r) {
    if (editing === r.id) return `<li class="ride is-editing" id="coche-${esc(r.id)}">${form(r)}</li>`;
    const mine = A.isMine(r.id);
    const full = isFull(r);
    const fits = full ? [] : Rules.rideMatches(r, rides);
    const route = [`Desde ${esc(place(r.from))}`, esc(LEGS[r.legs] || ""), r.when ? esc(r.when) : ""].filter(Boolean).join(" · ");
    let actions;
    if (deleting === r.id) {
      actions = `<span class="ride-ask">¿Borrar tu publicación?</span>
        <button type="button" class="btn small" data-ride="delete-yes" data-id="${esc(r.id)}">Sí, borrar</button>
        <button type="button" class="link" data-ride="delete-no">No</button>`;
    } else if (mine) {
      actions = `<button type="button" class="btn small btn-quiet" data-ride="edit" data-id="${esc(r.id)}">Cambiar</button>
        <button type="button" class="link" data-ride="delete" data-id="${esc(r.id)}">Borrar</button>`;
    } else if (!full) {
      actions = `<a class="btn small" href="${esc(contactLink(r))}" target="_blank" rel="noopener">Escribirle por WhatsApp</a>`;
    } else {
      actions = "";
    }
    return `<li class="ride ride-${esc(r.kind)}${full ? " is-full" : ""}${mine ? " is-mine" : ""}" id="coche-${esc(r.id)}">
      <p class="ride-kind">${esc(kindLine(r))}</p>
      <h4 class="ride-name">${esc(r.name)}${mine ? ` <span class="ride-tag">Tuya</span>` : ""}</h4>
      <p class="ride-route">${route}</p>
      ${r.note ? `<p class="ride-note">${esc(r.note)}</p>` : ""}
      ${fits.length ? `<p class="ride-fit">Le encaja: ${fits.map((m) => `<a href="#coche-${esc(m.id)}">${esc(m.name)}</a>`).join(", ")}</p>` : ""}
      ${actions ? `<p class="ride-actions">${actions}</p>` : ""}
    </li>`;
  }

  function form(r) {
    const v = r || { kind: "", name: "", from: "", legs: "", seats: "", when: "", note: "", phone: "" };
    const offer = v.kind !== "busca";
    return `<form class="ride-form" data-id="${r ? esc(r.id) : ""}" novalidate>
      <p class="ride-form-title">${r ? "Cambiar tu publicación" : "Publicar en el tablón"}</p>
      <fieldset>
        <legend>¿Qué quieres publicar?</legend>
        ${choices("kind", [["ofrece", "Tengo sitio en mi coche"], ["busca", "Busco sitio en un coche"]], v.kind)}
      </fieldset>
      <label>Tu nombre <span class="hint">Como te conozcan: «Marta G.», «Javi y Lucía».</span>
        <input name="name" maxlength="${Rules.NAME_MAX}" autocomplete="name" value="${esc(v.name)}">
      </label>
      <label>Desde dónde
        <input name="from" maxlength="60" list="coches-sitios" placeholder="Sevilla" value="${esc(v.from)}">
      </label>
      <fieldset>
        <legend>¿Para qué trayecto?</legend>
        ${choices("legs", [["ida", "Ida, a la boda"], ["vuelta", "Vuelta, después"], ["ida-vuelta", "Ida y vuelta"]], v.legs)}
      </fieldset>
      <label><span class="seats-label">${offer ? "Plazas libres" : "¿Cuántos sois?"}</span>
        <input name="seats" type="number" inputmode="numeric" min="${r && offer ? 0 : 1}" max="${Rules.RIDE_SEATS_MAX}" value="${esc(v.seats)}">
        ${r && offer ? `<span class="hint">Si se llena, pon 0: saldrá como «Completo».</span>` : ""}
      </label>
      <label>Cuándo <span class="hint">Opcional. «Saldría sobre las 15:00», «Después de la fiesta».</span>
        <input name="when" maxlength="80" value="${esc(v.when)}">
      </label>
      <label>Una nota <span class="hint">Opcional.</span>
        <textarea name="note" maxlength="280" rows="2">${esc(v.note)}</textarea>
      </label>
      <label>Teléfono para que te escriban
        <input name="phone" type="tel" maxlength="30" autocomplete="tel" inputmode="tel" placeholder="+34 600 000 000" value="${esc(v.phone)}">
      </label>
      <label class="choice consent"><input type="checkbox" name="consent" value="si"${r ? " checked" : ""}>
        Mi teléfono se verá en el tablón, para que me escriban por WhatsApp. Se borra todo después de la boda.</label>
      <input class="trap" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <p class="form-error" role="alert"></p>
      <p class="ride-form-actions">
        <button class="btn" type="submit">${r ? "Guardar cambios" : "Publicar"}</button>
        <button type="button" class="link" data-ride="cancel">Cancelar</button>
      </p>
    </form>`;
  }

  function list() {
    if (state === "loading") return `<p class="note">Cargando el tablón…</p>`;
    if (state === "error") return `<p class="note">No se ha podido cargar el tablón. <button type="button" class="link" data-ride="retry">Probar otra vez</button></p>`;
    const shown = rides
      .filter((r) => filter === "todo" || r.kind === filter)
      // Yours first, then the newest; a full car last, as it can no longer help anyone.
      .sort((a, b) => (A.isMine(b.id) - A.isMine(a.id)) || (isFull(a) - isFull(b)) || String(b.at).localeCompare(String(a.at)));
    const count = (k) => rides.filter((r) => k === "todo" || r.kind === k).length;
    const chip = (k, label) => `<button type="button" class="chip" data-ride="filter" data-filter="${k}" aria-pressed="${filter === k}">${label} <span>${count(k)}</span></button>`;
    return `<div class="rides-filter" role="group" aria-label="Qué ver">
        ${chip("todo", "Todo")}${chip("ofrece", "Ofrecen sitio")}${chip("busca", "Buscan sitio")}
      </div>
      ${shown.length ? `<ul class="rides-list">${shown.map(card).join("")}</ul>`
        : `<p class="note">Aún no hay nada aquí. ¡Sé el primero!</p>`}`;
  }

  function render() {
    const help = U.whatsappLink(W.contact.whatsapp, `¡Hola, ${nameA} y ${nameB}! Quiero cambiar mi publicación del tablón de coches: `);
    box.innerHTML = `<h3 class="rides-title">${esc(W.rides.title)}</h3>
      <p class="rides-intro">${esc(W.rides.intro)}</p>
      ${state === "ready" ? summary() + matchesForMe() : ""}
      ${claimed && A.isMine(claimed) ? `<p class="rides-claimed" role="status">Listo: desde este móvil ya puedes cambiar o borrar tu publicación.</p>` : ""}
      ${posted ? savedNote(posted) : ""}
      ${editing === "new" ? form(null) : `<p class="rides-new"><button type="button" class="btn" data-ride="new">Publicar en el tablón</button></p>`}
      ${list()}
      <datalist id="coches-sitios">${W.rides.places.map((p) => `<option value="${esc(p)}">`).join("")}</datalist>
      <p class="note rides-help">¿Publicaste desde otro móvil y no tienes el enlace? ${U.external(help, `Escribid a ${nameA} y ${nameB}`)} y lo cambian ellos.</p>`;
  }

  function load() {
    return A.rides().then((res) => {
      if (res && res.ok) {
        rides = res.items.map((r) => Object.assign({}, r, { seats: Number(r.seats) || 0 }));
        state = "ready";
      } else {
        state = "error";
      }
      render();
    });
  }

  // ---------- doing ----------

  function errorText(res) {
    if (res.reason === "missing") return `Falta ${FIELDS[res.field] || "un dato"}.`;
    if (res.reason === "seats") return `Las plazas, un número entre ${editing !== "new" ? "0" : "1"} y ${Rules.RIDE_SEATS_MAX}.`;
    if (res.reason === "phone") return "Revisa el teléfono: solo números, con el prefijo si es de fuera.";
    if (res.reason === "consent") return "Para publicar, marca que tu teléfono se verá en el tablón.";
    if (res.reason === "not-yours") return "Este móvil no puede cambiar esa publicación. Abre el enlace que te mandaste, o escribid a los novios.";
    if (res.reason === "not-found") return "Esa publicación ya no está en el tablón.";
    return "No se ha podido enviar. Prueba otra vez en un momento.";
  }

  function focusIn(selector) {
    const el = box.querySelector(selector);
    if (el) el.focus({ preventScroll: true });
    if (el) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  box.addEventListener("change", (e) => {
    // The seats question follows what is being published.
    if (e.target.name !== "kind") return;
    const label = e.target.form.querySelector(".seats-label");
    if (label) label.textContent = e.target.value === "busca" ? "¿Cuántos sois?" : "Plazas libres";
  });

  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ride]");
    if (!b) return;
    const id = b.dataset.id;
    const what = b.dataset.ride;
    if (what === "filter") {
      filter = b.dataset.filter;
      render();
      focusIn(`[data-filter="${filter}"]`);
      return;
    }
    if (what === "new" || what === "edit") {
      editing = what === "new" ? "new" : id;
      deleting = null;
      posted = null;
      render();
      focusIn(".ride-form input");
      return;
    }
    if (what === "cancel" || what === "delete-no") {
      const back = editing && editing !== "new" ? editing : deleting;
      editing = null;
      deleting = null;
      render();
      focusIn(back ? `#coche-${back} [data-ride]` : '[data-ride="new"]');
      return;
    }
    if (what === "delete") {
      deleting = id;
      render();
      focusIn(`#coche-${id} [data-ride="delete-yes"]`);
      return;
    }
    if (what === "delete-yes") {
      b.disabled = true;
      A.rideDelete(id).then((res) => {
        deleting = null;
        if (!res.ok) {
          b.disabled = false;
          window.alert(errorText(res));
          return;
        }
        rides = rides.filter((r) => r.id !== id);
        if (posted === id) posted = null;
        render();
        focusIn('[data-ride="new"]');
      });
      return;
    }
    if (what === "copy") {
      U.copy(A.rideLink(id)).then((ok) => {
        const out = box.querySelector(".ride-copied");
        if (out) out.textContent = ok ? "Enlace copiado." : "No se ha podido copiar.";
      });
      return;
    }
    if (what === "retry") {
      state = "loading";
      render();
      load();
    }
  });

  box.addEventListener("submit", (e) => {
    const f = e.target.closest(".ride-form");
    if (!f) return;
    e.preventDefault();
    const fields = {};
    ["kind", "name", "from", "legs", "seats", "when", "note", "phone", "website"].forEach((n) => {
      const el = f.elements.namedItem(n);
      fields[n] = el ? el.value : "";
    });
    fields.consent = f.elements.namedItem("consent").checked;
    const id = f.dataset.id;
    // Checked here first with the same rules the sheet uses, so most mistakes never travel.
    const checked = Rules.ride(fields, !!id);
    const error = f.querySelector(".form-error");
    if (!checked.ride && !fields.website) {
      error.textContent = errorText(checked);
      const field = f.elements.namedItem(checked.field);
      if (field && field.focus) (field.length ? field[0] : field).focus();
      return;
    }
    const button = f.querySelector('button[type="submit"]');
    button.disabled = true;
    error.textContent = "";
    (id ? A.rideEdit(id, fields) : A.rideCreate(fields)).then((res) => {
      button.disabled = false;
      if (!res.ok) {
        error.textContent = errorText(res);
        return;
      }
      editing = null;
      if (!id && res.id) {
        posted = res.id;
        filter = "todo";
      }
      return load().then(() => focusIn(posted && !id ? ".ride-saved" : `#coche-${id} [data-ride]`));
    });
  });

  // A post's link opened on this phone: keep its secret here, and take the secret out of the address
  // bar at once, so it is not shared by accident with the page's URL.
  const link = /^#coche=([\w-]+)\.([0-9a-f]{16,})$/i.exec(location.hash);
  if (link) {
    A.claimRide(link[1], link[2]);
    claimed = link[1];
    history.replaceState(null, "", `${location.pathname}${location.search}#coches`);
  }

  render();
  // Arriving by link: go to the post once the page has settled (photos and fonts move things about).
  const settled = new Promise((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", resolve, { once: true });
  });
  Promise.all([load(), settled]).then(() => {
    if (!claimed) return;
    const go = () => (document.getElementById(`coche-${claimed}`) || box).scrollIntoView({ block: "center" });
    go();
    setTimeout(go, 400);
  });
})();
