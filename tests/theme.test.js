import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initializeTheme } from '../src/theme.js';

function createHarness({ savedValue = null, deviceDark = false, storage = {} } = {}) {
  const attributes = {};
  const handlers = {};
  const stored = [];
  const status = { textContent: '' };
  const button = {
    addEventListener(type, handler) {
      handlers[type] = handler;
    },
    setAttribute(name, value) {
      attributes[name] = value;
    },
    click() {
      handlers.click();
    }
  };
  const storageApi = {
    getItem: () => savedValue,
    setItem: (key, value) => stored.push([key, value]),
    ...storage
  };
  const document = { documentElement: { dataset: {} } };
  const labels = {
    current: { textContent: '' },
    action: { textContent: '' }
  };
  const window = {
    localStorage: storageApi,
    matchMedia: query => {
      assert.equal(query, '(prefers-color-scheme: dark)');
      return { matches: deviceDark };
    }
  };

  const theme = initializeTheme({
    window,
    document,
    button,
    currentLabel: labels.current,
    actionLabel: labels.action,
    status
  });

  return { attributes, button, document, handlers, labels, status, stored, theme };
}

test('without a saved choice, the theme follows either device preference', () => {
  for (const deviceDark of [false, true]) {
    const harness = createHarness({ deviceDark });
    const expected = deviceDark ? 'dark' : 'light';
    assert.equal(harness.theme.getTheme(), expected);
    assert.equal(harness.document.documentElement.dataset.theme, expected);
  }
});

test('native button activation communicates current theme and next action', () => {
  for (const startTheme of ['light', 'dark']) {
    const harness = createHarness({ savedValue: startTheme });
    assert.deepEqual(Object.keys(harness.handlers), ['click']);

    harness.button.click();
    const nextTheme = startTheme === 'light' ? 'dark' : 'light';
    assert.equal(harness.document.documentElement.dataset.theme, nextTheme);
    assert.equal(harness.attributes['aria-pressed'], String(nextTheme === 'dark'));
    assert.equal(harness.labels.current.textContent, `Current theme: ${nextTheme}`);
    assert.equal(harness.labels.action.textContent, `Activate to use ${startTheme} theme.`);
  }
});

test('a saved theme overrides a conflicting device preference', () => {
  for (const savedValue of ['light', 'dark']) {
    const harness = createHarness({ savedValue, deviceDark: savedValue === 'light' });
    assert.equal(harness.theme.getTheme(), savedValue);
    assert.equal(harness.document.documentElement.dataset.theme, savedValue);
  }
});

test('missing and invalid saved values fall back without being rewritten', () => {
  for (const savedValue of [null, 'sepia', 'LIGHT', '']) {
    const harness = createHarness({ savedValue, deviceDark: true });
    assert.equal(harness.theme.getTheme(), 'dark');
    assert.equal(harness.document.documentElement.dataset.theme, 'dark');
    assert.deepEqual(harness.stored, []);
  }
});

test('unavailable storage allows in-page switching and reports save failures', () => {
  const getFailure = createHarness({
    storage: {
      getItem() { throw new Error('storage unavailable'); },
      setItem() { throw new Error('storage unavailable'); }
    }
  });
  assert.match(getFailure.status.textContent, /could not be saved/i);
  getFailure.button.click();
  assert.equal(getFailure.theme.getTheme(), 'dark');
  assert.equal(getFailure.document.documentElement.dataset.theme, 'dark');
  assert.match(getFailure.status.textContent, /could not be saved/i);

  const setFailure = createHarness({
    storage: { setItem() { throw new Error('storage unavailable'); } }
  });
  setFailure.button.click();
  assert.equal(setFailure.theme.getTheme(), 'dark');
  assert.match(setFailure.status.textContent, /could not be saved/i);
});

test('only valid theme values are stored and theme code has no network path', () => {
  const harness = createHarness();
  harness.button.click();
  harness.button.click();
  assert.deepEqual(harness.stored, [['theme', 'dark'], ['theme', 'light']]);
  assert.ok(harness.stored.every(([, value]) => value === 'light' || value === 'dark'));

  const files = ['../src/theme.js', '../src/theme.css', '../src/app.js', '../src/index.html'];
  const source = files.map(file => readFileSync(new URL(file, import.meta.url), 'utf8')).join('\n');
  assert.doesNotMatch(source, /https?:\/\//i);
  assert.doesNotMatch(source, /\b(fetch|XMLHttpRequest|sendBeacon)\b/);
});

test('theme control is a labeled native button with state and action descriptions', () => {
  const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
  assert.match(html, /<button id="theme-toggle" type="button"/);
  assert.match(html, /aria-label="Toggle color theme"/);
  assert.match(html, /aria-describedby="theme-current theme-action"/);
  assert.match(html, /id="theme-current"/);
  assert.match(html, /id="theme-action"/);
});
