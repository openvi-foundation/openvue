<template>
    <ol :class="cx('labelList')" :data-p="dataP" v-bind="ptm('labelList')">
        <li v-for="(val, index) in value" :key="index + '_label'" :class="cx('label')" v-bind="ptm('label')">
            <slot name="icon" :value="val" :class="cx('labelIcon')">
                <i v-if="val.icon" :class="[val.icon, cx('labelIcon')]" :style="{ color: val.color }" v-bind="ptm('labelIcon')" />
                <span v-else :class="cx('labelMarker')" :style="{ backgroundColor: val.color }" v-bind="ptm('labelMarker')" />
            </slot>
            <span :class="cx('labelText')" v-bind="ptm('labelText')">{{ val.label }} ({{ $parentInstance.percentValue(val.value) }})</span>
        </li>
    </ol>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { useComponent } from '@openvue/core/usecomponent';
import { computed, inject } from 'vue';
import { meterGroupLabelProps } from './BaseMeterGroupLabel.js';

defineOptions({ name: 'MeterGroupLabel', inheritAttrs: false });

const props = defineProps(meterGroupLabelProps);
const { cx, ptm, $parentInstance, finishSetup } = useComponent({ name: 'MeterGroupLabel', props, hostName: 'MeterGroup' });
const $pcMeterGroup = inject('$pcMeterGroup', undefined);

const dataP = computed(() => {
    return cn({
        [$pcMeterGroup.labelOrientation]: $pcMeterGroup.labelOrientation
    });
});

finishSetup({ $pcMeterGroup, dataP });
</script>
