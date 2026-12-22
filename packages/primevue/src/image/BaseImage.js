import { baseComponentProps } from '@openvue/core/usecomponent';

export const imageProps = {
    ...baseComponentProps,
    preview: {
        type: Boolean,
        default: false
    },
    class: {
        type: null,
        default: null
    },
    style: {
        type: null,
        default: null
    },
    imageStyle: {
        type: null,
        default: null
    },
    imageClass: {
        type: null,
        default: null
    },
    previewButtonProps: {
        type: null,
        default: null
    },
    indicatorIcon: {
        type: String,
        default: undefined
    },
    previewIcon: {
        type: String,
        default: undefined
    },
    zoomInDisabled: {
        type: Boolean,
        default: false
    },
    zoomOutDisabled: {
        type: Boolean,
        default: false
    }
};

export const imageEmits = ['show', 'hide', 'error'];
