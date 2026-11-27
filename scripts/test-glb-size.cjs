// Build and serve the site first. Set BASE_URL and PW to override the server and Playwright module.
const { chromium } = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');

async function check() {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage();
    await page.goto((process.env.BASE_URL || 'http://localhost:8090') + '/glb-to-stl/');
    const bytes = await page.evaluate(async () => {
      const THREE = await import('three');
      const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshStandardMaterial());
      return Array.from(new Uint8Array(await new GLTFExporter().parseAsync(cube, { binary: true })));
    });
    await page.setInputFiles('#file', { name: 'cube.glb', mimeType: 'model/gltf-binary', buffer: Buffer.from(bytes) });
    await page.waitForSelector('#status.ok');
    for (const [override, expected] of [[null, 100], ['1', 0.1], ['25.4', 2.54]]) {
      if (override) await page.selectOption('#scale', override);
      const [download] = await Promise.all([page.waitForEvent('download'), page.click('#download')]);
      const stl = await fs.readFile(await download.path());
      const axes = [[], [], []];
      assert.equal(stl.readUInt32LE(80), 12);
      for (let face = 84; face < stl.length; face += 50) {
        for (let vertex = 0; vertex < 3; vertex++) {
          axes.forEach((values, axis) => values.push(stl.readFloatLE(face + 12 + vertex * 12 + axis * 4)));
        }
      }
      const widths = axes.map(values => Math.max(...values) - Math.min(...values));
      const info = await page.textContent('#info');
      console.log(override || 'default', info, widths);
      assert(widths.every(width => Math.abs(width - expected) < 1e-5));
      assert(info.includes([expected, expected, expected].join(' × ') + ' mm'));
    }
  } finally { await browser.close(); }
}
check().catch(error => { console.error(error); process.exitCode = 1; });
