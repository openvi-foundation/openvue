import { editableHolderProps, editableHolderEmits } from '@openvue/core/useeditableholder';

export const toggleButtonProps = {
    ...editableHolderProps,
    onIcon: String,
    offIcon: String,
    onLabel: {
        type: String,
        default: 'Yes'
    },
    offLabel: {
        type: String,
        default: 'No'
    },
    readonly: {
        type: Boolean,
        default: false
    },
    tabindex: {
        type: Number,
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
    size: {
        type: String,
        default: null
    },
    fluid: {
        type: Boolean,
        default: null
    }
};

export const toggleButtonEmits = [...editableHolderEmits, 'change'];
