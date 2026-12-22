import { hasOwn } from '@openvue/core/utils';
import { isRef, unref } from 'vue';

export function createInstanceFacade({ name, props, state, specials, lazy, api }) {
    const members = Object.create(null);
    let missing;

    // Legacy PT callbacks inspect $options.methods on the instance facade.
    specials.$options.methods = members;
    const instance = new Proxy(
        {},
        {
            get(_, key) {
                if (key in members) return unref(members[key]);
                if (members.$fields && key in members.$fields) return members.$fields[key];
                if (hasOwn(lazy, key)) return lazy[key]();
                if (hasOwn(specials, key)) return specials[key];
                if (hasOwn(api, key)) return api[key];
                if (state && key in state) return state[key];
                if (props && key in props) return props[key];

                if (import.meta.env?.DEV && typeof key === 'string' && !key.startsWith('_') && key !== 'then' && key !== 'toJSON' && !missing?.has(key)) {
                    (missing ??= new Set()).add(key);
                    console.warn('[OpenVue] ' + name + ': unknown instance member ' + key);
                }

                return undefined;
            },
            set(_, key, value) {
                if (members.$fields && key in members.$fields) members.$fields[key] = value;
                else if (key in members && isRef(members[key])) members[key].value = value;
                else if (state && key in state) state[key] = value;
                else members[key] = value;

                return true;
            },
            has: (_, key) => key in members || (!!members.$fields && key in members.$fields) || hasOwn(lazy, key) || hasOwn(specials, key) || hasOwn(api, key) || (!!state && key in state) || (!!props && key in props)
        }
    );

    function register(entries) {
        Object.assign(members, entries);

        return entries;
    }

    return { instance, register };
}
