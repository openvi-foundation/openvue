import { isEmpty, isNotEmpty } from '@openuxkit/utils';
import { baseComponentProps } from '@openvue/core/usecomponent';
import { hasOwn } from '@openvue/core/utils';
import { computed, inject, ref, watch } from 'vue';

export const editableHolderProps = {
    ...baseComponentProps,
    modelValue: {
        type: null,
        default: undefined
    },
    defaultValue: {
        type: null,
        default: undefined
    },
    name: {
        type: String,
        default: undefined
    },
    invalid: {
        type: Boolean,
        default: undefined
    },
    disabled: {
        type: Boolean,
        default: false
    },
    formControl: {
        type: Object,
        default: undefined
    }
};

export const editableHolderEmits = ['update:modelValue', 'value-change'];

const findNonEmpty = (...values) => values.find(isNotEmpty);

export function useEditableHolder(base, props, emit) {
    const $pcForm = inject('$pcForm', undefined);
    const $pcFormField = inject('$pcFormField', undefined);
    const { state } = base;

    state.d_value = props.defaultValue !== undefined ? props.defaultValue : props.modelValue;

    const formField = ref({});

    const $formControl = computed(() => props.formControl || $pcFormField?.formControl);
    const $formNovalidate = computed(() => $formControl.value?.novalidate);
    const $formName = computed(() => (!$formNovalidate.value ? props.name || $formControl.value?.name : undefined));
    const hasForm = !!($pcForm || $pcFormField);
    const $formDefaultValue = hasForm ? computed(() => findNonEmpty($pcFormField?.initialValue, $pcForm?.initialValues?.[$formName.value])) : undefined;
    const getField = () => ($pcFormField && '$field' in $pcFormField ? $pcFormField.$field : undefined);
    const $formValue = hasForm ? computed(() => findNonEmpty(getField()?.value, $pcForm?.getFieldState($formName.value)?.value)) : undefined;
    const $filled = computed(() => isNotEmpty(state.d_value));
    const $invalid = computed(() => !$formNovalidate.value && findNonEmpty(props.invalid, getField()?.invalid, $pcForm?.getFieldState($formName.value)?.invalid));
    const controlled = computed(() => {
        const inProps = base.$inProps.value;

        return hasOwn(inProps, 'modelValue') || (!hasOwn(inProps, 'modelValue') && !hasOwn(inProps, 'defaultValue'));
    });

    watch(
        () => props.modelValue,
        (newValue) => {
            state.d_value = newValue;
        },
        { deep: true }
    );
    watch(
        () => props.defaultValue,
        (newValue) => {
            state.d_value = newValue;
        }
    );

    if (hasForm) {
        watch(
            $formName,
            (newValue) => {
                formField.value = $pcForm?.register?.(newValue, $formControl.value) || {};
            },
            { immediate: true }
        );
        watch(
            $formControl,
            (newValue) => {
                formField.value = $pcForm?.register?.($formName.value, newValue) || {};
            },
            { immediate: true }
        );
        watch(
            $formDefaultValue,
            (newValue) => {
                isEmpty(state.d_value) && state.d_value !== newValue && (state.d_value = newValue);
            },
            { immediate: true }
        );
        watch($formValue, (newValue) => {
            if ($pcForm?.getFieldState($formName.value) && newValue !== state.d_value) {
                state.d_value = newValue;
            }
        });
    } else if (isEmpty(state.d_value)) {
        state.d_value = undefined;
    }

    const writeValue = (value, event) => {
        if (controlled.value) {
            state.d_value = value;
            emit('update:modelValue', value);
        }

        emit('value-change', value);

        formField.value.onChange?.({ originalEvent: event, value });
    };

    return base.register({
        $pcForm,
        $pcFormField,
        formField,
        $formControl,
        $formNovalidate,
        $formName,
        $formDefaultValue,
        $formValue,
        $filled,
        $invalid,
        controlled,
        writeValue,
        findNonEmpty,
        // @deprecated use $filled instead
        filled: $filled
    });
}
