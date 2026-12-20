import { readLabel, productFromLabel, dateFromLabel } from "./scanner.js";
import { startSync } from "./sync.js";
import { createWorker } from "tesseract.js";
import "@fontsource-variable/dm-sans/index.css";
import "./styles.css";
import {
  createIcons,
  LayoutDashboard,
  Refrigerator,
  ChefHat,
  ShoppingBasket,
  ChartNoAxesCombined,
  Bell,
  ChevronDown,
  Sun,
  Plus,
  ScanLine,
  Package,
  Clock3,
  IndianRupee,
  Leaf,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Bookmark,
  Users,
  Check,
  X,
  Search,
  Trash2,
  Pencil,
  Lightbulb,
  Camera,
  BookOpen,
  TriangleAlert,
  History,
  Settings2,
  ArrowUpRight,
} from "lucide";
import {
  date,
  deadline,
  days,
  id,
  starter,
  groceries,
  tips,
  kinds,
  locations,
  types,
  units,
  recipes,
} from "./data";
const icons = () =>
  createIcons({
    icons: {
      LayoutDashboard,
      Refrigerator,
      ChefHat,
      ShoppingBasket,
      ChartNoAxesCombined,
      Bell,
      ChevronDown,
      Sun,
      Plus,
      ScanLine,
      Package,
      Clock3,
      IndianRupee,
      Leaf,
      ArrowRight,
      ChevronRight,
      ChevronLeft,
      Bookmark,
      Users,
      Check,
      X,
      Search,
      Trash2,
      Pencil,
      Lightbulb,
      Camera,
      BookOpen,
      TriangleAlert,
      History,
      Settings2,
      ArrowUpRight,
    },
  });
const $ = (s) => document.querySelector(s),
  dialog = $("dialog"),
  main = $("main");
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const ico = (n, size = 19) =>
  `<i data-lucide="${n}" width="${size}" height="${size}"></i>`;
const button = (action, label, icon = "", cl = "btn", title = "") =>
  `<button type="button" class="${cl}" data-act="${action}" ${title ? 'aria-label="' + title + '" title="' + title + '"' : ""}>${icon ? ico(icon) : ""}${label}</button>`;
const mini = (action, icon, title, cl = "round") =>
  button(action, "", icon, cl, title);
