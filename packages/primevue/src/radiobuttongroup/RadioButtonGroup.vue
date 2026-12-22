<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <slot />
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import { uuid } from '@openvue/core/utils';
import { editableHolderEmits, useEditableHolder } from '@openvue/core/useeditableholder';
import RadioButtonGroupStyle from 'openvue/radiobuttongroup/style';
import { onMounted, reactive, toRefs, watch } from 'vue';
import { radioButtonGroupProps } from './BaseRadioButtonGroup.js';

defineOptions({ name: 'RadioButtonGroup', inheritAttrs: false });

const props = defineProps(radioButtonGroupProps);
const $state = reactive({});
const emit = defineEmits(editableHolderEmits);
const $base = useComponent({ name: 'RadioButtonGroup', props, state: $state, style: RadioButtonGroupStyle, provides: ['$pcRadioButtonGroup'] });
const { cx, ptmi, finishSetup } = $base;
useEditableHolder($base, props, emit);
Object.assign($state, {
    groupName: props.name
});
const { groupName } = toRefs($state);

watch(
    () => props.name,
    (newValue) => {
        $state.groupName = newValue || uuid('radiobutton-group-');
    }
);

finishSetup();

onMounted(() => {
    $state.groupName = $state.groupName || uuid('radiobutton-group-');
});
</script>
