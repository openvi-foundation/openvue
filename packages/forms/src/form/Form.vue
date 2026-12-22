<template>
    <form ref="formRef" @submit.prevent="onSubmit" @reset.prevent="onReset" :class="cx('root')" v-bind="ptmi('root')">
        <slot :register :valid :reset v-bind="states" />
    </form>
</template>

<script setup>
import { omit } from '@openuxkit/utils';
import { useComponent } from '@openvue/core/usecomponent';
import FormStyle from '@openvue/forms/form/style';
import { useForm } from '@openvue/forms/useform';
import { ref } from 'vue';
import { formProps } from './BaseForm.js';

defineOptions({ name: 'Form', inheritAttrs: false });

const props = defineProps(formProps);
const emit = defineEmits(['submit', 'reset']);
const { cx, ptmi, finishSetup } = useComponent({ name: 'Form', props, style: FormStyle, provides: ['$pcForm'] });

const formRef = ref(null);
const $form = useForm(props);

const submit = () => {
    formRef.value?.requestSubmit();
};

const register = (field, options) => {
    if (!options?.novalidate) {
        const [, fieldProps] = $form.defineField(field, options);

        return fieldProps;
    }

    return {};
};

const onSubmit = $form.handleSubmit((e) => {
    emit('submit', e);
});

const onReset = $form.handleReset((e) => {
    emit('reset', e);
});

// read by form fields through `$pcForm` and by template refs
const api = { formRef, submit, register, onSubmit, onReset, ...omit($form, ['handleSubmit', 'handleReset']) };
const { valid, reset, states } = api;

finishSetup(api);
defineExpose(api);
</script>
