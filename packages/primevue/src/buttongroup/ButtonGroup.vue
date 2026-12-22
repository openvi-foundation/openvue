<template>
    <span :class="cx('root')" role="group" v-bind="ptmi('root')">
        <slot />
    </span>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import ButtonGroupStyle from 'openvue/buttongroup/style';
import { buttonGroupProps } from './BaseButtonGroup.js';

defineOptions({ name: 'ButtonGroup', inheritAttrs: false });

const props = defineProps(buttonGroupProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'ButtonGroup', props, style: ButtonGroupStyle, provides: ['$pcButtonGroup'] });

finishSetup();
</script>
