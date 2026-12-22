<template>
    <div :class="cx('root')" :data-p-active="isActive" v-bind="ptmi('root')">
        <slot />
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import StepItemStyle from 'openvue/stepitem/style';
import { computed, inject } from 'vue';
import { stepItemProps } from './BaseStepItem.js';

defineOptions({ name: 'StepItem', inheritAttrs: false });

const props = defineProps(stepItemProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'StepItem', props, style: StepItemStyle, provides: ['$pcStepItem'] });
const $pcStepper = inject('$pcStepper', undefined);

const isActive = computed(() => {
    return $pcStepper?.d_value === props.value;
});

finishSetup({ $pcStepper, isActive });
</script>
