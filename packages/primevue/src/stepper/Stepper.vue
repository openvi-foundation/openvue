<template>
    <div :class="cx('root')" role="tablist" v-bind="ptmi('root')">
        <slot v-if="$slots.start" name="start" />
        <slot />
        <slot v-if="$slots.end" name="end" />
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import StepperStyle from 'openvue/stepper/style';
import { provide, reactive, toRefs, watch } from 'vue';
import { stepperProps, stepperEmits } from './BaseStepper.js';

defineOptions({ name: 'Stepper', inheritAttrs: false });

const props = defineProps(stepperProps);
const $state = reactive({});
const emit = defineEmits(stepperEmits);
const { cx, ptmi, register, finishSetup } = useComponent({ name: 'Stepper', props, state: $state, style: StepperStyle, provides: ['$pcStepper'] });
Object.assign($state, {
    d_value: props.value
});
const { d_value } = toRefs($state);

function updateValue(newValue) {
    if ($state.d_value !== newValue) {
        $state.d_value = newValue;
        emit('update:value', newValue);
    }
}

function isStepActive(value) {
    return $state.d_value === value;
}

function isStepDisabled() {
    return props.linear;
}

register({ updateValue, isStepActive, isStepDisabled });

provide('$pcStepItem', null);
watch(
    () => props.value,
    (newValue) => {
        $state.d_value = newValue;
    }
);

finishSetup();
</script>
