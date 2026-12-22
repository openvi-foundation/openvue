import { Theme } from '@openuxkit/styled';
import { getKeyValue, isArray, isFunction, isObject, isString, resolve, toCapitalCase, toFlatCase } from '@openuxkit/utils/object';
import { uuid } from '@openuxkit/utils/uuid';
import Base from '@openvue/core/base';
import BaseStyle from '@openvue/core/base/style';
import PrimeVueService from '@openvue/core/service';
import { hasOwn } from '@openvue/core/utils';
import { mergeProps } from 'vue';

const BaseDirective = {
    _getMeta: (...args) => [isObject(args[0]) ? undefined : args[0], resolve(isObject(args[0]) ? args[0] : args[1])],
    _getConfig: (binding, vnode) => (binding?.instance?.$primevue || vnode?.ctx?.appContext?.config?.globalProperties?.$primevue)?.config,
    _getOptionValue: getKeyValue,
    _getPTValue: (instance = {}, obj = {}, key = '', params = {}, searchInDefaultPT = true) => {
        const getValue = (...args) => {
            const value = BaseDirective._getOptionValue(...args);

            return isString(value) || isArray(value) ? { class: value } : value;
        };

        const { mergeSections = true, mergeProps: useMergeProps = false } = instance.binding?.value?.ptOptions || instance.$primevueConfig?.ptOptions || {};
        const global = searchInDefaultPT ? BaseDirective._useDefaultPT(instance, instance.defaultPT(), getValue, key, params) : undefined;
        const self = BaseDirective._usePT(instance, BaseDirective._getPT(obj, instance.$name), getValue, key, { ...params, global: global || {} });
        const datasets = BaseDirective._getPTDatasets(instance, key);

        return mergeSections || (!mergeSections && self) ? (useMergeProps ? BaseDirective._mergeProps(instance, useMergeProps, global, self, datasets) : { ...global, ...self, ...datasets }) : { ...self, ...datasets };
    },
    _getPTDatasets(instance = {}, key = '') {
        const datasetPrefix = 'data-pc-';

        return {
            ...(key === 'root' && { [`${datasetPrefix}name`]: toFlatCase(instance.$name) }),
            [`${datasetPrefix}section`]: toFlatCase(key)
        };
    },
    _getPT: (pt, key = '', callback) => {
        const getValue = (value) => {
            const computedValue = callback ? callback(value) : value;
            const _key = toFlatCase(key);

            return computedValue?.[_key] ?? computedValue;
        };

        return pt && hasOwn(pt, '_usept')
            ? {
                  _usept: pt['_usept'],
                  originalValue: getValue(pt.originalValue),
                  value: getValue(pt.value)
              }
            : getValue(pt);
    },
    _usePT: (instance = {}, pt, callback, key, params) => {
        const fn = (value) => callback(value, key, params);

        if (pt && hasOwn(pt, '_usept')) {
            const { mergeSections = true, mergeProps: useMergeProps = false } = pt['_usept'] || instance.$primevueConfig?.ptOptions || {};
            const originalValue = fn(pt.originalValue);
            const value = fn(pt.value);

            if (originalValue === undefined && value === undefined) return undefined;
            else if (isString(value)) return value;
            else if (isString(originalValue)) return originalValue;

            return mergeSections || (!mergeSections && value) ? (useMergeProps ? BaseDirective._mergeProps(instance, useMergeProps, originalValue, value) : { ...originalValue, ...value }) : value;
        }

        return fn(pt);
    },
    _useDefaultPT: (instance = {}, defaultPT = {}, callback, key, params) => {
        return BaseDirective._usePT(instance, defaultPT, callback, key, params);
    },

    _loadStyles(instance) {
        const nonce = instance.$primevueConfig?.csp?.nonce;
        const options = { nonce };

        BaseDirective._loadCoreStyles(instance, options);
        BaseDirective._loadThemeStyles(instance, options);
        if (instance.preset()) BaseDirective._loadScopedThemeStyles(instance, options);
        else instance.scopedStyleEl?.value?.remove();
    },
    _watchStyles(instance) {
        instance.$stopStyle?.();
        instance.$stopPreset?.();
        instance.$stopStyle = instance.isUnstyled()
            ? undefined
            : Base.watchStyle('directive:' + instance.$style.name, () => {
                  const options = { nonce: instance.$primevueConfig?.csp?.nonce };

                  BaseDirective._loadCoreStyles(instance, options);
                  BaseDirective._loadThemeStyles(instance, options);
              });
        instance.$stopPreset = instance.preset() ? Base.watchStyle(instance.$attrSelector, () => BaseDirective._loadScopedThemeStyles(instance, { nonce: instance.$primevueConfig?.csp?.nonce })) : undefined;
    },
    _loadCoreStyles(instance = {}, useStyleOptions) {
        if (!Base.isStyleNameLoaded(instance.$style?.name) && instance.$style?.name) {
            BaseStyle.loadCSS(useStyleOptions);
            instance.$style?.loadCSS(useStyleOptions);

            Base.setLoadedStyleName(instance.$style.name);
        }
    },
    _loadThemeStyles: (instance = {}, useStyleOptions) => {
        if (instance?.isUnstyled() || instance?.theme?.() === 'none') return;

        // common
        if (!Theme.isStyleNameLoaded('common')) {
            const { primitive, semantic, global, style } = instance.$style?.getCommonTheme?.() || {};

            BaseStyle.load(primitive?.css, { name: 'primitive-variables', ...useStyleOptions });
            BaseStyle.load(semantic?.css, { name: 'semantic-variables', ...useStyleOptions });
            BaseStyle.load(global?.css, { name: 'global-variables', ...useStyleOptions });
            BaseStyle.loadStyle({ name: 'global-style', ...useStyleOptions }, style);

            Theme.setLoadedStyleName('common');
        }

        // directive
        if (!Theme.isStyleNameLoaded(instance.$style?.name) && instance.$style?.name) {
            const { css, style } = instance.$style?.getDirectiveTheme?.() || {};

            instance.$style?.load(css, { name: `${instance.$style.name}-variables`, ...useStyleOptions });
            instance.$style?.loadStyle({ name: `${instance.$style.name}-style`, ...useStyleOptions }, style);

            Theme.setLoadedStyleName(instance.$style.name);
        }

        // layer order
        if (!Theme.isStyleNameLoaded('layer-order')) {
            const layerOrder = instance.$style?.getLayerOrderThemeCSS?.();

            BaseStyle.load(layerOrder, { name: 'layer-order', first: true, ...useStyleOptions });

            Theme.setLoadedStyleName('layer-order');
        }
    },
    _loadScopedThemeStyles(instance = {}, useStyleOptions) {
        const preset = instance.preset();

        if (preset && instance.$attrSelector) {
            const { css } = instance.$style?.getPresetTheme?.(preset, `[${instance.$attrSelector}]`) || {};
            const scopedStyle = instance.$style?.load(css, { name: `${instance.$attrSelector}-${instance.$style.name}`, ...useStyleOptions });

            instance.scopedStyleEl = scopedStyle.el;
        }
    },
    _hook: (directiveName, hookName, el, binding, vnode, prevVnode) => {
        const config = BaseDirective._getConfig(binding, vnode);

        if (!binding?.value?.pt && !config?.pt?.directives?.[directiveName]) return;
        const name = `on${toCapitalCase(hookName)}`;
        const instance = el?.$instance;
        const selfHook = BaseDirective._usePT(instance, BaseDirective._getPT(binding?.value?.pt, directiveName), BaseDirective._getOptionValue, `hooks.${name}`);
        const defaultHook = BaseDirective._useDefaultPT(instance, config?.pt?.directives?.[directiveName], BaseDirective._getOptionValue, `hooks.${name}`);
        const options = { el, binding, vnode, prevVnode };

        selfHook?.(instance, options);
        defaultHook?.(instance, options);
    },
    /* eslint-disable-next-line no-unused-vars */
    _mergeProps(instance = {}, fn, ...args) {
        return isFunction(fn) ? fn(...args) : mergeProps(...args);
    },
    _extend: (name, options = {}) => {
        const handleHook = (hook, el, binding, vnode, prevVnode) => {
            el._$instances ||= {};
            const config = BaseDirective._getConfig(binding, vnode);
            let instance = el._$instances[name];

            if (!instance) {
                instance = el._$instances[name] = {
                    $name: name,
                    $host: el,
                    $el: el,
                    $style: { classes: undefined, inlineStyles: undefined, load: () => {}, loadCSS: () => {}, loadStyle: () => {}, ...options.style },
                    $attrSelector: el.$pd[name].attrSelector,
                    defaultPT: () => BaseDirective._getPT(instance.$primevueConfig?.pt, undefined, (value) => value?.directives?.[name]),
                    isUnstyled: () => (instance.$value?.unstyled !== undefined ? instance.$value.unstyled : instance.$primevueConfig?.unstyled),
                    theme: () => instance.$primevueConfig?.theme,
                    preset: () => instance.$value?.dt,
                    ptm: (key = '', params = {}) => BaseDirective._getPTValue(instance, instance.$value?.pt, key, { ...params }),
                    ptmo: (obj = {}, key = '', params = {}) => BaseDirective._getPTValue(instance, obj, key, params, false),
                    cx: (key = '', params = {}) => (!instance.isUnstyled() ? BaseDirective._getOptionValue(instance.$style.classes, key, { ...params }) : undefined),
                    sx: (key = '', when = true, params = {}) => (when ? BaseDirective._getOptionValue(instance.$style.inlineStyles, key, { ...params }) : undefined),
                    ...options,
                    ...options.methods
                };
            }

            instance.$binding = binding;
            instance.$modifiers = binding?.modifiers;
            instance.$value = binding?.value;
            instance.$primevueConfig = config;
            el.$instance = instance;
            el.$instance[hook]?.(el, binding, vnode, prevVnode); // handle hook in directive implementation
            el[`$${name}`] = el.$instance; // expose all options with $<directive_name>
            BaseDirective._hook(name, hook, el, binding, vnode, prevVnode); // handle hooks during directive uses (global and self-definition)

            el.$pd[name].instance = instance;
        };

        const handleWatchers = (el) => {
            const instance = el._$instances[name];
            const watchers = instance?.watch;

            if (!watchers) return;
            instance.$watchersCallback = {};

            for (const key of ['config', 'config.ripple']) {
                if (!watchers[key]) continue;
                const event = key === 'config' ? 'config:change' : 'config:ripple:change';

                const handle = ({ newValue, oldValue, config }) => {
                    if (!config || config === instance.$primevueConfig) watchers[key].call(instance, newValue, oldValue);
                };

                instance.$watchersCallback[event] = handle;
                watchers[key].call(instance, key === 'config' ? instance.$primevueConfig : instance.$primevueConfig?.ripple);
                PrimeVueService.on(event, handle);
            }
        };

        const stopWatchers = (el) => {
            const instance = el._$instances[name];

            if (!instance.$watchersCallback) return;
            for (const [event, handle] of Object.entries(instance.$watchersCallback)) PrimeVueService.off(event, handle);
            instance.$watchersCallback = undefined;
        };

        return {
            created: (el, binding, vnode, prevVnode) => {
                el.$pd ||= {};
                el.$pd[name] = { name, attrSelector: uuid('pd') };
                handleHook('created', el, binding, vnode, prevVnode);
            },
            beforeMount: (el, binding, vnode, prevVnode) => {
                const instance = el.$pd[name].instance;

                BaseDirective._loadStyles(instance);
                BaseDirective._watchStyles(instance);
                handleHook('beforeMount', el, binding, vnode, prevVnode);
                handleWatchers(el);
            },
            mounted: (el, binding, vnode, prevVnode) => {
                handleHook('mounted', el, binding, vnode, prevVnode);
            },
            beforeUpdate: (el, binding, vnode, prevVnode) => {
                const instance = el.$pd[name].instance;
                const preset = instance.preset();
                const unstyled = instance.isUnstyled();

                handleHook('beforeUpdate', el, binding, vnode, prevVnode);

                if (preset !== instance.preset() || unstyled !== instance.isUnstyled()) {
                    BaseDirective._loadStyles(instance);
                    BaseDirective._watchStyles(instance);
                }
            },
            updated: (el, binding, vnode, prevVnode) => {
                handleHook('updated', el, binding, vnode, prevVnode);
            },
            beforeUnmount: (el, binding, vnode, prevVnode) => {
                stopWatchers(el);
                el.$pd[name].instance.$stopStyle?.();
                el.$pd[name].instance.$stopPreset?.();
                handleHook('beforeUnmount', el, binding, vnode, prevVnode);
            },
            unmounted: (el, binding, vnode, prevVnode) => {
                el.$pd[name]?.instance?.scopedStyleEl?.value?.remove();
                handleHook('unmounted', el, binding, vnode, prevVnode);
            }
        };
    },
    extend: (...args) => {
        const [name, options] = BaseDirective._getMeta(...args);

        return {
            extend: (..._args) => {
                const [_name, _options] = BaseDirective._getMeta(..._args);

                return BaseDirective.extend(_name, { ...options, ...options?.methods, ..._options });
            },
            ...BaseDirective._extend(name, options)
        };
    }
};

export default BaseDirective;
