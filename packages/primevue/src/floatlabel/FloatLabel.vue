<template>
    <span :class="cx('root')" v-bind="ptmi('root')">
        <slot />
    </span>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import FloatLabelStyle from 'openvue/floatlabel/style';
import { floatLabelProps } from './BaseFloatLabel.js';

defineOptions({ name: 'FloatLabel', inheritAttrs: false });

const props = defineProps(floatLabelProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'FloatLabel', props, style: FloatLabelStyle, provides: ['$pcFloatLabel'] });

finishSetup();
</script>
