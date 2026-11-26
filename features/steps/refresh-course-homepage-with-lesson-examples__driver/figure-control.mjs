import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { inChrome, observeFigures } from './browser.mjs';
import { serve, verifyFigures } from './site.mjs';

// Observer-only geometry fixture. Not a course screenshot or a product overlay.
const mode = process.argv[2];
assert.ok(['good', 'bad'].includes(mode));
const root = mkdtempSync('/tmp/vibe-figures-');
try {
  const rows = [
    { label: 'One', caption: 'First caption.', notice: 'Early prototype', alt: 'First shape', pixels: '1212x756', cap: '606' },
    { label: 'Two', caption: 'Second caption.', notice: '', alt: 'Second shape', pixels: '644x720', cap: '322' },
  ];
  const figures = rows.map((row, index) => {
    const [width, height] = row.pixels.split('x');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="orange"/></svg>`;
    row.sha256 = createHash('sha256').update(svg).digest('hex');
    writeFileSync(join(root, `${index}.svg`), svg);
    return `<figure><img src="/${index}.svg" alt="${row.alt}" style="width:min(100%, ${row.cap}px);${index === 1 && mode === 'bad' ? 'height:100px' : 'height:auto'}"><figcaption><b>${row.label}</b><p>${row.notice} ${row.caption}</p></figcaption></figure>`;
  });
  writeFileSync(join(root, 'index.html'), `<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>section+section{display:flex;gap:24px}figure{margin:0;min-width:0}img{display:block}@media(max-width:700px){section+section{flex-direction:column}}</style><main><section></section><section>${figures.join('')}</section></main>`);
  await serve(root, async (origin) => {
    for (const width of [1440, 390]) {
      await inChrome(width, 900, async ({ visit, evaluate }) => {
        await visit(origin + '/');
        await verifyFigures(await evaluate(observeFigures, 1), rows, width, origin);
      });
    }
  });
  console.log('Figure observer accepted');
} catch (error) {
  if (error instanceof assert.AssertionError && error.message.startsWith('Two: displays at no more than 2×')) {
    console.error('Figure observer rejected distortion');
    process.exitCode = 23;
  } else {
    throw error;
  }
} finally {
  rmSync(root, { recursive: true, force: true });
}
