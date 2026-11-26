import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { inChrome, observeFigures } from './refresh-course-homepage-with-lesson-examples__driver/browser.mjs';
import { serve, verifyFigures } from './refresh-course-homepage-with-lesson-examples__driver/site.mjs';

const { Given, Then } = createRequire(import.meta.url)('@cucumber/cucumber');
const prefix = 'refresh-course-homepage-with-lesson-examples: ';
const dist = resolve('dist');
let built = false;
Given(prefix + 'the public static site is built', { timeout: 115000 }, function () {
  if (built) return;
  execFileSync('npm', ['run', 'build'], { timeout: 100000, stdio: 'pipe' });
  built = true;
});

function visitHome(width, height, run) {
  return serve(dist, (origin) => inChrome(width, height, async (browser) => {
    await browser.visit(origin + '/');
    return run(browser, origin);
  }));
}

Then(prefix + 'a signed-out visitor sees and uses the refreshed landing page', { timeout: 65000 }, async function (doc) {
  const expected = JSON.parse(doc);
  await visitHome(1440, 900, async ({ evaluate, ready }, origin) => {
    const page = await evaluate(() => {
      const all = (sel, el = document) => [...el.querySelectorAll(sel)];
      const clean = (text) => text.replace(/\s+/gu, ' ').trim();
      const name = (el) => {
        const copy = el.cloneNode(true);
        all('[aria-hidden="true"]', copy).forEach((child) => child.remove());
        return clean(copy.textContent);
      };
      const links = (sel) => all(sel).map((el) => [name(el), el.getAttribute('href')]);
      const sections = all('main > section');
      const headings = (el) => all('h1,h2', el).map((heading) => clean(heading.innerText));
      const paragraphs = (el) => all('p', el).map((p) => clean(p.innerText));
      const hero = sections[0];
      const course = document.getElementById('course');
      const format = sections[3];
      const offer = sections[4];
      const mark = hero?.querySelector('img[src="/brand/mark-light.svg"]');
      const primary = all('main a').filter((el) => el.classList.contains('plausible-event-name=Course+access+click'));
      return {
        hero: headings(hero), heroText: paragraphs(hero), nav: links('header nav a'),
        logo: document.querySelector('header a[href="/"] img[src="/brand/logo-light.svg"]')?.naturalWidth > 0,
        mark: !!mark?.naturalWidth && mark.getBoundingClientRect().width > 0 && mark.alt === '',
        heroOther: links('main > section:first-child a'),
        sectionCount: sections.length, coursePosition: sections.indexOf(course), courseHeading: course && headings(course),
        courseIntro: course && paragraphs(course)[0],
        rows: course && all('ol > li', course).map((li) => [clean(li.innerText), !!li.closest('[aria-disabled="true"],[inert]')]),
        format: format && headings(format), entries: format && all('dt,dd', format).map((el) => clean(el.innerText)),
        formatText: format && clean(format.innerText), offerText: offer && clean(offer.innerText),
        bestKnownEvent: primary.map((a) => [sections.indexOf(a.closest('main > section')), name(a), a.getAttribute('href')]),
        courseLinks: all('main a[href="https://course.vibecodingforadults.com/"]').map(name),
        pageText: clean(document.querySelector('main').innerText), footer: links('footer a'),
        skip: document.querySelector('a[href="#main"]')?.textContent.trim(),
        localAnalytics: all('script[src]').some((script) => new URL(script.src).hostname === 'plausible.io'),
        consentDefaultOff: !document.querySelector('script[src="/x-consent.js"]'),
      };
    });
    assert.deepEqual(page.hero, [expected.headline], 'homepage hero headline');
    assert.ok(page.heroText.includes(expected.supporting), 'hero supporting copy');
    assert.deepEqual(page.nav, expected.nav);
    assert.ok(page.logo && page.mark && page.skip === 'Skip to content', 'logo, decorative mark and skip link');
    assert.deepEqual(page.heroOther, expected.heroLinks);
    assert.equal(page.sectionCount, 5, 'one section each for hero, examples, curriculum, lesson format, purchase');
    assert.equal(page.coursePosition, 2);
    assert.deepEqual(page.courseHeading, [expected.curriculumHeading]);
    assert.equal(page.courseIntro, expected.curriculumIntro);
    assert.deepEqual(page.rows, expected.rows.map((row) => [row.join(' '), false]), 'exact ordered curriculum without extra row status text');
    assert.deepEqual(page.format, [expected.formatTitle]);
    assert.deepEqual(page.entries, expected.formatEntries);
    for (const value of expected.formatCopy) assert.ok(page.formatText.includes(value), value);
    for (const value of expected.offerCopy) assert.ok(page.offerText.includes(value), value);
    assert.ok(expected.priceTerms.every((part) => page.offerText.toLowerCase().includes(part.toLowerCase())), 'price becomes $99 for new buyers after final lesson release');
    assert.equal(page.pageText.split(expected.offerCopy[0]).length - 1, 1, 'one pricing block');
    assert.deepEqual(page.bestKnownEvent, [0, 4].map((position) => [position, ...expected.heroLinks[0]]));
    assert.deepEqual(page.courseLinks, [expected.heroLinks[0][0], expected.heroLinks[0][0]]);
    for (const entry of expected.footer) assert.ok(page.footer.some((link) => JSON.stringify(link) === JSON.stringify(entry)), `footer link ${entry[0]}`);
    for (const value of expected.removed) assert.ok(!page.pageText.toLowerCase().includes(value.toLowerCase()), `removed copy remains: ${value}`);
    assert.ok(!page.localAnalytics && page.consentDefaultOff, 'loopback must not load Plausible or opt into X');
    await evaluate((label) => {
      const link = [...document.querySelectorAll('main a')].find((a) => a.innerText.startsWith(label));
      link.click();
    }, expected.heroLinks[1][0]);
    await ready(origin + '/#course');
    assert.ok(await evaluate(() => document.querySelector('#course:target')?.getBoundingClientRect().top < innerHeight));
    await evaluate((label) => [...document.querySelectorAll('footer a')].find((a) => a.innerText.trim() === label).click(), 'About');
    await ready(origin + '/about/');
    const about = await evaluate(() => document.querySelector('main').innerText);
    assertFraming(about, 'public About from footer');
  });
});

