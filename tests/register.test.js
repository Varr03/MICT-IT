import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register, confirmRegistration } from '../src/register.js';
import { createStore, store } from '../src/store.js';
import { organizerFixtures, participants, registrationFixtures } from '../data/seed.js';

const quiet = () => {};
const BASE_NOW = registrationFixtures.baseNow;
const DAY = 24 * 60 * 60 * 1000;
const RETENTION = 30 * DAY;

beforeEach(() => store.clear());

test('the registration form requires a native email input', () => {
  const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
  assert.match(html, /<input name="email" type="email" required>/);
});

async function submit(participant, {
  capacity = 10,
  now = BASE_NOW,
  eventEndsAt = registrationFixtures.eventEndsAt,
  log = quiet,
  deliver
} = {}) {
  const deliveries = [];
  let calls = 0;
  const adapter = deliver ?? (async message => {
    calls++;
    deliveries.push(message);
  });
  const result = await register(participant, capacity, adapter, {
    now,
    eventEndsAt,
    log
  });
  return { calls, deliveries, result };
}

function getOpaqueValue(delivery) {
  return new URL(delivery.confirmationUrl).searchParams.get('token');
}

test('requires a valid email without echoing invalid data', async () => {
  const lines = [];
  const log = (...args) => lines.push(args.join(' '));
  let deliveryCalls = 0;
  const missing = { ...participants[0] };
  delete missing.email;

  for (const entry of [
    missing,
    { ...participants[0], email: registrationFixtures.malformedEmail }
  ]) {
    const result = await register(entry, 10, async () => { deliveryCalls++; }, {
      log
    });
    assert.equal(result.ok, false);
    assert.equal(result.message.includes(participants[0].email), false);
    if (entry.email) assert.equal(result.message.includes(entry.email), false);
  }

  const valid = await submit(participants[0]);
  assert.equal(valid.result.ok, true);
  assert.equal(valid.calls, 1);
  assert.equal('email' in valid.result, false);
  assert.equal(deliveryCalls, 0);
  assert.equal(store.pendingCount(BASE_NOW), 1);
  assert.equal(lines.join('\n').includes(participants[0].email), false);
});

test('preserves rejection behavior for missing names and invalid mobile numbers', async () => {
  let deliveryCalls = 0;
  const missingName = await register(
    { ...participants[0], name: registrationFixtures.emptyInput },
    10,
    async () => { deliveryCalls++; },
    { log: quiet }
  );
  const invalidMobile = await register(
    { ...participants[0], mobile: registrationFixtures.malformedMobile },
    10,
    async () => { deliveryCalls++; },
    { log: quiet }
  );

  assert.equal(missingName.ok, false);
  assert.equal(invalidMobile.ok, false);
  assert.equal(missingName.message, invalidMobile.message);
  assert.equal(deliveryCalls, 0);
});

test('creates one pending record, delivers once, and does not count it', async () => {
  const { calls, deliveries, result } = await submit(participants[0]);

  assert.equal(result.ok, true);
  assert.equal(calls, 1);
  assert.equal(deliveries.length, 1);
  assert.deepEqual(Object.keys(deliveries[0]).sort(), ['confirmationUrl', 'deliveryTo']);
  assert.equal(deliveries[0].deliveryTo === participants[0].email, true);
  assert.equal(store.pendingCount(BASE_NOW), 1);
  assert.equal(store.count(participants[0].event, BASE_NOW), 0);
  assert.equal(store.lookupConfirmed(participants[0].email, () => true, BASE_NOW).length, 0);
});

