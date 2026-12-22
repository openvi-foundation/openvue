<template>
    <div :class="cx('root')" role="meter" :aria-valuemin="min" :aria-valuemax="max" :aria-valuenow="totalPercent" :data-p="dataP" v-bind="ptmi('root')">
        <slot v-if="labelPosition === 'start'" name="label" :value="value" :totalPercent="totalPercent" :percentages="percentages">
            <MeterGroupLabel :value="value" :labelPosition="labelPosition" :labelOrientation="labelOrientation" :unstyled="unstyled" :pt="pt" />
        </slot>
        <slot name="start" :value="value" :totalPercent="totalPercent" :percentages="percentages" />
        <div :class="cx('meters')" :data-p="dataP" v-bind="ptm('meters')">
            <template v-for="(val, index) in value" :key="index">
                <slot name="meter" :value="val" :index="index" :class="cx('meter')" :orientation="orientation" :size="percentValue(val.value)" :totalPercent="totalPercent">
                    <span v-if="roundedPercent(val.value)" :class="cx('meter')" :style="meterCalculatedStyles(val)" :data-p="dataP" v-bind="getPTOptions('meter', val, index)" />
                </slot>
            </template>
        </div>
        <slot name="end" :value="value" :totalPercent="totalPercent" :percentages="percentages" />
        <slot v-if="labelPosition === 'end'" name="label" :value="value" :totalPercent="totalPercent" :percentages="percentages">
            <MeterGroupLabel :value="value" :labelPosition="labelPosition" :labelOrientation="labelOrientation" :unstyled="unstyled" :pt="pt" />
        </slot>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { useComponent } from '@openvue/core/usecomponent';
import MeterGroupStyle from 'openvue/metergroup/style';
import { computed } from 'vue';
import { meterGroupProps } from './BaseMeterGroup.js';
import MeterGroupLabel from './MeterGroupLabel.vue';

defineOptions({ name: 'MeterGroup', inheritAttrs: false, components: { MeterGroupLabel } });

const props = defineProps(meterGroupProps);
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'MeterGroup', props, style: MeterGroupStyle, provides: ['$pcMeterGroup'] });

const totalPercent = computed(() => {
    return roundedPercent(props.value.reduce((total, val) => total + val.value, 0));
});
const percentages = computed(() => {
    let sum = 0;
    const sumsArray = [];

    props.value.forEach((item) => {
        sum += item.value;
        sumsArray.push(sum);
    });

    return sumsArray;
});
const dataP = computed(() => {
    return cn({
        [props.orientation]: props.orientation
    });
});

function getPTOptions(key, value, index) {
    return ptm(key, {
        context: {
            value,
            index
        }
    });
}

function percent(meter = 0) {
    const percentOfItem = ((meter - props.min) / (props.max - props.min)) * 100;
    return Math.max(0, Math.min(100, percentOfItem));
}

function roundedPercent(meter = 0) {
    return Math.round(percent(meter));
}

function percentValue(meter) {
    return roundedPercent(meter) + '%';
}

function meterCalculatedStyles(val) {
    return {
        backgroundColor: val.color,
        width: props.orientation === 'horizontal' && percent(val.value) + '%',
        height: props.orientation === 'vertical' && percent(val.value) + '%'
    };
}

finishSetup({ totalPercent, percentages, dataP, getPTOptions, percent, roundedPercent, percentValue, meterCalculatedStyles });
</script>
