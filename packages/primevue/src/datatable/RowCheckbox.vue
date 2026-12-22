<template>
    <Checkbox :modelValue="checked" :binary="true" :disabled="$attrs.disabled" :aria-label="checkboxAriaLabel" @change="onChange" :unstyled="unstyled" :pt="getColumnPT('pcRowCheckbox')">
        <template #icon="slotProps">
            <component v-if="rowCheckboxIconTemplate" :is="rowCheckboxIconTemplate" :checked="slotProps.checked" :class="slotProps.class" />
            <CheckIcon v-else-if="!rowCheckboxIconTemplate && slotProps.checked" :class="slotProps.class" v-bind="getColumnPT('pcRowCheckbox.icon')" />
        </template>
    </Checkbox>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import CheckIcon from '@openvue/icons/check';
import Checkbox from 'openvue/checkbox';
import { computed, mergeProps } from 'vue';
import { rowCheckboxProps, rowCheckboxEmits } from './BaseRowCheckbox.js';

defineOptions({ name: 'RowCheckbox', components: { CheckIcon, Checkbox } });

const props = defineProps(rowCheckboxProps);
const emit = defineEmits(rowCheckboxEmits);
const { ptm, ptmo, instance, $attrs, getPrimeVue, finishSetup, state: $state } = useComponent({ name: 'RowCheckbox', props, hostName: 'DataTable' });

const checkboxAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? (props.checked ? getPrimeVue().config.locale.aria.selectRow : getPrimeVue().config.locale.aria.unselectRow) : undefined;
});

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

finishSetup({ checkboxAriaLabel, getColumnPT, getColumnProp, onChange });
</script>
