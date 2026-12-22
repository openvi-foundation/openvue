import { onBeforeMount, onBeforeUnmount, onBeforeUpdate, onMounted, onUnmounted, onUpdated } from 'vue';

export function useComponentLifecycle(name, register, _hook, { mountStyles, disposeStyles }) {
    onBeforeMount(() => {
        mountStyles();
        _hook('onBeforeMount');
    });
    onMounted(() => _hook('onMounted'));
    onBeforeUpdate(() => _hook('onBeforeUpdate'));
    onUpdated(() => _hook('onUpdated'));
    onBeforeUnmount(() => _hook('onBeforeUnmount'));
    onUnmounted(() => {
        disposeStyles();
        _hook('onUnmounted');
    });

    let finished = false;

    function finishSetup(entries) {
        if (finished) throw new Error('[OpenVue] ' + name + ' already finished setup');
        if (entries) register(entries);
        finished = true;
        _hook('onCreated');

        return entries;
    }

    return finishSetup;
}
