import { Theme } from '@openuxkit/styled';
import { isNotEmpty } from '@openuxkit/utils/object';
import Base from '@openvue/core/base';
import BaseStyle from '@openvue/core/base/style';
import BaseComponentStyle from '@openvue/core/basecomponent/style';

export const componentStyles = {
    _load() {
        if (!Base.isStyleNameLoaded('base')) {
            BaseStyle.loadCSS(this.$styleOptions);
            this._loadGlobalStyles();

            Base.setLoadedStyleName('base');
        }

        this._loadThemeStyles();
    },

    _loadCoreStyles() {
        if (!Base.isStyleNameLoaded(this.$style?.name) && this.$style?.name) {
            BaseComponentStyle.loadCSS(this.$styleOptions);
            this.$options.style && this.$style.loadCSS(this.$styleOptions);

            Base.setLoadedStyleName(this.$style.name);
        }
    },
    _loadGlobalStyles() {
        const globalCSS = this._useGlobalPT(this._getOptionValue, 'global.css', this.$params);

        isNotEmpty(globalCSS) && BaseStyle.load(globalCSS, { name: 'global', ...this.$styleOptions });
    },
    _loadThemeStyles() {
        if (this.isUnstyled || this.$theme === 'none') return;

        // common
        if (!Theme.isStyleNameLoaded('common')) {
            const { primitive, semantic, global, style } = this.$style?.getCommonTheme?.() || {};

            BaseStyle.load(primitive?.css, { name: 'primitive-variables', ...this.$styleOptions });
            BaseStyle.load(semantic?.css, { name: 'semantic-variables', ...this.$styleOptions });
            BaseStyle.load(global?.css, { name: 'global-variables', ...this.$styleOptions });
            BaseStyle.loadStyle({ name: 'global-style', ...this.$styleOptions }, style);

            Theme.setLoadedStyleName('common');
        }

        // component
        if (!Theme.isStyleNameLoaded(this.$style?.name) && this.$style?.name) {
            const { css, style } = this.$style?.getComponentTheme?.() || {};

            this.$style?.load(css, { name: `${this.$style.name}-variables`, ...this.$styleOptions });
            this.$style?.loadStyle({ name: `${this.$style.name}-style`, ...this.$styleOptions }, style);

            Theme.setLoadedStyleName(this.$style.name);
        }

        // layer order
        if (!Theme.isStyleNameLoaded('layer-order')) {
            const layerOrder = this.$style?.getLayerOrderThemeCSS?.();

            BaseStyle.load(layerOrder, { name: 'layer-order', first: true, ...this.$styleOptions });

            Theme.setLoadedStyleName('layer-order');
        }
    },
    _loadScopedThemeStyles(preset) {
        const { css } = this.$style?.getPresetTheme?.(preset, `[${this.$attrSelector}]`) || {};
        const scopedStyle = this.$style?.load(css, { name: `${this.$attrSelector}-${this.$style.name}`, ...this.$styleOptions });

        this.scopedStyleEl = scopedStyle?.el;
    },
    _unloadScopedThemeStyles() {
        this.scopedStyleEl?.value?.remove();
    }
};
