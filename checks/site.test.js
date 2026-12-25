/* Opens the site in a real browser, at the same path as on GitHub Pages. */
const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), BASE = "/dakshalab.github.io/";
const PAGES = ["index", "tests", "packages", "book", "about", "faq", "contact", "policies"].map(p => p + ".html");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };

let server, browser, origin;
test.before(async () => {
  server = http.createServer((q, r) => {
    const p = new URL(q.url, "http://x").pathname;
    let f = path.join(ROOT, p.startsWith(BASE) ? p.slice(BASE.length) || "index.html" : "404.html"), code = 200;
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { f = path.join(ROOT, "404.html"); code = 404; }
    r.writeHead(code, { "content-type": TYPES[path.extname(f)] || "text/plain", "cache-control": "no-store" });
    r.end(fs.readFileSync(f));
  });
  await new Promise(res => server.listen(0, "127.0.0.1", res));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});
test.after(async () => { await browser?.close(); server?.closeAllConnections(); server?.close(); });

/* new visitor; anything outside the site (the Google map) is blocked so the checks do not depend on it */
async function visit(file, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: "block", ...opts });
  await ctx.route(u => u.origin !== origin, r => r.abort());
  const page = await ctx.newPage(), problems = [];
  page.on("pageerror", e => problems.push(e.message));
  page.on("console", m => { if (/Content Security Policy/i.test(m.text())) problems.push(m.text()); });
  page.on("response", r => { if (r.url().startsWith(origin) && r.status() >= 400 && r.request().resourceType() !== "document") problems.push(`${r.status()} ${r.url()}`); });
  await page.goto(origin + BASE + file);
  return { ctx, page, problems };
}

