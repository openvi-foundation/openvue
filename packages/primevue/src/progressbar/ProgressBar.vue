<template>
    <div role="progressbar" :class="cx('root')" aria-valuemin="0" :aria-valuenow="value" aria-valuemax="100" :data-p="dataP" v-bind="ptmi('root')">
        <div v-if="determinate" :class="cx('value')" :style="progressStyle" :data-p="dataP" v-bind="ptm('value')">
            <div v-if="value != null && value !== 0 && showValue" :class="cx('label')" :data-p="dataP" v-bind="ptm('label')">
                <slot>{{ value + '%' }}</slot>
            </div>
        </div>
        <div v-else-if="indeterminate" :class="cx('value')" :data-p="dataP" v-bind="ptm('value')"></div>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { useComponent } from '@openvue/core/usecomponent';
import ProgressBarStyle from 'openvue/progressbar/style';
import { computed } from 'vue';
import { progressBarProps } from './BaseProgressBar.js';

defineOptions({ name: 'ProgressBar', inheritAttrs: false });

const props = defineProps(progressBarProps);
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'ProgressBar', props, style: ProgressBarStyle, provides: ['$pcProgressBar'] });

const progressStyle = computed(() => {
    return {
        width: props.value + '%',
        display: 'flex'
    };
});
const indeterminate = computed(() => {
    return props.mode === 'indeterminate';
});
const determinate = computed(() => {
    return props.mode === 'determinate';
});
const dataP = computed(() => {
    return cn({
        determinate: determinate.value,
        indeterminate: indeterminate.value
    });
});

finishSetup({ progressStyle, indeterminate, determinate, dataP });
</script>
