<template>
    <tbody :ref="bodyRef" :class="cx('tbody')" role="rowgroup" :style="bodyContentStyle" :data-p="dataP" v-bind="ptm('tbody', ptmTBodyOptions)">
        <template v-if="!empty">
            <template v-for="(rowData, rowIndex) of value" :key="getRowKey(rowData, rowIndex)">
                <DTBodyRow
                    :rowData="rowData"
                    :index="rowIndex"
                    :value="value"
                    :groupRowsValue="groupRowsValue"
                    :columns="columns"
                    :frozenRow="frozenRow"
                    :empty="empty"
                    :first="first"
                    :dataKey="dataKey"
                    :selection="selection"
                    :selectionKeys="selectionKeys"
                    :selectionSet="selectionSet"
                    :isRowSelected="isRowSelected"
                    :selectionMode="selectionMode"
                    :contextMenu="contextMenu"
                    :contextMenuSelection="contextMenuSelection"
                    :rowGroupMode="rowGroupMode"
                    :groupRowsBy="groupRowsBy"
                    :expandableRowGroups="expandableRowGroups"
                    :rowClass="rowClass"
                    :rowStyle="rowStyle"
                    :editMode="editMode"
                    :compareSelectionBy="compareSelectionBy"
                    :scrollable="scrollable"
                    :expandedRowIcon="expandedRowIcon"
                    :collapsedRowIcon="collapsedRowIcon"
                    :expandedRows="expandedRows"
                    :expandedRowGroups="expandedRowGroups"
                    :editingRows="editingRows"
                    :editingRowKeys="editingRowKeys"
                    :templates="templates"
                    :editButtonProps="editButtonProps"
                    :virtualScrollerContentProps="virtualScrollerContentProps"
                    :isVirtualScrollerDisabled="isVirtualScrollerDisabled"
                    :editingMeta="editingMeta"
                    :rowGroupHeaderStyle="rowGroupHeaderStyle"
                    :expandedRowId="$id"
                    :nameAttributeSelector="$attrSelector"
                    @rowgroup-toggle="$emit('rowgroup-toggle', $event)"
                    @row-click="$emit('row-click', $event)"
                    @row-dblclick="$emit('row-dblclick', $event)"
                    @row-rightclick="$emit('row-rightclick', $event)"
                    @row-touchend="$emit('row-touchend', $event)"
                    @row-keydown="$emit('row-keydown', $event)"
                    @row-mousedown="$emit('row-mousedown', $event)"
                    @row-dragstart="$emit('row-dragstart', $event)"
                    @row-dragover="$emit('row-dragover', $event)"
                    @row-dragleave="$emit('row-dragleave', $event)"
                    @row-dragend="$emit('row-dragend', $event)"
                    @row-drop="$emit('row-drop', $event)"
                    @row-toggle="$emit('row-toggle', $event)"
                    @radio-change="$emit('radio-change', $event)"
                    @checkbox-change="$emit('checkbox-change', $event)"
                    @cell-edit-init="$emit('cell-edit-init', $event)"
                    @cell-edit-complete="$emit('cell-edit-complete', $event)"
                    @cell-edit-cancel="$emit('cell-edit-cancel', $event)"
                    @row-edit-init="$emit('row-edit-init', $event)"
                    @row-edit-save="$emit('row-edit-save', $event)"
                    @row-edit-cancel="$emit('row-edit-cancel', $event)"
                    @editing-meta-change="$emit('editing-meta-change', $event)"
                    :unstyled="unstyled"
                    :pt="pt"
                />
            </template>
        </template>
        <DTBodyRow v-else :empty="empty" :columns="columns" :templates="templates" :unstyled="unstyled" :pt="pt" />
    </tbody>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { getOuterHeight } from '@openuxkit/utils/dom';
import { resolveFieldData } from '@openuxkit/utils/object';
import { useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { computed, onMounted, onUpdated, reactive, toRefs } from 'vue';
import { tableBodyProps, tableBodyEmits } from './BaseTableBody.js';
import BodyRow from './BodyRow.vue';

defineOptions({ name: 'TableBody', components: { DTBodyRow: BodyRow } });

const props = defineProps(tableBodyProps);
const $state = reactive({});
const emit = defineEmits(tableBodyEmits);
const { cx, ptm, $id, $attrSelector, $parentInstance, finishSetup } = useComponent({ name: 'TableBody', props, state: $state, hostName: 'DataTable' });
Object.assign($state, {
    rowGroupHeaderStyleObject: {}
});
const { rowGroupHeaderStyleObject } = toRefs($state);
const $el = useRootElement();

const rowGroupHeaderStyle = computed(() => {
    if (props.scrollable && props.isVirtualScrollerDisabled) {
        return { top: $state.rowGroupHeaderStyleObject.top };
    }

    return null;
});
const bodyContentStyle = computed(() => {
    return getVirtualScrollerProp('contentStyle');
});
const ptmTBodyOptions = computed(() => {
    return {
        context: {
            scrollable: $parentInstance?.$parentInstance?.scrollable
        }
    };
});
const dataP = computed(() => {
    return cn({
        hoverable: props.rowHover || props.selectionMode,
        frozen: props.frozenRow
    });
});

function getRowKey(rowData, rowIndex) {
    return props.dataKey ? resolveFieldData(rowData, props.dataKey) : rowIndex;
}

function updateFrozenRowStickyPosition() {
    $el.value.style.top = getOuterHeight($el.value.previousElementSibling) + 'px';
}

function updateFrozenRowGroupHeaderStickyPosition() {
    let tableHeaderHeight = getOuterHeight($el.value.previousElementSibling);

    $state.rowGroupHeaderStyleObject.top = tableHeaderHeight + 'px';
}

function getVirtualScrollerProp(option, options) {
    options = options || props.virtualScrollerContentProps;

    return options ? options[option] : null;
}

function bodyRef(el) {
    // For VirtualScroller
    const contentRef = getVirtualScrollerProp('contentRef');

    contentRef && contentRef(el);
}

finishSetup({ rowGroupHeaderStyle, bodyContentStyle, ptmTBodyOptions, dataP, getRowKey, updateFrozenRowStickyPosition, updateFrozenRowGroupHeaderStickyPosition, getVirtualScrollerProp, bodyRef });

onMounted(() => {
    if (props.frozenRow) {
        updateFrozenRowStickyPosition();
    }

    if (props.scrollable && props.rowGroupMode === 'subheader') {
        updateFrozenRowGroupHeaderStickyPosition();
    }
});
onUpdated(() => {
    if (props.frozenRow) {
        updateFrozenRowStickyPosition();
    }

    if (props.scrollable && props.rowGroupMode === 'subheader') {
        updateFrozenRowGroupHeaderStickyPosition();
    }
});
</script>
