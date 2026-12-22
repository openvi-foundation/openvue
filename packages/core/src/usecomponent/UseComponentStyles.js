import Base from '@openvue/core/base';
import { watch } from 'vue';
import { componentStyles } from './ComponentStyles';

export function useComponentStyles({ $style, ownStyle, $attrSelector, $params, props, getStyleOptions, getTheme, isUnstyled, api }) {
    const context = Object.create(componentStyles);

    context.$options = { style: ownStyle };
    context.$attrSelector = $attrSelector;
    context._useGlobalPT = api._useGlobalPT;
    context._getOptionValue = api._getOptionValue;

    let mounted = false;
    let stopStyle;
    let stopPreset;

    function prepare() {
        context.$style = $style.value;
        context.$styleOptions = getStyleOptions();
    }

    function load() {
        prepare();
        context.isUnstyled = isUnstyled.value;
        context.$theme = getTheme();
        if (!Base.isStyleNameLoaded('base')) context.$params = $params.value;
        if (!context.isUnstyled) context._loadCoreStyles();
        context._load();
    }

    function watchStyle() {
        stopStyle?.();
        load();
        stopStyle = isUnstyled.value ? undefined : Base.watchStyle(context.$style.name, load);
    }

    function loadPreset() {
        prepare();
        context._loadScopedThemeStyles(props.dt);
    }

    function watchPreset() {
        stopPreset?.();
        stopPreset = props.dt ? Base.watchStyle($attrSelector, loadPreset) : undefined;
    }

    watch(
        isUnstyled,
        (value) => {
            if (mounted) watchStyle();
            else if (!value) {
                prepare();
                context._loadCoreStyles();
            }
        },
        { immediate: true }
    );

    watch(
        () => props.dt,
        (value) => {
            if (value) loadPreset();
            else context._unloadScopedThemeStyles();
            if (mounted) watchPreset();
        },
        { immediate: true }
    );

    function mountStyles() {
        mounted = true;
        watchStyle();
        if (props.dt) watchPreset();
    }

    function disposeStyles() {
        stopStyle?.();
        stopPreset?.();
        context._unloadScopedThemeStyles();
    }

    return { mountStyles, disposeStyles };
}
