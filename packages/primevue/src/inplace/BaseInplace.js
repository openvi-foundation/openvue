import { baseComponentProps } from '@openvue/core/usecomponent';

export const inplaceProps = {
    ...baseComponentProps,
    active: {
        type: Boolean,
        default: false
    },
    disabled: {
        type: Boolean,
        default: false
    },
    displayProps: {
        type: null,
        default: null
    }
};

export const inplaceEmits = ['open', 'close', 'update:active'];
