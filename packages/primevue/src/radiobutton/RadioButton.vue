<template>
    <div :class="cx('root')" v-bind="getPTOptions('root')" :data-p-checked="checked" :data-p-disabled="disabled" :data-p="dataP">
        <input
            :id="inputId"
            type="radio"
            :class="[cx('input'), inputClass]"
            :style="inputStyle"
            :value="value"
            :name="groupName"
            :checked="checked"
            :tabindex="tabindex"
            :disabled="disabled"
            :readonly="readonly"
            :aria-labelledby="ariaLabelledby"
            :aria-label="ariaLabel"
            :aria-invalid="invalid || undefined"
            @focus="onFocus"
            @blur="onBlur"
            @change="onChange"
            v-bind="getPTOptions('input')"
        />
        <div :class="cx('box')" v-bind="getPTOptions('box')" :data-p="dataP">
            <div :class="cx('icon')" v-bind="getPTOptions('icon')" :data-p="dataP"></div>
        </div>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { equals } from '@openuxkit/utils/object';
import { useComponent } from '@openvue/core/usecomponent';
import { useInput } from '@openvue/core/useinput';
import RadioButtonStyle from 'openvue/radiobutton/style';
import { computed, inject } from 'vue';
import { radioButtonProps, radioButtonEmits } from './BaseRadioButton.js';

defineOptions({ name: 'RadioButton', inheritAttrs: false });

const props = defineProps(radioButtonProps);
const emit = defineEmits(radioButtonEmits);
const $base = useComponent({ name: 'RadioButton', props, style: RadioButtonStyle, provides: ['$pcRadioButton'] });
const { cx, ptm, ptmi, finishSetup, state: $state } = $base;
const { formField, $formName, $invalid, writeValue, $variant } = useInput($base, props, emit);
const $pcRadioButtonGroup = inject('$pcRadioButtonGroup', undefined);

const groupName = computed(() => {
    return $pcRadioButtonGroup ? $pcRadioButtonGroup.groupName : $formName.value;
});
const checked = computed(() => {
    const value = $pcRadioButtonGroup ? $pcRadioButtonGroup.d_value : $state.d_value;

    return value != null && (props.binary ? !!value : equals(value, props.value));
});
const dataP = computed(() => {
    return cn({
        invalid: $invalid.value,
        checked: checked.value,
        disabled: props.disabled,
        filled: $variant.value === 'filled',
        [props.size]: props.size
    });
});

function getPTOptions(key) {
    const _ptm = key === 'root' ? ptmi : ptm;

    return _ptm(key, {
        context: {
            checked: checked.value,
            disabled: props.disabled
        }
    });
}

function onChange(event) {
    if (!props.disabled && !props.readonly) {
        const newModelValue = props.binary ? !checked.value : props.value;

        $pcRadioButtonGroup ? $pcRadioButtonGroup.writeValue(newModelValue, event) : writeValue(newModelValue, event);
        emit('change', event);
    }
}

function onFocus(event) {
    emit('focus', event);
}

function onBlur(event) {
    emit('blur', event);
    formField.value.onBlur?.(event);
}

finishSetup({ $pcRadioButtonGroup, groupName, checked, dataP, getPTOptions, onChange, onFocus, onBlur });
</script>
