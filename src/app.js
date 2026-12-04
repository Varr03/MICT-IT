// Connects the registration form to register() and shows seats taken per event.
import { register } from './register.js';
import { store } from './store.js';
import { initializeTheme } from './theme.js';

const CAPACITY = { 'evt-1': 50, 'evt-2': 100 };
initializeTheme({
  window,
  document,
  button: document.getElementById('theme-toggle'),
  currentLabel: document.getElementById('theme-current'),
  actionLabel: document.getElementById('theme-action'),
  status: document.getElementById('theme-status')
});
const form = document.getElementById('register');
const message = document.getElementById('message');
const seats = document.getElementById('seats');

// Delivery and event-end policies are injected by the host rather than guessed here.
function showSeats() {
  seats.innerHTML = '';
  for (const option of form.event.options) {
    const li = document.createElement('li');
    li.textContent = `${option.text}: ${store.count(option.value)} of ${CAPACITY[option.value]} seats taken`;
    seats.append(li);
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const entry = Object.fromEntries(new FormData(form));
  const result = await register(entry, CAPACITY[entry.event], globalThis.registrationEmailAdapter, {
    eventEndsAt: globalThis.registrationEventEndDates?.[entry.event],
    log: globalThis.registrationLogger ?? console.log
  });
  message.textContent = result.message;
  if (result.ok) form.reset();
  showSeats();
});

showSeats();
