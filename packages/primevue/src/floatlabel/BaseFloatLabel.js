import { baseComponentProps } from '@openvue/core/usecomponent';

export const floatLabelProps = {
    ...baseComponentProps,
    variant: {
        type: String,
        default: 'over'
    }
};
