<template>
    <div ref="container" v-bind="ptmi('root')">
        <slot v-if="loaded"></slot>
    </div>
</template>

<script setup>
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import DeferredContentStyle from 'openvue/deferredcontent/style';
import { onBeforeUnmount, onMounted, reactive, toRefs } from 'vue';
import { deferredContentProps, deferredContentEmits } from './BaseDeferredContent.js';

defineOptions({ name: 'DeferredContent', inheritAttrs: false });

const props = defineProps(deferredContentProps);
const $state = reactive({});
const emit = defineEmits(deferredContentEmits);
const { ptmi, finishSetup } = useComponent({ name: 'DeferredContent', props, state: $state, style: DeferredContentStyle });
Object.assign($state, {
    loaded: false
});
const { loaded } = toRefs($state);
const $refs = useTemplateRefs(['container']);
const $fields = {
    documentScrollListener: undefined
};

function bindScrollListener() {
    $fields.documentScrollListener = () => {
        if (shouldLoad()) {
            load();
            unbindScrollListener();
        }
    };

    window.addEventListener('scroll', $fields.documentScrollListener);
}

function unbindScrollListener() {
    if ($fields.documentScrollListener) {
        window.removeEventListener('scroll', $fields.documentScrollListener);
        $fields.documentScrollListener = null;
    }
}

function shouldLoad() {
    if ($state.loaded) {
        return false;
    } else {
        const rect = $refs.container.getBoundingClientRect();
        const docElement = document.documentElement;
        const winHeight = docElement.clientHeight;

        return winHeight >= rect.top;
    }
}

function load(event) {
    $state.loaded = true;
    emit('load', event);
}

finishSetup({ bindScrollListener, unbindScrollListener, shouldLoad, load, $fields });

onMounted(() => {
    if (!$state.loaded) {
        if (shouldLoad()) load();
        else bindScrollListener();
    }
});
onBeforeUnmount(() => {
    unbindScrollListener();
});
</script>
