import { baseComponentProps } from '@openvue/core/usecomponent';

export const splitterProps = {
    ...baseComponentProps,
    layout: {
        type: String,
        default: 'horizontal'
    },
    gutterSize: {
        type: Number,
        default: 4
    },
    stateKey: {
        type: String,
        default: null
    },
    stateStorage: {
        type: String,
        default: 'session'
    },
    step: {
        type: Number,
        default: 5
    }
};

export const splitterEmits = ['resizestart', 'resizeend', 'resize'];
