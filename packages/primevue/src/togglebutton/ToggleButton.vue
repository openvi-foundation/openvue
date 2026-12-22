<template>
    <button
        v-ripple
        type="button"
        :class="cx('root')"
        :tabindex="tabindex"
        :disabled="disabled"
        :aria-pressed="d_value"
        @click="onChange"
        @blur="onBlur"
        v-bind="getPTOptions('root')"
        :aria-label="ariaLabel"
        :aria-labelledby="ariaLabelledby"
        :data-p-checked="active"
        :data-p-disabled="disabled"
        :data-p="dataP"
    >
        <span :class="cx('content')" v-bind="getPTOptions('content')" :data-p="dataP">
            <slot>
                <slot name="icon" :value="d_value" :class="cx('icon')">
                    <span v-if="onIcon || offIcon" :class="[cx('icon'), d_value ? onIcon : offIcon]" v-bind="getPTOptions('icon')" />
                </slot>
                <span :class="cx('label')" v-bind="getPTOptions('label')">{{ label }}</span>
            </slot>
        </span>
    </button>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { isNotEmpty } from '@openuxkit/utils/object';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { useEditableHolder } from '@openvue/core/useeditableholder';
import Ripple from 'openvue/ripple';
import ToggleButtonStyle from 'openvue/togglebutton/style';
import { computed, toRef } from 'vue';
import { toggleButtonProps, toggleButtonEmits } from './BaseToggleButton.js';

defineOptions({ name: 'ToggleButton', inheritAttrs: false });

const props = defineProps(toggleButtonProps);
const emit = defineEmits(toggleButtonEmits);
const $base = useComponent({ name: 'ToggleButton', props, style: ToggleButtonStyle, provides: ['$pcToggleButton'] });
const { cx, ptm, ptmi, finishSetup, state: $state } = $base;
const { formField, $invalid, writeValue } = useEditableHolder($base, props, emit);
const d_value = toRef($state, 'd_value');
const vRipple = toPlatformDirective(Ripple);

const active = computed(() => {
    return $state.d_value === true;
});
const hasLabel = computed(() => {
    return isNotEmpty(props.onLabel) && isNotEmpty(props.offLabel);
});
const label = computed(() => {
    return hasLabel.value ? ($state.d_value ? props.onLabel : props.offLabel) : '\u00A0';
});
const dataP = computed(() => {
    return cn({
        checked: active.value,
        invalid: $invalid.value,
        [props.size]: props.size
    });
});

function getPTOptions(key) {
    const _ptm = key === 'root' ? ptmi : ptm;

    return _ptm(key, {
        context: {
            active: active.value,
            disabled: props.disabled
        }
    });
}

function onChange(event) {
    if (!props.disabled && !props.readonly) {
        writeValue(!$state.d_value, event);
        emit('change', event);
    }
}

function onBlur(event) {
    formField.value.onBlur?.(event);
}

finishSetup({ active, hasLabel, label, dataP, getPTOptions, onChange, onBlur });
</script>
