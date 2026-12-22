import { editableHolderProps, editableHolderEmits } from '@openvue/core/useeditableholder';

export const toggleSwitchProps = {
    ...editableHolderProps,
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

export const toggleSwitchEmits = [...editableHolderEmits, 'change', 'focus', 'blur'];
