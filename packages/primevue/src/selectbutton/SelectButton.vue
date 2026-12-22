<template>
    <div :class="cx('root')" role="group" :aria-labelledby="ariaLabelledby" v-bind="ptmi('root')" :data-p="dataP">
        <template v-for="(option, index) of options" :key="getOptionRenderKey(option)">
            <ToggleButton
                :modelValue="isSelected(option)"
                :onLabel="getOptionLabel(option)"
                :offLabel="getOptionLabel(option)"
                :disabled="disabled || isOptionDisabled(option)"
                :unstyled="unstyled"
                :size="size"
                :readonly="isOptionReadonly(option)"
                @change="onOptionSelect($event, option, index)"
                :pt="ptm('pcToggleButton')"
            >
                <template v-if="$slots.option" #default>
                    <slot name="option" :option="option" :index="index">
                        <span v-bind="ptm('pcToggleButton')['label']">{{ getOptionLabel(option) }}</span>
                    </slot>
                </template>
            </ToggleButton>
        </template>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { equals, resolveFieldData } from '@openuxkit/utils/object';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { useEditableHolder } from '@openvue/core/useeditableholder';
import Ripple from 'openvue/ripple';
import SelectButtonStyle from 'openvue/selectbutton/style';
import ToggleButton from 'openvue/togglebutton';
import { computed } from 'vue';
import { selectButtonProps, selectButtonEmits } from './BaseSelectButton.js';

defineOptions({ name: 'SelectButton', inheritAttrs: false, components: { ToggleButton } });

const props = defineProps(selectButtonProps);
const emit = defineEmits(selectButtonEmits);
const $base = useComponent({ name: 'SelectButton', props, style: SelectButtonStyle, provides: ['$pcSelectButton'] });
const { cx, ptm, ptmi, finishSetup, state: $state } = $base;
const { $invalid, writeValue } = useEditableHolder($base, props, emit);
const vRipple = toPlatformDirective(Ripple);

const equalityKey = computed(() => {
    return props.optionValue ? null : props.dataKey;
});
const dataP = computed(() => {
    return cn({
        invalid: $invalid.value
    });
});

function getOptionLabel(option) {
    return props.optionLabel ? resolveFieldData(option, props.optionLabel) : option;
}

function getOptionValue(option) {
    return props.optionValue ? resolveFieldData(option, props.optionValue) : option;
}

function getOptionRenderKey(option) {
    return props.dataKey ? resolveFieldData(option, props.dataKey) : getOptionLabel(option);
}

function isOptionDisabled(option) {
    return props.optionDisabled ? resolveFieldData(option, props.optionDisabled) : false;
}

function isOptionReadonly(option) {
    if (props.allowEmpty) return false;

    let selected = isSelected(option);

    if (props.multiple) {
        return selected && $state.d_value.length === 1;
    } else {
        return selected;
    }
}

function onOptionSelect(event, option, index) {
    if (props.disabled || isOptionDisabled(option) || isOptionReadonly(option)) {
        return;
    }

    let selected = isSelected(option);
    let optionValue = getOptionValue(option);
    let newValue;

    if (props.multiple) {
        if (selected) {
            newValue = $state.d_value.filter((val) => !equals(val, optionValue, equalityKey.value));
            if (!props.allowEmpty && newValue.length === 0) return;
        } else {
            newValue = $state.d_value ? [...$state.d_value, optionValue] : [optionValue];
        }
    } else {
        if (selected && !props.allowEmpty) return;
        newValue = selected ? null : optionValue;
    }

    writeValue(newValue, event);
    emit('change', { originalEvent: event, value: newValue });
}

function isSelected(option) {
    let selected = false;
    let optionValue = getOptionValue(option);

    if (props.multiple) {
        if ($state.d_value) {
            for (let val of $state.d_value) {
                if (equals(val, optionValue, equalityKey.value)) {
                    selected = true;
                    break;
                }
            }
        }
    } else {
        selected = equals($state.d_value, optionValue, equalityKey.value);
    }

    return selected;
}

finishSetup({ equalityKey, dataP, getOptionLabel, getOptionValue, getOptionRenderKey, isOptionDisabled, isOptionReadonly, onOptionSelect, isSelected });
</script>
