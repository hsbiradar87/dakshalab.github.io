/* =====================================================================
   DAKSHA LAB – SHARED LAYOUT (header, footer, mobile action bar)
   Change the menu once here and it updates on every page.
   ===================================================================== */

/* =====================================================================
   SITE = settings from config.js + values worked out from them
   ===================================================================== */
const SITE = (() => {
  const c = CONFIG, h = c.hospital;
  const fill = s => s.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, k) => { const v = k.split(".").reduce((o, p) => (o == null ? o : o[p]), c); return v == null ? m : v; });
  const addressLines = [`${c.roomNo}, ${h.name}`, `${h.building}, ${h.road}`, `${h.area}, ${c.city}, ${c.state} ${c.pin}`];
  const mapQuery = `${c.name}, ${h.name}, ${h.building}, ${h.road}, ${c.city} ${c.pin}`;
  return {
    ...c,
    addressLines,
    fullAddress: addressLines.join(", "),
    relationText: c.legal.relation === "part"
      ? `${c.name} is the diagnostic laboratory of ${h.name}.`
      : `${c.name} is an independently owned and managed laboratory operating from rented space inside the ${h.name} premises. It is not part of ${h.name}; all tests, reports, bills and patient data are the sole responsibility of ${c.name}.`,
    landmark: `Inside ${h.name} premises`,
    locationShort: `${h.name}, ${h.road}, ${c.city}`,
    hospital: { ...h, address: `${h.building}, ${h.road}, ${h.area}, ${c.city}, ${c.state} ${c.pin}` },
    howToReach: c.howToReach.map(fill),
    mapEmbedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=${c.mapZoom}&output=embed`,
  };
})();

const NAV_T = (SITE.text && SITE.text.nav) || {};
const NAV = [
  { href: "index.html",    label: NAV_T.home || "Home",      page: "home" },
  { href: "tests.html",    label: NAV_T.tests || "Tests",     page: "tests" },
  { href: "packages.html", label: NAV_T.packages || "Packages",  page: "packages" },
  { href: "book.html",     label: NAV_T.book || "Book Appointment", page: "book" },
  { href: "about.html",    label: NAV_T.about || "About",     page: "about" },
  { href: "faq.html",      label: NAV_T.faq || "FAQ",       page: "faq" },
  { href: "contact.html",  label: NAV_T.contact || "Contact",   page: "contact" },
];

/* ---------- small helpers used by every page ---------- */
const inr = n => "₹" + Number(n).toLocaleString("en-IN");
/* a price of 0 (or empty) means it is not set yet */
const priceText = n => (n > 0 ? inr(n) : (SITE.text.tests || {}).noPrice || "Ask for price");
/* {{setting}} → value from config.js (repeats so settings inside settings also work) */
const tpl = str => { let out = String(str); for (let i = 0; i < 3 && out.includes("{{"); i++) out = out.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, k) => { const v = k.split(".").reduce((o, p) => (o == null ? o : o[p]), SITE); return v == null ? m : v; }); return out; };
const waUrl = msg => "https://wa.me/" + SITE.whatsapp + "?text=" + encodeURIComponent(tpl(msg));
const telUrl = () => "tel:+" + SITE.phone;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const directionsUrl = () => "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(SITE.name + ", " + SITE.hospital.name + ", " + SITE.hospital.address);
const fastingText = f => (!f ? "No fasting needed" : f + " hrs fasting");

const ICON = {
  wa: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>',
  phone: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
  home: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  cal: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg>',
  flask: '<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.5 14h9"/></svg>',
};

/* ---------- hours helpers ---------- */
const is24h = h => h.open === "00:00" && (h.close === "24:00" || h.close === "23:59");
const fmtTime = t => { let [h, m] = t.split(":").map(Number); const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + String(m).padStart(2, "0") + " " + ap; };
const hoursText = h => (is24h(h) ? "Open 24 hours" : fmtTime(h.open) + " – " + fmtTime(h.close));

/* ---------- open / closed status in India time ---------- */
function openStatus() {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const day = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
  const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const fmt = t => { let [h, m] = t.split(":").map(Number); const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + String(m).padStart(2, "0") + " " + ap; };
  const today = SITE.hours.find(h => h.days.includes(day));
  if (today && is24h(today)) return { open: true, text: "Open 24 hours" };
  if (today && mins >= toMin(today.open) && mins < toMin(today.close)) return { open: true, text: "Open now · until " + fmt(today.close) };
  if (today && mins < toMin(today.open)) return { open: false, text: "Closed · opens " + fmt(today.open) };
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7, h = SITE.hours.find(x => x.days.includes(d));
    if (h) return { open: false, text: "Closed · opens " + (i === 1 ? "tomorrow " : "") + fmt(h.open) };
  }
  return { open: false, text: "Closed" };
}

/* ---------- header ---------- */
function setFavicon() {
  if (!SITE.logo) return;
  let link = document.querySelector('link[rel="icon"]');
  if (!link) { link = document.createElement("link"); link.rel = "icon"; document.head.appendChild(link); }
  link.href = SITE.logo;
}

function renderHeader() {
  const page = document.body.dataset.page;
  const st = openStatus();
  const links = NAV.map(n => `<a href="${n.href}" class="${n.page === page ? "text-teal-700 font-semibold" : "text-slate-600 hover:text-teal-700"}">${esc(n.label)}</a>`).join("");
  const mobileLinks = NAV.map(n => `<a href="${n.href}" class="block rounded-lg px-3 py-3 ${n.page === page ? "bg-teal-50 font-semibold text-teal-800" : "text-slate-700 hover:bg-slate-50"}">${esc(n.label)}</a>`).join("");
  const el = document.getElementById("site-header");
  if (!el) return;
  el.outerHTML = `
  ${SITE.holidayNote ? `<div class="bg-amber-400 px-4 py-2 text-center text-xs font-semibold text-amber-950 sm:text-sm">📢 ${esc(tpl(SITE.holidayNote))}</div>` : ""}
  ${SITE.offer.show ? `<div class="bg-teal-800 px-4 py-2 text-center text-xs font-medium text-white sm:text-sm">${esc(tpl(SITE.offer.text))} <a href="${SITE.offer.link || "book.html"}" class="ml-1 underline">${esc(NAV_T.offerLink || "View offer")}</a></div>` : ""}
  <header class="sticky top-0 z-40 border-b border-slate-200 bg-white">
    <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
      <a href="index.html" class="flex items-center gap-2">
        ${SITE.logo ? `<img src="${esc(SITE.logo)}" alt="${esc(SITE.name)} logo" width="40" height="40" class="h-10 w-10 rounded-lg object-contain">` : `<span class="grid h-9 w-9 place-items-center rounded-lg bg-teal-700 text-white">${ICON.flask}</span>`}
        <span class="leading-tight"><span class="block text-lg font-bold text-slate-900">${esc(SITE.name)}</span><span class="block text-xs text-slate-500">${esc(SITE.tagline)}</span></span>
      </a>
      <nav class="hidden items-center gap-6 text-sm lg:flex">${links}</nav>
      <div class="flex items-center gap-2">
        <span class="hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium sm:inline-flex ${st.open ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}"><span class="h-2 w-2 rounded-full ${st.open ? "bg-emerald-500" : "bg-slate-400"}"></span>${st.text}</span>
        <a href="book.html" class="btn-primary hidden !py-2 text-sm sm:inline-flex">${esc(NAV_T.bookButton || "Book Test")}</a>
        <button id="menu-btn" class="grid h-10 w-10 place-items-center rounded-lg ring-1 ring-slate-300 lg:hidden" aria-label="Open menu" aria-expanded="false">
          <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
    </div>
    <div id="mobile-menu" class="hidden border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
      <p class="mb-2 inline-flex items-center gap-1.5 text-xs font-medium ${st.open ? "text-emerald-700" : "text-slate-500"}"><span class="h-2 w-2 rounded-full ${st.open ? "bg-emerald-500" : "bg-slate-400"}"></span>${st.text}</p>
      ${mobileLinks}
    </div>
  </header>`;
  const btn = document.getElementById("menu-btn"), menu = document.getElementById("mobile-menu");
  btn.addEventListener("click", () => { const open = menu.classList.toggle("hidden") === false; btn.setAttribute("aria-expanded", open); });
}

/* ---------- footer ---------- */
function renderFooter() {
  const el = document.getElementById("site-footer");
  if (!el) return;
  const fmt = t => { let [h, m] = t.split(":").map(Number); const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + String(m).padStart(2, "0") + " " + ap; };
  const hours = SITE.hours.map(h => `<div class="flex justify-between gap-4"><dt>${esc(h.label)}</dt><dd class="text-white">${hoursText(h)}</dd></div>`).join("");
  el.outerHTML = `
  <footer class="bg-slate-900 pb-20 text-slate-300 lg:pb-0">
    <div class="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <p class="flex items-center gap-2 text-lg font-bold text-white">${SITE.logo ? `<img src="${esc(SITE.logo)}" alt="" width="32" height="32" class="h-8 w-8 object-contain">` : ""}${esc(SITE.name)}</p>
        <p class="mt-1 text-sm">${esc(SITE.tagline)}</p>
        <address class="mt-4 text-sm not-italic leading-relaxed">${SITE.addressLines.map(esc).join("<br>")}<br>${esc(SITE.landmark)}</address>
        <div class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold"><a href="${directionsUrl()}" target="_blank" rel="noopener" class="text-teal-300 hover:underline">${esc(NAV_T.directions || "Get directions →")}</a><a href="${SITE.hospital.mapsLink}" target="_blank" rel="noopener" class="text-slate-300 hover:underline">${esc(SITE.hospital.name)} on Maps</a></div>
      </div>
      <div>
        <p class="font-semibold text-white">${esc(NAV_T.workingHours || "Working Hours")}</p>
        <dl class="mt-4 space-y-2 text-sm">${hours}</dl>
      </div>
      <div>
        <p class="font-semibold text-white">${esc(NAV_T.quickLinks || "Quick Links")}</p>
        <ul class="mt-4 grid grid-cols-2 gap-2 text-sm">${NAV.map(n => `<li><a href="${n.href}" class="hover:text-white">${esc(n.label)}</a></li>`).join("")}</ul>
      </div>
      <div>
        <p class="font-semibold text-white">${esc(NAV_T.contactTitle || "Contact")}</p>
        <ul class="mt-4 space-y-2 text-sm">
          <li>Phone: <a href="${telUrl()}" class="text-white hover:underline">${esc(SITE.phoneDisplay)}</a></li>
          <li>WhatsApp: <a href="${waUrl(SITE.messages.general)}" target="_blank" rel="noopener" class="text-white hover:underline">Chat with us</a></li>
          <li>Email: <a href="mailto:${SITE.email}" class="text-white hover:underline">${esc(SITE.email)}</a></li>
        </ul>
        ${socialLinks()}
        <p class="mt-4 text-xs text-slate-400">${esc(SITE.kpmeRegNo)}</p>
      </div>
    </div>
    <div class="border-t border-white/10">
      <div class="mx-auto max-w-6xl space-y-2 px-4 py-5 text-xs leading-relaxed text-slate-400">
        <p>${esc(tpl((SITE.text.footer || {}).emergency || ""))}</p>
        <p>${esc(tpl((SITE.text.footer || {}).infoOnly || ""))} <a href="policies.html#info-only" class="underline hover:text-white">Details</a></p>
        <p>${esc(SITE.relationText)}</p>
      </div>
    </div>
    <div class="border-t border-white/10">
      <div class="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:justify-between">
        <p>© ${new Date().getFullYear()} ${esc(SITE.name)}, Bagalkot. ${esc((SITE.text.footer || {}).rights || "")}</p>
        <p class="flex flex-wrap gap-x-3 gap-y-1"><a href="policies.html#disclaimer" class="hover:text-white">Medical Disclaimer</a><a href="policies.html#privacy" class="hover:text-white">Privacy Policy</a><a href="policies.html#terms" class="hover:text-white">Terms</a><a href="policies.html#refunds" class="hover:text-white">Refunds</a></p>
      </div>
    </div>
  </footer>

  <!-- Mobile bottom action bar -->
  <nav class="fixed inset-x-0 bottom-0 z-50 grid grid-cols-3 border-t border-slate-200 bg-white text-xs font-semibold lg:hidden" aria-label="Quick actions">
    <a href="${telUrl()}" class="flex flex-col items-center gap-1 py-2.5 text-slate-700">${ICON.phone}${esc(NAV_T.barCall || "Call")}</a>
    <a href="${waUrl(SITE.messages.book)}" target="_blank" rel="noopener" class="flex flex-col items-center gap-1 py-2.5 text-green-700">${ICON.wa}${esc(NAV_T.barWhatsApp || "WhatsApp")}</a>
    <a href="book.html" class="flex flex-col items-center gap-1 bg-teal-700 py-2.5 text-white">${ICON.cal}${esc(NAV_T.book || "Book Appointment")}</a>
  </nav>

  <!-- Desktop floating WhatsApp -->
  <a href="${waUrl(SITE.messages.book)}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp"
     class="fixed bottom-6 right-6 z-50 hidden h-14 w-14 place-items-center rounded-full bg-green-600 text-white shadow-lg hover:bg-green-700 lg:grid">${ICON.wa.replace("h-5 w-5", "h-7 w-7")}</a>`;
}

/* ---------- social links (only those filled in config.js) ---------- */
function socialLinks() {
  const items = Object.entries(SITE.social || {}).filter(([, url]) => url);
  if (!items.length) return "";
  return `<p class="mt-4 flex gap-3 text-sm">${items.map(([k, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener" class="capitalize text-white hover:underline">${esc(k)}</a>`).join("")}</p>`;
}

/* ---------- lists from settings: <ul data-list="text.x.y"><template><li>{{.}}</li></template></ul> ---------- */
function renderLists() {
  document.querySelectorAll("[data-list]").forEach(el => {
    const t = el.querySelector("template"); if (!t) return;
    const items = el.dataset.list.split(".").reduce((o, k) => (o == null ? o : o[k]), SITE) || [];
    const html = t.innerHTML;
    el.innerHTML = items.map(it => typeof it === "object"
      ? html.replace(/\{\{\.(\w+)\}\}/g, (m, k) => esc(it[k] ?? ""))
      : html.replace(/\{\{\.\}\}/g, esc(it))).join("");
  });
}

/* ---------- replace {{setting}} in page text, links, titles ---------- */
function fillTemplates() {
  document.title = tpl(document.title);
  document.querySelectorAll('meta[content*="{{"]').forEach(m => m.content = tpl(m.content));
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) if (n.nodeValue.includes("{{")) n.nodeValue = tpl(n.nodeValue);
  document.querySelectorAll("body *").forEach(el => { for (const a of el.attributes) if (a.value.includes("{{")) a.value = tpl(a.value); });
}

/* ---------- Google business info, built from config.js ---------- */
function addStructuredData() {
  const d = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const data = {
    "@context": "https://schema.org", "@type": "MedicalBusiness", name: SITE.name, url: SITE.siteUrl,
    telephone: "+" + SITE.phone, email: SITE.email, hasMap: SITE.mapsLink,
    address: { "@type": "PostalAddress", streetAddress: `${SITE.roomNo}, ${SITE.hospital.name}, ${SITE.hospital.building}, ${SITE.hospital.road}, ${SITE.hospital.area}`, addressLocality: SITE.city, addressRegion: SITE.state, postalCode: SITE.pin, addressCountry: "IN" },
    openingHours: SITE.hours.map(h => h.days.map(x => d[x]).join(",") + " " + (is24h(h) ? "00:00-23:59" : h.open + "-" + h.close)),
    containedInPlace: { "@type": "Hospital", name: SITE.hospital.name, address: SITE.hospital.address, hasMap: SITE.hospital.mapsLink },
  };
  const s = document.createElement("script"); s.type = "application/ld+json"; s.textContent = JSON.stringify(data);
  document.head.appendChild(s);
}

/* ---------- fill simple placeholders: data-site="phoneDisplay", data-wa="message" ---------- */
function fillPlaceholders() {
  document.querySelectorAll("[data-site]").forEach(el => { el.textContent = tpl("{{" + el.dataset.site + "}}"); });
  document.querySelectorAll("[data-wa]").forEach(a => { a.href = waUrl(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });
  document.querySelectorAll("[data-tel]").forEach(a => { a.href = telUrl(); });
  document.querySelectorAll("[data-icon]").forEach(el => { el.outerHTML = ICON[el.dataset.icon] || ""; });
}

/* ---------- location block: <div data-location="full"></div> or "compact" ---------- */
function renderLocation() {
  const LT = (SITE.text && SITE.text.contact) || {};
  document.querySelectorAll("[data-location]").forEach(el => {
    const compact = el.dataset.location === "compact";
    const map = `<div class="relative overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200 ${compact ? "h-48" : "h-72 md:h-full md:min-h-96"}">
        <iframe src="${esc(SITE.mapEmbedUrl)}" class="absolute inset-0 h-full w-full border-0" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen title="Map: ${esc(SITE.name)}, ${esc(SITE.hospital.name)}"></iframe>
      </div>`;
    const buttons = `
      <a href="${directionsUrl()}" target="_blank" rel="noopener" class="btn-primary !py-2.5 text-sm">${esc(LT.directionsButton || "📍 Directions")}</a>
      <a href="${SITE.mapsLink}" target="_blank" rel="noopener" class="btn-outline !py-2.5 text-sm">${esc(LT.mapsButton || "View on Google Maps")}</a>`;
    if (compact) {
      el.innerHTML = `<div class="card"><h2 class="font-semibold text-slate-900">${esc(LT.whereTitle || "Where to find us")}</h2>
        <address class="mt-2 text-sm not-italic text-slate-700">${SITE.addressLines.map(esc).join("<br>")}</address>
        <div class="mt-4">${map}</div><div class="mt-4 grid grid-cols-2 gap-2">${buttons}</div></div>`;
      return;
    }
    el.innerHTML = `<div class="grid gap-6 md:grid-cols-2">
      <div class="space-y-5">
        <div class="card">
          <p class="chip bg-teal-50 text-teal-800">🏥 ${esc(SITE.landmark)}</p>
          <h3 class="mt-3 text-lg font-semibold text-slate-900">${esc(SITE.name)}</h3>
          <address class="mt-1 not-italic text-slate-700">${SITE.addressLines.map(esc).join("<br>")}</address>
          <div class="mt-4 grid grid-cols-2 gap-2">${buttons}</div>
          <div class="mt-2 grid grid-cols-2 gap-2">
            <a data-tel href="${telUrl()}" class="btn-outline !py-2.5 text-sm">${esc(LT.callButton || "📞 Call")}</a>
            <a href="https://wa.me/?text=${encodeURIComponent(SITE.name + " – " + SITE.addressLines.join(", ") + "\n" + SITE.mapsLink)}" target="_blank" rel="noopener" class="btn-wa-outline !py-2.5 text-sm">${esc(LT.shareButton || "Share location")}</a>
          </div>
        </div>
        <div class="card">
          <h3 class="font-semibold text-slate-900">${esc(LT.howToReachTitle || "How to reach us")}</h3>
          <ol class="mt-3 space-y-3">${SITE.howToReach.map((t, i) => `<li class="flex gap-3 text-sm text-slate-700"><span class="step !h-7 !w-7 text-xs">${i + 1}</span><span class="pt-1">${esc(t)}</span></li>`).join("")}</ol>
          <a href="${SITE.hospital.mapsLink}" target="_blank" rel="noopener" class="mt-4 inline-block text-sm font-semibold text-teal-700 hover:underline">${esc(tpl(LT.hospitalLink || "View {{hospital.name}} on Google Maps →"))}</a>
        </div>
        ${SITE.reviewLink ? `<a href="${SITE.reviewLink}" target="_blank" rel="noopener" class="btn-outline w-full">⭐ Rate us on Google</a>` : ""}
      </div>
      ${map}
    </div>`;
  });
}

/* the grey loading shapes are normally removed at the end of app.js; this is the safety net */
window.addEventListener("load", () => document.documentElement.classList.remove("loading"));

renderLists();
fillTemplates();
setFavicon();
renderHeader();
renderFooter();
renderLocation();
fillPlaceholders();
if (document.body.dataset.page === "home") addStructuredData();
