<template>
    <div :class="cx('root')" :style="sx('root')" v-bind="ptmi('root')">
        <canvas ref="canvas" :width="width" :height="height" @click="onCanvasClick($event)" v-bind="{ ...canvasProps, ...ptm('canvas') }"></canvas>
    </div>
</template>

<script setup>
import { ThemeService } from '@openuxkit/styled';
import { useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import ChartStyle from 'openvue/chart/style';
import { onBeforeUnmount, onMounted, toRaw, watch } from 'vue';
import { chartProps, chartEmits } from './BaseChart.js';
import { applyPalette, getChartTheme, mergeOptions } from './utils/ChartTheme';

defineOptions({ name: 'Chart', inheritAttrs: false });

const props = defineProps(chartProps);
const emit = defineEmits(chartEmits);
const { cx, ptm, ptmi, sx, register, finishSetup } = useComponent({ name: 'Chart', props, style: ChartStyle, provides: ['$pcChart'] });
const $refs = useTemplateRefs(['canvas']);
const $el = useRootElement();
const $fields = {
    chart: undefined,
    isDestroyed: undefined,
    themeChangeListener: undefined,
    themeObserver: undefined
};

function initChart() {
    import('chart.js/auto')
        .then((module) => {
            destroyChart();

            /*
             * The import is async, so the component may already be unmounted by the time it resolves.
             * Creating the chart here would leave an instance attached to a detached canvas.
             */
            if ($fields.isDestroyed) {
                return;
            }

            if (module && module.default) {
                const { data, options } = resolveConfig();

                $fields.chart = new module.default($refs.canvas, {
                    type: props.type,
                    data,
                    options,
                    plugins: props.plugins
                });
            }

            emit('loaded', $fields.chart);
        })
        .catch((error) => {
            console.error('[OpenVue] Chart requires chart.js to be installed. Run "npm install chart.js" to use this component.', error);
        });
}

function resolveConfig() {
    /*
     * Chart.js writes bookkeeping such as _stacks and _custom into the data objects (directly
     * into the user's points when parsing is false). Handing it the reactive proxies would make
     * every render trip the deep watchers below and loop through update() indefinitely.
     */
    const rawData = toRaw(props.data);
    const rawOptions = toRaw(props.options);
    const theme = props.themed ? getChartTheme($el.value, props.type, rawData?.datasets?.length ?? 0) : null;

    return {
        data: theme ? applyPalette(rawData, props.type, theme.palette) : rawData,
        options: theme ? mergeOptions(theme.options, rawOptions) : rawOptions
    };
}

function syncChart() {
    if (!$fields.chart) {
        return;
    }

    const { data, options } = resolveConfig();

    /*
     * Chart.js keeps a reference to the config passed on construction, so replaced data and
     * options objects have to be reassigned before update() can pick the new values up.
     */
    $fields.chart.data = data;
    $fields.chart.options = options;
    $fields.chart.update();
}

function bindThemeListeners() {
    if (!props.themed || typeof window === 'undefined') {
        return;
    }

    $fields.themeChangeListener = () => syncChart();
    ThemeService.on('theme:change', $fields.themeChangeListener);

    /*
     * A preset swap emits through ThemeService, but toggling dark mode only rewrites CSS
     * custom properties, which fires nothing. Watching the attributes that scope those
     * properties covers the toggle however the application implements it.
     */
    if (typeof MutationObserver !== 'undefined') {
        $fields.themeObserver = new MutationObserver($fields.themeChangeListener);
        $fields.themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    }
}

function unbindThemeListeners() {
    if ($fields.themeChangeListener) {
        ThemeService.off('theme:change', $fields.themeChangeListener);
        $fields.themeChangeListener = null;
    }

    if ($fields.themeObserver) {
        $fields.themeObserver.disconnect();
        $fields.themeObserver = null;
    }
}

function destroyChart() {
    if ($fields.chart) {
        $fields.chart.destroy();
        $fields.chart = null;
    }
}

function getCanvas() {
    return $refs.canvas;
}

function getChart() {
    return $fields.chart;
}

function getBase64Image() {
    return $fields.chart.toBase64Image();
}

function refresh() {
    if ($fields.chart) {
        $fields.chart.update();
    }
}

function reinit() {
    initChart();
}

function onCanvasClick(event) {
    if ($fields.chart) {
        const element = $fields.chart.getElementsAtEventForMode(event, 'nearest', { intersect: true }, false);
        const dataset = $fields.chart.getElementsAtEventForMode(event, 'dataset', { intersect: true }, false);

        if (element && element[0] && dataset) {
            emit('select', { originalEvent: event, element: element[0], dataset: dataset });
        }
    }
}

register({ initChart, resolveConfig, syncChart, bindThemeListeners, unbindThemeListeners, destroyChart, getCanvas, getChart, getBase64Image, refresh, reinit, onCanvasClick, $fields });

watch(
    () => props.data,
    () => {
        syncChart();
    },
    { deep: true }
);
watch(
    () => props.type,
    () => {
        reinit();
    }
);
watch(
    () => props.options,
    () => {
        syncChart();
    },
    { deep: true }
);
watch(
    () => props.themed,
    () => {
        unbindThemeListeners();
        bindThemeListeners();
        syncChart();
    }
);

finishSetup();

onMounted(() => {
    initChart();
    bindThemeListeners();
});
onBeforeUnmount(() => {
    $fields.isDestroyed = true;
    unbindThemeListeners();
    destroyChart();
});
defineExpose({ refresh, reinit, getCanvas, getBase64Image, getChart });
</script>
