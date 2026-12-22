import BaseDirective from '@openvue/core/basedirective';
import { effectScope, watch } from 'vue';

const groups = new WeakMap();
const pending = new WeakMap();

function observe(config, el) {
    if (!config) return;
    let group = groups.get(config);

    if (!group) {
        const elements = new Set();
        const scope = effectScope(true);

        scope.run(() =>
            watch(
                () => config.ripple,
                (enabled) => {
                    for (const host of elements) {
                        const record = pending.get(host);

                        if (record && enabled) record.activate();
                        else host.$ripple?.setEnabled(enabled);
                    }
                }
            )
        );
        group = { elements, scope };
        groups.set(config, group);
    }

    group.elements.add(el);
}

function release(config, el) {
    const group = groups.get(config);

    if (group && group.elements.delete(el) && !group.elements.size) {
        group.scope.stop();
        groups.delete(config);
    }

    pending.delete(el);
}

function required(config, binding) {
    return config?.ripple || config?.pt?.directives?.ripple || binding.value?.pt || binding.value?.dt;
}

// Disabled buttons share one config watcher. Materialize the directive only on first use.
export function deferRipple(directive) {
    return {
        ...directive,
        created(el, binding, vnode, prev) {
            const config = BaseDirective._getConfig(binding, vnode);

            if (required(config, binding)) directive.created(el, binding, vnode, prev);
            else {
                const record = {
                    binding,
                    vnode,
                    activate() {
                        pending.delete(el);
                        directive.created(el, record.binding, record.vnode);
                        directive.beforeMount(el, record.binding, record.vnode);
                        el.$ripple.setEnabled(BaseDirective._getConfig(record.binding, record.vnode)?.ripple);
                        directive.mounted(el, record.binding, record.vnode);
                    }
                };

                pending.set(el, record);
            }
        },
        beforeMount(el, binding, vnode, prev) {
            const config = BaseDirective._getConfig(binding, vnode);

            observe(config, el);
            if (pending.has(el)) return;
            directive.beforeMount(el, binding, vnode, prev);
            el.$ripple.setEnabled(config?.ripple);
        },
        mounted(el, ...args) {
            if (!pending.has(el)) directive.mounted(el, ...args);
        },
        beforeUpdate(el, binding, vnode, prev) {
            const record = pending.get(el);

            if (record) {
                record.binding = binding;
                record.vnode = vnode;
                if (!required(BaseDirective._getConfig(binding, vnode), binding)) return;
                record.activate();
            }

            directive.beforeUpdate(el, binding, vnode, prev);
        },
        updated(el, ...args) {
            if (!pending.has(el)) directive.updated(el, ...args);
        },
        beforeUnmount(el, binding, vnode, prev) {
            if (!pending.has(el)) directive.beforeUnmount(el, binding, vnode, prev);
            release(BaseDirective._getConfig(binding, vnode), el);
        },
        unmounted(el, ...args) {
            if (el.$ripple) directive.unmounted(el, ...args);
        }
    };
}
