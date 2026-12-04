import { test, beforeEach } from 'node:test';
import assert from 'node:assert';
import { register } from '../src/register.js';
import { store } from '../src/store.js';
import { participants } from '../data/seed.js';

const quiet = () => {};
beforeEach(() => store.clear());

test('accepts a valid registration', () => {
  assert.equal(register(participants[0], 10, quiet).ok, true);
});

test('rejects an invalid mobile number', () => {
  assert.equal(register({ ...participants[0], mobile: '12345' }, 10, quiet).ok, false);
});

test('rejects when the event is exactly full', () => {
  register(participants[0], 1, quiet);
  assert.equal(register(participants[1], 1, quiet).ok, false);
});

test('rejects one over capacity', () => {
  register(participants[0], 2, quiet);
  register(participants[1], 2, quiet);
  assert.equal(register({ ...participants[1], name: 'Test Participant 05' }, 2, quiet).ok, false);
});

test('never logs the name or mobile number', () => {
  const lines = [];
  register({ ...participants[0], mobile: 'bad' }, 10, (...a) => lines.push(a.join(' ')));
  register(participants[0], 10, (...a) => lines.push(a.join(' ')));
  const out = lines.join('\n');
  assert.ok(!out.includes(participants[0].name));
  assert.ok(!out.includes(participants[0].mobile));
});

test('counts registrations per event', () => {
  register(participants[0], 10, quiet);
  register(participants[2], 10, quiet);
  assert.equal(store.count('evt-1'), 1);
  assert.equal(store.count('evt-2'), 1);
});

test('theme switching preserves the real form submission, messages, validation, and seat counts', async () => {
  const previous = {
    window: globalThis.window,
    document: globalThis.document,
    FormData: globalThis.FormData
  };
  // This fake DOM uses only synthetic participant fields and mirrors app.js's native submit path.
  const themeHandlers = {};
  const formHandlers = {};
  const seatItems = [];
  const seats = {
    _innerHTML: '',
    get innerHTML() { return this._innerHTML; },
    set innerHTML(value) {
      this._innerHTML = value;
      if (value === '') seatItems.length = 0;
    },
    append(item) { seatItems.push(item.textContent); }
  };
  const form = {
    values: {
      name: participants[0].name,
      mobile: participants[0].mobile,
      event: participants[0].event
    },
    event: {
      options: [
        { text: 'Workshop A (Demo)', value: 'evt-1' },
        { text: 'Workshop B (Demo)', value: 'evt-2' }
      ]
    },
    addEventListener(type, handler) { formHandlers[type] = handler; },
    reset() { this.values = { name: '', mobile: '', event: 'evt-1' }; }
  };
  const message = { textContent: '' };
  const button = {
    addEventListener(type, handler) { themeHandlers[type] = handler; },
    setAttribute() {}
  };
  const elements = {
    'theme-toggle': button,
    'theme-current': { textContent: '' },
    'theme-action': { textContent: '' },
    'theme-status': { textContent: '' },
    register: form,
    message,
    seats
  };
  const document = {
    documentElement: { dataset: {} },
    getElementById(id) { return elements[id]; },
    createElement() { return { textContent: '' }; }
  };
  globalThis.window = {
    localStorage: { getItem: () => null, setItem: () => {} },
    matchMedia: () => ({ matches: false })
  };
  globalThis.document = document;
  globalThis.FormData = class {
    constructor(target) { this.target = target; }
    [Symbol.iterator]() {
      return Object.entries(this.target.values)[Symbol.iterator]();
    }
  };

  try {
    await import(`../src/app.js?criterion=3&${Date.now()}`);

    assert.equal(formHandlers.submit instanceof Function, true);
    assert.equal(themeHandlers.click instanceof Function, true);
    themeHandlers.click();
    assert.equal(document.documentElement.dataset.theme, 'dark');

    let prevented = false;
    formHandlers.submit({ preventDefault() { prevented = true; } });
    assert.equal(prevented, true);
    assert.equal(message.textContent, 'You are registered.');
    assert.deepEqual(seatItems, [
      'Workshop A (Demo): 1 of 50 seats taken',
      'Workshop B (Demo): 0 of 100 seats taken'
    ]);

    form.values = { ...participants[1], mobile: '12345' };
    formHandlers.submit({ preventDefault() {} });
    assert.equal(message.textContent, 'Please check your name and mobile number.');
    assert.deepEqual(seatItems, [
      'Workshop A (Demo): 1 of 50 seats taken',
      'Workshop B (Demo): 0 of 100 seats taken'
    ]);
    assert.equal(store.count(participants[0].event), 1);
  } finally {
    if (previous.window === undefined) delete globalThis.window;
    else globalThis.window = previous.window;
    if (previous.document === undefined) delete globalThis.document;
    else globalThis.document = previous.document;
    if (previous.FormData === undefined) delete globalThis.FormData;
    else globalThis.FormData = previous.FormData;
  }
});
