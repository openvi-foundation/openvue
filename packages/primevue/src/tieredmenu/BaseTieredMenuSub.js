import { baseComponentProps } from '@openvue/core/usecomponent';

export const tieredMenuSubProps = {
    ...baseComponentProps,
    menuId: {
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

export const tieredMenuSubEmits = ['item-click', 'item-mouseenter', 'item-mousemove'];
