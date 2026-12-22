<template>
    <div ref="container" :class="cx('root')" v-bind="ptmi('root', getPTOptions)">
        <slot></slot>
    </div>
</template>

<script setup>
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import SplitterPanelStyle from 'openvue/splitterpanel/style';
import { computed, reactive, toRefs } from 'vue';
import { splitterPanelProps } from './BaseSplitterPanel.js';

defineOptions({ name: 'SplitterPanel', inheritAttrs: false });

const props = defineProps(splitterPanelProps);
const $state = reactive({});
const { cx, ptmi, $slots, finishSetup } = useComponent({ name: 'SplitterPanel', props, state: $state, style: SplitterPanelStyle, provides: ['$pcSplitterPanel'] });
Object.assign($state, {
    nestedState: null
});
const { nestedState } = toRefs($state);
const $refs = useTemplateRefs(['container']);

const isNested = computed(() => {
    return ($slots.default?.() ?? []).some((child) => {
        $state.nestedState = child.type.name === 'Splitter' ? true : null;

        return $state.nestedState;
    });
});
const getPTOptions = computed(() => {
    return {
        context: {
            nested: isNested.value
        }
    };
});

finishSetup({ isNested, getPTOptions });
</script>
