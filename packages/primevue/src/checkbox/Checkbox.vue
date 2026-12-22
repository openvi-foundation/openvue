<template>
    <div :class="cx('root')" v-bind="getPTOptions('root')" :data-p-checked="checked" :data-p-indeterminate="d_indeterminate || undefined" :data-p-disabled="disabled" :data-p="dataP">
        <input
            ref="input"
            :id="inputId"
            type="checkbox"
            :class="[cx('input'), inputClass]"
            :style="inputStyle"
            :value="value"
            :name="groupName"
            :checked="checked"
            :tabindex="tabindex"
            :disabled="disabled"
            :readonly="readonly"
            :required="required"
            :aria-labelledby="ariaLabelledby"
            :aria-label="ariaLabel"
            :aria-invalid="invalid || undefined"
            @focus="onFocus"
            @blur="onBlur"
            @change="onChange"
            v-bind="getPTOptions('input')"
        />
        <div :class="cx('box')" v-bind="getPTOptions('box')" :data-p="dataP">
            <slot name="icon" :checked="checked" :indeterminate="d_indeterminate" :class="cx('icon')" :data-p="dataP">
                <CheckIcon v-if="checked" :class="cx('icon')" v-bind="getPTOptions('icon')" :data-p="dataP" />
                <MinusIcon v-else-if="d_indeterminate" :class="cx('icon')" v-bind="getPTOptions('icon')" :data-p="dataP" />
            </slot>
        </div>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { contains, equals } from '@openuxkit/utils/object';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { useInput } from '@openvue/core/useinput';
import CheckIcon from '@openvue/icons/check';
import MinusIcon from '@openvue/icons/minus';
import CheckboxStyle from 'openvue/checkbox/style';
import { computed, inject, onMounted, onUpdated, reactive, toRefs, watch } from 'vue';
import { checkboxProps, checkboxEmits } from './BaseCheckbox.js';

defineOptions({ name: 'Checkbox', inheritAttrs: false, components: { CheckIcon, MinusIcon } });

const props = defineProps(checkboxProps);
const $state = reactive({});
const emit = defineEmits(checkboxEmits);
const $base = useComponent({ name: 'Checkbox', props, state: $state, style: CheckboxStyle, provides: ['$pcCheckbox'] });
const { cx, ptm, ptmi, register, finishSetup } = $base;
const { formField, $formName, $invalid, writeValue, $variant } = useInput($base, props, emit);
Object.assign($state, {
    d_indeterminate: props.indeterminate
});
const { d_indeterminate } = toRefs($state);
const $refs = useTemplateRefs(['input']);
const $pcCheckboxGroup = inject('$pcCheckboxGroup', undefined);

const groupName = computed(() => {
    return $pcCheckboxGroup ? $pcCheckboxGroup.groupName : $formName.value;
});
const checked = computed(() => {
    const value = $pcCheckboxGroup ? $pcCheckboxGroup.d_value : $state.d_value;

    return $state.d_indeterminate ? false : props.binary ? value === props.trueValue : contains(props.value, value);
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
            indeterminate: $state.d_indeterminate,
            disabled: props.disabled
        }
    });
}

function onChange(event) {
    if (!props.disabled && !props.readonly) {
        const value = $pcCheckboxGroup ? $pcCheckboxGroup.d_value : $state.d_value;
        let newModelValue;

        if (props.binary) {
            newModelValue = $state.d_indeterminate ? props.trueValue : checked.value ? props.falseValue : props.trueValue;
        } else {
            if (checked.value || $state.d_indeterminate) newModelValue = value.filter((val) => !equals(val, props.value));
            else newModelValue = value ? [...value, props.value] : [props.value];
        }

        if ($state.d_indeterminate) {
            $state.d_indeterminate = false;
            emit('update:indeterminate', $state.d_indeterminate);
        }

        $pcCheckboxGroup ? $pcCheckboxGroup.writeValue(newModelValue, event) : writeValue(newModelValue, event);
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

function updateIndeterminate() {
    if ($refs.input) {
        $refs.input.indeterminate = $state.d_indeterminate;
    }
}

register({ $pcCheckboxGroup, groupName, checked, dataP, getPTOptions, onChange, onFocus, onBlur, updateIndeterminate });

watch(
    () => props.indeterminate,
    (newValue) => {
        $state.d_indeterminate = newValue;

        updateIndeterminate();
    }
);

finishSetup();

onMounted(() => {
    updateIndeterminate();
});
onUpdated(() => {
    updateIndeterminate();
});
</script>
