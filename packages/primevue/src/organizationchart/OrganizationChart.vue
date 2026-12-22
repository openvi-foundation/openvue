<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <OrganizationChartNode
            :node="value"
            :templates="$slots"
            @node-toggle="onNodeToggle"
            :collapsedKeys="d_collapsedKeys"
            :collapsible="collapsible"
            @node-click="onNodeClick"
            :selectionMode="selectionMode"
            :selectionKeys="selectionKeys"
            :pt="pt"
            :unstyled="unstyled"
        />
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import OrganizationChartStyle from 'openvue/organizationchart/style';
import { reactive, toRefs, watch } from 'vue';
import { organizationChartProps, organizationChartEmits } from './BaseOrganizationChart.js';
import OrganizationChartNode from './OrganizationChartNode.vue';

defineOptions({ name: 'OrganizationChart', inheritAttrs: false, components: { OrganizationChartNode } });

const props = defineProps(organizationChartProps);
const $state = reactive({});
const emit = defineEmits(organizationChartEmits);
const { cx, ptmi, register, finishSetup } = useComponent({ name: 'OrganizationChart', props, state: $state, style: OrganizationChartStyle, provides: ['$pcOrganizationChart'] });
Object.assign($state, {
    d_collapsedKeys: props.collapsedKeys || {}
});
const { d_collapsedKeys } = toRefs($state);

function onNodeClick(node) {
    const key = node.key;

    if (props.selectionMode) {
        let _selectionKeys = props.selectionKeys ? { ...props.selectionKeys } : {};

        if (_selectionKeys[key]) {
            delete _selectionKeys[key];
            emit('node-unselect', node);
        } else {
            if (props.selectionMode === 'single') {
                _selectionKeys = {};
            }

            _selectionKeys[key] = true;
            emit('node-select', node);
        }

        emit('update:selectionKeys', _selectionKeys);
    }
}

function onNodeToggle(node) {
    const key = node.key;

    if ($state.d_collapsedKeys[key]) {
        delete $state.d_collapsedKeys[key];
        emit('node-expand', node);
    } else {
        $state.d_collapsedKeys[key] = true;
        emit('node-collapse', node);
    }

    $state.d_collapsedKeys = { ...$state.d_collapsedKeys };
    emit('update:collapsedKeys', $state.d_collapsedKeys);
}

register({ onNodeClick, onNodeToggle });

watch(
    () => props.collapsedKeys,
    (newValue) => {
        $state.d_collapsedKeys = newValue;
    }
);

finishSetup();
</script>
