<template>
    <div :class="cx('root')" role="toolbar" :aria-labelledby="ariaLabelledby" v-bind="ptmi('root')">
        <div :class="cx('start')" v-bind="ptm('start')">
            <slot name="start"></slot>
        </div>
        <div :class="cx('center')" v-bind="ptm('center')">
            <slot name="center"></slot>
        </div>
        <div :class="cx('end')" v-bind="ptm('end')">
            <slot name="end"></slot>
        </div>
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import ToolbarStyle from 'openvue/toolbar/style';
import { toolbarProps } from './BaseToolbar.js';

defineOptions({ name: 'Toolbar', inheritAttrs: false });

const props = defineProps(toolbarProps);
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'Toolbar', props, style: ToolbarStyle, provides: ['$pcToolbar'] });

finishSetup();
</script>
