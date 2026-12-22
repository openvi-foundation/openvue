import { inputProps, inputEmits } from '@openvue/core/useinput';

export const inputOtpProps = {
    ...inputProps,
    readonly: {
        type: Boolean,
        default: false
    },
    tabindex: {
        type: Number,
        default: null
    },
    length: {
        type: Number,
        default: 4
    },
    mask: {
        type: Boolean,
        default: false
    },
    integerOnly: {
        type: Boolean,
        default: false
    }
};

export const inputOtpEmits = [...inputEmits, 'change', 'focus', 'blur'];
