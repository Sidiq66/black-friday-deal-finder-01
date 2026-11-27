// Deal Beacon's wiring: hash routes, the filter controls, and the render loop.
// Routes: #/ the board, #/deal/<id> one deal, #/category/<name> the board
// filtered to one category. window.__shotReady is false while a page renders
// and true once it is on screen, so a screenshot script knows when to capture.

import { deals, boardStats } from "./data.js";
import { deal, list, missing, applyFilters, cardsHtml } from "./views.js";

const app = document.getElementById("app");

const DEFAULT_FILTERS = { q: "", category: "all", store: "all", minOff: 0, sort: "discount" };
let filters = { ...DEFAULT_FILTERS };

function rebindList() {
  const q = app.querySelector("#q");
  const cat = app.querySelector("#f-category");
  const store = app.querySelector("#f-store");
  const minOff = app.querySelector("#f-minoff");
  const sort = app.querySelector("#f-sort");
  const grid = app.querySelector("#grid");
  const count = app.querySelector("#count");
  if (!q || !grid) return;
  const refresh = () => {
    filters = { q: q.value, category: cat.value, store: store.value, minOff: Number(minOff.value), sort: sort.value };
    const shown = applyFilters(deals, filters);
    grid.innerHTML = cardsHtml(shown);
    count.textContent = `${shown.length} deal${shown.length === 1 ? "" : "s"} shown`;
  };
  for (const el of [q, cat, store, minOff, sort]) {
    el.addEventListener("input", refresh);
    el.addEventListener("change", refresh);
  }
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  const catMatch = hash.match(/^#\/category\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | Deal Beacon`;
    app.innerHTML = found ? deal(found, deals) : missing();
  } else {
    filters = { ...DEFAULT_FILTERS };
    if (catMatch) filters.category = decodeURIComponent(catMatch[1]);
    document.title = "Deal Beacon — Black Friday 2026 deals, checked today";
    app.innerHTML = list(deals, filters, boardStats);
    rebindList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
