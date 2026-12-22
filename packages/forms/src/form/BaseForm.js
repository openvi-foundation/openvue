import { baseComponentProps } from '@openvue/core/usecomponent';

export const formProps = {
    ...baseComponentProps,
    resolver: {
        type: Function,
        default: null
    },
    initialValues: {
        type: Object,
        default: null
    },
    validateOnValueUpdate: {
        type: [Boolean, Array],
        default: true
    },
    validateOnBlur: {
        type: [Boolean, Array],
        default: false
    },
    validateOnMount: {
        type: [Boolean, Array],
        default: false
    },
    validateOnSubmit: {
        type: [Boolean, Array],
        default: true
    }
};
