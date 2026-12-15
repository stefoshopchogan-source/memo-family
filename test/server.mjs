import http from 'http'; import fs from 'fs'; import path from 'path'; import pg from 'pg';
const root = process.argv[2]; const pool = new pg.Pool({ host: '/tmp', port: 5544, user: 'postgres', database: 'postgres' });
const sigs = {};
const r = await pool.query(`select p.proname, p.proargnames, array(select format_type(t,null) from unnest(p.proargtypes) t) types from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'`);
r.rows.forEach((x) => (sigs[x.proname] = { names: x.proargnames || [], types: x.types }));
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'OPTIONS') { res.writeHead(204, { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }); return res.end(); }
  const m = u.pathname.match(/^\/rest\/v1\/rpc\/(\w+)$/);
  if (m && req.method === 'POST') {
    let b = ''; for await (const c of req) b += c; const args = JSON.parse(b || '{}'); const sg = sigs[m[1]];
    const c = await pool.connect();
    try {
      const parts = sg.names.map((n, i) => `${n} => $${i + 1}::${sg.types[i]}`);
      const vals = sg.names.map((n) => (args[n] !== null && typeof args[n] === 'object' ? JSON.stringify(args[n]) : args[n] ?? null));
      await c.query('set role anon');
      const q = await c.query(`select to_json(public.${m[1]}(${parts.join(',')})) as r`, vals);
      res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }); res.end(JSON.stringify(q.rows[0].r));
    } catch (e) { res.writeHead(400, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }); res.end(JSON.stringify({ message: e.message })); }
    finally { await c.query('reset role').catch(() => {}); c.release(); }
    return;
  }
  let f = path.join(root, u.pathname === '/' ? 'index.html' : u.pathname);
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  const ct = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }[path.extname(f)] || 'application/octet-stream';
  res.writeHead(200, { 'content-type': ct }); fs.createReadStream(f).pipe(res);
}).listen(8787, () => console.log('up'));
