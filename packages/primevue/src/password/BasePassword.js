import { inputProps, inputEmits } from '@openvue/core/useinput';

export const passwordProps = {
    ...inputProps,
    promptLabel: {
        type: String,
        default: null
    },
    mediumRegex: {
        type: [String, RegExp],
        default: '^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})'
    },
    strongRegex: {
        type: [String, RegExp],
        default: '^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.{8,})'
    },
    weakLabel: {
        type: String,
        default: null
    },
    mediumLabel: {
        type: String,
        default: null
    },
    strongLabel: {
        type: String,
        default: null
    },
    feedback: {
        type: Boolean,
        default: true
    },
    appendTo: {
        type: [String, Object],
        default: 'body'
    },
    toggleMask: {
        type: Boolean,
        default: false
    },
    hideIcon: {
        type: String,
        default: undefined
    },
    maskIcon: {
        type: String,
        default: undefined
    },
    showIcon: {
        type: String,
        default: undefined
    },
    unmaskIcon: {
        type: String,
        default: undefined
    },
    hidePasswordLabel: {
        type: String,
        default: null
    },
    showPasswordLabel: {
        type: String,
        default: null
    },
    showClear: {
        type: Boolean,
        default: false
    },
    disabled: {
        type: Boolean,
        default: false
    },
    placeholder: {
        type: String,
        default: null
    },
    required: {
        type: Boolean,
        default: false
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
    inputProps: {
        type: null,
        default: null
    },
    panelId: {
        type: String,
        default: null
    },
    panelClass: {
        type: [String, Object],
        default: null
    },
    panelStyle: {
        type: Object,
        default: null
    },
    panelProps: {
        type: null,
        default: null
    },
    overlayId: {
        type: String,
        default: null
    },
    overlayClass: {
        type: [String, Object],
        default: null
    },
    overlayStyle: {
        type: Object,
        default: null
    },
    overlayProps: {
        type: null,
        default: null
    },
    ariaLabelledby: {
        type: String,
        default: null
    },
    ariaLabel: {
        type: String,
        default: null
    },
    autofocus: {
        type: Boolean,
        default: null
    }
};

export const passwordEmits = [...inputEmits, 'change', 'focus', 'blur', 'invalid'];
