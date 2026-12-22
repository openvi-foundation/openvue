<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <slot />
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import InputGroupAddonStyle from 'openvue/inputgroupaddon/style';
import { inputGroupAddonProps } from './BaseInputGroupAddon.js';

defineOptions({ name: 'InputGroupAddon', inheritAttrs: false });

const props = defineProps(inputGroupAddonProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'InputGroupAddon', props, style: InputGroupAddonStyle, provides: ['$pcInputGroupAddon'] });

finishSetup();
</script>
