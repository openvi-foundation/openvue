import { ThemeService } from '@openuxkit/styled';

const styles = new Map();

function reloadStyles() {
    Base.clearLoadedStyleNames();
    for (const loaders of styles.values()) loaders.values().next().value?.();
}

const Base = {
    // Keep a live owner for each shared style. Scoped styles use a unique selector.
    watchStyle(key, load) {
        if (!styles.size) ThemeService.on('theme:change', reloadStyles);
        let loaders = styles.get(key);

        if (!loaders) styles.set(key, (loaders = new Set()));
        loaders.add(load);

        return () => {
            if (!loaders.delete(load)) return;
            if (!loaders.size) styles.delete(key);
            if (!styles.size) ThemeService.off('theme:change', reloadStyles);
        };
    },
    _loadedStyleNames: new Set(),
    getLoadedStyleNames() {
        return this._loadedStyleNames;
    },
    isStyleNameLoaded(name) {
        return this._loadedStyleNames.has(name);
    },
    setLoadedStyleName(name) {
        this._loadedStyleNames.add(name);
    },
    deleteLoadedStyleName(name) {
        this._loadedStyleNames.delete(name);
    },
    clearLoadedStyleNames() {
        this._loadedStyleNames.clear();
    }
};

export default Base;
