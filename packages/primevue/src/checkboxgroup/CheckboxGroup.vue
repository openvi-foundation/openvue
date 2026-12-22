<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <slot />
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import { uuid } from '@openvue/core/utils';
import { editableHolderEmits, useEditableHolder } from '@openvue/core/useeditableholder';
import CheckboxGroupStyle from 'openvue/checkboxgroup/style';
import { onMounted, reactive, toRefs, watch } from 'vue';
import { checkboxGroupProps } from './BaseCheckboxGroup.js';

defineOptions({ name: 'CheckboxGroup', inheritAttrs: false });

const props = defineProps(checkboxGroupProps);
const $state = reactive({});
const emit = defineEmits(editableHolderEmits);
const $base = useComponent({ name: 'CheckboxGroup', props, state: $state, style: CheckboxGroupStyle, provides: ['$pcCheckboxGroup'] });
const { cx, ptmi, finishSetup } = $base;
useEditableHolder($base, props, emit);
Object.assign($state, {
    groupName: props.name
});
const { groupName } = toRefs($state);

watch(
    () => props.name,
    (newValue) => {
        $state.groupName = newValue || uuid('checkbox-group-');
    }
);

finishSetup();

onMounted(() => {
    $state.groupName = $state.groupName || uuid('checkbox-group-');
});
</script>
