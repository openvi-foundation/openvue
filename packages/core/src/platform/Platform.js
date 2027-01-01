// The only module that touches renderer internals: a Vapor build swaps it through an alias.
import { callWithAsyncErrorHandling, getCurrentInstance, onBeforeMount, unref } from 'vue';

export const isVapor = false;

// Differs from the name in the component source for aliases made with defineComponentAlias().
export function useComponentName(fallback) {
    return getCurrentInstance()?.type?.name || fallback;
}

export function useComponentType() {
    return getCurrentInstance()?.type;
}

// Only props the parent actually passed: tells controlled from uncontrolled v-model.
export function usePassedPropKeys() {
    const instance = getCurrentInstance();

    return () => Object.keys(instance?.vnode?.props || {});
}

export function useRenderParent() {
    const instance = getCurrentInstance();

    // a <script setup> parent is closed: prefer its instance facade
    return () => instance?.parent?.[FACADE] ?? instance?.parent?.proxy;
}

const FACADE = Symbol('openvue-instance-facade');

export function registerInstanceFacade(facade) {
    const instance = getCurrentInstance();

    if (!instance) return;

    instance[FACADE] = facade;
    instance.exposeProxy = createRefProxy(instance, facade);

    // Inline production templates omit the implicit expose(). Vue only uses
    // exposeProxy if exposed exists. Let an explicit defineExpose() run first.
    if (!instance.exposed) {
        onBeforeMount(() => {
            instance.exposed ??= {};
        });
    }
}

// <script setup> closes a component: without this a template ref loses every member it reached in 1.x.
function createRefProxy(instance, facade) {
    const { proxy, props } = instance;
    // $data stays with the facade: Vue has none for <script setup>
    const isBuiltIn = (key) => typeof key === 'string' && key[0] === '$' && key !== '$data' && key in proxy;

    return new Proxy(facade, {
        get(_, key) {
            if (isBuiltIn(key)) return proxy[key];
            if (key in facade) return facade[key];

            const { exposed } = instance;

            return exposed && key in exposed ? unref(exposed[key]) : proxy[key];
        },
        // props are read-only from outside, as in 1.x
        set: (_, key, value) => !(key in props) && Reflect.set(facade, key, value),
        has: (_, key) => key in facade || (!!instance.exposed && key in instance.exposed) || key in proxy,
        // vi.spyOn reads and defines the member as an own property
        getOwnPropertyDescriptor: (_, key) => (key in facade && !(key in props) ? { value: facade[key], writable: true, enumerable: true, configurable: true } : undefined),
        defineProperty: (_, key, descriptor) => 'value' in descriptor && !(key in props) && Reflect.set(facade, key, descriptor.value)
    });
}

// Read lazily: test mocks and globalProperties reach the proxy after setup().
export function useGlobalPrimeVue() {
    const instance = getCurrentInstance();

    return () => (instance?.proxy && '$primevue' in instance.proxy ? instance.proxy.$primevue : instance?.setupState?.$primevue);
}

export function useRootElement() {
    const instance = getCurrentInstance();

    return {
        get value() {
            return instance?.proxy?.$el;
        }
    };
}

export function useInstanceRefs() {
    const instance = getCurrentInstance();

    return () => instance?.refs;
}

// Like a created() hook, an error goes to app.config.errorHandler and does not abort setup.
export function runSetupHook(fn, hook = 'c') {
    return callWithAsyncErrorHandling(fn, getCurrentInstance(), hook);
}

// VDOM templates take object directives as they are.
export function toPlatformDirective(directive) {
    return directive;
}
