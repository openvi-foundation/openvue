<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <slot />
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import StepPanelsStyle from 'openvue/steppanels/style';
import { stepPanelsProps } from './BaseStepPanels.js';

defineOptions({ name: 'StepPanels', inheritAttrs: false });

const props = defineProps(stepPanelsProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'StepPanels', props, style: StepPanelsStyle, provides: ['$pcStepPanels'] });

finishSetup();
</script>
