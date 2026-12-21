// Bamba Business Company — affichage du catalogue.
// Les articles viennent de data/catalogue.json (voir README.md pour les modifier).
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const local = ["localhost", "127.0.0.1", ""].includes(location.hostname);
  let data = { settings: {}, categories: [], products: [] };
  let filter = "Tous";
  let query = "";

  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, "");
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (const c of kids.flat()) {
      if (c == null || c === false) continue;
      e.append(c.nodeType ? c : document.createTextNode(c));
    }
    return e;
  }
  const fmt = (n) => new Intl.NumberFormat("fr-FR").format(n).replace(/[\u202f\u00a0]/g, " ");
  const plug = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0V7zM12 17v5"/></svg>';
  const waNum = () => String(data.settings.whatsapp || "").replace(/\D/g, "");
  const waLink = (p) => waNum() ? "https://wa.me/" + waNum() + "?text=" + encodeURIComponent("Bonjour, je suis intéressé par : " + p.name + " (" + fmt(p.price) + " FCFA)") : null;

  // Les articles marqués "example": true ne s'affichent qu'en local (Live Server), jamais sur le site en ligne.
  const shown = () => data.products.filter((p) => local || !p.example);
  const visible = () => shown()
    .filter((p) => filter === "Tous" || p.cat === filter)
    .filter((p) => { const q = query.trim().toLowerCase(); return !q || (p.name + " " + (p.desc || "") + " " + p.cat).toLowerCase().includes(q); });

  function card(p) {
    const ph = h("div", { class: "ph" });
    if (p.img) ph.append(h("img", { src: p.img, alt: p.name, loading: "lazy" }));
    else ph.innerHTML = plug;
    if (p.example) ph.append(h("span", { class: "tag" }, "Exemple, visible en local seulement"));
    else if (!p.available) ph.append(h("span", { class: "tag out" }, "Rupture de stock"));
    const wa = waLink(p);
    const actions = h("div", { class: "actions" });
    if (wa && p.available) actions.append(h("a", { class: "btn btn-gold btn-sm", href: wa, target: "_blank", rel: "noopener" }, "Commander sur WhatsApp"));
    return h("article", { class: "card" }, ph,
      h("div", { class: "body" },
        h("span", { class: "cat" }, p.cat),
        h("h3", {}, p.name),
        p.desc ? h("p", { class: "desc" }, p.desc) : null,
        h("div", { class: "price" }, fmt(p.price), " ", h("small", {}, "FCFA"))),
      actions.children.length ? actions : null);
  }

  function renderChips() {
    const used = ["Tous", ...data.categories.filter((c) => shown().some((p) => p.cat === c))];
    $("#chips").replaceChildren(...used.map((c) => h("button", {
      class: "chip", type: "button", "aria-pressed": String(c === filter),
      onclick: () => { filter = c; renderChips(); renderList(); }
    }, c)));
  }

  function renderList() {
    const box = $("#list"); box.replaceChildren();
    const items = visible();
    if (!items.length) {
      const none = shown().length === 0;
      box.append(h("div", { class: "empty" },
        h("strong", {}, none ? "Le catalogue arrive bientôt" : "Aucun article trouvé"),
        none ? "Revenez très vite, ou contactez la boutique directement." : "Essayez une autre catégorie ou un autre mot."));
      return;
    }
    const g = h("div", { class: "grid" }); items.forEach((p) => g.append(card(p))); box.append(g);
  }

  function renderContact() {
    const s = data.settings, g = $("#contact-grid");
    const rows = [["Téléphone", s.phone], ["WhatsApp", s.whatsapp], ["Adresse", s.address], ["Horaires", s.hours]].filter((r) => r[1]);
    g.replaceChildren(...(rows.length ? rows : [["Contact", "Coordonnées bientôt disponibles."]]).map(([t, v]) => h("div", {}, h("dt", {}, t), h("dd", {}, v))));
    const hw = $("#hero-wa");
    if (waNum()) { hw.href = "https://wa.me/" + waNum(); hw.hidden = false; }
  }

  async function init() {
    $("#year").textContent = new Date().getFullYear();
    $("#q").addEventListener("input", (e) => { query = e.target.value; renderList(); });
    try {
      const r = await fetch("data/catalogue.json", { cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      data = await r.json();
    } catch (e) {
      $("#list").replaceChildren(h("div", { class: "empty" }, h("strong", {}, "Catalogue indisponible"), "Ouvrez le site avec Live Server (voir README.md) ou depuis GitHub Pages."));
      return;
    }
    renderChips(); renderList(); renderContact();
  }
  init();
})();
