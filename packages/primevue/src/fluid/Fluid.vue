<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <slot />
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import FluidStyle from 'openvue/fluid/style';
import { fluidProps } from './BaseFluid.js';

defineOptions({ name: 'Fluid', inheritAttrs: false });

const props = defineProps(fluidProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'Fluid', props, style: FluidStyle, provides: ['$pcFluid'] });

finishSetup();
</script>
