import { hasOwn } from '@openvue/core/utils';
import { computed } from 'vue';

export function passThroughAttrs(attrs) {
    const result = {};

    for (const [key, value] of Object.entries(attrs)) {
        if (!key.startsWith('pt:')) continue;

        const path = key.slice(3).split(':');
        let current = result;

        for (const [index, part] of path.entries()) {
            if (typeof current !== 'object' || !current || part === '__proto__' || part === 'constructor' || part === 'prototype') break;
            if (!hasOwn(current, part) || !current[part]) current[part] = index === path.length - 1 ? value : {};
            current = current[part];
        }
    }

    return result;
}

export function rootAttrs(attrs) {
    return Object.fromEntries(Object.entries(attrs).filter(([key]) => !key.startsWith('pt:')));
}

export function useComponentAttrs(attrs) {
    // Even an initially empty useAttrs() needs a property read to track later additions.
    const track = () => attrs.__openvue_track__;

    return {
        ptAttrs: computed(() => {
            track();
            for (const key in attrs) if (key.startsWith('pt:')) return passThroughAttrs(attrs);

            return null;
        }),
        inherited: computed(() => (track(), rootAttrs(attrs)))
    };
}
