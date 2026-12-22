import { baseComponentProps } from '@openvue/core/usecomponent';

export const panelMenuProps = {
    ...baseComponentProps,
    model: {
        type: Array,
        default: null
    },
    expandedKeys: {
        type: Object,
        default: null
    },
    multiple: {
        type: Boolean,
        default: false
    },
    tabindex: {
        type: Number,
        default: 0
    }
};

export const panelMenuEmits = ['update:expandedKeys', 'panel-open', 'panel-close'];
