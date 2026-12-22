import { baseComponentProps } from '@openvue/core/usecomponent';

export const organizationChartProps = {
    ...baseComponentProps,
    value: {
        type: null,
        default: null
    },
    selectionKeys: {
        type: null,
        default: null
    },
    selectionMode: {
        type: String,
        default: null
    },
    collapsible: {
        type: Boolean,
        default: false
    },
    collapsedKeys: {
        type: null,
        default: null
    }
};

export const organizationChartEmits = ['node-unselect', 'node-select', 'update:selectionKeys', 'node-expand', 'node-collapse', 'update:collapsedKeys'];
