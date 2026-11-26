import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve, sep } from 'node:path';
import { once } from 'node:events';

// Serve the real built output without external integrations. Bind only to loopback.
export async function serve(root, run) {
  const mime = { html: 'text/html; charset=utf-8', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2' };
  const server = createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
      const path = resolve(root, '.' + pathname + (pathname.endsWith('/') ? 'index.html' : ''));
      if (!path.startsWith(root + sep)) throw new Error('Path outside static root');
      const body = await readFile(path);
      res.writeHead(200, { 'Content-Type': mime[path.split('.').pop()] || 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    return await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((done) => { server.close(done); server.closeAllConnections(); });
  }
}

export async function verifyFigures(result, rows, width, origin) {
  const { items, viewport, pageWidth } = result;
  assert.equal(viewport, width, 'responsive viewport is not scaled down');
  assert.ok(pageWidth <= viewport + 1, `no horizontal document overflow at ${width}`);
  assert.equal(items.length, rows.length, 'exactly the two lesson figures');
  for (const [index, expected] of rows.entries()) {
    const { text, caption, captionBox, captionFits, src, alt, natural, image, outer } = items[index];
    assert.ok(caption.includes(expected.caption), `${expected.label}: exact visible caption`);
    assert.ok(text.includes(expected.label), `${expected.label}: exact visible label`);
    if (expected.notice) assert.match(text, new RegExp(expected.notice, 'iu'), `${expected.label}: visible prototype notice`);
    assert.match(alt, new RegExp(expected.alt, 'iu'), `${expected.label}: descriptive alternate text`);
    const [naturalWidth, naturalHeight] = expected.pixels.split('x').map(Number);
    assert.deepEqual(natural, [naturalWidth, naturalHeight], `${expected.label}: decoded dimensions`);
    const cap = Number(expected.cap);
    assert.ok(image.width > 0 && image.width <= cap + 0.05 && Math.abs(image.height - image.width * naturalHeight / naturalWidth) < 1,
      `${expected.label}: displays at no more than 2× source density cap without distortion`);
    assert.ok(captionFits && captionBox.width > 0 && captionBox.left >= -1 && captionBox.right <= viewport + 1,
      `${expected.label}: caption is laid out without clipping or overflow at ${width}`);
    assert.ok(outer.left >= -1 && outer.right <= viewport + 1);
    assert.equal(new URL(src).origin, origin, `${expected.label}: site-local crop`);
    const response = await fetch(src, { signal: AbortSignal.timeout(4000), redirect: 'error' });
    assert.equal(response.status, 200, `${expected.label}: served crop response`);
    assert.equal(createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex'), expected.sha256,
      `${expected.label}: byte-identical served source`);
  }
  const [first, second] = items;
  assert.ok(width >= 1000
    ? second.image.left >= first.image.right - 1 && second.image.top < first.image.bottom
    : second.outer.top >= first.outer.bottom - 1,
  'Lesson 01 first/left on desktop and first/above on mobile');
}
