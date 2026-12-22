<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <slot />
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import InputGroupStyle from 'openvue/inputgroup/style';
import { inputGroupProps } from './BaseInputGroup.js';

defineOptions({ name: 'InputGroup', inheritAttrs: false });

const props = defineProps(inputGroupProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'InputGroup', props, style: InputGroupStyle, provides: ['$pcInputGroup'] });

finishSetup();
</script>
