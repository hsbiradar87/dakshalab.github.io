/* Checks config.js and data.js: catches typing mistakes after an update. No browser needed. */
const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const ROOT = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const load = () => vm.runInNewContext(`${read("config.js")}\n${read("data.js")}\nJSON.stringify({ CONFIG, CATEGORIES, TESTS, PACKAGES, FAQS, TESTIMONIALS, GALLERY })`);
const D = JSON.parse(load());

test("phone numbers are 91 + 10 digits", () => {
  for (const k of ["phone", "whatsapp"]) assert.match(D.CONFIG[k], /^91[6-9]\d{9}$/, k);
});
test("every test has an id, a name, a valid price and a known category", () => {
  for (const t of D.TESTS) {
    assert.ok(t.id && t.name && (t.price || 0) >= 0, JSON.stringify(t));
    assert.ok(D.CATEGORIES.includes(t.category), `${t.name}: unknown category "${t.category}"`);
  }
});
test("every package has an id, a name, and a price below its crossed-out price", () => {
  for (const p of D.PACKAGES) {
    assert.ok(p.id && p.name && (p.price || 0) >= 0, JSON.stringify(p));
    if (p.mrp && p.price) assert.ok(p.price < p.mrp, `${p.name}: price is not below the crossed-out price`);
  }
});
test("no test or package id is used twice", () => {
  for (const list of [D.TESTS, D.PACKAGES]) assert.strictEqual(new Set(list.map(x => x.id)).size, list.length);
});
test("logo, banner and photos exist", () => {
  const files = [D.CONFIG.logo, D.CONFIG.banner.show && D.CONFIG.banner.src, ...D.GALLERY.map(g => g.src)].filter(f => f && !/^https?:/.test(f));
  for (const f of files) assert.ok(fs.existsSync(path.join(ROOT, f)), `${f} is missing`);
});
test("sitemap, preview image and page-not-found page use the website address in config.js", () => {
  const site = D.CONFIG.siteUrl;
  const locs = [...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  assert.ok(locs.length);
  for (const l of locs) {
    assert.ok(l.startsWith(site), l);
    assert.ok(fs.existsSync(path.join(ROOT, l.slice(site.length) || "index.html")), `${l} has no page`);
  }
  assert.ok(read("index.html").includes(`${site}og-image.png`));
  assert.ok(read("404.html").includes(`<base href="${new URL(site).pathname}">`));
});
test("no secret keys in the public files", () => {
  for (const f of fs.readdirSync(ROOT).filter(f => /\.(js|html|css|md)$/.test(f)))
    assert.doesNotMatch(read(f), /AIza[\w-]{30,}|gh[pousr]_\w{30,}|github_pat_\w+|sk-[\w-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY/, f);
});
