import { baseComponentProps } from '@openvue/core/usecomponent';

export const toolbarProps = {
    ...baseComponentProps,
    ariaLabelledby: {
        type: String,
        default: null
    }
};
