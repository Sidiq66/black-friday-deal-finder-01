// HTML for Deal Beacon's pages. Every value from the data is escaped before it
// reaches the page. A deal's verdict comes from its discount alone, so the
// signal is honest about what it knows: how deep the cut is against the usual
// price, and nothing about price history it never saw.

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const usdShort = (n) => `$${Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const day = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

// Verdict bands, by discount depth only. The evidence line always names the
// two prices the verdict rests on, so a shopper can check the maths.
export function verdict(d) {
  const p = percentOff(d);
  if (p >= 50)
    return { label: "Standout deal", cls: "v-standout", note: `${p}% off — half price or better against the usual ${usdShort(d.was)}.` };
  if (p >= 40)
    return { label: "Strong deal", cls: "v-strong", note: `${p}% off the usual ${usdShort(d.was)} — a deep cut for this product.` };
  if (p >= 25)
    return { label: "Good price", cls: "v-good", note: `${p}% off the usual ${usdShort(d.was)} — a real saving, not a token one.` };
  return { label: "Modest saving", cls: "v-modest", note: `Only ${p}% off the usual ${usdShort(d.was)} — worth it only if you wanted it anyway.` };
}

export const categories = (deals) => [...new Set(deals.map((d) => d.category))].sort();
export const stores = (deals) => [...new Set(deals.map((d) => d.store))].sort();

export function applyFilters(deals, f) {
  const q = (f.q ?? "").trim().toLowerCase();
  let out = deals.filter(
    (d) =>
      (f.category === "all" || d.category === f.category) &&
      (f.store === "all" || d.store === f.store) &&
      percentOff(d) >= (f.minOff ?? 0) &&
      (q === "" || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
  );
  if (f.sort === "discount") out = [...out].sort((a, b) => percentOff(b) - percentOff(a) || a.price - b.price);
  else if (f.sort === "price-asc") out = [...out].sort((a, b) => a.price - b.price);
  else if (f.sort === "price-desc") out = [...out].sort((a, b) => b.price - a.price);
  else if (f.sort === "saving") out = [...out].sort((a, b) => saved(b) - saved(a));
  return out;
}

export function cardsHtml(shown) {
  return shown.map(card).join("\n") || '<p class="empty">No deal matches those filters. Loosen one and try again.</p>';
}

function card(d) {
  const v = verdict(d);
  return `<article class="card">
  <a class="card-title" href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a>
  <div class="card-meta"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <div class="card-price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">−${percentOff(d)}%</span></div>
  <div class="card-save">You save ${usd(saved(d))}</div>
  <span class="verdict ${v.cls}">${v.label}</span>
  <a class="store-link" href="${escape(d.url)}" rel="noopener" target="_blank">See it at ${escape(d.store)} ↗</a>
</article>`;
}

function filterBar(deals, f) {
  const catOpts = ["all", ...categories(deals)]
    .map((c) => `<option value="${escape(c)}" ${f.category === c ? "selected" : ""}>${c === "all" ? "All categories" : escape(c)}</option>`)
    .join("");
  const storeOpts = ["all", ...stores(deals)]
    .map((s) => `<option value="${escape(s)}" ${f.store === s ? "selected" : ""}>${s === "all" ? "All stores" : escape(s)}</option>`)
    .join("");
  const offOpts = [0, 25, 40, 50]
    .map((n) => `<option value="${n}" ${Number(f.minOff) === n ? "selected" : ""}>${n === 0 ? "Any discount" : `${n}% off or more`}</option>`)
    .join("");
  const sortOpts = [
    ["discount", "Biggest discount first"],
    ["saving", "Biggest saving first"],
    ["price-asc", "Lowest price first"],
    ["price-desc", "Highest price first"],
  ]
    .map(([v, l]) => `<option value="${v}" ${f.sort === v ? "selected" : ""}>${l}</option>`)
    .join("");
  return `<section class="filters" aria-label="Search and filters">
  <label class="search">Search <input id="q" type="search" placeholder="Product, store, category…" value="${escape(f.q ?? "")}"></label>
  <label>Category <select id="f-category">${catOpts}</select></label>
  <label>Store <select id="f-store">${storeOpts}</select></label>
  <label>Discount <select id="f-minoff">${offOpts}</select></label>
  <label>Sort <select id="f-sort">${sortOpts}</select></label>
</section>`;
}

export function list(deals, f, stats) {
  const shown = applyFilters(deals, f);
  return `<section class="hero">
  <h1>Black Friday deals, checked today.</h1>
  <p>${stats.count} deals from ${stats.stores} stores in ${stats.categories} categories — deepest cut ${stats.deepest}% off. Every price was read at the store or a deals source that names it, on 27 November 2026. Sale prices run through Cyber Monday, 30 November.</p>
</section>
${filterBar(deals, f)}
<p class="count" id="count">${shown.length} deal${shown.length === 1 ? "" : "s"} shown</p>
<div class="grid" id="grid">${cardsHtml(shown)}</div>`;
}

// One deal, with its verdict, its evidence, and the same product at other
// stores when the board holds it — the comparison a shopper needs.
export function deal(d, deals) {
  const v = verdict(d);
  const others = deals.filter((x) => x.title === d.title && x.id !== d.id);
  const compare = others.length
    ? `<h2>Same product, other stores</h2>
<ul class="compare">${others
        .map(
          (x) =>
            `<li><span>${escape(x.store)}</span> <strong>${usd(x.price)}</strong> <s>${usd(x.was)}</s> <span>−${percentOff(x)}%</span> <a href="${escape(x.url)}" rel="noopener" target="_blank">See it ↗</a></li>`,
        )
        .join("")}</ul>`
    : "";
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <h1>${escape(d.title)}</h1>
  <div class="detail-meta"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <div class="detail-price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">−${percentOff(d)}%</span></div>
  <p class="detail-save">You save ${usd(saved(d))} against the usual price.</p>
  <p class="verdict-line"><span class="verdict ${v.cls}">${v.label}</span> ${escape(v.note)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="cta" href="${escape(d.url)}" rel="noopener" target="_blank">Buy it at ${escape(d.store)} ↗</a></p>
  ${compare}
</article>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at that address. <a href="#/">See all deals</a>.</p>`;
}
