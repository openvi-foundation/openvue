import { baseComponentProps } from '@openvue/core/usecomponent';

export const chartProps = {
    ...baseComponentProps,
    type: String,
    data: null,
    options: null,
    plugins: null,
    width: {
        type: Number,
        default: 300
    },
    height: {
        type: Number,
        default: 150
    },
    canvasProps: {
        type: null,
        default: null
    },
    themed: {
        type: Boolean,
        default: true
    }
};

export const chartEmits = ['select', 'loaded'];
