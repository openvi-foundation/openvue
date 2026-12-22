import { baseComponentProps } from '@openvue/core/usecomponent';

export const cascadeSelectSubProps = {
    ...baseComponentProps,
    selectId: String,
    focusedOptionId: String,
    options: Array,
    optionLabel: String | Function,
    optionValue: String,
    optionDisabled: null,
    optionGroupIcon: String,
    optionGroupLabel: String,
    optionGroupChildren: {
        type: [String, Array],
        default: null
    },
    activeOptionPath: Array,
    level: Number,
    templates: null,
    value: null
};

export const cascadeSelectSubEmits = ['option-change', 'option-focus-change', 'option-focus-enter-change'];
