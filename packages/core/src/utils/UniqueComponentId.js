import { uuid as kitUuid } from '@openuxkit/utils/uuid';

// OpenUXKit 1.0.2 uses Object.hasOwn, which is missing in Safari before 15.4.
// Keep its shared counter whenever available, without installing a global polyfill.
const counters = new Map();

export function uuid(prefix = 'pui_id_') {
    if (typeof Object.hasOwn === 'function') return kitUuid(prefix);

    const next = (counters.get(prefix) || 0) + 1;

    counters.set(prefix, next);

    return prefix + next;
}

/**
 * @deprecated since v4.3.0. Use `uuid` from @openuxkit/utils instead.
 * @param {string} prefix
 * @return {string}
 */
export default function (prefix = 'pv_id_') {
    return uuid(prefix);
}
