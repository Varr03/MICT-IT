// SYNTHETIC DATA ONLY. Never replace with real personal records.
export const participants = [
  { name: 'Test Participant 01', mobile: '09170000001', event: 'evt-1', email: 'participant01@example.test' },
  { name: 'Test Participant 02', mobile: '09170000002', event: 'evt-1', email: 'participant02@example.test' },
  { name: 'Test Participant 03', mobile: '09170000003', event: 'evt-2', email: 'participant03@example.test' },
  { name: 'Test Participant With A Very Long Name 04', mobile: '09170000004', event: 'evt-2', email: 'participant04@example.test' }
];

export const registrationFixtures = {
  baseNow: Date.UTC(2026, 11, 1),
  malformedEmail: 'not-an-email',
  malformedMobile: '12345',
  emptyInput: '',
  eventOptions: [
    { text: 'Workshop A (Demo)', value: 'evt-1', capacity: 50 },
    { text: 'Workshop B (Demo)', value: 'evt-2', capacity: 100 }
  ],
  eventEndsAt: Date.UTC(2026, 11, 5)
};

export const organizerFixtures = {
  authorizedIdentity: Object.freeze({ role: 'synthetic-organizer' }),
  unauthorizedIdentity: Object.freeze({ role: 'synthetic-guest' }),
  forgedCapability: Object.freeze({ authorized: true })
};
