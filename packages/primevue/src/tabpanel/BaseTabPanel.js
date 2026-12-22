import { baseComponentProps } from '@openvue/core/usecomponent';

export const tabPanelProps = {
    ...baseComponentProps,
    value: {
        type: [String, Number],
        default: undefined
    },
    as: {
        type: [String, Object],
        default: 'DIV'
    },
    asChild: {
        type: Boolean,
        default: false
    },
    header: null,
    headerStyle: null,
    headerClass: null,
    headerProps: null,
    headerActionProps: null,
    contentStyle: null,
    contentClass: null,
    contentProps: null,
    disabled: Boolean
};
