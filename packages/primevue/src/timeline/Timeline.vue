<template>
    <ol :class="cx('root')" v-bind="ptmi('root')" :data-p="dataP">
        <li v-for="(item, index) of value" :key="getKey(item, index)" :class="cx('event')" v-bind="getPTOptions('event', index)" :data-p="dataP">
            <div :class="cx('eventOpposite', { index })" v-bind="getPTOptions('eventOpposite', index)" :data-p="dataP">
                <slot name="opposite" :item="item" :index="index"></slot>
            </div>
            <div :class="cx('eventSeparator')" v-bind="getPTOptions('eventSeparator', index)" :data-p="dataP">
                <slot name="marker" :item="item" :index="index">
                    <div :class="cx('eventMarker')" v-bind="getPTOptions('eventMarker', index)" :data-p="dataP"></div>
                </slot>
                <slot v-if="index !== value.length - 1" name="connector" :item="item" :index="index">
                    <div :class="cx('eventConnector')" v-bind="getPTOptions('eventConnector', index)" :data-p="dataP"></div>
                </slot>
            </div>
            <div :class="cx('eventContent')" v-bind="getPTOptions('eventContent', index)" :data-p="dataP">
                <slot name="content" :item="item" :index="index"></slot>
            </div>
        </li>
    </ol>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { resolveFieldData } from '@openuxkit/utils/object';
import { useComponent } from '@openvue/core/usecomponent';
import TimelineStyle from 'openvue/timeline/style';
import { computed } from 'vue';
import { timelineProps } from './BaseTimeline.js';

defineOptions({ name: 'Timeline', inheritAttrs: false });

const props = defineProps(timelineProps);
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'Timeline', props, style: TimelineStyle, provides: ['$pcTimeline'] });

const dataP = computed(() => {
    return cn({
        [props.layout]: props.layout,
        [props.align]: props.align
    });
});

function getKey(item, index) {
    return props.dataKey ? resolveFieldData(item, props.dataKey) : index;
}

function getPTOptions(key, index) {
    return ptm(key, {
        context: {
            index,
            count: props.value.length
        }
    });
}

finishSetup({ dataP, getKey, getPTOptions });
</script>
