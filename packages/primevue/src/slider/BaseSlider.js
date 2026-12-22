import { editableHolderProps, editableHolderEmits } from '@openvue/core/useeditableholder';

export const sliderProps = {
    ...editableHolderProps,
    min: {
        type: Number,
        default: 0
    },
    max: {
        type: Number,
        default: 100
    },
    orientation: {
        type: String,
        default: 'horizontal'
    },
    inverted: {
        type: Boolean,
        default: false
    },
    step: {
        type: Number,
        default: null
    },
    range: {
        type: Boolean,
        default: false
    },
    ticks: {
        type: Boolean,
        default: false
    },
    tabindex: {
        type: Number,
        default: 0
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

export const sliderEmits = [...editableHolderEmits, 'change', 'slideend'];
