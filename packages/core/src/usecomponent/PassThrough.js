import { getKeyValue, isArray, isFunction, isNotEmpty, isString, resolve, toFlatCase } from '@openuxkit/utils/object';
import { mergeProps } from 'vue';
import BaseComponentStyle from '@openvue/core/basecomponent/style';
import { hasOwn } from '@openvue/core/utils';

const flatNames = new Map();

function flat(key) {
    if (typeof key !== 'string') return toFlatCase(key);
    let value = flatNames.get(key);

    if (value === undefined) {
        value = toFlatCase(key);
        if (flatNames.size >= 512) flatNames.clear();
        flatNames.set(key, value);
    }

    return value;
}

// Style keys are flat. Keep the first normalized match even for colliding spellings.
export function styleValue(table, key, params) {
    if (!table || !key || key.includes('.') || typeof table !== 'object') return getOptionValue(table, key, params);
    const section = flat(key);

    for (const candidate in table) {
        if ((candidate === key || flat(candidate) === section) && hasOwn(table, candidate)) return resolve(resolve(table[candidate], params), params);
    }

    return resolve(resolve(table[''], params), params);
}

export const getOptionValue = (options, key = '', params = {}) => getKeyValue(options, key, params);
export const mergePTProps = (fn, ...args) => (isFunction(fn) ? fn(...args) : mergeProps(...args));

export function classValue(value) {
    return isString(value) || isArray(value) ? { class: value } : value;
}

export function selectPT(name, pt, key = '', callback) {
    const getValue = (value, checkSameKey = false) => {
        const computedValue = callback ? callback(value) : value;
        const section = flat(key);

        if (checkSameKey && section === flat(name)) return computedValue;

        return computedValue?.[section] ?? computedValue;
    };

    if (pt != null && hasOwn(pt, '_usept')) {
        return { _usept: pt._usept, originalValue: getValue(pt.originalValue), value: getValue(pt.value) };
    }

    return getValue(pt, true);
}

export function resolvePT(pt, callback, key, params, getOptions, merge) {
    if (pt == null || !hasOwn(pt, '_usept')) return callback(pt, key, params);

    const { mergeSections = true, mergeProps: combine = false } = pt._usept || getOptions() || {};
    const original = callback(pt.originalValue, key, params);
    const value = callback(pt.value, key, params);

    if (original === undefined && value === undefined) return undefined;
    if (isString(value)) return value;
    if (isString(original)) return original;
    if (!mergeSections && !value) return value;

    return combine ? merge(combine, original, value) : { ...original, ...value };
}

export function datasets(name, pt, selector, key = '') {
    if (key === 'transition') return false;
    if (key !== 'root') return { 'data-pc-section': flat(key) };

    const extended = isNotEmpty(pt?.['data-pc-section']);

    return {
        'data-pc-name': flat(extended ? pt['data-pc-section'] : name),
        ...(extended && { 'data-pc-extend': flat(name) }),
        [selector]: '',
        'data-pc-section': 'root'
    };
}

// Both adapters supply bound callbacks. Legacy subclasses can still override the PT methods.
export function getPTValue(api, options, obj = {}, key = '', params = {}, searchInDefaultPT = true) {
    const searchOut = key.length > 0 && !!params[key.split('.')[0]];
    const { mergeSections = true, mergeProps: combine = false } = options || {};
    const global = searchInDefaultPT ? (searchOut ? api._useGlobalPT : api._useDefaultPT)(api._getPTClassValue, key, params) : undefined;
    const self = searchOut ? undefined : api._getPTSelf(obj, api._getPTClassValue, key, { ...params, global: global || {} });
    const data = api._getPTDatasets(key);

    if (!mergeSections && !self) return { ...self, ...data };

    return combine ? api._mergeProps(combine, global, self, data) : { ...global, ...self, ...data };
}

export function getPTSelf(api, name, attrs, obj = {}, ...args) {
    const self = api._usePT(api._getPT(obj, name), ...args);
    const extra = attrs && api._usePT(attrs, ...args);

    return self && extra ? mergeProps(self, extra) : mergeProps(self || extra);
}

export function inheritAttrs(attrs, section, id) {
    const merged = attrs ? mergeProps(attrs, section) : mergeProps(section);

    if (hasOwn(merged, 'id')) merged.id ??= id;

    return merged;
}

export function defaultPT(api, pt, name, params) {
    return api._getPT(pt, undefined, (value) => api._getOptionValue(value, name, { ...params }) || resolve(value, { ...params }));
}

export function globalPT(api, pt, instance) {
    return api._getPT(pt, undefined, (value) => resolve(value, { instance }));
}

export function inlineStyles(getOption, style, key, params) {
    const self = getOption(style.inlineStyles, key, params);
    const base = getOption(BaseComponentStyle.inlineStyles, key, { ...params });

    return [base, self];
}

export function runPTHook(api, pt, name, hookName) {
    const key = 'hooks.' + hookName;
    const selfHook = api._usePT(api._getPT(pt, name), api._getOptionValue, key);
    const defaultHook = api._useDefaultPT(api._getOptionValue, key);

    // getKeyValue may already have executed a callback that returned a non-function.
    if (isFunction(selfHook)) selfHook();
    if (isFunction(defaultHook)) defaultHook();
}

export function beforeCreatePT(name, pt, configPT) {
    const local = pt?._usept ? pt.value?.[name] || pt.originalValue?.[name] : pt;
    const global = configPT?._usept ? configPT.value || configPT.originalValue : configPT;

    local?.hooks?.onBeforeCreate?.();
    global?.[name]?.hooks?.onBeforeCreate?.();
}
