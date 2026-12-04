const registrations = [];
const CONFIRMATION_LIFETIME = 24 * 60 * 60 * 1000;
const RETENTION_PERIOD = 30 * 24 * 60 * 60 * 1000;

function expire(now) {
  for (let index = registrations.length - 1; index >= 0; index--) {
    const registration = registrations[index];
    if (
      (registration.status === 'pending' && registration.expiresAt <= now) ||
      (registration.status === 'confirmed' &&
        registration.retentionUntil !== null &&
        registration.retentionUntil <= now)
    ) {
      registrations.splice(index, 1);
    }
  }
}

function countConfirmed(event, now) {
  expire(now);
  return registrations.filter(record =>
    record.status === 'confirmed' && record.event === event
  ).length;
}

// Pending records retain only a token digest; confirmation removes that metadata.
export const store = {
  addPending(entry, tokenDigest, now, eventEndsAt) {
    expire(now);
    registrations.push({
      name: entry.name,
      mobile: entry.mobile,
      event: entry.event,
      email: entry.email,
      status: 'pending',
      tokenDigest,
      expiresAt: now + CONFIRMATION_LIFETIME,
      eventEndsAt: Number.isFinite(eventEndsAt) ? eventEndsAt : null
    });
  },

  confirm(tokenDigest, now, capacity) {
    expire(now);
    const registration = registrations.find(record =>
      record.status === 'pending' && record.tokenDigest === tokenDigest
    );
    if (!registration || countConfirmed(registration.event, now) >= capacity) return false;

    registration.status = 'confirmed';
    registration.confirmedAt = now;
    registration.retentionUntil = registration.eventEndsAt === null
      ? null
      : registration.eventEndsAt + RETENTION_PERIOD;
    delete registration.tokenDigest;
    delete registration.expiresAt;
    delete registration.eventEndsAt;
    return true;
  },

  removePending(tokenDigest) {
    const index = registrations.findIndex(record =>
      record.status === 'pending' && record.tokenDigest === tokenDigest
    );
    if (index !== -1) registrations.splice(index, 1);
  },

  count(event, now = Date.now()) {
    return countConfirmed(event, now);
  },

  pendingCount(now = Date.now()) {
    expire(now);
    return registrations.filter(record => record.status === 'pending').length;
  },

  lookupConfirmed(email, authorizeOrganizer, now = Date.now()) {
    expire(now);
    if (typeof authorizeOrganizer !== 'function' || authorizeOrganizer() !== true) return [];
    return registrations
      .filter(record => record.status === 'confirmed' && record.email === email)
      .map(record => ({ ...record }));
  },

  expire(now = Date.now()) {
    expire(now);
  },

  clear() {
    registrations.length = 0;
  }
};
