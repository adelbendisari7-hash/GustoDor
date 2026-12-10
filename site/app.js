const $ = s => document.querySelector(s);
const C = window.CONFIG;
const da = n => n.toLocaleString("fr-FR") + "\u00a0DA";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- Carte ---------- */
const TAILLES = {pizza: 'width="239" height="157"', pizza2: 'width="199" height="167"', sandwich: 'width="169" height="162"', tacos: 'width="180" height="212"', burger: 'width="168" height="190"', gratin: 'width="232" height="202"', bouteille: 'width="124" height="230"'};
$("#onglets").innerHTML = MENU.map(c => `<li><a href="#${c.id}">${c.onglet}</a></li>`).join("");

$("#carte").innerHTML = MENU.map((c, i) => `
  <section class="bloc" id="${c.id}">
    <img class="dessin" src="assets/${c.dessin}.png" alt="" ${TAILLES[c.dessin]} loading="lazy">
    <h2>${c.titre}</h2>
    ${c.sous ? `<p class="sous">${c.sous}</p>` : ""}
    <ul class="plats">${c.plats.map((x, j) => `
      <li>
        <div class="ligne">
          <h3>${x.nom}</h3><span class="points"></span><span class="prix">${da(x.prix)}</span>
          <button type="button" class="plus" data-c="${i}" data-p="${j}" aria-label="Ajouter ${x.nom} au panier">+</button>
        </div>
        ${x.desc ? `<p>${x.desc}</p>` : ""}
      </li>`).join("")}
    </ul>
    ${c.note ? `<p class="note">${c.note}</p>` : ""}
  </section>`).join("");

$("#supplements").innerHTML = `
  <h2>Suppléments</h2>
  <p class="sous">À choisir au moment d’ajouter votre plat</p>
  <ul class="plats">${SUPPLEMENTS.map(s => `
    <li><div class="ligne"><h3>${s.nom}</h3><span class="points"></span><span class="prix">${da(s.prix)}</span></div></li>`).join("")}
  </ul>`;

/* ---------- Panier ---------- */
const CLE = "gustodoro-panier";
let panier = [];
try { panier = JSON.parse(localStorage.getItem(CLE)) || []; } catch {}

const totalPanier = () => panier.reduce((t, l) => t + l.unitaire * l.qte, 0);

function ajouter(ligne) {
  const meme = panier.find(l => l.nom === ligne.nom && l.details === ligne.details);
  if (meme) meme.qte += ligne.qte; else panier.push(ligne);
  dessinerPanier();
  toast(`${ligne.nom} ajouté au panier`);
}

function dessinerPanier() {
  try { localStorage.setItem(CLE, JSON.stringify(panier)); } catch {}
  $("#lignes").innerHTML = panier.map((l, i) => `
    <li>
      <div><b>${esc(l.nom)}</b>${l.details ? `<small>${esc(l.details)}</small>` : ""}<span class="prix">${da(l.unitaire * l.qte)}</span></div>
      <div class="qte">
        <button type="button" data-i="${i}" data-d="-1" aria-label="Retirer un ${esc(l.nom)}">−</button>
        <span>${l.qte}</span>
        <button type="button" data-i="${i}" data-d="1" aria-label="Ajouter un ${esc(l.nom)}">+</button>
      </div>
    </li>`).join("");
  const vide = !panier.length;
  $("#panier-vide").hidden = !vide;
  $("#commande").hidden = vide;
  $("#total").textContent = da(totalPanier());
  $("#total-barre").textContent = vide ? "vide" : da(totalPanier());
}

$("#lignes").addEventListener("click", e => {
  const b = e.target.closest("button[data-i]");
  if (!b) return;
  const { i, d } = b.dataset;
  panier[i].qte += Number(d);
  if (panier[i].qte < 1) panier.splice(i, 1);
  dessinerPanier();
  // garde le focus clavier après la reconstruction de la liste
  ($(`#lignes button[data-i="${i}"][data-d="${d}"]`) || $("#panier [data-fermer]")).focus();
});

/* ---------- Fiche d'un plat ---------- */
const fiche = $("#fiche"), ficheForm = $("#fiche-form");
let courant;

