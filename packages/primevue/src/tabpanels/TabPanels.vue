<template>
    <div :class="cx('root')" role="presentation" v-bind="ptmi('root')">
        <slot></slot>
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import TabPanelsStyle from 'openvue/tabpanels/style';
import { tabPanelsProps } from './BaseTabPanels.js';

defineOptions({ name: 'TabPanels', inheritAttrs: false });

const props = defineProps(tabPanelsProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'TabPanels', props, style: TabPanelsStyle, provides: ['$pcTabPanels'] });

finishSetup();
</script>
