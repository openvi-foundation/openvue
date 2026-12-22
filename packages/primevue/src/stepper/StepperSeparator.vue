<template>
    <span :class="cx('separator')" v-bind="ptmo($pcStepper.pt, 'separator')" />
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import { inject } from 'vue';
import { stepperSeparatorProps } from './BaseStepperSeparator.js';

defineOptions({ name: 'StepperSeparator' });

const props = defineProps(stepperSeparatorProps);
const { cx, ptmo, finishSetup } = useComponent({ name: 'StepperSeparator', props, hostName: 'Stepper' });
const $pcStepper = inject('$pcStepper', null);

finishSetup({ $pcStepper });
</script>
