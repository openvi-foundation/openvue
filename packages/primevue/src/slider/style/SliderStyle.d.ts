/**
 *
 * Slider is a component to provide input with a drag handle.
 *
 * [Live Demo](https://openvue.dev/slider/)
 *
 * @module sliderstyle
 *
 */
import type { BaseStyle } from '@openvue/core/base/style';

export enum SliderClasses {
    /**
     * Class name of the root element
     */
    root = 'p-slider',
    /**
     * Class name of the range element
     */
    range = 'p-slider-range',
    /**
     * Class name of the ticks element
     */
    ticks = 'p-slider-ticks',
    /**
     * Class name of the tick element
     */
    tick = 'p-slider-tick',
    /**
     * Class name of the handle element
     */
    handle = 'p-slider-handle'
}

export interface SliderStyle extends BaseStyle {}
