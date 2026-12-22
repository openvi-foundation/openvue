import { baseComponentProps } from '@openvue/core/usecomponent';

export const stepsProps = {
    ...baseComponentProps,
    id: {
        type: String
    },
    model: {
        type: Array,
        default: null
    },
    readonly: {
        type: Boolean,
        default: true
    },
    activeStep: {
        type: Number,
        default: 0
    }
};

export const stepsEmits = ['update:activeStep', 'step-change'];
