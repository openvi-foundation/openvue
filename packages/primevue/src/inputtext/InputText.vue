<template>
    <input type="text" :class="cx('root')" :value="d_value" :name="name" :disabled="disabled" :aria-invalid="$invalid || undefined" :data-p="dataP" @input="onInput" v-bind="attrs" />
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { useComponent } from '@openvue/core/usecomponent';
import { inputEmits, useInput } from '@openvue/core/useinput';
import InputTextStyle from 'openvue/inputtext/style';
import { computed, mergeProps, toRef } from 'vue';
import { inputTextProps } from './BaseInputText.js';

defineOptions({ name: 'InputText', inheritAttrs: false });

const props = defineProps(inputTextProps);
const emit = defineEmits(inputEmits);
const $base = useComponent({ name: 'InputText', props, style: InputTextStyle, provides: ['$pcInputText'] });
const { cx, ptmi, finishSetup, state: $state } = $base;
const { formField, $filled, $invalid, writeValue, $variant, $fluid } = useInput($base, props, emit);
const d_value = toRef($state, 'd_value');

const attrs = computed(() => {
    return mergeProps(
        ptmi('root', {
            context: {
                filled: $filled.value,
                disabled: props.disabled
            }
        }),
        formField.value
    );
});
const dataP = computed(() => {
    return cn({
        invalid: $invalid.value,
        fluid: $fluid.value,
        filled: $variant.value === 'filled',
        [props.size]: props.size
    });
});

function onInput(event) {
    writeValue(event.target.value, event);
}

finishSetup({ attrs, dataP, onInput });
</script>
