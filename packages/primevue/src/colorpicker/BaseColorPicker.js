import { editableHolderProps, editableHolderEmits } from '@openvue/core/useeditableholder';

export const colorPickerProps = {
    ...editableHolderProps,
    defaultColor: {
        type: null,
        default: 'ff0000'
    },
    inline: {
        type: Boolean,
        default: false
    },
    format: {
        type: String,
        default: 'hex'
    },
    tabindex: {
        type: String,
        default: null
    },
    autoZIndex: {
        type: Boolean,
        default: true
    },
    baseZIndex: {
        type: Number,
        default: 0
    },
    appendTo: {
        type: [String, Object],
        default: 'body'
    },
    inputId: {
        type: String,
        default: null
    },
    panelClass: null,
    overlayClass: null
};

export const colorPickerEmits = [...editableHolderEmits, 'change', 'show', 'hide'];
