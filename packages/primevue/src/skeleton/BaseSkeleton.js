import { baseComponentProps } from '@openvue/core/usecomponent';

export const skeletonProps = {
    ...baseComponentProps,
    shape: {
        type: String,
        default: 'rectangle'
    },
    size: {
        type: String,
        default: null
    },
    width: {
        type: String,
        default: '100%'
    },
    height: {
        type: String,
        default: '1rem'
    },
    borderRadius: {
        type: String,
        default: null
    },
    animation: {
        type: String,
        default: 'wave'
    }
};
