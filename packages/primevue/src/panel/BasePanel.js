import { baseComponentProps } from '@openvue/core/usecomponent';

export const panelProps = {
    ...baseComponentProps,
    header: String,
    toggleable: Boolean,
    collapsed: Boolean,
    toggleButtonProps: {
        type: Object,
        default: () => {
            return {
                severity: 'secondary',
                text: true,
                rounded: true
            };
        }
    }
};

export const panelEmits = ['update:collapsed', 'toggle'];