for (const file of PAGES) test(`${file} loads cleanly on a phone and on a computer`, async () => {
  const { ctx, page, problems } = await visit(file);
  assert.ok((await page.locator("h1").first().innerText()).trim());
  assert.ok(!(await page.locator("body").innerText()).includes("{{"), "unfilled {{setting}} on the page");
  assert.strictEqual(await page.locator("html.loading").count(), 0);
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 740 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `sideways scrolling at ${width}px`);
  }
  const links = await page.$$eval("a[href]", (as, o) => as.map(a => a.href).filter(h => h.startsWith(o)), origin);
  for (const l of new Set(links.map(l => l.split(/[?#]/)[0]))) assert.strictEqual((await page.request.get(l)).status(), 200, l);
  assert.deepStrictEqual(problems, []);
  await ctx.close();
});

test("nothing jumps around while a page loads", async () => {
  for (const file of ["index.html", "tests.html", "book.html"]) {
    const { ctx, page } = await visit("policies.html");
    await page.addInitScript(() => { window.shift = 0; new PerformanceObserver(l => l.getEntries().forEach(e => { window.shift += e.value; })).observe({ type: "layout-shift", buffered: true }); });
    await page.route(/\.js$/, async r => { await new Promise(res => setTimeout(res, 300)); await r.continue(); });
    await page.goto(origin + BASE + file);
    await page.waitForTimeout(200);
    const shift = await page.evaluate(() => window.shift);
    assert.ok(shift < 0.1, `${file}: layout shift ${shift}`);
    await ctx.close();
  }
});

test("a wrong address shows a working page-not-found page", async () => {
  const { ctx, page, problems } = await visit("no/such/page");
  assert.match(await page.locator("main").innerText(), /404/);
  assert.match(await page.locator("header a").first().evaluate(a => a.href), /\/dakshalab\.github\.io\/index\.html$/);
  assert.deepStrictEqual(problems, []);
  await ctx.close();
});

test("no price is shown while prices are not set (0)", async () => {
  for (const file of PAGES) {
    const { ctx, page } = await visit(file);
    if (await page.evaluate(() => [...TESTS, ...PACKAGES].some(x => x.price > 0))) { await ctx.close(); return; }
    assert.doesNotMatch(await page.locator("html").innerHTML(), /₹|% off|Infinity|NaN/, file);
    await ctx.close();
  }
});

test("prices, discounts and totals show once they are filled in", async () => {
  const { ctx, page } = await visit("policies.html");
  const priced = fs.readFileSync(path.join(ROOT, "data.js"), "utf8") + "\nTESTS.forEach(t => t.price = 100); PACKAGES.forEach(p => { p.price = 500; p.mrp = 1000; });";
  await page.route(/\/data\.js$/, r => r.fulfill({ contentType: "text/javascript", body: priced }));
  await page.goto(origin + BASE + "packages.html");
  assert.match(await page.locator("#package-grid article").first().innerText(), /₹500[\s\S]*₹1,000[\s\S]*50% off/);
  await page.goto(origin + BASE + "tests.html");
  await page.locator("[data-add]").nth(0).click();
  await page.locator("[data-add]").nth(1).click();
  assert.match(await page.locator("#tray").innerText(), /₹200/);
  await ctx.close();
});

test("search filters the tests, and shows help when nothing matches", async () => {
  const { ctx, page } = await visit("tests.html");
  const all = await page.locator("#test-grid article").count();
  await page.locator("#test-search").pressSequentially("thyroid");
  await page.waitForFunction(n => document.querySelectorAll("#test-grid article").length < n, all);
  assert.ok(await page.locator("#test-grid article").count() > 0);
  await page.fill("#test-search", "zzzz");
  await page.locator("#no-results").waitFor({ state: "visible" });
  await ctx.close();
});

test("booking: checks the form, then opens WhatsApp once with the details", async () => {
  const { ctx, page } = await visit("tests.html");
  await page.locator("[data-add]").first().click();
  await page.locator("[data-book]").click();
  await page.waitForURL(/book\.html/);
  assert.strictEqual(await page.locator("[data-remove]").count(), 1);
  await page.evaluate(() => { window.opened = []; window.open = u => { window.opened.push(u); }; });
  const send = page.locator("#booking-form button[type=submit]");
  await send.click();
  await page.locator("#form-error").waitFor({ state: "visible" });
  await page.fill("#f-name", "Test Patient");
  await page.fill("#f-phone", "9876543210");
  await page.fill("#f-date", "2099-01-01");
  await page.selectOption("#f-slot", { index: 1 });
  await page.check("[name=consent]");
  await send.dblclick();
  await page.locator("#thank-you").waitFor({ state: "visible" });
  const opened = await page.evaluate(() => window.opened);
  assert.strictEqual(opened.length, 1, "a double tap must send one request");
  assert.match(opened[0], /^https:\/\/wa\.me\/91\d{10}\?text=/);
  assert.match(decodeURIComponent(opened[0]), /Test Patient[\s\S]*9876543210/);
  await ctx.close();
});

test("the admin page opens every tab and downloads an update", async () => {
  const { ctx, page, problems } = await visit("dakshalab-bagalkot-admin.html");
  const tabs = page.locator("[data-tab]");
  for (let i = 0; i < await tabs.count(); i++) { await tabs.nth(i).click(); assert.ok(await page.locator("#panel section").count()); }
  await page.locator('#panel input[type=file][multiple]').setInputFiles(path.join(ROOT, "og-image.png"));
  await page.locator('#panel summary img[src^="blob:"]').waitFor();
  assert.match(await page.evaluate(() => S.data.GALLERY.at(-1).src), /\.webp$/);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#download")]);
  assert.match(dl.suggestedFilename(), /^daksha-update-.*\.zip$/);
  assert.deepStrictEqual(problems, []);
  await ctx.close();
});

test("saved copy: works offline, but the admin page never uses it", async () => {
  const { ctx, page } = await visit("index.html", { serviceWorkers: "allow" });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(async () => navigator.serviceWorker.controller && (await (await caches.open("daksha-v1")).keys()).length >= 16);
  await ctx.setOffline(true);
  await page.goto(origin + BASE + "tests.html?q=sugar");
  assert.ok(await page.locator("#test-grid article").count() > 0);
  await assert.rejects(page.goto(origin + BASE + "dakshalab-bagalkot-admin.html"));
  await ctx.close();
});
