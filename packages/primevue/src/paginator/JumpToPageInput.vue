<template>
    <JTPInput ref="jtpInput" :modelValue="d_page" :class="cx('pcJumpToPageInputText')" :aria-label="inputArialabel" :disabled="disabled" @update:modelValue="onChange" :unstyled="unstyled" :pt="ptm('pcJumpToPageInputText')"></JTPInput>
</template>

<script setup>
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import InputNumber from 'openvue/inputnumber';
import { computed, reactive, toRefs, watch } from 'vue';
import { jumpToPageInputProps, jumpToPageInputEmits } from './BaseJumpToPageInput.js';

defineOptions({ name: 'JumpToPageInput', inheritAttrs: false, components: { JTPInput: InputNumber } });

const props = defineProps(jumpToPageInputProps);
const $state = reactive({});
const emit = defineEmits(jumpToPageInputEmits);
const { cx, ptm, getPrimeVue, register, finishSetup } = useComponent({ name: 'JumpToPageInput', props, state: $state, hostName: 'Paginator' });
Object.assign($state, {
    d_page: props.page
});
const { d_page } = toRefs($state);
const $refs = useTemplateRefs(['jtpInput']);

const inputArialabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.jumpToPageInputLabel : undefined;
});

function onChange(value) {
    if (value !== props.page) {
        $state.d_page = value;
        emit('page-change', value - 1);
    }
}

register({ inputArialabel, onChange });

watch(
    () => props.page,
    (newValue) => {
        $state.d_page = newValue;
    }
);

finishSetup();
</script>
