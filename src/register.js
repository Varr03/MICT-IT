import { store } from './store.js';

const MOBILE = /^09\d{9}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INVALID_LINK_MESSAGE = 'This confirmation link is invalid or has expired.';
const CONFIRMATION_MESSAGE = 'Registration pending. Please check your inbox to confirm.';

function createToken() {
  const bytes = new Uint8Array(32);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

async function digestToken(token) {
  const digest = await globalThis.crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(token)
  );
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function register(entry, capacity, sendConfirmation, {
  log = console.log,
  now = Date.now(),
  eventEndsAt,
  baseUrl = globalThis.location?.origin ?? 'http://localhost:3000'
} = {}) {
  const requestId = globalThis.crypto.randomUUID();

  if (!entry?.name || !MOBILE.test(entry.mobile ?? '')) {
    log('invalid registration', requestId);
    return { ok: false, message: 'Please check your name and mobile number.' };
  }
  if (!EMAIL.test(entry.email ?? '')) {
    log('invalid registration', requestId);
    return { ok: false, message: 'Please enter a valid email address.' };
  }
  if (!entry.event || !Number.isFinite(capacity) || capacity < 0) {
    log('invalid registration', requestId);
    return { ok: false, message: 'Please check your registration details.' };
  }
  if (!Number.isFinite(eventEndsAt)) {
    log('event retention unavailable', requestId);
    return { ok: false, message: 'Registration is currently unavailable. Please try again later.' };
  }
  if (typeof sendConfirmation !== 'function') {
    log('confirmation delivery unavailable', requestId);
    return { ok: false, message: 'Registration confirmation is unavailable. Please try again later.' };
  }
  if (store.count(entry.event, now) >= capacity) {
    log('event full', requestId);
    return { ok: false, message: 'Sorry, this event is full.' };
  }

  const token = createToken();
  const tokenDigest = await digestToken(token);
  const confirmationUrl = new URL('/confirm', new URL(baseUrl).origin);
  confirmationUrl.searchParams.set('token', token);
  store.addPending(entry, tokenDigest, now, eventEndsAt);

  try {
    await sendConfirmation({ deliveryTo: entry.email, confirmationUrl: confirmationUrl.href });
  } catch {
    store.removePending(tokenDigest);
    log('confirmation delivery failed', requestId);
    return { ok: false, message: 'Confirmation could not be sent. Please try again later.' };
  }

  log('confirmation sent', requestId);
  return { ok: true, message: CONFIRMATION_MESSAGE };
}

export async function confirmRegistration(token, capacity, { now = Date.now() } = {}) {
  if (
    typeof token !== 'string' ||
    !/^[0-9a-f]{64}$/i.test(token) ||
    !Number.isFinite(capacity) ||
    capacity < 0
  ) {
    return { ok: false, message: INVALID_LINK_MESSAGE };
  }
  const confirmed = await store.confirm(await digestToken(token), now, capacity);
  return confirmed
    ? { ok: true, message: 'Registration confirmed.' }
    : { ok: false, message: INVALID_LINK_MESSAGE };
}
