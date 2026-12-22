import { computed } from 'vue';
import { useComponentAttrs } from './ComponentAttrs';
import * as PT from './PassThrough';

export function usePassThrough({ name, hostName, props, attrs, getConfig, getInstance, getHost, $params, $style, isUnstyled, $id, $attrSelector }) {
    const key = hostName || name;
    const { ptAttrs, inherited } = useComponentAttrs(attrs);
    const configOptions = () => getConfig()?.ptOptions;
    const globalPT = computed(() => PT.globalPT(api, getConfig()?.pt, getInstance()));
    const defaultPT = computed(() => PT.defaultPT(api, getConfig()?.pt, key, $params.value));
    const _getPT = (pt, section, callback) => PT.selectPT(key, pt, section, callback);
    const _usePT = (pt, callback, section, params) => PT.resolvePT(pt, callback, section, params, configOptions, PT.mergePTProps);
    const _useGlobalPT = (...args) => _usePT(globalPT.value, ...args);
    const _useDefaultPT = (...args) => _usePT(defaultPT.value, ...args);
    const _getPTClassValue = (...args) => PT.classValue(PT.getOptionValue(...args));
    const _getPTSelf = (...args) => PT.getPTSelf(api, key, ptAttrs.value, ...args);
    const _getPTDatasets = (section) => PT.datasets(name, props.pt, $attrSelector, section);

    const options = () => props.ptOptions || getHost(getInstance())?.ptOptions || configOptions();
    const _getPTValue = (...args) => PT.getPTValue(api, options(), ...args);
    const canSkipPT = () => !props.pt && !getConfig()?.pt && !ptAttrs.value && typeof options()?.mergeProps !== 'function';

    const _hook = (hookName) => {
        if (!hostName && (props.pt || getConfig()?.pt)) PT.runPTHook(api, props.pt, name, hookName);
    };

    const ptm = (section = '', params) => (canSkipPT() ? _getPTDatasets(section) || {} : _getPTValue(props.pt, section, { ...$params.value, ...params }));

    const ptmi = (section = '', params) => {
        const values = ptm(section, params);
        const attrs = inherited.value;

        if (values && typeof values === 'object' && !Object.keys(attrs).length && !('id' in values) && !('class' in values) && !('style' in values)) return values;

        return PT.inheritAttrs(attrs, values, $id.value);
    };

    const ptmo = (obj = {}, section = '', params = {}) => _getPTValue(obj, section, { instance: getInstance(), ...params }, false);
    const cx = (section = '', params = {}) => (!isUnstyled.value ? PT.styleValue($style.value.classes, section, { ...$params.value, ...params }) : undefined);
    const sx = (section = '', when = true, params = {}) => (when ? PT.inlineStyles(PT.getOptionValue, $style.value, section, { ...$params.value, ...params }) : undefined);

    const api = {
        ptm,
        ptmi,
        ptmo,
        cx,
        sx,
        _hook,
        _getPT,
        _usePT,
        _getPTValue,
        _getPTClassValue,
        _getOptionValue: PT.getOptionValue,
        _mergeProps: PT.mergePTProps,
        _useGlobalPT,
        _useDefaultPT,
        _getPTSelf,
        _getPTDatasets,
        _getHostInstance: getHost
    };

    return { api, globalPT, defaultPT, canSkipPT };
}
