<template>
    <table :class="cx('table')" v-bind="ptm('table')">
        <tbody v-bind="ptm('body')">
            <tr v-if="node" v-bind="ptm('row')">
                <td :colspan="colspan" v-bind="ptm('cell')">
                    <div :class="[cx('node'), node.styleClass]" @click="onNodeClick" v-bind="getPTOptions('node')">
                        <component :is="templates[node.type] || templates['default']" :node="node" />
                        <a v-if="toggleable" tabindex="0" :class="cx('nodeToggleButton')" @click="toggleNode" @keydown="onKeydown" v-bind="getPTOptions('nodeToggleButton')">
                            <!--TODO: togglericon deprecated since v4.0-->
                            <component v-if="templates.toggleicon || templates.togglericon" :is="templates.toggleicon || templates.togglericon" :expanded="expanded" :class="cx('nodeToggleButtonIcon')" v-bind="getPTOptions('nodeToggleButtonIcon')" />
                            <component v-else :is="expanded ? 'ChevronDownIcon' : 'ChevronUpIcon'" :class="cx('nodeToggleButtonIcon')" v-bind="getPTOptions('nodeToggleButtonIcon')" />
                        </a>
                    </div>
                </td>
            </tr>
            <tr :style="childStyle" :class="cx('connectors')" v-bind="ptm('connectors')">
                <td :colspan="colspan" v-bind="ptm('lineCell')">
                    <div :class="cx('connectorDown')" v-bind="ptm('connectorDown')"></div>
                </td>
            </tr>
            <tr :style="childStyle" :class="cx('connectors')" v-bind="ptm('connectors')">
                <template v-if="node.children && node.children.length === 1">
                    <td :colspan="colspan" v-bind="ptm('lineCell')">
                        <div :class="cx('connectorDown')" v-bind="ptm('connectorDown')"></div>
                    </td>
                </template>
                <template v-if="node.children && node.children.length > 1">
                    <template v-for="(child, i) of node.children" :key="child.key">
                        <td :class="cx('connectorLeft', { index: i })" v-bind="getNodeOptions(!(i === 0), 'connectorLeft')">&nbsp;</td>
                        <td :class="cx('connectorRight', { index: i })" v-bind="getNodeOptions(!(i === node.children.length - 1), 'connectorRight')">&nbsp;</td>
                    </template>
                </template>
            </tr>
            <tr :style="childStyle" :class="cx('nodeChildren')" v-bind="ptm('nodeChildren')">
                <td v-for="child of node.children" :key="child.key" colspan="2" v-bind="ptm('nodeCell')">
                    <OrganizationChartNode
                        :node="child"
                        :templates="templates"
                        :collapsedKeys="collapsedKeys"
                        @node-toggle="onChildNodeToggle"
                        :collapsible="collapsible"
                        :selectionMode="selectionMode"
                        :selectionKeys="selectionKeys"
                        @node-click="onChildNodeClick"
                        :pt="pt"
                        :unstyled="unstyled"
                    />
                </td>
            </tr>
        </tbody>
    </table>
</template>

<script setup>
import { isAttributeEquals } from '@openuxkit/utils/dom';
import { useComponent } from '@openvue/core/usecomponent';
import ChevronDownIcon from '@openvue/icons/chevrondown';
import ChevronUpIcon from '@openvue/icons/chevronup';
import { computed } from 'vue';
import { organizationChartNodeProps, organizationChartNodeEmits } from './BaseOrganizationChartNode.js';

defineOptions({ name: 'OrganizationChartNode', components: { ChevronDownIcon, ChevronUpIcon } });

const props = defineProps(organizationChartNodeProps);
const emit = defineEmits(organizationChartNodeEmits);
const { cx, ptm, finishSetup } = useComponent({ name: 'OrganizationChartNode', props, hostName: 'OrganizationChart' });

const leaf = computed(() => {
    return props.node.leaf === false ? false : !(props.node.children && props.node.children.length);
});
const colspan = computed(() => {
    return props.node.children && props.node.children.length ? props.node.children.length * 2 : null;
});
const childStyle = computed(() => {
    return {
        visibility: !leaf.value && expanded.value ? 'inherit' : 'hidden'
    };
});
const expanded = computed(() => {
    return props.collapsedKeys[props.node.key] === undefined;
});
const selectable = computed(() => {
    return props.selectionMode && props.node.selectable !== false;
});
const selected = computed(() => {
    return selectable.value && props.selectionKeys && props.selectionKeys[props.node.key] === true;
});
const toggleable = computed(() => {
    return props.collapsible && props.node.collapsible !== false && !leaf.value;
});

function getPTOptions(key) {
    return ptm(key, {
        context: {
            expanded: expanded.value,
            selectable: selectable.value,
            selected: selected.value,
            toggleable: toggleable.value,
            active: selected.value
        }
    });
}

function getNodeOptions(lineTop, key) {
    return ptm(key, {
        context: {
            lineTop
        }
    });
}

function onNodeClick(event) {
    if (isAttributeEquals(event.target, 'data-pc-section', 'nodetogglebutton') || isAttributeEquals(event.target, 'data-pc-section', 'nodetogglebuttonicon')) {
        return;
    }

    if (props.selectionMode) {
        emit('node-click', props.node);
    }
}

function onChildNodeClick(node) {
    emit('node-click', node);
}

function toggleNode() {
    emit('node-toggle', props.node);
}

function onChildNodeToggle(node) {
    emit('node-toggle', node);
}

function onKeydown(event) {
    if (event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space') {
        toggleNode();
        event.preventDefault();
    }
}

finishSetup({ leaf, colspan, childStyle, expanded, selectable, selected, toggleable, getPTOptions, getNodeOptions, onNodeClick, onChildNodeClick, toggleNode, onChildNodeToggle, onKeydown });
</script>