const link = (a, l) => button(a, l + ico("arrow-right", 16), "", "link");
const money = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const num = (n) => +Number(n).toFixed(2);
const amount = (x) => num(x.qty) + " " + esc(x.unit);
const sum = (arr, k = "price") => arr.reduce((t, x) => t + Number(x[k]), 0);
const pretty = (s) =>
  s
    ? new Date(s + "T12:00:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "No date";
const matches = (n, i) =>
  new RegExp("\\b" + groceries[i] + "(es|s)?\\b", "i").test(n) ||
  [/\bpalak\b/i, , , , , , , , , /\b(curd|yoghurt|dahi)\b/i, /\bpenne\b/i][
    i
  ]?.test(n);
const food = (n) => groceries.findIndex((_, i) => matches(n, i));
const sprite = (n) => {
  let i = food(n);
  if (i < 0) i = 15;
  return `<span class="food" style="background-position:${((i % 4) * 100) / 3}% ${(Math.floor(i / 4) * 100) / 3}%"></span>`;
};
const photo = (i) =>
  `<div class="photo" style="background-position:${(i % 2) * 100}% ${Math.floor(i / 2) * 100}%"></div>`;
const empty = (t) => `<div class="empty">${ico("leaf", 30)}${t}</div>`;
let demo = localStorage.mode !== "personal",
  db,
  slide = 0,
  query = "",
  filter = "All items",
  tab = "All",
  timer,
  renderDay = date();
const served = location.protocol !== "file:" && !window.ocrAssets;
let sync,
  uid,
  accountKitchen,
  syncMessage = "";
function showStatus(message) {
  syncMessage = message;
  document
    .querySelectorAll("[data-sync]")
    .forEach((el) => (el.textContent = message));
}
const key = () => (demo ? "sprout-demo" : "sprout-personal");
function load() {
  if (uid && !demo) {
    db = accountKitchen;
    return;
  }
  db = JSON.parse(localStorage.getItem(key()) || "null") || starter(demo);

  localStorage.setItem(key(), JSON.stringify(db));
}
function save() {
  if (uid && !demo) {
    accountKitchen = db;
    sync.save(db);
    return;
  }
  localStorage.setItem(key(), JSON.stringify(db));
}
if (served) {
  db = starter(false);
  demo = false;
} else load();
const pages = [
  "Overview",
  "Inventory",
  "Recipes",
  "Shopping",
  "Insights",
  "Storage",
];
const navIcons = [
  "layout-dashboard",
  "refrigerator",
  "chef-hat",
  "shopping-basket",
  "chart-no-axes-combined",
  "book-open",
];
const page = () => Math.max(0, pages.indexOf(location.hash.slice(1)));
function go(p) {
  dialog.close();
  filter = "All items";
  query = "";
  tab = "All";
  slide = 0;
  if (page() === p) render();
  else location.hash = pages[p];
  window.scrollTo(0, 0);
}
window.onhashchange = () => {
  dialog.close();
  if ([2, 5].includes(page())) tab = "All";
  render();
  window.scrollTo(0, 0);
};
function toast(t) {
  if (dialog.open) dialog.append($("#toast"));
  else document.body.append($("#toast"));
  $("#toast").textContent = t;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 3300);
}
function modal(title, body, wide = false) {
  document.body.append($("#toast"));
  dialog.className = wide ? "wide" : "";
  dialog.innerHTML = `<div class="between"><h2>${title}</h2>${mini("close", "x", "Close")}</div>${body}`;
  icons();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function commit(t) {
  save();
  dialog.close();
  render();
  toast(t);
  remind();
}
const sorted = () => [...db.items].sort((a, b) => days(a) - days(b));
const urgent = () => sorted().filter((x) => days(x) <= 3 && days(x) >= 0);
const passed = () => sorted().filter((x) => days(x) < 0);
const alerts = () => [...passed(), ...urgent()];
const used = () => db.log.filter((x) => !x.waste);
const rate = () =>
  db.log.length ? Math.round((100 * used().length) / db.log.length) + "%" : "—";
function badge(x) {
  const d = days(x);
  return `<span class="badge ${d <= 0 ? "red" : d <= 3 ? "orange" : ""}">${d < 0 ? "Date passed" : d === 0 ? "Today" : d === 1 ? "Tomorrow" : isFinite(d) ? d + " days" : "No date"}</span>`;
}
function row(x, more = false) {
  return `<button class="row" data-act="item:${x.id}">${sprite(x.name)}<span class="grow"><strong>${esc(x.name)}</strong><small>${amount(x)} <em>·</em> ${esc(x.place)}${more ? " · " + esc(x.kind) : ""}</small></span>${more ? `<span class="extra">${esc(x.type)}<small>${pretty(x.exp)}</small></span>` : ""}${badge(x)}${ico("chevron-right", 18)}</button>`;
}
const actions = () =>
  `<div class="flex">${button("add", "Add item", "plus")}${button("scan", "Scan label", "scan-line", "btn secondary")}</div>`;
const heading = (name, desc, act = "") =>
  `<section class="between heading"><div><h1>${name}</h1><p>${desc}</p></div>${act}</section>`;
function stats() {
  return (
    '<section class="stats">' +
    [
      ["package", "In inventory", db.items.length, "go:1"],
      ["clock-3", "Use soon", urgent().length, "soon"],
      ["indian-rupee", "Value consumed", money(sum(used())), "go:4"],
      ["leaf", "Use rate", rate(), "go:4"],
    ]
      .map(
        ([icon, title, n, a], i) =>
          `<button data-act="${a}"><span class="tile t${i}">${ico(icon, 25)}</span><span>${title}<b>${n}</b></span></button>`,
      )
      .join("") +
    "</section>"
  );
}
function ranking() {
  return recipes
    .map(([name, time, ings], i) => {
      const found = ings
        .map((g) => sorted().find((x) => days(x) >= 0 && matches(x.name, g)))
        .filter(Boolean);
      const soon = found.filter((x) => days(x) <= 3);
      return {
        i,
        name,
        time,
        found,
        soon,
        score: found.length + soon.length * 4,
      };
    })
    .sort((a, b) => b.score - a.score);
}
const bookmark = (i) =>
  mini(
    "save:" + i,
    "bookmark",
    db.saved.includes(i) ? "Remove bookmark" : "Bookmark recipe",
    "round bookmark " + (db.saved.includes(i) ? "saved" : ""),
  );
function card(r) {
  return `<article class="recipe">${bookmark(r.i)}<button data-act="cook:${r.i}">${photo(r.i)}
 <span class="caption">${r.soon.length ? `<span class="match">${ico("leaf", 15)} ${r.soon.length} priority ingredient${r.soon.length === 1 ? "" : "s"}</span>` : ""}
 <strong>${r.name}</strong><span class="flex">${ico("clock-3", 16)} ${r.time} min <em>·</em> ${ico("users", 16)} 2 servings</span></span><span class="launch">${ico("arrow-up-right", 21)}</span></button></article>`;
}
function home() {
  const h = new Date().getHours(),
    greet = h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
  const n = urgent().length;
  return `<section class="hero ${greet}"><div class="date">${ico("sun", 18)}${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</div>
 <h1>Good ${greet}${db.name ? ", " + esc(db.name) : ""}!</h1>
 <p>${n ? `You have <b>${n} item${n === 1 ? "" : "s"}</b> to use in the next 3 days.` : db.items.length ? "Nothing due in the next 3 days." : "Add your first item to start tracking your food."}</p>${actions()}</section>
 ${stats()}
 ${passed().length ? button("alerts", passed().length + " past-date record(s) to review", "triangle-alert", "btn warning") : ""}
 <div class="columns"><section class="panel"><div class="between"><h2>Use soon <span class="count">${n}</span></h2>${link("soon", "View all")}</div>
 ${
   urgent()
     .slice(0, 4)
     .map((x) => row(x))
     .join("") || empty("No items due soon.")
 }</section>
 <section class="panel feature"><div class="between"><h2>Rescue recipe</h2><div class="flex">${mini("prev", "chevron-left", "Previous recipe")}${mini("next", "chevron-right", "Next recipe")}</div></div>${card(ranking()[slide])}</section></div>
 <section class="strip between"><div class="flex">${ico("lightbulb", 24)}<div><strong>Storing spinach</strong><p>${tips[0]}</p></div></div>${link("go:5", "Storage guide")}</section>`;
}
const options = (a, v) =>
  a
    .map((x) => `<option ${x === v ? "selected" : ""}>${esc(x)}</option>`)
    .join("");
function inventory() {
  return (
    heading(
      "Inventory",
      "Select an item to check its dates, record usage or edit details.",
      actions(),
    ) +
    `<section class="panel"><div class="toolbar"><label class="search">${ico("search")}<input placeholder="Search inventory" value="${esc(query)}" id="q"></label><select aria-label="Filter inventory" id="filter">${options(["All items", "Use soon", "Opened", "Date passed", ...locations], filter)}</select></div><div id="results">${results()}</div></section>`
  );
}
function results() {
  return (
    sorted()
      .filter(
        (x) =>
          x.name.toLowerCase().includes(query.toLowerCase()) &&
          (filter === "All items" ||
            filter === x.place ||
            (filter === "Opened" && x.open) ||
            (filter === "Use soon" && urgent().includes(x)) ||
            (filter === "Date passed" && days(x) < 0)),
      )
      .map((x) => row(x, true))
      .join("") || empty("No matching items. Try another filter or add food.")
  );
}
function tabs(names) {
  return (
    '<div class="tabs">' +
    names
      .map((n) => button("tab:" + n, n, "", n === tab ? "active" : ""))
      .join("") +
    "</div>"
  );
}
function meals() {
  return (
    heading(
      "Rescue recipes",
      "Ranked by ingredients on hand, with priority for food due soon.",
    ) +
    tabs(["All", "Bookmarked"]) +
    `<div class="grid">${
      ranking()
        .filter((r) => tab === "All" || db.saved.includes(r.i))
        .map(card)
        .join("") || empty("Bookmark a recipe to find it here.")
    }</div>`
  );
}
function cook(i) {
  const [name, time, , ingredients, steps] = recipes[i],
    r = ranking().find((r) => r.i === i);
  modal(
    name,
    `<div class="recipe short">${photo(i)}${bookmark(i)}</div><strong>${time} min · 2 servings</strong>
 <p class="note">${r.found.length ? "In your kitchen · " + r.found.map((x) => esc(x.name)).join(", ") : "No matching main ingredients in stock."} Check dates, quantities and condition before cooking.</p>
 <h3>Ingredients</h3><p>${ingredients}</p><h3>Method</h3><ol>${steps.map((t) => "<li>" + t + "</li>").join("")}</ol>${button("go:1", "Update inventory", "refrigerator")}`,
  );
}
function storage() {
  return (
    heading(
      "Storage guide",
      "Always follow package directions. These general tips cannot determine safety.",
    ) +
    tabs(["All", ...new Set(kinds)]) +
    '<div class="grid">' +
    groceries
      .map((n, i) =>
        tab === "All" || kinds[i] === tab
          ? `<section class="panel"><div class="flex">${sprite(n)}<h2>${n}</h2></div><p>${tips[i]}</p></section>`
          : "",
      )
      .join("") +
    "</div>"
  );
}
function render() {
  if (served && !uid) {
    $("header").innerHTML =
      '<div class="wrap flex"><div class="logo"><img src="/leaf.svg" alt="">Sprout</div></div>';
    main.innerHTML = `<section class="hero"><h1>Your kitchen</h1><p>Sign in to track food and plan meals.</p>${button("cloud", "Sign in or create account")}</section>`;
    $("footer").replaceChildren();
    return;
  }

  renderDay = date();
  const p = page();
  $("header").innerHTML =
    `<div class="wrap between"><button class="logo" data-act="go:0"><img src="/leaf.svg" alt="">Sprout</button><nav>${pages
      .slice(0, 5)
      .map((n, i) => button("go:" + i, n, navIcons[i], p === i ? "active" : ""))
      .join("")}</nav>
 <div class="flex account">${served && !uid ? button("cloud", "Sign in", "", "link") : ""}${mini("alerts", "bell", "Notifications", "bell " + (alerts().length ? "dot" : ""))}<button class="profile" aria-label="Kitchen settings" data-act="settings"><span>${esc((db.name || db.house || "S")[0].toUpperCase())}</span>${ico("chevron-down", 16)}</button></div></div>`;
  main.innerHTML = [home, inventory, meals, shopping, insights, storage][p]();
  $("footer").innerHTML =
    `<div class="between"><span>${demo ? "Demo kitchen · Sample data" : "Personal kitchen"}</span><span data-sync>${demo ? "" : esc(syncMessage)}</span><div class="flex">${link("go:5", "Storage guide")}${button("settings", "Settings", "settings-2", "link")}</div></div>`;
  icons();
}
const field = (label, k, v = "", attrs = "", type = "text") =>
  `<label>${label}<input type="${type}" name="${k}" value="${esc(v)}" ${attrs}></label>`;
const select = (label, k, choices, v) =>
  `<label>${label}<select name="${k}">${options(choices, v)}</select></label>`;
const submit = (t) => `<button class="btn" type="submit">${t}</button>`;
const amountFields = (x) =>
  field(
    "Quantity",
    "qty",
    x.qty ?? 1,
    'required min=".01" max="999999" step=".01"',
    "number",
  ) + select("Unit", "unit", units, x.unit || "pcs");
const nameField = (x) =>
  field(
    "Food name",
    "name",
    x.name,
    'required maxlength="60" pattern=".*\\S.*" placeholder="e.g. Baby spinach"',
  );
function edit(x = {}, purchase = "") {
  const existing = db.items.includes(x);
  if (!x.kind && x.name) x.kind = kinds[food(x.name)];
  modal(
    existing ? "Edit item" : purchase ? "Move to inventory" : "Add item",
    `<form id="edit" data-id="${existing ? x.id : ""}" data-purchase="${purchase}">
 ${nameField(x)}<div class="pair">${amountFields(x)}${select("Category", "kind", [...new Set(kinds)], x.kind)}${select("Storage", "place", locations, x.place)}
 ${field("Printed or reminder date", "exp", x.exp, 'max="9998-12-31"', "date")}${select("Date type", "type", types, x.type || "Personal reminder")}
 ${field("Opened on", "open", x.open, 'max="' + date() + '"', "date")}${field("Use within (days)", "after", x.after, 'placeholder="From package" min="1" max="365"', "number")}</div>
 <div id="deadline" class="note"></div>
 <div class="pair">${field("Total price (₹)", "price", x.price, 'placeholder="Optional" min="0" max="9999999" step=".01"', "number")}${field("Usual quantity per day", "rate", x.rate, 'placeholder="Optional" min=".01" max="999999" step=".01"', "number")}</div>
 <small>Use the same unit as quantity. Sprout uses your daily estimate for waste and shopping forecasts.</small>
 ${field("Notes", "notes", x.notes, 'maxlength="240" placeholder="Brand or label instructions"')}
 ${submit(existing ? "Save changes" : "Save to inventory")}</form>`,
    true,
  );
  updateDeadline();
}
const values = (f) => Object.fromEntries(new FormData(f));
function updateDeadline() {
  const f = $("#edit"),
    x = values(f);
  f.open.required = !!x.after;
  $("#deadline").textContent =
    "Reminder · " +
    pretty(deadline(x)) +
    (x.open && !x.after
      ? " · Add verified days from the label if available."
      : " · Uses the earlier available date. Follow the label for safety.");
}
function risk(x) {
  if (days(x) < 0 || !x.rate || !deadline(x)) return null;
  return num(Math.max(0, x.qty - days(x) * x.rate));
}
function forecast(x) {
  const r = risk(x);
  if (days(x) < 0)
    return "Date passed. Do not eat food past its use-by date. Best-before refers to quality. Follow the package and local safety guidance.";
  if (r == null)
    return "Add a reminder date and your usual daily quantity to estimate potential waste.";
  return `<b>${r} ${esc(x.unit)} may remain</b> at the start of the reminder day. Based on ${days(x)} full days × ${x.rate} ${esc(x.unit)} per day. This is a planning estimate.`;
}
function details(x) {
  const idx = food(x.name);
  modal(
    "Item details",
    `<div class="row">${sprite(x.name)}<div class="grow"><h2>${esc(x.name)}</h2><small>${amount(x)} · ${esc(x.place)} · ${money(x.price)}</small></div>${badge(x)}</div>
 <p>${esc(x.type)} · ${pretty(x.exp)}<br>${x.open ? "Opened " + pretty(x.open) + (x.after ? " · Use within " + x.after + " days" : "") : "No opening date recorded"}<br><strong>Reminder · ${pretty(deadline(x))}</strong></p><p>${esc(x.notes)}</p>
 <div class="note"><strong>Waste forecast</strong><p>${forecast(x)}</p></div>${idx >= 0 ? "<p>" + tips[idx] + "</p>" : ""}
 <div class="flex wrapline">${button("resolve:" + x.id, "Consumed", "check")}${button("discard:" + x.id, "Discarded", "trash-2", "btn secondary")}</div>
 <div class="between">${button("edit:" + x.id, "Edit item", "pencil", "link")}${button("remove:" + x.id, "Delete record", "", "link danger")}</div>`,
  );
}
function resolve(x, waste) {
  modal(
    waste ? "Record discarded food" : "Record consumption",
    `<p>${esc(x.name)} · ${amount(x)} available</p>
 <form id="resolve" data-id="${x.id}" data-waste="${+waste}">
 ${field("Quantity (" + esc(x.unit) + ")", "qty", x.qty, 'min=".01" max="' + x.qty + '" step=".01" required', "number")}
 <small>Recording part of this quantity leaves the rest in inventory. Value is split proportionally.</small>${submit("Confirm")}</form>`,
  );
}
const norm = (s) => s.trim().toLowerCase();
function plan(x) {
  const same = db.items.filter(
    (a) => norm(a.name) === norm(x.name) && days(a) >= 0,
  );
  const stock = same.filter((a) => a.unit === x.unit);
  const total = sum(stock, "qty");
  const remain = num(Math.max(0, x.qty - total));
  const wasted = sum(
    db.log.filter(
      (a) => a.waste && a.unit === x.unit && norm(a.name) === norm(x.name),
    ),
    "qty",
  );
  return {
    remain,
    tip: `<strong>Buy ${remain} ${esc(x.unit)}</strong> · ${num(total)} ${esc(x.unit)} in stock${wasted ? " · " + num(wasted) + " " + esc(x.unit) + " previously discarded" : ""}${same.length > stock.length ? "<br>Check other units in inventory too." : ""}`,
  };
}
function shopping() {
  return (
    heading(
      "Smart shopping",
      "Enter the total you want to have. Sprout subtracts matching stock before you buy.",
    ) +
    `<section class="panel"><form id="shop">${nameField({})}${amountFields({})}${submit("Add to list")}</form><div id="hint"></div></section>
 <section class="panel"><h2>Shopping list</h2>${db.list.map((x) => `<div class="row wrapline">${sprite(x.name)}<div class="grow"><strong>${esc(x.name)} · Target ${amount(x)}</strong><small>${plan(x).tip}</small></div>${plan(x).remain ? button("buy:" + x.id, "Bought", "check", "btn secondary") : button("drop:" + x.id, "Covered", "check", "link")}${mini("drop:" + x.id, "trash-2", "Remove from list")}</div>`).join("") || empty("Your shopping list is empty.")}</section>
 <p>Use the same name and unit as in inventory. Past-date items are excluded. Check that remaining food will last until you need it.</p>`
  );
}
function insights() {
  const lost = db.log.filter((x) => x.waste);
  const estimates = sorted().filter((x) => risk(x) != null);
  return (
    heading(
      "Kitchen insights",
      demo
        ? "Sample history and demo changes. Switch kitchens in Settings for your own records."
        : "Your consumption and discard history in this browser.",
    ) +
    stats() +
    `<div class="columns"><section class="panel"><h2>Waste forecast</h2><p>Estimated quantities left at the start of each reminder day, using your daily amounts.</p>
 ${estimates.map((x) => `<button class="row" data-act="item:${x.id}">${sprite(x.name)}<span class="grow"><strong>${esc(x.name)}</strong><small>${x.rate} ${esc(x.unit)} per day · ${days(x)} days left</small></span><b>${risk(x)} ${esc(x.unit)} left</b>${ico("chevron-right")}</button>`).join("") || empty("Set a date and usual daily quantity in inventory.")}</section>
 <section class="panel"><h2>Use vs. waste</h2><p>Use rate is the share of all recorded actions marked consumed. Partial quantities count as one action each.</p>
 ${db.log.length ? `<div class="bar"><div style="width:${rate()}"></div></div>` : ""}
 <div class="row"><span class="grow">Consumed · ${used().length}</span><b>${money(sum(used()))}</b></div><div class="row"><span class="grow">Discarded · ${lost.length}</span><b>${money(sum(lost))}</b></div>
 <p>Values use purchase prices rounded to the nearest rupee. Items without a price contribute ₹0. Consumption alone does not prove savings.</p></section></div>
 <section class="panel"><h2>Activity history</h2>${db.log.map((x) => `<div class="row">${sprite(x.name)}<span class="grow"><strong>${esc(x.name)}</strong><small>${amount(x)} · ${pretty(x.when)}</small></span><span class="badge ${x.waste ? "red" : ""}">${x.waste ? "Discarded" : "Consumed"}</span>${money(x.price)}</div>`).join("") || empty("Record consumption or a discard to see history.")}</section>`
  );
}
function settings() {
  modal(
    "Kitchen settings",
    `<form id="settings">${field("First name", "name", db.name, 'maxlength="18"')}${field("Kitchen name", "house", db.house, 'required maxlength="45"')}${select("Your role", "role", ["Home cook", "Household member", "Flatmate", "Caregiver"], db.role)}${submit("Save settings")}</form>
 ${served ? "<p data-sync>" + esc(syncMessage) + "</p>" : button("switch", demo ? "Switch to personal kitchen" : "Switch to demo kitchen", "arrow-right", "link") + (demo ? button("reset", "Reset demo data", "history", "link") : "")}
 ${served ? button("cloud", uid ? "Manage account" : "Firebase account", "settings-2", "link") : ""}`,
  );
}
const canNotify = () => window.isSecureContext && "Notification" in window;
function notifications() {
  modal(
    "Notifications",
    `<p>Past dates and reminders in the next 3 days</p>${
      alerts()
        .map((x) => row(x))
        .join("") || empty("All caught up.")
    }
 ${button("preview", "Preview reminder", "bell", "btn secondary")}<div class="note">Browser reminders run while Sprout is open. Allow notifications in your browser and system settings.</div>
 ${canNotify() ? button("notify", db.notify ? "Disable reminders" : "Enable reminders", "bell") : "Open Sprout in a browser with notification support."}`,
  );
}
async function sendReminder(title, body) {
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    try {
      const path = served ? "/firebase-messaging-sw.js" : "/reminder-sw.js";
      const registration = await navigator.serviceWorker.register(path);
      if (!registration.active) {
        await Promise.race([
          navigator.serviceWorker.ready,
          new Promise((_, reject) =>
            setTimeout(
              () => reject(new Error("Worker activation timed out")),
              8000,
            ),
          ),
        ]);
      }
      await registration.showNotification(title, {
        body,
        tag: "sprout-kitchen",
      });
      return;
    } catch (error) {
      console.warn("Service worker notification failed", error);
    }
  }
  new Notification(title, { body });
}
let sending = false;
async function remind(test = false) {
  if (
    sending ||
    !canNotify() ||
    Notification.permission !== "granted" ||
    !db.notify ||
    (!test && (!alerts().length || db.last === date()))
  )
    return;
  const kitchen = db;
  sending = true;
  try {
    const body = alerts().length
      ? alerts()
          .map((x) => x.name)
          .join(", ") + " · Review dates in your inventory."
      : "Reminders enabled. No items due soon.";
    await sendReminder("Sprout · " + kitchen.house, body);
    if (db !== kitchen || !db.notify) return;
    db.last = date();
    save();
    if (test) toast("Browser reminders on");
  } catch {
    if (db !== kitchen) return;
    db.notify = false;
    save();
    toast("Browser alert failed. Open the bell for your in-app reminder.");
  } finally {
    sending = false;
  }
}
async function scan() {
  modal(
    "Scan a label",
    `<p>Take a clear photo of the printed date and product name. English text recognition runs on your device.</p>
 <label class="upload">${ico("camera", 32)} Choose a photo<input id="file" type="file" accept="image/*"></label><div id="reading" aria-live="polite"></div>${button("add", "Enter manually", "pencil", "link")}`,
  );
  $("#file").onchange = async (e) => {
    const file = e.target.files[0],
      out = $("#reading");
    if (!file) return;
    e.target.value = "";
    e.target.disabled = true;
    out.textContent = "Starting scanner…";
    let worker, timer, failed;
    try {
      const base = location.origin;
      const bundled = window.ocrAssets?.();
      const failure = new Promise((_, reject) => {
        failed = reject;
        timer = setTimeout(() => reject(new Error("Scanner timed out")), 60000);
      });
      const starting = createWorker("eng", 1, {
        workerPath: bundled?.workerPath || base + "/worker.min.js",
        workerBlobURL: false,
        corePath: base + "/tesseract-core-lstm.wasm.js",
        langPath: base,
        cacheMethod: "none",
        errorHandler: failed,
        logger: (m) => {
          out.textContent =
            m.status === "recognizing text"
              ? "Reading " + Math.round(m.progress * 100) + "%"
              : "Preparing scanner…";
        },
      });
      worker = await Promise.race([starting, failure]).catch((error) => {
        starting.then((late) => late.terminate()).catch(() => {});
        throw error;
      });
      const text = await Promise.race([readLabel(worker, file), failure]);
      const lines = text
        .split("\n")
        .map((s) => s.replace(/\s+/g, " ").trim())
        .filter(Boolean);
      const detectedDate = dateFromLabel(lines);
      const { exp } = detectedDate;
      const product = productFromLabel(lines);
      const valid =
        exp &&
        !isNaN(Date.parse(exp)) &&
        new Date(exp).toISOString().slice(0, 10) === exp;
      out.innerHTML = `<div class="note"><strong>${esc(product.name || "Food name unclear")}</strong><p>${product.name ? "Check the suggestion before saving." : "Try a close-up of the product name or type it during review."} ${valid ? "Verify the date against the label." : "Enter any use-by or best-before date manually."}</p></div><pre>${esc(text || "No text detected. Try a brighter photo or crop the label.")}</pre><label>Confirm product name<input id="scan-name" maxlength="60" value="${esc(product.name)}" placeholder="Type the name printed on the package" list="scan-names"></label><datalist id="scan-names">${lines.filter(line => line.length >= 3 && line.length <= 60).map(line => `<option value="${esc(line)}"></option>`).join("")}</datalist>${button("review", "Review item", "check")}`;
      out.querySelector("button").onclick = () =>
        edit({
          ...product,
          name: out.querySelector("#scan-name").value.trim(),
          exp: valid ? exp : "",
          type: detectedDate.type,
        });
    } catch {
      out.textContent =
        "Could not read this image. Try a JPG or enter manually.";
    } finally {
      clearTimeout(timer);
      e.target.disabled = false;
      await worker?.terminate();
    }
  };
}
dialog.onclose = () => {
  if (!dialog.open) {
    document.body.append($("#toast"));
    dialog.replaceChildren();
  }
};
document.addEventListener("input", (e) => {
  if (e.target.closest("#edit")) updateDeadline();
  if (e.target.closest("#shop")) {
    const x = values($("#shop"));
    $("#hint").innerHTML =
      x.name.trim() && x.qty
        ? '<div class="note">' + plan(x).tip + "</div>"
        : "";
  }
  if (e.target.id === "q" || e.target.id === "filter") {
    query = $("#q").value;
    filter = $("#filter").value;
    $("#results").innerHTML = results();
    icons();
  }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (served && !uid) return;
  const f = e.target,
    v = values(f),
    x = db.items.find((a) => a.id === f.dataset.id);
  if (f.id === "settings") {
    Object.assign(db, v);
    commit("Settings saved");
  }
  if (f.id === "edit") {
    const item = {
      ...v,
      name: v.name.trim(),
      qty: +v.qty,
      price: +v.price,
      id: x?.id || id(),
    };
    if (x) Object.assign(x, item);
    else db.items.push(item);
    db.list = db.list.filter((a) => a.id !== f.dataset.purchase);
    query = "";
    filter = "All items";
    commit("Inventory updated");
  }
  if (f.id === "resolve") {
    const qty = +v.qty,
      price = (x.price * qty) / x.qty;
    db.log.unshift({
      ...x,
      qty,
      price,
      id: id(),
      waste: f.dataset.waste === "1",
      when: date(),
    });
    x.qty = num(x.qty - qty);
    x.price -= price;
    if (!x.qty) db.items = db.items.filter((a) => a !== x);
    commit("Activity recorded");
  }
  if (f.id === "shop") {
    const old = db.list.find(
      (a) => norm(a.name) === norm(v.name) && v.unit === a.unit,
    );
    if (old) old.qty = +v.qty;
    else db.list.push({ ...v, name: v.name.trim(), qty: +v.qty, id: id() });
    commit(old ? "Target updated" : "Added to list");
  }
});
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const [a, k] = b.dataset.act.split(":"),
    x = db.items.find((t) => t.id === k);
  if (served && !uid && !["cloud", "close"].includes(a)) return;
  switch (a) {
    case "go":
      go(+k);
      break;
    case "close":
      dialog.close();
      break;
    case "cloud": {
      const { openCloud } = await import("./cloud-ui.js");
      await openCloud({
        modal,
        escape: esc,
        resolve: (local) => sync?.resolve(local),
        statusText: () => syncMessage,
      });
      break;
    }
    case "settings":
      settings();
      break;
    case "switch":
      demo = !demo;
      localStorage.mode = demo ? "demo" : "personal";
      load();
      go(0);
      remind();
      break;
    case "reset":
      modal(
        "Reset demo kitchen?",
        `<p>Replace changes in the demo with fresh sample data? Your personal kitchen will stay as it is.</p>${button("confirmreset", "Reset demo")}`,
      );
      break;
    case "confirmreset":
      if (demo) {
        db = starter(true);
        commit("Demo restored");
      }
      break;
    case "add":
      edit();
      break;
    case "scan":
      scan();
      break;
    case "item":
      details(x);
      break;
    case "edit":
      edit(x);
      break;
    case "resolve":
    case "discard":
      resolve(x, a === "discard");
      break;
    case "remove":
      modal(
        "Delete record?",
        `<p>Remove ${esc(x.name)} without recording consumption or waste?</p>${button("delete:" + k, "Delete item", "trash-2")}`,
      );
      break;
    case "delete":
      db.items = db.items.filter((t) => t !== x);
      commit("Item removed");
      break;
    case "soon":
      go(1);
      filter = "Use soon";
      render();
      break;
    case "tab":
      tab = k;
      render();
      break;
    case "next":
    case "prev":
      slide =
        (slide + (a === "next" ? 1 : recipes.length - 1)) % recipes.length;
      render();
      break;
    case "cook":
      cook(+k);
      break;
    case "save":
      db.saved = db.saved.includes(+k)
        ? db.saved.filter((t) => t !== +k)
        : [...db.saved, +k];
      save();
      render();
      if (dialog.open) cook(+k);
      toast(db.saved.includes(+k) ? "Recipe bookmarked" : "Bookmark removed");
      break;
    case "drop":
      db.list = db.list.filter((t) => t.id !== k);
      commit("Removed from list");
      break;
    case "buy": {
      const t = db.list.find((t) => t.id === k);
      edit({ ...t, qty: plan(t).remain }, k);
      break;
    }
    case "alerts":
      notifications();
      break;
    case "preview": {
      const due = alerts();
      const message = due.length
        ? due
            .slice(0, 3)
            .map(
              (x) =>
                x.name +
                " · " +
                (days(x) < 0
                  ? "Review date"
                  : days(x) === 0
                    ? "Due today"
                    : days(x) === 1
                      ? "Due tomorrow"
                      : "Due in " + days(x) + " days"),
            )
            .join("\n")
        : "Nothing due in the next three days.";
      modal(
        "Sprout reminder",
        '<p class="note" style="white-space:pre-line">' +
          esc(message) +
          "</p>" +
          button("go:1", "Review inventory", "refrigerator"),
      );
      if (db.notify && canNotify() && Notification.permission === "granted") {
        try {
          await sendReminder("Sprout · Kitchen reminder", message);
        } catch {
          toast(
            "Your reminder is shown here. Check browser notification settings.",
          );
        }
      }
      break;
    }
    case "notify":
      if (db.notify) {
        db.notify = false;
        commit("Browser reminders off");
      } else if ((await Notification.requestPermission()) === "granted") {
        db.notify = true;
        dialog.close();
        await remind(true);
      } else
        toast(
          "In Chrome, tap Site settings → Permissions → Notifications → Allow.",
        );
  }
});
render();
remind();
setInterval(() => {
  if (date() !== renderDay && !dialog.open) {
    render();
    remind();
  }
}, 30000);

if (served) {
  import("./cloud.js")
    .then((cloud) => {
      cloud.foregroundMessages(toast).catch(() => {});
      cloud.watchAccount((user) => {
        if ((user?.uid || null) === (uid || null)) return;
        sync?.stop();
        uid = user?.uid;
        if (dialog.open) dialog.close();
        query = "";
        filter = "All items";
        tab = "All";
        slide = 0;
        if (!uid) {
          sync = accountKitchen = null;
          showStatus("");
          db = starter(false);
          render();
          return;
        }
        demo = false;
        sync = startSync(cloud, uid, {
          empty: () => starter(false),
          status: showStatus,
          render: (kitchen) => {
            accountKitchen = structuredClone(kitchen);
            if (demo) return;
            if (
              dialog.open &&
              !dialog.querySelector(
                "#cloud-status, #reading, #edit[data-id='']",
              )
            ) {
              dialog.close();
              toast(
                "Kitchen updated. Reopen the item to edit the latest copy.",
              );
            }
            db = accountKitchen;
            render();
          },
        });
      });
    })
    .catch(() => toast("Check your connection to sign in."));
}
