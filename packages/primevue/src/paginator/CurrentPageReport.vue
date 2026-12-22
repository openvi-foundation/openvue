<template>
    <span :class="cx('current')" v-bind="ptm('current')">{{ text }}</span>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import { computed } from 'vue';
import { currentPageReportProps } from './BaseCurrentPageReport.js';

defineOptions({ name: 'CurrentPageReport' });

const props = defineProps(currentPageReportProps);
const { cx, ptm, finishSetup } = useComponent({ name: 'CurrentPageReport', props, hostName: 'Paginator' });

const text = computed(() => {
    let text = props.template
        .replace('{currentPage}', props.currentPage)
        .replace('{totalPages}', props.pageCount)
        .replace('{first}', props.pageCount > 0 ? props.first + 1 : 0)
        .replace('{last}', Math.min(props.first + props.rows, props.totalRecords))
        .replace('{rows}', props.rows)
        .replace('{totalRecords}', props.totalRecords);

    return text;
});

finishSetup({ text });
</script>
