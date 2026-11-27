// DealHound: renders the checked deals and wires up search + filters.
// Data lives in data.js; this file only filters, sorts and renders it.
import { deals, CHECKED_AT } from "./data.js";

const grid = document.getElementById("grid");
const stats = document.getElementById("stats");
const empty = document.getElementById("empty");
const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const storeSelect = document.getElementById("store");
const minDiscountSelect = document.getElementById("mindiscount");
const sortSelect = document.getElementById("sort");

function discountOf(d) {
  return Math.round((1 - d.price / d.was) * 100);
}
function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\.00$/, "");
}
function badgeClass(verdict) {
  if (verdict === "NEW LOW") return "badge-newlow";
  if (verdict === "STRONG PRICE") return "badge-strong";
  if (verdict === "ROUTINE SALE") return "badge-routine";
  return "badge-inflated";
}
function fillOptions(select, values) {
  for (const v of values) {
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    select.appendChild(opt);
  }
}
fillOptions(categorySelect, [...new Set(deals.map((d) => d.category))].sort());
fillOptions(storeSelect, [...new Set(deals.map((d) => d.store))].sort());

function renderCard(d) {
  const off = discountOf(d);
  const card = document.createElement("article");
  card.className = "card";
  const title = document.createElement("h2");
  title.textContent = d.title;
  const meta = document.createElement("p");
  meta.className = "meta";
  meta.innerHTML = "";
  const storeB = document.createElement("b");
  storeB.textContent = d.store;
  meta.appendChild(storeB);
  meta.appendChild(document.createTextNode(" · " + d.category));
  const prices = document.createElement("p");
  prices.className = "prices";
  const now = document.createElement("span");
  now.className = "now";
  now.textContent = money(d.price);
  const was = document.createElement("span");
  was.className = "was";
  was.textContent = money(d.was);
  const offEl = document.createElement("span");
  offEl.className = "off";
  offEl.textContent = "-" + off + "%";
  prices.append(now, was, offEl);
  const verdict = document.createElement("p");
  verdict.className = "meta";
  const badge = document.createElement("span");
  badge.className = "badge " + badgeClass(d.verdict);
  badge.textContent = d.verdict;
  verdict.appendChild(badge);
  const evidence = document.createElement("p");
  evidence.className = "evidence";
  evidence.textContent = d.evidence;
  const source = document.createElement("p");
  source.className = "source";
  source.textContent = "Source: " + d.source + " · Checked " + d.checked;
  const buy = document.createElement("a");
  buy.className = "buy";
  buy.href = d.url;
  buy.target = "_blank";
  buy.rel = "noopener";
  buy.textContent = "View at " + d.store + " \u2197";
  card.append(title, meta, prices, verdict, evidence, source, buy);
  return card;
}

function applyFilters() {
  const q = searchInput.value.trim().toLowerCase();
  const cat = categorySelect.value;
  const store = storeSelect.value;
  const minOff = Number(minDiscountSelect.value);
  const sort = sortSelect.value;
  let list = deals.filter((d) => {
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    if (cat && d.category !== cat) return false;
    if (store && d.store !== store) return false;
    if (discountOf(d) < minOff) return false;
    return true;
  });
  const by = {
    "discount": (a, b) => discountOf(b) - discountOf(a),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    "saving": (a, b) => (b.was - b.price) - (a.was - a.price),
    "name": (a, b) => a.title.localeCompare(b.title),
  };
  list = [...list].sort(by[sort] || by.discount);
  grid.replaceChildren(...list.map(renderCard));
  empty.hidden = list.length > 0;
  const newLows = deals.filter((d) => d.verdict === "NEW LOW").length;
  const best = Math.max(...deals.map(discountOf));
  stats.innerHTML = "";
  const strong = document.createElement("strong");
  strong.textContent = list.length + " of " + deals.length + " deals";
  stats.appendChild(strong);
  stats.appendChild(document.createTextNode(
    " · " + newLows + " at a new low · biggest cut " + best + "% · prices checked " + CHECKED_AT
  ));
}

for (const el of [searchInput, categorySelect, storeSelect, minDiscountSelect, sortSelect]) {
  el.addEventListener("input", applyFilters);
  el.addEventListener("change", applyFilters);
}
applyFilters();
