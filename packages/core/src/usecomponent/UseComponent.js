import { injectPrimeVue } from '@openvue/core/config';
import { registerInstanceFacade, useComponentType, useGlobalPrimeVue, useInstanceRefs, usePassedPropKeys, useRenderParent, useRootElement } from '@openvue/core/platform';
import { useAttrSelector } from '@openvue/core/useattrselector';
import { computed, inject, provide, reactive, useAttrs, useSlots } from 'vue';
import { createInstanceFacade } from './InstanceFacade';
import { beforeCreatePT } from './PassThrough';
import { useComponentLifecycle } from './UseComponentLifecycle';
import { useComponentStyles } from './UseComponentStyles';
import { usePassThrough } from './UsePassThrough';

export { defineComponentAlias, splitTransitionAttrs, useTemplateRefs } from './ComponentHelpers';
export { baseComponentProps } from './ComponentProps';

const DEFAULT_STYLE = { classes: undefined, inlineStyles: undefined, load: () => {}, loadCSS: () => {}, loadStyle: () => {} };

export function useComponent(options) {
    const { style: ownStyle, props, state = reactive({}), provides = [], el } = options;
    const type = useComponentType();
    const name = type?.name || options.name;
    const hostName = type?.hostName !== undefined ? type.hostName : options.hostName;

    const attrs = useAttrs();
    const slots = useSlots();
    const injectedPrimeVue = injectPrimeVue();
    const globalPrimeVue = useGlobalPrimeVue();
    const $parentInstance = inject('$parentInstance', undefined);
    const passedPropKeys = usePassedPropKeys(props);
    const renderParent = useRenderParent();
    const rootElement = useRootElement();
    const $name = hostName || name;

    // A getter, not a computed: a fallback source may only appear after setup().
    const getPrimeVue = () => injectedPrimeVue ?? globalPrimeVue();
    const getConfig = () => getPrimeVue()?.config;

    const isUnstyled = computed(() => (props.unstyled !== undefined ? props.unstyled : getConfig()?.unstyled));
    const getTheme = () => getConfig()?.theme;
    const getStyleOptions = () => ({ nonce: getConfig()?.csp?.nonce });

    let host;
    let resolvedHost = false;

    function getHost(inst) {
        if (inst !== instance) return findHost(inst);

        if (!resolvedHost) {
            host = findHost(inst);
            resolvedHost = true;
        }

        return host;
    }

    function findHost(inst) {
        if (!hostName) return inst?.$parentInstance;
        while (inst && inst.$.type.name !== hostName) inst = inst.$parentInstance;

        return inst;
    }

    const $style = computed(() => ({ ...DEFAULT_STYLE, ...(getHost(instance) || {}).$style, ...ownStyle }));

    const $inProps = computed(() => {
        const keys = passedPropKeys();

        return Object.fromEntries(Object.entries(props).filter(([k]) => keys.includes(k)));
    });

    const $params = computed(() => {
        const parentInstance = getHost(instance) || renderParent();

        return {
            instance,
            props,
            state,
            attrs,
            parent: {
                instance: parentInstance,
                props: parentInstance?.$props,
                state: parentInstance?.$data,
                attrs: parentInstance?.$attrs
            }
        };
    });

    beforeCreatePT(name, props.pt, getConfig()?.pt);
    const $attrSelector = useAttrSelector();
    const uid = attrs.id || $attrSelector.replace('pc', 'pv_id_');
    const $id = computed(() => attrs.id || uid);

    const { api, globalPT, defaultPT, canSkipPT } = usePassThrough({ name, hostName, props, attrs, getConfig, getInstance: () => instance, getHost, $params, $style, isUnstyled, $id, $attrSelector });
    const specials = {
        __v_skip: true, // like a component's `this`, never wrapped by reactive() or ref()
        $: { type: { name } }, // hostName lookup of the children
        $name,
        $props: props,
        $attrs: attrs,
        $slots: slots,
        $data: state,
        $parentInstance,
        $options: { name, hostName, style: ownStyle }
    };
    const lazy = {
        $el: () => (el ? el() : rootElement.value),
        $refs: useInstanceRefs(),
        $parent: renderParent,
        $primevue: getPrimeVue,
        $primevueConfig: getConfig,
        $style: () => $style.value,
        $theme: getTheme,
        $styleOptions: getStyleOptions,
        $params: () => $params.value,
        $inProps: () => $inProps.value,
        $id: () => $id.value,
        $attrSelector: () => $attrSelector,
        uid: () => uid,
        isUnstyled: () => isUnstyled.value,
        globalPT: () => globalPT.value,
        defaultPT: () => defaultPT.value
    };

    const { instance, register } = createInstanceFacade({ name, props, state, specials, lazy, api });

    registerInstanceFacade(instance);

    // Only hosts with a $pc key provide a new parent. Nested parts keep their host.
    if (provides.length) provide('$parentInstance', instance);
    provides.forEach((key) => provide(key, instance));

    const styles = useComponentStyles({ $style, ownStyle, $attrSelector, $params, props, getStyleOptions, getTheme, isUnstyled, api });
    const finishSetup = useComponentLifecycle(name, register, api._hook, styles);
    const { ptm, ptmi, ptmo, cx, sx } = api;

    return {
        instance,
        attrs,
        slots,
        // for components with their own members named `attrs` or `slots`
        $attrs: attrs,
        $slots: slots,
        state,
        ptm,
        ptmi,
        ptmo,
        canSkipPT,
        cx,
        sx,
        isUnstyled,
        $id,
        $attrSelector,
        $inProps,
        $parentInstance,
        getPrimeVue,
        getConfig,
        register,
        finishSetup,
        define: finishSetup
    };
}
