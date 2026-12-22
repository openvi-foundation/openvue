<template>
    <component v-if="!asChild" :is="as" :class="cx('root')" v-bind="ptmi('root')">
        <slot :props="field.props" v-bind="fieldAttrs"></slot>
    </component>
    <slot v-else :class="cx('root')" :props="field.props" v-bind="fieldAttrs"></slot>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import FormFieldStyle from '@openvue/forms/formfield/style';
import { computed, inject, watch } from 'vue';
import { formFieldProps } from './BaseFormField.js';

defineOptions({ name: 'FormField', inheritAttrs: false });

const props = defineProps(formFieldProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'FormField', props, style: FormFieldStyle, provides: ['$pcFormField'] });
const $pcForm = inject('$pcForm', undefined);

const formControl = computed(() => ({
    name: props.name,
    resolver: props.resolver,
    initialValue: props.initialValue,
    validateOnValueUpdate: props.validateOnValueUpdate,
    validateOnBlur: props.validateOnBlur,
    validateOnMount: props.validateOnMount,
    validateOnSubmit: props.validateOnSubmit
}));
const field = computed(() => $pcForm?.fields?.[props.name] || {});
const fieldAttrs = computed(() => ({
    ...field.value.props,
    ...field.value.states
}));

watch(
    formControl,
    (newValue) => {
        $pcForm?.register?.(props.name, newValue);
    },
    { immediate: true }
);

finishSetup({ $pcForm, formControl, field, fieldAttrs });
</script>