test('valid confirmation counts toward capacity and lookup requires authorization', async () => {
  const { deliveries } = await submit(participants[0]);
  const token = getOpaqueValue(deliveries[0]);
  const confirmed = await confirmRegistration(token, 10, { now: BASE_NOW + 1 });

  assert.equal(confirmed.ok, true);
  assert.equal(store.count(participants[0].event, BASE_NOW + 1), 1);
  assert.equal(store.lookupConfirmed(participants[0].email, () => false, BASE_NOW + 1).length, 0);
  assert.equal(
    store.lookupConfirmed(participants[0].email, () => Promise.resolve(true), BASE_NOW + 1).length,
    0
  );
  assert.equal(store.lookupConfirmed(participants[0].email, () => true, BASE_NOW + 1).length, 0);
  assert.equal(
    store.lookupConfirmed(
      participants[0].email,
      organizerFixtures.forgedCapability,
      BASE_NOW + 1
    ).length,
    0
  );

  const isolatedStore = createStore({
    isAuthorizedOrganizer: identity => identity === organizerFixtures.authorizedIdentity
  });
  isolatedStore.addPending(
    participants[0],
    participants[0].event,
    BASE_NOW,
    registrationFixtures.eventEndsAt
  );
  assert.equal(isolatedStore.confirm(participants[0].event, BASE_NOW + 1, 10), true);
  const capability = isolatedStore.createOrganizerCapability(organizerFixtures.authorizedIdentity);
  assert.ok(capability);
  assert.equal(
    isolatedStore.lookupConfirmed(participants[0].email, capability, BASE_NOW + 1).length,
    1
  );
  assert.equal(
    isolatedStore.createOrganizerCapability(organizerFixtures.unauthorizedIdentity),
    null
  );
});

test('pending records are purged by their scheduled expiry callback', async () => {
  const scheduled = [];
  const cancelled = [];
  const isolatedStore = createStore({
    scheduleExpiration(callback, delay) {
      scheduled.push({ callback, delay });
      return scheduled.length;
    },
    cancelExpiration(timer) {
      cancelled.push(timer);
    }
  });
  const now = Date.now();
  isolatedStore.addPending(
    participants[0],
    participants[0].event,
    now,
    registrationFixtures.eventEndsAt
  );

  assert.equal(isolatedStore.pendingCount(now), 1);
  assert.equal(scheduled.length, 1);
  assert.equal(scheduled[0].delay, DAY);
  scheduled[0].callback();
  assert.equal(isolatedStore.pendingCount(now), 0);
  assert.deepEqual(cancelled, [1]);
  assert.equal(isolatedStore.confirm(participants[0].event, now, 10), false);

  isolatedStore.addPending(
    participants[1],
    participants[1].event,
    now,
    registrationFixtures.eventEndsAt
  );
  isolatedStore.clear();
  assert.deepEqual(cancelled, [1, 2]);
  assert.equal(isolatedStore.pendingCount(now), 0);
});

test('confirmation URLs carry only an opaque value and links are single-use', async () => {
  const { deliveries } = await submit(participants[0]);
  const url = new URL(deliveries[0].confirmationUrl);
  const token = url.searchParams.get('token');

  assert.equal(url.pathname, '/confirm');
  assert.equal(url.searchParams.size, 1);
  assert.ok(token);
  for (const field of [participants[0].email, participants[0].name, participants[0].mobile, participants[0].event]) {
    assert.equal(deliveries[0].confirmationUrl.includes(field), false);
  }

  const first = await confirmRegistration(token, 10, { now: BASE_NOW + 1 });
  const reused = await confirmRegistration(token, 10, { now: BASE_NOW + 2 });
  const invalid = await confirmRegistration('', 10, { now: BASE_NOW + 2 });
  assert.equal(first.ok, true);
  assert.equal(reused.ok, false);
  assert.equal(invalid.ok, false);
  assert.equal(reused.message, invalid.message);
});

test('expired pending registrations and their token metadata are removed', async () => {
  const { deliveries } = await submit(participants[0]);
  const token = getOpaqueValue(deliveries[0]);
  const expiry = BASE_NOW + DAY;

  store.expire(expiry);
  assert.equal(store.pendingCount(expiry), 0);
  assert.equal(store.count(participants[0].event, expiry), 0);
  assert.equal((await confirmRegistration(token, 10, { now: expiry })).ok, false);
});

test('confirmation expires after 24 hours and uses a generic failure', async () => {
  const { deliveries } = await submit(participants[0]);
  const token = getOpaqueValue(deliveries[0]);
  const result = await confirmRegistration(token, 10, { now: BASE_NOW + DAY + 1 });

  assert.equal(result.ok, false);
  assert.equal(result.message, 'This confirmation link is invalid or has expired.');
  for (const field of [participants[0].email, participants[0].name, participants[0].mobile, token]) {
    assert.equal(result.message.includes(field), false);
  }
  assert.equal(store.pendingCount(BASE_NOW + DAY + 1), 0);
});

