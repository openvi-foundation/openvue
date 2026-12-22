import { inputProps, inputEmits } from '@openvue/core/useinput';

export const checkboxProps = {
    ...inputProps,
    value: null,
    binary: Boolean,
    indeterminate: {
        type: Boolean,
        default: false
    },
    trueValue: {
        type: null,
        default: true
    },
    falseValue: {
        type: null,
        default: false
    },
    readonly: {
        type: Boolean,
        default: false
    },
    required: {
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

export const checkboxEmits = [...inputEmits, 'change', 'focus', 'blur', 'update:indeterminate'];
