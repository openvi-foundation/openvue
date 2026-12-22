import { baseComponentProps } from '@openvue/core/usecomponent';

export const terminalProps = {
    ...baseComponentProps,
    welcomeMessage: {
        type: String,
        default: null
    },
    prompt: {
        type: String,
        default: null
    }
};
