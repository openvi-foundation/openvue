import { editableHolderProps, editableHolderEmits } from '@openvue/core/useeditableholder';

export const selectButtonProps = {
    ...editableHolderProps,
    options: Array,
    optionLabel: null,
    optionValue: null,
    optionDisabled: null,
    multiple: Boolean,
    allowEmpty: {
        type: Boolean,
        default: true
    },
    dataKey: null,
    ariaLabelledby: {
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

export const selectButtonEmits = [...editableHolderEmits, 'change'];
