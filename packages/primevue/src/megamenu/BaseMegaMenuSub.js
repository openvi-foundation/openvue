import { baseComponentProps } from '@openvue/core/usecomponent';

export const megaMenuSubProps = {
    ...baseComponentProps,
    menuId: {
        type: String,
        default: null
    },
    focusedItemId: {
        type: String,
        default: null
    },
    horizontal: {
        type: Boolean,
        default: false
    },
    submenu: {
        type: Object,
        default: null
    },
    mobileActive: {
        type: Boolean,
        default: false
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
    activeItem: {
        type: Object,
        default: null
    },
    tabindex: {
        type: Number,
        default: 0
    }
};

export const megaMenuSubEmits = ['item-click', 'item-mouseenter'];
