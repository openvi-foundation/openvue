import { onMounted, Transition, useTemplateRef } from 'vue';

const TRANSITION_PROPS = new Set(Object.keys(Transition.props || {}));

// A <transition> hands non-prop attributes to the element it animates; callers bind `attrs` on that element themselves.
export function splitTransitionAttrs(value = {}) {
    const props = {};
    const attrs = {};

    for (const key of Object.keys(value)) (TRANSITION_PROPS.has(key) ? props : attrs)[key] = value[key];

    return { props, attrs };
}

// Pass { name: 'templateRefKey' } when the template uses another key.
export function useTemplateRefs(names = []) {
    const refs = {};
    const entries = Array.isArray(names) ? names.map((n) => [n, n]) : Object.entries(names);

    for (const [name, key] of entries) {
        const r = useTemplateRef(key);

        Object.defineProperty(refs, name, { enumerable: true, get: () => r.value });
    }

    return refs;
}

// `extends` does not work with <script setup> components. The new name drives data-pc-name and the global pt key.
export function defineComponentAlias(component, name, deprecationMessage, overrides = {}) {
    const { __hmrId, ...rest } = component;

    return {
        ...rest,
        name,
        ...overrides,
        setup(props, ctx) {
            const result = component.setup(props, ctx);

            deprecationMessage && onMounted(() => console.warn(deprecationMessage));

            return result;
        }
    };
}