$("#carte").addEventListener("click", e => {
  const b = e.target.closest(".plus");
  if (!b) return;
  const cat = MENU[b.dataset.c], plat = cat.plats[b.dataset.p];
  if (cat.direct) return ajouter({ nom: plat.nom, details: "", unitaire: plat.prix, qte: 1 });

  const nomComplet = cat.id.startsWith("pizza") ? `Pizza ${plat.nom}`
    : cat.id === "tacos" ? `Tacos ${plat.nom}`
    : cat.id === "panuzzo" ? `Panuzzo ${plat.nom}` : plat.nom;
  courant = { cat, plat, nom: nomComplet, qte: 1 };
  const supps = SUPPLEMENTS.filter(s => !s.seulement || s.seulement === cat.id);

  ficheForm.innerHTML = `
    <div class="tete">
      <h2 id="fiche-nom">${nomComplet}</h2>
      <button type="button" class="fermer" data-fermer aria-label="Fermer">×</button>
    </div>
    ${plat.desc ? `<p class="desc">${plat.desc}</p>` : ""}
    ${plat.question ? `<label class="champ">${plat.question} <input name="choix" required autocomplete="off" placeholder="${plat.question.includes("sauce") ? "Ex. algérienne…" : "Ex. poulet…"}"></label>` : ""}
    ${cat.formule ? `<label class="case formule"><input type="checkbox" name="formule"> ${FORMULE.nom} <span>+${da(FORMULE.prix)}</span></label>` : ""}
    <fieldset class="supps"><legend>Suppléments</legend>
      ${supps.map(s => `<label class="case"><input type="checkbox" name="supp" value="${s.nom}" data-prix="${s.prix}"> ${s.nom} <span>+${da(s.prix)}</span></label>`).join("")}
    </fieldset>
    <div class="pied">
      <div class="qte">
        <button type="button" data-q="-1" aria-label="Moins">−</button>
        <span id="fiche-qte">1</span>
        <button type="button" data-q="1" aria-label="Plus">+</button>
      </div>
      <button class="btn plein" id="fiche-ok"></button>
    </div>`;
  prixFiche();
  fiche.showModal();
  fiche.scrollTop = 0;
});

function prixUnitaire() {
  let u = courant.plat.prix;
  ficheForm.querySelectorAll('[name="supp"]:checked').forEach(c => u += Number(c.dataset.prix));
  if (ficheForm.querySelector('[name="formule"]:checked')) u += FORMULE.prix;
  return u;
}
function prixFiche() {
  $("#fiche-ok").textContent = `Ajouter ${da(prixUnitaire() * courant.qte)}`;
}

ficheForm.addEventListener("change", prixFiche);
ficheForm.addEventListener("click", e => {
  const b = e.target.closest("button[data-q]");
  if (!b) return;
  courant.qte = Math.max(1, courant.qte + Number(b.dataset.q));
  $("#fiche-qte").textContent = courant.qte;
  prixFiche();
});
ficheForm.addEventListener("submit", () => {
  const f = new FormData(ficheForm);
  const details = [
    f.get("choix") && `${courant.plat.question.includes("sauce") ? "Sauce" : "Viande"} : ${f.get("choix").trim()}`,
    f.get("formule") && FORMULE.nom,
    f.getAll("supp").length && `Suppléments : ${f.getAll("supp").join(", ")}`
  ].filter(Boolean).join(" / ");
  ajouter({ nom: courant.nom, details, unitaire: prixUnitaire(), qte: courant.qte });
});

/* ---------- Dialogues ---------- */
$("#voir-panier").addEventListener("click", () => { $("#message").textContent = ""; $("#panier").showModal(); });
document.querySelectorAll("dialog").forEach(d => d.addEventListener("click", e => {
  if (e.target === d || e.target.closest("[data-fermer]")) d.close();
}));

/* ---------- Commande WhatsApp ---------- */
const commande = $("#commande");
commande.addEventListener("change", () => {
  const livraison = commande.mode.value === "Livraison";
  $("#champ-adresse").hidden = !livraison;
  commande.adresse.required = livraison;
});

