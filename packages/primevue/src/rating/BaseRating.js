import { editableHolderProps, editableHolderEmits } from '@openvue/core/useeditableholder';

export const ratingProps = {
    ...editableHolderProps,
    readonly: {
        type: Boolean,
        default: false
    },
    stars: {
        type: Number,
        default: 5
    },
    onIcon: {
        type: String,
        default: undefined
    },
    offIcon: {
        type: String,
        default: undefined
    }
};

export const ratingEmits = [...editableHolderEmits, 'change', 'focus', 'blur'];
