import { baseComponentProps } from '@openvue/core/usecomponent';

export const inlineMessageProps = {
    ...baseComponentProps,
    severity: {
        type: String,
        default: 'error'
    },
    icon: {
        type: String,
        default: undefined
    }
};
