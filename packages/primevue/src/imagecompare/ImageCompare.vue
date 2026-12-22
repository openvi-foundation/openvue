<template>
    <div :class="cx('root')" :aria-labelledby="ariaLabelledby" :aria-label="ariaLabel" v-bind="ptmi('root')">
        <slot name="left"></slot>
        <slot name="right"></slot>
        <input type="range" min="0" max="100" value="50" @input="onSlide" :class="cx('slider')" v-bind="ptm('slider')" />
    </div>
</template>

<script setup>
import { $dt } from '@openuxkit/styled';
import { setCSSProperty } from '@openuxkit/utils/dom';
import { useComponent } from '@openvue/core/usecomponent';
import ImageCompareStyle from 'openvue/imagecompare/style';
import { imageCompareProps } from './BaseImageCompare.js';

defineOptions({ name: 'ImageCompare' });

const props = defineProps(imageCompareProps);
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'ImageCompare', props, style: ImageCompareStyle, provides: ['$pcImageCompare'] });

function onSlide(event) {
    const value = event.target.value;
    const image = event.target.previousElementSibling;

    setCSSProperty(image, $dt('imagecompare.scope.x').name, `${value}%`);
}

finishSetup({ onSlide });
</script>
