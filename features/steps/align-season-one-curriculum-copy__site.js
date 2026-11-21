import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { Given, Then } = require('@cucumber/cucumber');

const PREFIX = 'align-season-one-curriculum-copy: ';
let built = false;

function root() {
  return process.cwd();
}

function buildSite() {
  if (built) return;
  try {
    execFileSync('npm', ['run', 'build'], { cwd: root(), stdio: 'pipe', timeout: 100000, encoding: 'utf8' });
  } catch (error) {
    const output = `${error.stdout || ''}${error.stderr || ''}`;
    assert.fail(`npm run build failed in ${root()}: ${error.message}\n${output}`);
  }
  built = true;
}

function page(name) {
  return readFileSync(join(root(), 'dist', name), 'utf8');
}

function lessons() {
  const html = page('index.html');
  const found = [...html.matchAll(/<li><span class="lesson-number">(\d+)<\/span><h3>(.*?)<\/h3><p>(.*?)<\/p><\/li>/g)];
  assert.ok(found.length > 0, 'no lesson-list items found in dist/index.html');
  return found.map((m) => ({ number: m[1], title: m[2], description: m[3] }));
}

function lesson(number) {
  const item = lessons().find((l) => l.number === number);
  assert.ok(item, `lesson ${number} not found in dist/index.html`);
  return item;
}

Given(PREFIX + 'the public site is built from the checkout', function () {
  buildSite();
});

Then(PREFIX + 'lesson {string} is titled {string}', function (number, title) {
  assert.equal(lesson(number).title, title, `lesson ${number} title in dist/index.html`);
});

Then(PREFIX + 'lesson {string} description mentions {string}', function (number, word) {
  const description = lesson(number).description;
  assert.ok(description.toLowerCase().includes(word.toLowerCase()), `lesson ${number} description should mention "${word}": ${description}`);
});

Then(PREFIX + 'lesson {string} description makes no payment claim', function (number) {
  const description = lesson(number).description;
  assert.ok(description.trim().length > 0, `lesson ${number} description is empty`);
  const claim = /pay|paid|paywall|purchase|checkout|unlock|subscription|lesson access/i.exec(description);
  assert.equal(claim, null, `lesson ${number} description makes a payment claim (${claim && claim[0]}): ${description}`);
});

Then(PREFIX + 'the built page {string} does not contain {string}', function (name, text) {
  assert.ok(!page(name).includes(text), `dist/${name} still contains "${text}"`);
});

Then(PREFIX + 'the built page {string} contains {string} {int} time(s)', function (name, text, count) {
  const actual = page(name).split(text).length - 1;
  assert.equal(actual, count, `dist/${name} should contain "${text}" ${count} time(s), found ${actual}`);
});

Then(PREFIX + 'the lessons are, in order:', function (table) {
  const expected = table.hashes().map((row) => ({ number: row.number, title: row.title }));
  const actual = lessons().map((l) => ({ number: l.number, title: l.title }));
  assert.deepEqual(actual, expected);
});

Then(PREFIX + 'README.md still states {string}', function (text) {
  const readme = readFileSync(join(root(), 'README.md'), 'utf8').replace(/\s+/g, ' ');
  assert.ok(readme.includes(text), `README.md no longer states "${text}"`);
});
