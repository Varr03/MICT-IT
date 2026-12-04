// Demo only: in-memory, cleared on restart. Holds synthetic data.
const entries = [];

export const store = {
  add(entry) { entries.push(entry); },
  count(event) { return entries.filter(e => e.event === event).length; },
  clear() { entries.length = 0; }
};
