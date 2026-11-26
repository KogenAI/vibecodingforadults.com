import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { once } from 'node:events';

// Use a short TMPDIR: Chrome creates a Unix socket there even with CDP on pipes.
export async function inChrome(width, height, run) {
  const profile = mkdtempSync('/tmp/vibe-chrome-');
  const chrome = spawn('google-chrome', [
    '--headless', '--no-sandbox', '--disable-dev-shm-usage', '--disable-background-networking',
    '--no-first-run', '--remote-debugging-pipe', `--user-data-dir=${profile}`, 'about:blank',
  ], { env: { ...process.env, TMPDIR: '/tmp' }, stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const done = once(chrome, 'close');
  done.catch(() => {});
  let id = 0;
  let pending = '';
  let sessionId;
  const calls = new Map();
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const key = ++id;
    const timer = setTimeout(() => { calls.delete(key); reject(new Error(`Chrome did not respond to ${method}`)); }, 7000);
    calls.set(key, (error, value) => {
      clearTimeout(timer);
      if (error) reject(new Error(`${method}: ${error.message}`)); else resolve(value);
    });
    chrome.stdio[3].write(`${JSON.stringify({ id: key, method, params, sessionId })}\0`);
  });
  chrome.stdio[3].on('error', () => {});
  chrome.stdio[4].setEncoding('utf8').on('data', (chunk) => {
    pending += chunk;
    let end;
    while ((end = pending.indexOf('\0')) !== -1) {
      const { id: key, result, error } = JSON.parse(pending.slice(0, end));
      pending = pending.slice(end + 1);
      const reply = calls.get(key);
      calls.delete(key);
      if (reply) reply(error, result);
    }
  });
  try {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: width < 700 });
    const evaluate = async (fn, ...args) => {
      const { result, exceptionDetails } = await send('Runtime.evaluate', {
        expression: `(${fn})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true,
      });
      if (exceptionDetails) throw new Error(result.description || exceptionDetails.text);
      return result.value;
    };
    const ready = async (url) => {
      for (let attempt = 0; attempt < 60; attempt++) {
        if (await evaluate((expected) => location.href === expected && document.readyState === 'complete', url).catch((error) => {
          if (/context|navigat/i.test(error.message)) return false;
          throw error;
        })) return;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      throw new Error(`Document not loaded: ${url}`);
    };
    const visit = async (url) => {
      const { errorText } = await send('Page.navigate', { url });
      if (errorText) throw new Error(`Navigation failed: ${errorText}`);
      await ready(url);
    };
    return await run({ evaluate, visit, ready, send });
  } finally {
    chrome.kill('SIGTERM');
    try { await done; } finally { rmSync(profile, { recursive: true, force: true }); }
  }
}

// Runs in Chrome. Decode before measuring (including images below the fold).
export async function observeFigures(sectionIndex) {
  const section = document.querySelectorAll('main > section')[sectionIndex];
  const figures = [...(section?.querySelectorAll('figure') || [])];
  const box = (node) => node?.getBoundingClientRect().toJSON() || null;
  const items = await Promise.all(figures.map(async (figure) => {
    const img = figure.querySelector('img');
    const caption = figure.querySelector('figcaption');
    await img?.decode().catch(() => {});
    if (document.fonts) await document.fonts.ready;
    return {
      outer: box(figure), text: figure.innerText, caption: caption?.innerText || '',
      captionBox: box(caption), captionFits: caption && caption.scrollWidth <= caption.clientWidth + 1 && caption.scrollHeight <= caption.clientHeight + 1,
      src: img?.currentSrc, alt: img?.alt || '', natural: img && [img.naturalWidth, img.naturalHeight], image: box(img),
    };
  }));
  return { items, viewport: innerWidth, pageWidth: document.documentElement.scrollWidth };
}
