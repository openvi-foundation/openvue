import { baseComponentProps } from '@openvue/core/usecomponent';

export const contextMenuSubProps = {
    ...baseComponentProps,
    items: {
        type: Array,
        default: null
    },
    menuId: {
        type: String,
        default: null
    },
    focusedItemId: {
        type: String,
        default: null
    },
    root: {
        type: Boolean,
        default: false
    },
    visible: {
        type: Boolean,
        default: false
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
        default: 0
    }
};

export const contextMenuSubEmits = ['item-click', 'item-mouseenter', 'item-mousemove'];
