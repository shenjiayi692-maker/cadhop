// Phone: after a sample (or file) opens, the page scrolls so the preview is on screen (src/app.js revealPreview).
// Without it the preview starts below the first screen at 375 × 812 and users may think nothing happened.
module.exports = async ({ page, BASE, step, ok, L, loaded }) => {
  if ((page.viewportSize() || {}).width >= 768) return; // phone run only
  await step('phone: preview scrolled into view after a sample', async () => {
    await page.goto(BASE + '/stl-to-step/');
    await page.click('#samples button[data-sample]'); await loaded();
    const inView = () => page.evaluate(() => { const c = document.querySelector('#viewer canvas'); if (!c) return null; const r = c.getBoundingClientRect(); return { top: Math.round(r.top), h: innerHeight, y: Math.round(scrollY) }; });
    await page.waitForFunction(() => { const c = document.querySelector('#viewer canvas'); if (!c) return false; const t = c.getBoundingClientRect().top; return t >= 0 && t < innerHeight * 0.2; }, null, { timeout: 5000 })
      .catch(async () => { throw new Error('canvas not in view: ' + JSON.stringify(await inView())); });
    const v = await inView();
    ok(L('phone: preview scrolled into view after a sample'), `/stl-to-step/ sample: canvas top ${v.top}px of ${v.h}px (scrolled ${v.y}px)`);
  });
};
