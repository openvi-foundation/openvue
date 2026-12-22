<template>
    <span :class="cx('root')" :data-p="dataP" v-bind="ptmi('root')">
        <component v-if="$slots.icon" :is="$slots.icon" :class="cx('icon')" v-bind="ptm('icon')" />
        <span v-else-if="icon" :class="[cx('icon'), icon]" v-bind="ptm('icon')"></span>
        <slot v-if="value != null || $slots.default">
            <span :class="cx('label')" v-bind="ptm('label')">{{ value }}</span>
        </slot>
    </span>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { useComponent } from '@openvue/core/usecomponent';
import TagStyle from 'openvue/tag/style';
import { computed } from 'vue';
import { tagProps } from './BaseTag.js';

defineOptions({ name: 'Tag', inheritAttrs: false });

const props = defineProps(tagProps);
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'Tag', props, style: TagStyle, provides: ['$pcTag'] });

const dataP = computed(() => {
    return cn({
        rounded: props.rounded,
        [props.severity]: props.severity
    });
});

finishSetup({ dataP });
</script>
