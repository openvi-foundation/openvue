import { baseComponentProps } from '@openvue/core/usecomponent';

export const menubarSubProps = {
    ...baseComponentProps,
    items: {
        type: Array,
        default: null
    },
    root: {
        type: Boolean,
        default: false
    },
    popup: {
        type: Boolean,
        default: false
    },
    mobileActive: {
        type: Boolean,
        default: false
    },
    templates: {
        type: Object,
        default: null
    },
    level: {
        type: Number,
        default: 0
    },
    menuId: {
        type: String,
        default: null
    },
    focusedItemId: {
        type: String,
        default: null
    },
    activeItemPath: {
        type: Object,
        default: null
    }
};

export const menubarSubEmits = ['item-mouseenter', 'item-click', 'item-mousemove'];