Then(prefix + 'the original crops and readable captions appear in order on desktop and mobile', { timeout: 95000 }, async function (table) {
  const rows = table.hashes();
  for (const [width, height] of [[1440, 900], [390, 844], [320, 780]]) {
    await visitHome(width, height, async ({ evaluate }, origin) => {
      const result = await evaluate(observeFigures, 1);
      await verifyFigures(result, rows, width, origin);
    });
  }
});

function assertFraming(text, surface) {
  assert.match(text, /\bbuild\w*\b/i, `${surface}: building`);
  assert.match(text, /\b(apps?|applications?)\b/i, `${surface}: an app`);
  assert.match(text, /\b(reuse\w*|reusable)\b/i, `${surface}: reuse`);
  assert.match(text, /\bskills?\b/i, `${surface}: skills`);
  assert.match(text, /\bworkflows?\b/i, `${surface}: workflows`);
}

Then(prefix + 'search social and agent output describe the same course', { timeout: 50000 }, async function (doc) {
  const expected = JSON.parse(doc);
  await visitHome(1440, 900, async ({ evaluate }) => {
    const head = await evaluate(() => Object.fromEntries([
      ['title', document.title], ['canonical', document.querySelector('link[rel="canonical"]')?.href],
      ['alternate', document.querySelector('link[type="text/markdown"]')?.href],
      ...[...document.querySelectorAll('meta[content]')].map((m) => [m.name || m.getAttribute('property'), m.content]),
    ]));
    assert.ok(head.title.includes(expected.brand) && head.title.includes(expected.headline.replace(/\.$/, '')), 'homepage title');
    assertFraming(head.description, 'search description');
    for (const field of ['title', 'description']) {
      assert.equal(head[`og:${field}`], head[field]);
      assert.equal(head[`twitter:${field}`], head[field]);
    }
    assert.equal(head.canonical, expected.origin);
    assert.equal(head['og:url'], expected.origin);
    assert.equal(head.robots, 'index, follow');
    assert.equal(head['twitter:card'], 'summary_large_image');
    assert.equal(head['og:image'], head['twitter:image']);
    const image = new URL(head['og:image']);
    assert.equal(image.origin + '/', expected.origin);
    const png = readFileSync(resolve(dist, '.' + image.pathname));
    assert.equal(png.readUInt32BE(16), Number(head['og:image:width']));
    assert.equal(png.readUInt32BE(20), Number(head['og:image:height']));
    assert.equal(head.alternate, new URL('index.md', expected.origin).href);
    const summary = readFileSync(resolve(dist, 'llms.txt'), 'utf8');
    assertFraming(summary, 'llms.txt');
    const home = readFileSync(resolve(dist, 'index.md'), 'utf8');
    for (const text of expected.markdown) assert.ok(home.includes(text), `homepage Markdown: ${text}`);
    assertFraming(readFileSync(resolve(dist, 'about.md'), 'utf8'), 'About Markdown');
  });
});
