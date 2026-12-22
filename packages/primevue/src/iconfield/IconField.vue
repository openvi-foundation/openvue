<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <slot />
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import IconFieldStyle from 'openvue/iconfield/style';
import { iconFieldProps } from './BaseIconField.js';

defineOptions({ name: 'IconField', inheritAttrs: false });

const props = defineProps(iconFieldProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'IconField', props, style: IconFieldStyle, provides: ['$pcIconField'] });

finishSetup();
</script>
