const pages = document.getElementById("pages");
const avant = document.getElementById("avant"), apres = document.getElementById("apres");
const total = pages.children.length;
const doux = !matchMedia("(prefers-reduced-motion: reduce)").matches;
let courante = 0, cible = null;

function afficher() {
  document.getElementById("numero").textContent = `${courante + 1} / ${total}`;
  avant.disabled = courante === 0;
  apres.disabled = courante === total - 1;
}
function aller(n) {
  courante = Math.max(0, Math.min(total - 1, n));
  cible = courante;
  pages.scrollTo({ left: courante * pages.clientWidth, behavior: doux ? "smooth" : "auto" });
  afficher();
}
avant.addEventListener("click", () => aller(courante - 1));
apres.addEventListener("click", () => aller(courante + 1));
document.addEventListener("keydown", e => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  e.preventDefault();
  aller(courante + (e.key === "ArrowRight" ? 1 : -1));
});
// après un glissement du doigt, on met à jour le numéro
// (pendant un défilement lancé par les flèches, la page visée reste la référence)
pages.addEventListener("scroll", () => {
  const position = pages.scrollLeft / pages.clientWidth;
  if (cible !== null) {
    if (Math.abs(position - cible) < 0.02) cible = null;
    return;
  }
  courante = Math.round(position);
  afficher();
});
["pointerdown", "touchstart", "wheel"].forEach(t => pages.addEventListener(t, () => { cible = null; }, { passive: true }));
addEventListener("resize", () => pages.scrollTo({ left: courante * pages.clientWidth }));
afficher();
