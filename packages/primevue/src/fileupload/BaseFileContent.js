import { baseComponentProps } from '@openvue/core/usecomponent';

export const fileContentProps = {
    ...baseComponentProps,
    files: {
        type: Array,
        default: () => []
    },
    badgeSeverity: {
        type: String,
        default: 'warn'
    },
    badgeValue: {
        type: String,
        default: null
    },
    previewWidth: {
        type: Number,
        default: 50
    },
    templates: {
        type: null,
        default: null
    }
};

export const fileContentEmits = ['remove'];
