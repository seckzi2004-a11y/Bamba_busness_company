// Page de gestion : prépare catalogue.json et les photos à placer dans le projet.
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  let data = { settings: {}, categories: [], products: [] };
  const photos = new Map(); // chemin -> Blob (nouvelles photos à télécharger)
  let editing = null, pending = null, pendingName = "";

  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (const c of kids.flat()) { if (c != null) e.append(c.nodeType ? c : document.createTextNode(c)); }
    return e;
  }
  const fmt = (n) => new Intl.NumberFormat("fr-FR").format(n).replace(/[\u202f\u00a0]/g, " ");
  const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "article";
  const say = (el, t, err) => { el.textContent = t; el.className = "msg" + (err ? " err" : ""); };

  async function shrink(file) {
    const bmp = await createImageBitmap(file), k = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise((ok, ko) => c.toBlob((b) => b ? ok(b) : ko(new Error("blob")), "image/jpeg", 0.82));
  }

  function renderList() {
    $("#count").textContent = data.products.length;
    const box = $("#list"); box.replaceChildren();
    if (!data.products.length) { box.append(h("p", { class: "msg" }, "Aucun article pour l'instant. Ajoutez le premier avec le formulaire ci-dessus.")); return; }
    data.products.forEach((p) => {
      const src = photos.has(p.img) ? URL.createObjectURL(photos.get(p.img)) : p.img;
      const thumb = src ? h("img", { src, alt: "" }) : h("div", { class: "thumb" });
      box.append(h("div", { class: "item" }, thumb,
        h("div", { class: "meta" }, h("b", {}, p.name + (p.example ? " (exemple)" : "")), h("small", {}, p.cat + " · " + fmt(p.price) + " FCFA" + (p.available ? "" : " · rupture"))),
        h("button", { class: "btn btn-glass btn-sm", type: "button", onclick: () => edit(p) }, "Modifier"),
        h("button", { class: "btn btn-danger btn-sm", type: "button", onclick: (e) => del(e.currentTarget, p) }, "Supprimer")));
    });
  }
  function del(btn, p) {
    btn.textContent = "Confirmer";
    btn.onclick = () => { data.products = data.products.filter((x) => x !== p); photos.delete(p.img); renderList(); };
    setTimeout(() => { if (btn.isConnected) { btn.textContent = "Supprimer"; btn.onclick = (e) => del(e.currentTarget, p); } }, 4000);
  }
  function resetForm() {
    editing = null; pending = null; pendingName = "";
    $("#form").reset(); $("#f-av").checked = true; $("#prev").hidden = true;
    $("#form-title").textContent = "Nouvel article"; $("#save").textContent = "Ajouter à la liste"; $("#cancel").hidden = true;
  }
  function edit(p) {
    editing = p; pending = null;
    $("#f-name").value = p.name; $("#f-cat").value = p.cat; $("#f-price").value = p.price; $("#f-desc").value = p.desc || ""; $("#f-av").checked = !!p.available;
    const src = photos.has(p.img) ? URL.createObjectURL(photos.get(p.img)) : p.img;
    $("#prev").src = src || ""; $("#prev").hidden = !src;
    $("#form-title").textContent = "Modifier l'article"; $("#save").textContent = "Enregistrer"; $("#cancel").hidden = false;
    scrollTo({ top: 0, behavior: "smooth" });
  }

  $("#f-img").addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { pending = await shrink(f); $("#prev").src = URL.createObjectURL(pending); $("#prev").hidden = false; say($("#msg"), ""); }
    catch (_) { say($("#msg"), "Cette image ne peut pas être lue. Choisissez une photo JPG ou PNG.", true); }
  });
  $("#cancel").addEventListener("click", resetForm);
  $("#form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#f-name").value.trim(), price = Math.round(Number($("#f-price").value));
    if (!name) return say($("#msg"), "Indiquez le nom de l'article.", true);
    if ($("#f-price").value === "" || !(price >= 0)) return say($("#msg"), "Indiquez le prix en FCFA.", true);
    const item = { id: editing ? editing.id : "p" + Date.now().toString(36), name, cat: $("#f-cat").value, price, desc: $("#f-desc").value.trim(), img: editing ? editing.img : "", available: $("#f-av").checked };
    if (pending) {
      const path = "images/products/" + slug(name) + "-" + item.id.slice(-4) + ".jpg";
      if (editing && editing.img) photos.delete(editing.img);
      photos.set(path, pending); item.img = path;
    }
    if (editing) Object.assign(editing, item, { example: false }); else data.products.unshift(item);
    say($("#msg"), ""); resetForm(); renderList();
  });

  function save(name, blob) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  $("#export").addEventListener("click", async () => {
    data.settings = { whatsapp: $("#s-wa").value.trim(), phone: $("#s-ph").value.trim(), address: $("#s-ad").value.trim(), hours: $("#s-ho").value.trim(), instagram: $("#s-ig").value.trim(), tiktok: $("#s-tt").value.trim(), snapchat: $("#s-sc").value.trim() };
    save("catalogue.json", new Blob([JSON.stringify(data, null, 2) + "\n"], { type: "application/json" }));
    for (const [path, blob] of photos) { await new Promise((r) => setTimeout(r, 350)); save(path.split("/").pop(), blob); }
    say($("#exp-msg"), "Fichiers téléchargés : catalogue.json" + (photos.size ? " et " + photos.size + " photo" + (photos.size > 1 ? "s" : "") : "") + ". Si le navigateur en bloque, autorisez les téléchargements multiples.");
  });

  (async () => {
    try {
      const r = await fetch("data/catalogue.json", { cache: "no-store" }); if (!r.ok) throw new Error(r.status);
      data = await r.json();
    } catch (_) { say($("#msg"), "Impossible de lire data/catalogue.json. Ouvrez cette page avec Live Server (voir README.md).", true); }
    $("#f-cat").replaceChildren(...data.categories.map((c) => h("option", { value: c }, c)));
    const s = data.settings || {};
    $("#s-wa").value = s.whatsapp || ""; $("#s-ph").value = s.phone || ""; $("#s-ad").value = s.address || ""; $("#s-ho").value = s.hours || ""; $("#s-ig").value = s.instagram || ""; $("#s-tt").value = s.tiktok || ""; $("#s-sc").value = s.snapchat || "";
    renderList();
  })();
})();
