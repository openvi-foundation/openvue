import { baseComponentProps } from '@openvue/core/usecomponent';

export const confirmDialogProps = {
    ...baseComponentProps,
    group: String,
    breakpoints: {
        type: Object,
        default: null
    },
    draggable: {
        type: Boolean,
        default: true
    }
};
