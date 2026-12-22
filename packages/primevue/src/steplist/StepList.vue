<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <slot />
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import StepListStyle from 'openvue/steplist/style';
import { stepListProps } from './BaseStepList.js';

defineOptions({ name: 'StepList', inheritAttrs: false });

const props = defineProps(stepListProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'StepList', props, style: StepListStyle, provides: ['$pcStepList'] });

finishSetup();
</script>