test('requires an event end date instead of guessing the retention deadline', async () => {
  let deliveries = 0;
  const result = await register(
    participants[0],
    10,
    async () => { deliveries++; },
    { now: BASE_NOW, log: quiet }
  );

  assert.equal(result.ok, false);
  assert.equal(deliveries, 0);
  assert.equal(store.pendingCount(BASE_NOW), 0);
});

test('confirmed retention is 30 days after the event with no early deletion', async () => {
  const isolatedStore = createStore({
    isAuthorizedOrganizer: identity => identity === organizerFixtures.authorizedIdentity
  });
  const confirmedAt = BASE_NOW + 1;
  const retainUntil = registrationFixtures.eventEndsAt + RETENTION;
  isolatedStore.addPending(
    participants[0],
    participants[0].event,
    BASE_NOW,
    registrationFixtures.eventEndsAt
  );
  assert.equal(isolatedStore.confirm(participants[0].event, confirmedAt, 10), true);
  const capability = isolatedStore.createOrganizerCapability(organizerFixtures.authorizedIdentity);

  const found = isolatedStore.lookupConfirmed(participants[0].email, capability, confirmedAt);
  assert.equal(found[0].retentionUntil, retainUntil);
  isolatedStore.expire(retainUntil - 1);
  assert.equal(
    isolatedStore.lookupConfirmed(participants[0].email, capability, retainUntil - 1).length,
    1
  );
  isolatedStore.expire(retainUntil);
  assert.equal(isolatedStore.lookupConfirmed(participants[0].email, capability, retainUntil).length, 0);
});

