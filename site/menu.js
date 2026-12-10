// La carte : modifiez ici les plats et les prix (en DA).
const p = (nom, prix, desc = "", extra = {}) => ({ nom, prix, desc, ...extra });

window.SUPPLEMENTS = [
  p("Thon", 200), p("Viande hachée", 200), p("Poulet", 200), p("Poulet fumé artisanal", 200),
  p("Mozzarella", 200), p("Gruyère", 250), p("Gouda", 250), p("Camembert", 250),
  p("Champignons", 250), p("Tacos gratiné", 250, "", { seulement: "tacos" })
];

window.FORMULE = { nom: "Menu frites + boisson", prix: 250 };

const mg = "mozzarella, gruyère";

window.MENU = [
  { id: "pizza-tomate", onglet: "Pizzas", titre: "Pizzas", sous: "Sauce tomate", dessin: "pizza", plats: [
    p("Marguerite", 500, mg),
    p("Végane", 650, mg + ", aubergines, courgettes, oignons, poivrons, champignons, maïs"),
    p("Napolitaine", 700, mg + ", anchois, câpres"),
    p("Thon", 750, mg + ", thon, oignons"),
    p("Classic", 800, mg + ", viande hachée, champignons"),
    p("Indienne", 800, mg + ", poulet, piment, oignons"),
    p("PP", 850, mg + ", pepperoni"),
    p("Campagnola", 850, mg + ", poulet fumé, champignons"),
    p("Mexicaine", 900, mg + ", viande hachée, poivrons, piment, oignons"),
    p("La Burrata", 1400, mg + ", noix, burrata")
  ]},
  { id: "pizza-blanche", onglet: "Pizzas blanches", titre: "Pizzas", sous: "Sauce blanche", dessin: "pizza2", plats: [
    p("Smoked", 850, mg + ", poulet fumé artisanal"),
    p("Curry", 850, mg + ", poulet, poivrons"),
    p("Queen", 850, mg + ", poulet, champignons"),
    p("4 Fromages", 850, mg + ", gouda, camembert"),
    p("BBQ", 950, mg + ", viande hachée, poulet fumé artisanal"),
    p("Saumon", 1400, mg + ", saumon"),
    p("Océane", 1500, mg + ", crevettes")
  ]},
  { id: "panuzzo", onglet: "Panuzzo", titre: "Sandwich Panuzzo", note: "Accompagnés de crudités et gouda", dessin: "sandwich", plats: [
    p("Poulet grillé", 500, "sauce maison + sauce blanche"),
    p("Poulet pané", 600, "sauce maison + sauce blanche"),
    p("Fit", 700, "3 steaks hachés + poulet fumé"),
    p("Hot and Spicy", 600, "viande au choix + poivrons et oignons", { question: "Quelle viande ?" }),
    p("Triple Steak", 750, "3 steaks hachés + œuf"),
    p("Hybride", 900, "2 steaks hachés + crevettes")
  ]},
  { id: "tacos", onglet: "Tacos", titre: "Tacos", note: "Accompagnés de frites et sauce au choix", dessin: "tacos", plats: [
    p("Poulet", 600), p("Poulet pané", 650), p("Viande hachée", 700), p("Mixte", 800)
  ].map(x => ({ ...x, question: "Quelle sauce ?" }))},
  { id: "burgers", onglet: "Burgers", titre: "Burgers", note: "Accompagnés de crudités et gouda. Menu frites + boisson : +250 DA", dessin: "burger", formule: true, plats: [
    p("Chicken Burger", 450, "poulet pané"),
    p("Classic Burger", 500),
    p("Smoked Burger", 700, "2 steaks hachés + poulet fumé artisanal"),
    p("Bœuf Original", 700, "2 steaks hachés + oignons caramélisés + cornichon"),
    p("Big Burger", 950, "3 steaks hachés + poulet fumé artisanal + oignons caramélisés"),
    p("Final Boss", 1300, "2 steaks hachés + poulet fumé artisanal + oignons caramélisés")
  ]},
  { id: "gratinades", onglet: "Gratinades", titre: "Gratinades", dessin: "gratin", plats: [
    p("Poutine poulet", 550, "poulet + frites + sauce blanche + sauce maison + gouda"),
    p("Gratin poulet", 600, "poulet + sauce béchamel + sauce blanche + mozzarella + gruyère"),
    p("Poutine poulet pané", 650, "poulet pané + frites + sauce blanche + sauce maison + gouda"),
    p("Gratin viande", 700, "viande hachée + sauce béchamel + sauce blanche + mozzarella + gruyère"),
    p("Poutine viande", 750, "viande hachée + frites + sauce blanche + sauce maison + gouda")
  ]},
  { id: "boissons", onglet: "Boissons", titre: "Boissons", dessin: "bouteille", direct: true, plats: [
    p("Eau", 50), p("Boisson petit modèle", 100), p("Boisson grand modèle", 150)
  ]}
];
