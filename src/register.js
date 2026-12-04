import { store } from './store.js';

const MOBILE = /^09\d{9}$/;

export function register(entry, capacity, log = console.log) {
  const requestId = crypto.randomUUID();

  if (!entry.name || !MOBILE.test(entry.mobile)) {
    log('invalid entry', requestId);            // no personal data
    return { ok: false, message: 'Please check your name and mobile number.' };
  }
  if (store.count(entry.event) >= capacity) {   // >= fixed in review
    return { ok: false, message: 'Sorry, this event is full.' };
  }
  store.add(entry);
  log('registered', requestId);
  return { ok: true, message: 'You are registered.' };
}
