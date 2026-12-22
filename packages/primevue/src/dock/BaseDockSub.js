import { baseComponentProps } from '@openvue/core/usecomponent';

export const dockSubProps = {
    ...baseComponentProps,
    position: {
        type: String,
        default: 'bottom'
    },
    model: {
        type: Array,
        default: null
    },
    templates: {
        type: null,
        default: null
    },
    tooltipOptions: null,
    menuId: {
        type: String,
        default: null
    },
    tabindex: {
        type: Number,
        default: 0
    },
    ariaLabel: {
        type: String,
        default: null
    },
    ariaLabelledby: {
        type: String,
        default: null
    }
};

export const dockSubEmits = ['focus', 'blur'];
