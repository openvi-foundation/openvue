import { isEmpty } from '@openuxkit/utils/object';
import { baseComponentProps, useComponent } from '@openvue/core/usecomponent';
import BaseIconStyle from '@openvue/icons/baseicon/style';

export const baseIconProps = {
    ...baseComponentProps,
    label: {
        type: String,
        default: undefined
    },
    spin: {
        type: Boolean,
        default: false
    }
};

export function useIcon({ name, props }) {
    const base = useComponent({ name, props, style: BaseIconStyle, provides: ['$pcIcon'] });

    const pti = () => {
        const isLabelEmpty = isEmpty(props.label);

        return {
            ...(!base.isUnstyled.value && {
                class: [
                    'p-icon',
                    {
                        'p-icon-spin': props.spin
                    }
                ]
            }),
            role: !isLabelEmpty ? 'img' : undefined,
            'aria-label': !isLabelEmpty ? props.label : undefined,
            'aria-hidden': isLabelEmpty
        };
    };

    base.finishSetup({ pti });

    return { ...base, pti };
}
