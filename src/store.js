const CONFIRMATION_LIFETIME = 24 * 60 * 60 * 1000;
const RETENTION_PERIOD = 30 * 24 * 60 * 60 * 1000;

export function createStore({
  scheduleExpiration = (callback, delay) => setTimeout(callback, delay),
  cancelExpiration = timer => clearTimeout(timer),
  isAuthorizedOrganizer = () => false
} = {}) {
  const registrations = [];
  const expirationTimers = new Map();
  const organizerCapability = Symbol('organizer-capability');

  function clearExpiration(registration) {
    if (!expirationTimers.has(registration)) return;
    const timer = expirationTimers.get(registration);
    if (timer !== undefined) {
      cancelExpiration(timer);
    }
    expirationTimers.delete(registration);
  }

  function removePending(registration) {
    const index = registrations.indexOf(registration);
    if (index !== -1 && registration.status === 'pending') {
      clearExpiration(registration);
      registrations.splice(index, 1);
    }
  }

  function expire(now) {
    for (let index = registrations.length - 1; index >= 0; index--) {
      const registration = registrations[index];
      if (registration.status === 'pending' && registration.expiresAt <= now) {
        // Remove the whole pending record so its token digest cannot outlive expiry.
        removePending(registration);
      } else if (
        registration.status === 'confirmed' &&
        registration.retentionUntil !== null &&
        registration.retentionUntil <= now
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

  return {
    addPending(entry, tokenDigest, now, eventEndsAt) {
      expire(now);
      const registration = {
        name: entry.name,
        mobile: entry.mobile,
        event: entry.event,
        email: entry.email,
        status: 'pending',
        tokenDigest,
        expiresAt: now + CONFIRMATION_LIFETIME,
        eventEndsAt: Number.isFinite(eventEndsAt) ? eventEndsAt : null
      };
      registrations.push(registration);
      const timer = scheduleExpiration(() => removePending(registration), CONFIRMATION_LIFETIME);
      expirationTimers.set(registration, timer);
      // Node timers must not keep tests or an otherwise-idle process alive.
      timer?.unref?.();
    },

    confirm(tokenDigest, now, capacity) {
      expire(now);
      const registration = registrations.find(record =>
        record.status === 'pending' && record.tokenDigest === tokenDigest
      );
      if (!registration || countConfirmed(registration.event, now) >= capacity) return false;

      clearExpiration(registration);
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
      const registration = registrations.find(record =>
        record.status === 'pending' && record.tokenDigest === tokenDigest
      );
      if (registration) removePending(registration);
    },

    count(event, now = Date.now()) {
      return countConfirmed(event, now);
    },

    pendingCount(now = Date.now()) {
      expire(now);
      return registrations.filter(record => record.status === 'pending').length;
    },

    createOrganizerCapability(organizerIdentity) {
      // Only the verifier bound when this store is created can mint the private capability.
      return isAuthorizedOrganizer(organizerIdentity) === true ? organizerCapability : null;
    },

    lookupConfirmed(email, capability, now = Date.now()) {
      expire(now);
      if (capability !== organizerCapability) return [];
      return registrations
        .filter(record => record.status === 'confirmed' && record.email === email)
        .map(record => ({ ...record }));
    },

    expire(now = Date.now()) {
      expire(now);
    },

    clear() {
      for (const timer of expirationTimers.values()) cancelExpiration(timer);
      expirationTimers.clear();
      registrations.length = 0;
    }
  }
}

export const store = createStore();
