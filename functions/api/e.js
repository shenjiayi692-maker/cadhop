// Anonymous usage counter (Cloudflare Pages Function + D1, binding "DB" → shared database "site-events").
// Same table as the other sites: counts(day, site, page, event, detail, n). Stores only daily totals.
// No IP address, file name, file content or cookie is stored; nothing identifies a visitor.
// Events: view (detail = traffic source), open, open_ok, open_fail, export_ok, export_fail (detail = "from:to"); sample, sample_ok, sample_fail = the "try a sample" button (export detail then starts with "sample:").
// open_fail / sample_fail detail = "<reason>:<ext>" (reason: parse, memory, empty, engine) or "unsupported:<ext>"; generator pages: "gen:<name>".
// nogl = the browser could not show the 3D preview (no WebGL); the file was still read (detail = file type, "sample:<ext>" or "gen:<name>"); once per page view.
// want = a press on a "Missing something?" button shown after a download (detail = "batch:<format>" or "surfaces:<format>").
// cost_edit (cost panel, /3d-print-cost-calculator/; detail file|manual) and parts_edit (parts panel, /step-file-viewer/; detail = action): first use per page view.
const EVENTS = ['view', 'open', 'open_ok', 'open_fail', 'export_ok', 'export_fail', 'sample', 'sample_ok', 'sample_fail', 'cost_edit', 'parts_edit', 'nogl', 'want', 'measure_edit'];
const clean = (s, max) => String(s || '').toLowerCase().replace(/[^a-z0-9_.:/-]+/g, '').slice(0, max);

export async function onRequestPost({ request, env }) {
  const host = new URL(request.url).hostname.replace(/^www\./, '');
  // only count requests made by our own pages
  const origin = request.headers.get('origin') || request.headers.get('referer') || '';
  let fromHost = '';
  try { fromHost = new URL(origin).hostname.replace(/^www\./, ''); } catch (_) { /* ignore */ }
  if (fromHost !== host || !env.DB) return new Response(null, { status: 204 });
  let body;
  try { body = JSON.parse(await request.text()); } catch (_) { return new Response(null, { status: 204 }); }
  const event = clean(body.e, 32);
  if (clean(body.t, 40) !== 'cadhop' || !EVENTS.includes(event)) return new Response(null, { status: 204 });
  const page = clean(body.p, 80) || '/';
  const detail = clean(body.d, 40);
  const day = new Date().toISOString().slice(0, 10);
  await env.DB.prepare(
    'INSERT INTO counts (day, site, page, event, detail, n) VALUES (?, ?, ?, ?, ?, 1) ' +
    'ON CONFLICT (day, site, page, event, detail) DO UPDATE SET n = n + 1'
  ).bind(day, host, page, event, detail).run();
  return new Response(null, { status: 204 });
}
