import { inputProps, inputEmits } from '@openvue/core/useinput';

export const radioButtonProps = {
    ...inputProps,
    value: null,
    binary: Boolean,
    readonly: {
        type: Boolean,
        default: false
    },
    tabindex: {
        type: Number,
        default: null
    },
    inputId: {
        type: String,
        default: null
    },
    inputClass: {
        type: [String, Object],
        default: null
    },
    inputStyle: {
        type: Object,
        default: null
    },
    ariaLabelledby: {
        type: String,
        default: null
    },
    ariaLabel: {
        type: String,
        default: null
    }
};

export const radioButtonEmits = [...inputEmits, 'change', 'focus', 'blur'];
