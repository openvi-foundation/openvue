<template>
    <RadioButton :modelValue="checked" :binary="true" :disabled="$attrs.disabled" :name="name" @change="onChange" :unstyled="unstyled" :pt="getColumnPT('pcRowRadiobutton')" />
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import RadioButton from 'openvue/radiobutton';
import { mergeProps } from 'vue';
import { rowRadioButtonProps, rowRadioButtonEmits } from './BaseRowRadioButton.js';

defineOptions({ name: 'RowRadioButton', components: { RadioButton } });

const props = defineProps(rowRadioButtonProps);
const emit = defineEmits(rowRadioButtonEmits);
const { ptm, ptmo, instance, $attrs, finishSetup, state: $state } = useComponent({ name: 'RowRadioButton', props, hostName: 'DataTable' });

function getColumnPT(key) {
    const columnMetaData = {
        props: props.column.props,
        parent: {
            instance: instance,
            props: props,
            state: $state
        },
        context: {
            index: props.index,
            checked: props.checked,
            disabled: $attrs.disabled
        }
    };

    return mergeProps(ptm(`column.${key}`, { column: columnMetaData }), ptm(`column.${key}`, columnMetaData), ptmo(getColumnProp(), key, columnMetaData));
}

function getColumnProp() {
    return props.column.props && props.column.props.pt ? props.column.props.pt : undefined; //@todo:
}

function onChange(event) {
    if (!$attrs.disabled) {
        emit('change', {
            originalEvent: event,
            data: props.value
        });
    }
}

finishSetup({ getColumnPT, getColumnProp, onChange });
</script>
