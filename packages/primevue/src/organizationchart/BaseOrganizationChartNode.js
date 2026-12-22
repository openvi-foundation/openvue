import { baseComponentProps } from '@openvue/core/usecomponent';

export const organizationChartNodeProps = {
    ...baseComponentProps,
    node: {
        type: null,
        default: null
    },
    templates: {
        type: null,
        default: null
    },
    collapsible: {
        type: Boolean,
        default: false
    },
    collapsedKeys: {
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
    }
};

export const organizationChartNodeEmits = ['node-click', 'node-toggle'];
