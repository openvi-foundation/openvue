<template>
    <Checkbox :modelValue="checked" :binary="true" :disabled="disabled" :aria-label="headerCheckboxAriaLabel" @change="onChange" :unstyled="unstyled" :pt="getColumnPT('pcHeaderCheckbox')">
        <template #icon="slotProps">
            <component v-if="headerCheckboxIconTemplate" :is="headerCheckboxIconTemplate" :checked="slotProps.checked" :class="slotProps.class" />
            <!-- <CheckIcon v-else-if="!headerCheckboxIconTemplate && slotProps.checked" :class="slotProps.class" v-bind="getColumnPT('pcHeaderCheckbox')['icon']" /> -->
        </template>
    </Checkbox>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import CheckIcon from '@openvue/icons/check';
import Checkbox from 'openvue/checkbox';
import { computed, mergeProps } from 'vue';
import { headerCheckboxProps, headerCheckboxEmits } from './BaseHeaderCheckbox.js';

defineOptions({ name: 'HeaderCheckbox', components: { CheckIcon, Checkbox } });

const props = defineProps(headerCheckboxProps);
const emit = defineEmits(headerCheckboxEmits);
const { ptm, ptmo, instance, getPrimeVue, finishSetup, state: $state } = useComponent({ name: 'HeaderCheckbox', props, hostName: 'DataTable' });

const headerCheckboxAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? (props.checked ? getPrimeVue().config.locale.aria.selectAll : getPrimeVue().config.locale.aria.unselectAll) : undefined;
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
            checked: props.checked,
            disabled: props.disabled
        }
    };

    return mergeProps(ptm(`column.${key}`, { column: columnMetaData }), ptm(`column.${key}`, columnMetaData), ptmo(getColumnProp(), key, columnMetaData));
}

function getColumnProp() {
    return props.column.props && props.column.props.pt ? props.column.props.pt : undefined; //@todo:
}

function onChange(event) {
    emit('change', {
        originalEvent: event,
        checked: !props.checked
    });
}

finishSetup({ headerCheckboxAriaLabel, getColumnPT, getColumnProp, onChange });
</script>
