import { baseComponentProps } from '@openvue/core/usecomponent';

export const panelMenuListProps = {
    ...baseComponentProps,
    panelId: {
        type: String,
        default: null
    },
    items: {
        type: Array,
        default: null
    },
    templates: {
        type: Object,
        default: null
    },
    expandedKeys: {
        type: Object,
        default: null
    }
};

export const panelMenuListEmits = ['item-toggle', 'header-focus'];
