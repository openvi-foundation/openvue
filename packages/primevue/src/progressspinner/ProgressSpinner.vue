<template>
    <div :class="cx('root')" role="progressbar" v-bind="ptmi('root')">
        <svg :class="cx('spin')" viewBox="25 25 50 50" :style="svgStyle" v-bind="ptm('spin')">
            <circle :class="cx('circle')" cx="50" cy="50" r="20" :fill="fill" :stroke-width="strokeWidth" strokeMiterlimit="10" v-bind="ptm('circle')" />
        </svg>
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import ProgressSpinnerStyle from 'openvue/progressspinner/style';
import { computed } from 'vue';
import { progressSpinnerProps } from './BaseProgressSpinner.js';

defineOptions({ name: 'ProgressSpinner', inheritAttrs: false });

const props = defineProps(progressSpinnerProps);
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'ProgressSpinner', props, style: ProgressSpinnerStyle, provides: ['$pcProgressSpinner'] });

const svgStyle = computed(() => {
    return {
        'animation-duration': props.animationDuration
    };
});

finishSetup({ svgStyle });
</script>
