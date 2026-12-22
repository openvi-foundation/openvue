import { inputProps, inputEmits } from '@openvue/core/useinput';

export const inputMaskProps = {
    ...inputProps,
    slotChar: {
        type: String,
        default: '_'
    },
    id: {
        type: String,
        default: null
    },
    class: {
        type: [String, Object],
        default: null
    },
    mask: {
        type: String,
        default: null
    },
    placeholder: {
        type: String,
        default: null
    },
    autoClear: {
        type: Boolean,
        default: true
    },
    unmask: {
        type: Boolean,
        default: false
    },
    readonly: {
        type: Boolean,
        default: false
    }
};

export const inputMaskEmits = [...inputEmits, 'focus', 'blur', 'keydown', 'complete', 'keypress', 'paste'];
