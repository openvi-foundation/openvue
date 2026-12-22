<script>
import { componentStyles } from '../usecomponent/ComponentStyles';
import { findSingle, isElement } from '@openuxkit/utils/dom';
import Base from '@openvue/core/base';
import { useAttrSelector } from '@openvue/core/useattrselector';
import * as PT from '../usecomponent/PassThrough';
import { passThroughAttrs, rootAttrs } from '../usecomponent/ComponentAttrs';

export default {
    name: 'BaseComponent',
    props: {
        pt: {
            type: Object,
            default: undefined
        },
        ptOptions: {
            type: Object,
            default: undefined
        },
        unstyled: {
            type: Boolean,
            default: undefined
        },
        dt: {
            type: Object,
            default: undefined
        }
    },
    inject: {
        $parentInstance: {
            default: undefined
        }
    },

    watch: {
        isUnstyled: {
            immediate: true,
            handler(value) {
                if (!value) this._loadCoreStyles();
                if (this._stylesMounted) this._loadStyles();
            }
        },
        dt: {
            immediate: true,
            handler(value) {
                if (value) this._loadScopedThemeStyles(value);
                else this._unloadScopedThemeStyles();
                if (this._stylesMounted) this._watchPreset();
            }
        }
    },
    scopedStyleEl: undefined,
    rootEl: undefined,
    uid: undefined,
    $attrSelector: undefined,
    beforeCreate() {
        PT.beforeCreatePT(this.$.type.name, this.pt, this.$primevueConfig?.pt);

        this.$attrSelector = useAttrSelector();
        this.uid = this.$attrs.id || this.$attrSelector.replace('pc', 'pv_id_');
    },
    created() {
        this._hook('onCreated');
    },
    beforeMount() {
        // @deprecated - remove in v5
        this.rootEl = findSingle(isElement(this.$el) ? this.$el : this.$el?.parentElement, `[${this.$attrSelector}]`);

        if (this.rootEl) {
            this.rootEl.$pc = { name: this.$.type.name, attrSelector: this.$attrSelector, ...this.$params };
        }

        this._stylesMounted = true;
        this._loadStyles();
        this._watchPreset();
        this._hook('onBeforeMount');
    },
    mounted() {
        this._hook('onMounted');
    },
    beforeUpdate() {
        this._hook('onBeforeUpdate');
    },
    updated() {
        this._hook('onUpdated');
    },
    beforeUnmount() {
        this._hook('onBeforeUnmount');
    },
    unmounted() {
        this._removeThemeListeners();
        this._unloadScopedThemeStyles();
        this._hook('onUnmounted');
    },
    methods: {
        _hook(hookName) {
            if (!this.$options.hostName) PT.runPTHook(this, this.pt, this.$.type.name, hookName);
        },
        _mergeProps: PT.mergePTProps,

        ...componentStyles,
        _loadStyles() {
            this._stopStyle?.();
            this._load();
            this._stopStyle = this.isUnstyled
                ? undefined
                : Base.watchStyle(this.$style?.name, () => {
                      this._loadCoreStyles();
                      this._load();
                  });
        },
        _watchPreset() {
            this._stopPreset?.();
            this._stopPreset = this.dt ? Base.watchStyle(this.$attrSelector, () => this._loadScopedThemeStyles(this.dt)) : undefined;
        },
        _removeThemeListeners() {
            this._stopStyle?.();
            this._stopPreset?.();
        },
        _getHostInstance(instance) {
            return instance ? (this.$options.hostName ? (instance.$.type.name === this.$options.hostName ? instance : this._getHostInstance(instance.$parentInstance)) : instance.$parentInstance) : undefined;
        },
        _getPropValue(name) {
            return this[name] || this._getHostInstance(this)?.[name];
        },
        _getOptionValue: PT.getOptionValue,
        _getPTValue(...args) {
            return PT.getPTValue(this, this._getPropValue('ptOptions') || this.$primevueConfig?.ptOptions, ...args);
        },
        _getPTSelf(...args) {
            return PT.getPTSelf(this, this.$name, this.$_attrsPT, ...args);
        },
        _getPTDatasets(key) {
            return PT.datasets(this.$.type.name, this.pt, this.$attrSelector, key);
        },
        _getPTClassValue(...args) {
            return PT.classValue(this._getOptionValue(...args));
        },
        _getPT(...args) {
            return PT.selectPT(this.$name, ...args);
        },
        _usePT(pt, callback, key, params) {
            return PT.resolvePT(pt, callback, key, params, () => this.$primevueConfig?.ptOptions, this._mergeProps);
        },
        _useGlobalPT(callback, key, params) {
            return this._usePT(this.globalPT, callback, key, params);
        },
        _useDefaultPT(callback, key, params) {
            return this._usePT(this.defaultPT, callback, key, params);
        },
        ptm(key = '', params = {}) {
            return this._getPTValue(this.pt, key, { ...this.$params, ...params });
        },
        ptmi(key = '', params = {}) {
            return PT.inheritAttrs(this.$_attrsWithoutPT, this.ptm(key, params), this.$id);
        },
        ptmo(obj = {}, key = '', params = {}) {
            return this._getPTValue(obj, key, { instance: this, ...params }, false);
        },
        cx(key = '', params = {}) {
            return !this.isUnstyled ? this._getOptionValue(this.$style.classes, key, { ...this.$params, ...params }) : undefined;
        },
        sx(key = '', when = true, params = {}) {
            return when ? PT.inlineStyles(this._getOptionValue, this.$style, key, { ...this.$params, ...params }) : undefined;
        }
    },
    computed: {
        globalPT() {
            return PT.globalPT(this, this.$primevueConfig?.pt, this);
        },
        defaultPT() {
            return PT.defaultPT(this, this.$primevueConfig?.pt, this.$name, this.$params);
        },
        isUnstyled() {
            return this.unstyled !== undefined ? this.unstyled : this.$primevueConfig?.unstyled;
        },
        $id() {
            return this.$attrs.id || this.uid;
        },
        $inProps() {
            const nodePropKeys = Object.keys(this.$.vnode?.props || {});

            return Object.fromEntries(Object.entries(this.$props).filter(([k]) => nodePropKeys?.includes(k)));
        },
        $theme() {
            return this.$primevueConfig?.theme;
        },
        $style() {
            return { classes: undefined, inlineStyles: undefined, load: () => {}, loadCSS: () => {}, loadStyle: () => {}, ...(this._getHostInstance(this) || {}).$style, ...this.$options.style };
        },
        $styleOptions() {
            return { nonce: this.$primevueConfig?.csp?.nonce };
        },
        $primevueConfig() {
            return this.$primevue?.config;
        },
        $name() {
            return this.$options.hostName || this.$.type.name;
        },
        $params() {
            const parentInstance = this._getHostInstance(this) || this.$parent;

            return {
                instance: this,
                props: this.$props,
                state: this.$data,
                attrs: this.$attrs,
                parent: {
                    instance: parentInstance,
                    props: parentInstance?.$props,
                    state: parentInstance?.$data,
                    attrs: parentInstance?.$attrs
                }
            };
        },
        $_attrsPT() {
            return passThroughAttrs(this.$attrs);
        },
        $_attrsWithoutPT() {
            return rootAttrs(this.$attrs);
        }
    }
};
</script>
