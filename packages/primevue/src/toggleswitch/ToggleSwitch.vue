<template>
    <div :class="cx('root')" :style="sx('root')" v-bind="getPTOptions('root')" :data-p-checked="checked" :data-p-disabled="disabled" :data-p="dataP">
        <input
            :id="inputId"
            type="checkbox"
            role="switch"
            :class="[cx('input'), inputClass]"
            :style="inputStyle"
            :checked="checked"
            :tabindex="tabindex"
            :disabled="disabled"
            :readonly="readonly"
            :aria-checked="checked"
            :aria-labelledby="ariaLabelledby"
            :aria-label="ariaLabel"
            :aria-invalid="invalid || undefined"
            @focus="onFocus"
            @blur="onBlur"
            @change="onChange"
            v-bind="getPTOptions('input')"
        />
        <div :class="cx('slider')" v-bind="getPTOptions('slider')" :data-p="dataP">
            <div :class="cx('handle')" v-bind="getPTOptions('handle')" :data-p="dataP">
                <slot name="handle" :checked="checked" />
            </div>
        </div>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { useComponent } from '@openvue/core/usecomponent';
import { useEditableHolder } from '@openvue/core/useeditableholder';
import ToggleSwitchStyle from 'openvue/toggleswitch/style';
import { computed } from 'vue';
import { toggleSwitchProps, toggleSwitchEmits } from './BaseToggleSwitch.js';

defineOptions({ name: 'ToggleSwitch', inheritAttrs: false });

const props = defineProps(toggleSwitchProps);
const emit = defineEmits(toggleSwitchEmits);
const $base = useComponent({ name: 'ToggleSwitch', props, style: ToggleSwitchStyle, provides: ['$pcToggleSwitch'] });
const { cx, ptm, ptmi, sx, finishSetup, state: $state } = $base;
const { formField, $invalid, writeValue } = useEditableHolder($base, props, emit);

const checked = computed(() => {
    return $state.d_value === props.trueValue;
});
const dataP = computed(() => {
    return cn({
        checked: checked.value,
        disabled: props.disabled,
        invalid: $invalid.value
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
        const newValue = checked.value ? props.falseValue : props.trueValue;

        writeValue(newValue, event);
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

finishSetup({ checked, dataP, getPTOptions, onChange, onFocus, onBlur });
</script>