test('delivery failures remove pending data and logs contain no personal data or token', async () => {
  const lines = [];
  const log = (...args) => lines.push(args.join(' '));
  let attemptedDelivery;
  const failed = await submit(participants[0], {
    log,
    deliver: async message => {
      attemptedDelivery = message;
      throw new Error('delivery failed');
    }
  });
  const out = lines.join('\n');

  assert.equal(failed.result.ok, false);
  assert.equal(store.pendingCount(BASE_NOW), 0);
  assert.equal(failed.result.message.includes(attemptedDelivery.deliveryTo), false);
  assert.equal(failed.result.message.includes(attemptedDelivery.confirmationUrl), false);
  assert.equal(out.includes(attemptedDelivery.confirmationUrl), false);
  assert.equal(out.includes(participants[0].name), false);
  assert.equal(out.includes(participants[0].mobile), false);
  assert.equal(out.includes(participants[0].email), false);
  assert.match(out, /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
});

test('confirmed registrations enforce exactly-full, one-over, and per-event capacity', async () => {
  const first = await submit(participants[0], { capacity: 1 });
  await confirmRegistration(getOpaqueValue(first.deliveries[0]), 1, { now: BASE_NOW + 1 });
  const exactlyFull = await submit(participants[1], { capacity: 1, now: BASE_NOW + 2 });
  assert.equal(exactlyFull.result.ok, false);
  assert.equal(exactlyFull.calls, 0);

  store.clear();
  const eventOneFirst = await submit(participants[0], { capacity: 2 });
  const eventOneSecond = await submit(participants[1], { capacity: 2, now: BASE_NOW + 1 });
  const eventTwo = await submit(participants[2], { capacity: 1, now: BASE_NOW + 2 });
  await confirmRegistration(getOpaqueValue(eventOneFirst.deliveries[0]), 2, { now: BASE_NOW + 3 });
  await confirmRegistration(getOpaqueValue(eventOneSecond.deliveries[0]), 2, { now: BASE_NOW + 4 });
  await confirmRegistration(getOpaqueValue(eventTwo.deliveries[0]), 1, { now: BASE_NOW + 5 });

  assert.equal(store.count(participants[0].event, BASE_NOW + 5), 2);
  assert.equal(store.count(participants[2].event, BASE_NOW + 5), 1);
  const oneOver = await submit(
    { ...participants[1], name: participants[3].name },
    { capacity: 2, now: BASE_NOW + 6 }
  );
  assert.equal(oneOver.result.ok, false);
});

test('confirmation rechecks capacity when multiple registrations are pending', async () => {
  const first = await submit(participants[0], { capacity: 1 });
  const second = await submit(participants[1], { capacity: 1, now: BASE_NOW + 1 });

  assert.equal((await confirmRegistration(getOpaqueValue(first.deliveries[0]), 1, {
    now: BASE_NOW + 2
  })).ok, true);
  const rejected = await confirmRegistration(getOpaqueValue(second.deliveries[0]), 1, {
    now: BASE_NOW + 3
  });
  assert.equal(rejected.ok, false);
  assert.equal(rejected.message, 'This confirmation link is invalid or has expired.');
  assert.equal(store.count(participants[0].event, BASE_NOW + 3), 1);
});

test('registration logs use request IDs and never include participant data', async () => {
  const lines = [];
  const log = (...args) => lines.push(args.join(' '));
  await register(
    { ...participants[0], mobile: registrationFixtures.malformedMobile },
    10,
    async () => {},
    { log }
  );
  const result = await submit(participants[0], { log });
  const out = lines.join('\n');

  assert.equal(result.result.ok, true);
  assert.equal(out.includes(result.deliveries[0].confirmationUrl), false);
  for (const field of [participants[0].name, participants[0].mobile, participants[0].email]) {
    assert.equal(out.includes(field), false);
  }
  assert.match(out, /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
});

test('theme switching preserves form submission, validation, messages, and seat counts', async () => {
  const previous = {
    window: globalThis.window,
    document: globalThis.document,
    FormData: globalThis.FormData,
    registrationEmailAdapter: globalThis.registrationEmailAdapter,
    registrationEventEndDates: globalThis.registrationEventEndDates,
    registrationLogger: globalThis.registrationLogger
  };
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
      email: participants[0].email,
      event: participants[0].event
    },
    event: { options: registrationFixtures.eventOptions },
    addEventListener(type, handler) { formHandlers[type] = handler; },
    reset() {
      this.values = {
        name: registrationFixtures.emptyInput,
        mobile: registrationFixtures.emptyInput,
        email: registrationFixtures.emptyInput,
        event: participants[0].event
      };
    }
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
  globalThis.registrationEmailAdapter = async () => {};
  globalThis.registrationEventEndDates = Object.fromEntries(
    registrationFixtures.eventOptions.map(({ value }) => [value, registrationFixtures.eventEndsAt])
  );
  globalThis.registrationLogger = quiet;

  try {
    await import(`../src/app.js?criterion=3&${Date.now()}`);
    themeHandlers.click();
    assert.equal(document.documentElement.dataset.theme, 'dark');

    await formHandlers.submit({ preventDefault() {} });
    assert.equal(message.textContent, 'Registration pending. Please check your inbox to confirm.');
    assert.deepEqual(
      seatItems,
      registrationFixtures.eventOptions.map(
        ({ text, capacity }) => `${text}: 0 of ${capacity} seats taken`
      )
    );

    form.values = { ...participants[1], mobile: registrationFixtures.malformedMobile };
    await formHandlers.submit({ preventDefault() {} });
    assert.equal(message.textContent, 'Please check your name and mobile number.');
    assert.deepEqual(
      seatItems,
      registrationFixtures.eventOptions.map(
        ({ text, capacity }) => `${text}: 0 of ${capacity} seats taken`
      )
    );
  } finally {
    if (previous.window === undefined) delete globalThis.window;
    else globalThis.window = previous.window;
    if (previous.document === undefined) delete globalThis.document;
    else globalThis.document = previous.document;
    if (previous.FormData === undefined) delete globalThis.FormData;
    else globalThis.FormData = previous.FormData;
    if (previous.registrationEmailAdapter === undefined) delete globalThis.registrationEmailAdapter;
    else globalThis.registrationEmailAdapter = previous.registrationEmailAdapter;
    if (previous.registrationEventEndDates === undefined) delete globalThis.registrationEventEndDates;
    else globalThis.registrationEventEndDates = previous.registrationEventEndDates;
    if (previous.registrationLogger === undefined) delete globalThis.registrationLogger;
    else globalThis.registrationLogger = previous.registrationLogger;
  }
});
