import { baseComponentProps } from '@openvue/core/usecomponent';

export const menuitemProps = {
    ...baseComponentProps,
    item: null,
    templates: null,
    id: null,
    focusedOptionId: null,
    index: null
};

export const menuitemEmits = ['item-click', 'item-mousemove'];
