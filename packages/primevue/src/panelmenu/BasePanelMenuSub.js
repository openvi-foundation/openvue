import { baseComponentProps } from '@openvue/core/usecomponent';

export const panelMenuSubProps = {
    ...baseComponentProps,
    panelId: {
        type: String,
        default: null
    },
    focusedItemId: {
        type: String,
        default: null
    },
    items: {
        type: Array,
        default: null
    },
    level: {
        type: Number,
        default: 0
    },
    templates: {
        type: Object,
        default: null
    },
    activeItemPath: {
        type: Object,
        default: null
    },
    tabindex: {
        type: Number,
        default: -1
    }
};

export const panelMenuSubEmits = ['item-toggle', 'item-mousemove'];