function texteCommande() {
  const f = new FormData(commande);
  return [
    "Bonjour Gusto D'Oro, je voudrais commander :",
    "",
    ...panier.map(l => `• ${l.qte} × ${l.nom} : ${da(l.unitaire * l.qte)}${l.details ? `\n   ${l.details}` : ""}`),
    "",
    `Total : ${da(totalPanier())}`,
    `Mode : ${f.get("mode")}`,
    `Nom : ${f.get("nom")}`,
    f.get("mode") === "Livraison" && `Adresse : ${f.get("adresse")}`,
    f.get("remarque") && `Remarque : ${f.get("remarque")}`
  ].filter(x => typeof x === "string").join("\n");
}

commande.addEventListener("submit", e => {
  e.preventDefault();
  if (!C.whatsapp) {
    $("#message").textContent = "La commande sur WhatsApp ouvrira avec le restaurant. Votre panier est gardé.";
    return;
  }
  window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(texteCommande())}`, "_blank", "noopener");
  $("#message").textContent = "WhatsApp s'est ouvert : envoyez le message pour valider la commande.";
});

/* ---------- Appeler, infos, avis ---------- */
if (C.telephone) $("#appeler").href = `tel:${C.telephone}`;
else {
  $("#appeler").removeAttribute("href");
  $("#appeler").setAttribute("role", "button");
  $("#appeler").tabIndex = 0;
  const bientot = () => toast("Le numéro sera disponible à l'ouverture");
  $("#appeler").addEventListener("click", bientot);
  $("#appeler").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bientot(); } });
}

$("#infos").innerHTML = [C.adresse, C.horaires].filter(Boolean).map(esc).join("<br>")
  || "Adresse et horaires bientôt disponibles.";
if (C.mapsUrl) $("#infos").insertAdjacentHTML("beforeend", `<br><a href="${esc(C.mapsUrl)}" target="_blank" rel="noopener">Itinéraire</a>`);

$("#avis-contenu").innerHTML =
  (C.avis.length
    ? C.avis.map(a => `<blockquote><p class="etoiles" aria-label="${a.note} sur 5">${"★".repeat(a.note)}${"☆".repeat(5 - a.note)}</p><p>${esc(a.texte)}</p><cite>${esc(a.nom)}</cite></blockquote>`).join("")
    : "<p>Nous ouvrons bientôt. Les avis de nos clients apparaîtront ici après leur première visite.</p>")
  + (C.avisGoogleUrl ? `<a class="btn" href="${esc(C.avisGoogleUrl)}" target="_blank" rel="noopener">Voir et laisser un avis sur Google</a>` : "");

/* ---------- Message court ---------- */
let minuteur;
function toast(texte) {
  const t = $("#toast");
  t.textContent = texte;
  t.classList.add("visible");
  clearTimeout(minuteur);
  minuteur = setTimeout(() => t.classList.remove("visible"), 2200);
}

/* ---------- Onglet actif ---------- */
const observateur = new IntersectionObserver(entrees => entrees.forEach(en => {
  if (!en.isIntersecting) return;
  document.querySelectorAll("#onglets a").forEach(a => {
    const actif = a.hash === `#${en.target.id}`;
    a.toggleAttribute("aria-current", actif);
    if (actif) {
      const ul = $("#onglets");
      ul.scrollTo({ left: a.offsetLeft - ul.clientWidth / 2 + a.clientWidth / 2 });
    }
  });
}), { rootMargin: "-30% 0px -65% 0px" });
document.querySelectorAll("#carte .bloc").forEach(s => observateur.observe(s));

/* ---------- Ouverture du livre ---------- */
$("#ouvrir").addEventListener("click", () => {
  const garde = $("#garde");
  const fin = () => {
    if (!garde.isConnected) return;
    garde.remove();
    document.body.classList.remove("ferme");
    $("#site").inert = false;
    $("#site").focus({ preventScroll: true });
  };
  window.scrollTo({ top: 0, behavior: "instant" });
  $("#ouvrir").disabled = true;
  garde.classList.add("ouvre");
  garde.addEventListener("transitionend", e => { if (e.target === garde) fin(); });
  setTimeout(fin, 1400); // filet de sécurité si la transition ne se déclenche pas
});

dessinerPanier();
