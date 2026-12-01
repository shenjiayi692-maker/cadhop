// Live check: /3d-print-cost-calculator/ — cost panel with typed grams, then a 20 mm cube STL (8 cm³).
module.exports = async (c) => {
  const { page, BASE, step, ok, L, loaded, shown, near, fs, path, out } = c;
  const v = (id) => page.$eval('#' + id, (e) => Number(e.dataset.v));

  await step('3D print cost: typed grams', async () => {
    const r = await page.goto(BASE + '/3d-print-cost-calculator/'); if (r.status() !== 200) throw new Error('status ' + r.status());
    await page.waitForSelector('#cGrams', { state: 'visible', timeout: 30000 });
    if (!(await shown('addonWrap'))) throw new Error('cost panel not shown');
    await page.selectOption('#cMat', 'pla');
    const set = { cPpk: '20', cWatts: '120', cKwh: '0.15', cWear: '0', cFail: '10', cLrate: '0', cLmin: '0', cHours: '2', cMins: '0', cGrams: '100' };
    if (await page.isChecked('#cProfitOn')) await page.uncheck('#cProfitOn');
    for (const id in set) await page.fill('#' + id, set[id]);
    // 100 g × 20/kg = 2.00; 2 h × 120 W × 0.15 = 0.036; +10% → 2.2396
    const got = { material: await v('cMaterial'), elec: await v('cElec'), total: await v('cTotal'), price: await v('cPrice') };
    if (!near(got.material, 2, 1e-6) || !near(got.elec, 0.036, 1e-6) || !near(got.total, 2.2396, 1e-6) || !near(got.price, 2.2396, 1e-6)) throw new Error(JSON.stringify(got));
    if (!(await page.isHidden('#cProfitBox'))) throw new Error('profit settings shown while "Add a profit" is off');
    if (!near(await v('cPrice'), got.total, 1e-9)) throw new Error('price without profit should equal the cost');
    await page.check('#cProfitOn'); await page.selectOption('#cPtype', 'pct'); await page.fill('#cMarkup', '50');
    const p = await v('cPrice'); if (!near(p, 3.3594, 1e-6)) throw new Error('price with 50% profit ' + p);
    await page.selectOption('#cPtype', 'fixed'); await page.fill('#cPfixed', '5');
    const pf = await v('cPrice'); if (!near(pf, 2.2396 + 5, 1e-4)) throw new Error('price with fixed profit 5: ' + pf);
    const pfText = (await page.textContent('#cPrice')).trim();
    await page.uncheck('#cProfitOn');
    ok(L('3D print cost: typed grams'), `100 g, 2 h → cost ${(await page.textContent('#cTotal')).trim()}; profit off = cost, +50% → $3.36, +$5 fixed → ${pfText}`);
  });

  await step('3D print cost: STL cube estimate', async () => {
    // binary STL of a closed 20 mm cube (12 triangles, outward faces)
    const P = []; for (const z of [0, 20]) for (const y of [0, 20]) for (const x of [0, 20]) P.push([x, y, z]);
    const I = [0, 2, 3, 0, 3, 1, 4, 5, 7, 4, 7, 6, 0, 1, 5, 0, 5, 4, 2, 6, 7, 2, 7, 3, 0, 4, 6, 0, 6, 2, 1, 3, 7, 1, 7, 5];
    const b = Buffer.alloc(84 + 12 * 50); b.writeUInt32LE(12, 80);
    for (let t = 0; t < 12; t++) for (let k = 0; k < 3; k++) P[I[t * 3 + k]].forEach((x, d) => b.writeFloatLE(x, 84 + t * 50 + 12 + k * 12 + d * 4));
    const f = path.join(out, 'cube20.stl'); fs.writeFileSync(f, b);
    await page.fill('#cInfill', '15'); await page.fill('#cShell', '1.2'); await page.selectOption('#cUnit', 'auto');
    await page.setInputFiles('#file', f); await loaded();
    await page.waitForSelector('#cVol', { timeout: 30000 });
    const vol = await v('cVol'), est = await v('cEst'), grams = Number(await page.inputValue('#cGrams'));
    // 8 cm³; shell 24 cm² × 0.12 cm = 2.88 cm³ + 15% of 5.12 → 3.648 cm³ × 1.24 = 4.52 g
    if (!near(vol, 8, 1e-3) || !near(est, 4.5235, 1e-3) || !near(grams, 4.5, 0.05)) throw new Error(JSON.stringify({ vol, est, grams }));
    if (await page.$('.cost .warn')) throw new Error('closed cube reported as not closed');
    const mat = await v('cMaterial'); if (!near(mat, 4.5 / 1000 * 20, 1e-6)) throw new Error('material cost ' + mat);
    ok(L('3D print cost: STL cube estimate'), `20 mm cube → ${vol} cm³, ${est.toFixed(2)} g PLA, filament ${(await page.textContent('#cMaterial')).trim()}`);
  });
};
