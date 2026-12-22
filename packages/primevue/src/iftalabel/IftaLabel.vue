<template>
    <span :class="cx('root')" v-bind="ptmi('root')">
        <slot />
    </span>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import IftaLabelStyle from 'openvue/iftalabel/style';
import { iftaLabelProps } from './BaseIftaLabel.js';

defineOptions({ name: 'IftaLabel', inheritAttrs: false });

const props = defineProps(iftaLabelProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'IftaLabel', props, style: IftaLabelStyle, provides: ['$pcIftaLabel'] });

finishSetup();
</script>
