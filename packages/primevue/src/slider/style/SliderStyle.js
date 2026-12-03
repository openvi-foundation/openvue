import { style } from '@openuxkit/styles/slider';
import BaseStyle from '@openvue/core/base/style';

// Tick marks for the `ticks` prop. The ticks sit in a layer inset by half the track size, so the first and last
// dots stay inside the rounded track ends. A dot is half the track size (2px at least) and softly coloured:
// muted on the empty track, the primary contrast colour on the range.
const tickSize = "max(2px, calc(dt('slider.track.size') / 2))";

const tickStyle = `
    .p-slider-ticks {
        position: absolute;
        pointer-events: none;
    }

    .p-slider-horizontal .p-slider-ticks {
        inset-block: 0;
        inset-inline: calc(dt('slider.track.size') / 2);
    }

    .p-slider-vertical .p-slider-ticks {
        inset-inline: 0;
        inset-block: calc(dt('slider.track.size') / 2);
    }

    .p-slider-tick {
        display: block;
        width: ${tickSize};
        height: ${tickSize};
        border-radius: 50%;
        background: color-mix(in srgb, dt('text.muted.color'), transparent 50%);
    }

    .p-slider-tick-active {
        background: color-mix(in srgb, dt('primary.contrast.color'), transparent 25%);
    }

    .p-slider-horizontal .p-slider-tick {
        inset-block-start: 50%;
        margin-block-start: calc(${tickSize} / -2);
        margin-inline-start: calc(${tickSize} / -2);
    }

    .p-slider-vertical .p-slider-tick {
        inset-inline-start: 50%;
        margin-inline-start: calc(${tickSize} / -2);
        margin-block-end: calc(${tickSize} / -2);
    }
`;

const inlineStyles = {
    handle: { position: 'absolute' },
    range: { position: 'absolute' },
    // Only applied in unstyled mode; the styled layer is positioned by the CSS above.
    ticks: { position: 'absolute', inset: 0, pointerEvents: 'none' },
    tick: { position: 'absolute' }
};

const classes = {
    root: ({ instance, props }) => [
        'p-slider p-component',
        {
            'p-disabled': props.disabled,
            'p-invalid': instance.$invalid,
            'p-slider-horizontal': props.orientation === 'horizontal',
            'p-slider-vertical': props.orientation === 'vertical'
        }
    ],
    range: 'p-slider-range',
    ticks: 'p-slider-ticks',
    tick: ({ active }) => [
        'p-slider-tick',
        {
            'p-slider-tick-active': active
        }
    ],
    handle: 'p-slider-handle'
};

export default BaseStyle.extend({
    name: 'slider',
    style: style + tickStyle,
    classes,
    inlineStyles
});
