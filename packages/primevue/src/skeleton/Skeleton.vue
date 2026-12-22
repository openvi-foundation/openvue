<template>
    <div :class="cx('root')" :style="[sx('root'), containerStyle]" aria-hidden="true" v-bind="ptmi('root')" :data-p="dataP"></div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { useComponent } from '@openvue/core/usecomponent';
import SkeletonStyle from 'openvue/skeleton/style';
import { computed } from 'vue';
import { skeletonProps } from './BaseSkeleton.js';

defineOptions({ name: 'Skeleton', inheritAttrs: false });

const props = defineProps(skeletonProps);
const { cx, ptmi, sx, finishSetup } = useComponent({ name: 'Skeleton', props, style: SkeletonStyle, provides: ['$pcSkeleton'] });

const containerStyle = computed(() => {
    if (props.size) return { width: props.size, height: props.size, borderRadius: props.borderRadius };
    else return { width: props.width, height: props.height, borderRadius: props.borderRadius };
});
const dataP = computed(() => {
    return cn({
        [props.shape]: props.shape
    });
});

finishSetup({ containerStyle, dataP });
</script>
