<template>
    <template v-if="!empty">
        <tr v-if="templates['groupheader'] && rowGroupMode === 'subheader' && shouldRenderRowGroupHeader" :class="cx('rowGroupHeader')" :style="rowGroupHeaderStyle" role="row" v-bind="ptm('rowGroupHeader')">
            <td :colspan="columnsLength - 1" v-bind="{ ...getColumnPT('bodycell'), ...ptm('rowGroupHeaderCell') }">
                <button v-if="expandableRowGroups" :class="cx('rowToggleButton')" @click="onRowGroupToggle" type="button" v-bind="ptm('rowToggleButton')">
                    <component v-if="templates['rowtoggleicon'] || templates['rowgrouptogglericon']" :is="templates['rowtoggleicon'] || templates['rowgrouptogglericon']" :expanded="isRowGroupExpanded" />
                    <template v-else>
                        <span v-if="isRowGroupExpanded && expandedRowIcon" :class="[cx('rowToggleIcon'), expandedRowIcon]" v-bind="ptm('rowToggleIcon')" />
                        <ChevronDownIcon v-else-if="isRowGroupExpanded && !expandedRowIcon" :class="cx('rowToggleIcon')" v-bind="ptm('rowToggleIcon')" />
                        <span v-else-if="!isRowGroupExpanded && collapsedRowIcon" :class="[cx('rowToggleIcon'), collapsedRowIcon]" v-bind="ptm('rowToggleIcon')" />
                        <ChevronRightIcon v-else-if="!isRowGroupExpanded && !collapsedRowIcon" :class="cx('rowToggleIcon')" v-bind="ptm('rowToggleIcon')" />
                    </template>
                </button>
                <component :is="templates['groupheader']" :data="rowData" :index="rowIndex" />
            </td>
        </tr>
        <tr
            v-if="expandableRowGroups ? isRowGroupExpanded : true"
            :class="rowClasses"
            :style="rowStyles"
            :tabindex="rowTabindex"
            role="row"
            :aria-selected="selectionMode ? isSelected : null"
            @click="onRowClick"
            @dblclick="onRowDblClick"
            @contextmenu="onRowRightClick"
            @touchend="onRowTouchEnd"
            @keydown.self="onRowKeyDown"
            @mousedown="onRowMouseDown"
            @dragstart="onRowDragStart"
            @dragover="onRowDragOver"
            @dragleave="onRowDragLeave"
            @dragend="onRowDragEnd"
            @drop="onRowDrop"
            v-bind="getBodyRowPTOptions('bodyRow')"
            :data-p-index="rowIndex"
            :data-p-selectable-row="selectionMode ? true : false"
            :data-p-selected="selection && isSelected"
            :data-p-selected-contextmenu="contextMenuSelection && isSelectedWithContextMenu"
        >
            <template v-for="(col, i) of columns">
                <DTBodyCell
                    v-if="shouldRenderBodyCell(col)"
                    :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i"
                    :rowData="rowData"
                    :column="col"
                    :rowIndex="rowIndex"
                    :index="i"
                    :selected="isSelected"
                    :frozenRow="frozenRow"
                    :rowspan="rowGroupMode === 'rowspan' ? calculateRowGroupSize(col) : null"
                    :editMode="editMode"
                    :editing="editMode === 'row' && isRowEditing"
                    :editingMeta="editingMeta"
                    :virtualScrollerContentProps="virtualScrollerContentProps"
                    :ariaControls="expandedRowId + '_' + rowIndex + '_expansion'"
                    :name="nameAttributeSelector"
                    :isRowExpanded="d_rowExpanded"
                    :expandedRowIcon="expandedRowIcon"
                    :collapsedRowIcon="collapsedRowIcon"
                    :editButtonProps="editButtonProps"
                    @radio-change="onRadioChange"
                    @checkbox-change="onCheckboxChange"
                    @row-toggle="onRowToggle"
                    @cell-edit-init="onCellEditInit"
                    @cell-edit-complete="onCellEditComplete"
                    @cell-edit-cancel="onCellEditCancel"
                    @row-edit-init="onRowEditInit"
                    @row-edit-save="onRowEditSave"
                    @row-edit-cancel="onRowEditCancel"
                    @editing-meta-change="onEditingMetaChange"
                    :unstyled="unstyled"
                    :pt="pt"
                />
            </template>
        </tr>
        <tr v-if="templates['expansion'] && expandedRows && d_rowExpanded" :id="expandedRowId + '_' + rowIndex + '_expansion'" :class="cx('rowExpansion')" role="row" v-bind="ptm('rowExpansion')">
            <td :colspan="columnsLength" v-bind="{ ...getColumnPT('bodycell'), ...ptm('rowExpansionCell') }">
                <component :is="templates['expansion']" :data="rowData" :index="rowIndex" />
            </td>
        </tr>
        <tr v-if="templates['groupfooter'] && rowGroupMode === 'subheader' && shouldRenderRowGroupFooter" :class="cx('rowGroupFooter')" role="row" v-bind="ptm('rowGroupFooter')">
            <td :colspan="columnsLength - 1" v-bind="{ ...getColumnPT('bodycell'), ...ptm('rowGroupFooterCell') }">
                <component :is="templates['groupfooter']" :data="rowData" :index="rowIndex" />
            </td>
        </tr>
    </template>
    <tr v-else :class="cx('emptyMessage')" role="row" v-bind="ptm('emptyMessage')">
        <td :colspan="columnsLength" v-bind="{ ...getColumnPT('bodycell'), ...ptm('emptyMessageCell') }">
            <component v-if="templates.empty" :is="templates.empty" />
        </td>
    </tr>
</template>

<script setup>
import { equals as _equals, isNotEmpty, resolveFieldData } from '@openuxkit/utils/object';
import { useComponent } from '@openvue/core/usecomponent';
import { getVNodeProp } from '@openvue/core/utils';
import ChevronDownIcon from '@openvue/icons/chevrondown';
import ChevronRightIcon from '@openvue/icons/chevronright';
import { computed, mergeProps, reactive, toRaw, toRefs, watch } from 'vue';
import { bodyRowProps, bodyRowEmits } from './BaseBodyRow.js';
import BodyCell from './BodyCell.vue';

defineOptions({ name: 'BodyRow', components: { DTBodyCell: BodyCell, ChevronDownIcon, ChevronRightIcon } });

const props = defineProps(bodyRowProps);
const $state = reactive({});
const emit = defineEmits(bodyRowEmits);
const { cx, ptm, ptmo, $parentInstance, instance, register, finishSetup } = useComponent({ name: 'BodyRow', props, state: $state, hostName: 'DataTable' });
Object.assign($state, {
    d_rowExpanded: false
});
const { d_rowExpanded } = toRefs($state);

const rowIndex = computed(() => {
    const getItemOptions = getVirtualScrollerProp('getItemOptions');

    return getItemOptions ? getItemOptions(props.index).index : props.index;
});
const rowStyles = computed(() => {
    return props.rowStyle?.(props.rowData);
});
const rowClasses = computed(() => {
    let rowStyleClass = [];
    let columnSelectionMode = null;

    if (props.rowClass) {
        let rowClassValue = props.rowClass(props.rowData);

        if (rowClassValue) {
            rowStyleClass.push(rowClassValue);
        }
    }

    if (props.columns) {
        for (let col of props.columns) {
            let _selectionMode = columnProp(col, 'selectionMode');

            if (isNotEmpty(_selectionMode)) {
                columnSelectionMode = _selectionMode;
                break;
            }
        }
    }

    return [cx('row', { rowData: props.rowData, index: rowIndex.value, columnSelectionMode }), rowStyleClass];
});
const rowTabindex = computed(() => {
    if ((props.selection === null || (Array.isArray(props.selection) && props.selection.length === 0)) && (props.selectionMode === 'single' || props.selectionMode === 'multiple')) {
        return rowIndex.value === 0 ? 0 : -1;
    }

    return -1;
});
const isRowEditing = computed(() => {
    if (props.rowData && props.editingRows) {
        if (props.dataKey) return props.editingRowKeys ? props.editingRowKeys[resolveFieldData(props.rowData, props.dataKey)] !== undefined : false;
        else return findIndex(props.rowData, props.editingRows) > -1;
    }

    return false;
});
const isRowGroupExpanded = computed(() => {
    if (props.expandableRowGroups && props.expandedRowGroups) {
        const groupFieldValue = resolveFieldData(props.rowData, props.groupRowsBy);

        return props.expandedRowGroups.indexOf(groupFieldValue) > -1;
    }

    return false;
});
const isSelected = computed(() => {
    if (props.isRowSelected) return props.isRowSelected(props.rowData);

    if (props.rowData && props.selection) {
        if (props.dataKey) {
            return props.selectionKeys ? props.selectionKeys[resolveFieldData(props.rowData, props.dataKey)] !== undefined : false;
        } else {
            if (props.selection instanceof Array) {
                // selectionSet holds the selection keys of the selected rows (see DataTable getSelectionKey).
                if (props.selectionSet?.has(props.compareSelectionBy === 'equals' ? props.rowData : toRaw(props.rowData))) return true;

                // With deepEquals, an equal copy of a selected row has a different key, so it can only be found by
                // comparing against each selected row.
                return (props.compareSelectionBy !== 'equals' || !props.selectionSet) && findIndexInSelection(props.rowData) > -1;
            } else return equals(props.rowData, props.selection);
        }
    }

    return false;
});
const isSelectedWithContextMenu = computed(() => {
    if (props.rowData && props.contextMenuSelection) {
        return equals(props.rowData, props.contextMenuSelection, props.dataKey);
    }

    return false;
});
const shouldRenderRowGroupHeader = computed(() => {
    const currentRowFieldData = resolveFieldData(props.rowData, props.groupRowsBy);
    const groupRowsValue = props.groupRowsValue || props.value;
    const prevRowData = groupRowsValue[rowIndex.value - 1];

    if (prevRowData) {
        const previousRowFieldData = resolveFieldData(prevRowData, props.groupRowsBy);

        return currentRowFieldData !== previousRowFieldData;
    } else {
        return rowIndex.value === 0;
    }
});
const shouldRenderRowGroupFooter = computed(() => {
    if (props.expandableRowGroups && !isRowGroupExpanded.value) {
        return false;
    } else {
        let currentRowFieldData = resolveFieldData(props.rowData, props.groupRowsBy);
        let groupRowsValue = props.groupRowsValue || props.value;
        let nextRowData = groupRowsValue[rowIndex.value + 1];

        if (nextRowData) {
            let nextRowFieldData = resolveFieldData(nextRowData, props.groupRowsBy);

            return currentRowFieldData !== nextRowFieldData;
        } else {
            return true;
        }
    }
});
const columnsLength = computed(() => {
    if (props.columns) {
        let hiddenColLength = 0;

        props.columns.forEach((column) => {
            if (columnProp(column, 'hidden')) hiddenColLength++;
        });

        return props.columns.length - hiddenColLength;
    }

    return 0;
});

function columnProp(col, prop) {
    return getVNodeProp(col, prop);
}

function getColumnPT(key) {
    const columnMetaData = {
        parent: {
            instance: instance,
            props: props,
            state: $state
        }
    };

    return mergeProps(ptm(`column.${key}`, { column: columnMetaData }), ptm(`column.${key}`, columnMetaData), ptmo(columnProp({}, 'pt'), key, columnMetaData));
}

function getBodyRowPTOptions(key) {
    const datatable = $parentInstance?.$parentInstance;

    return ptm(key, {
        context: {
            index: rowIndex.value,
            selectable: datatable?.rowHover || datatable?.selectionMode,
            selected: isSelected.value,
            stripedRows: datatable?.stripedRows || false
        }
    });
}

function shouldRenderBodyCell(column) {
    const isHidden = columnProp(column, 'hidden');

    if (props.rowGroupMode && !isHidden) {
        const field = columnProp(column, 'field');

        if (props.rowGroupMode === 'subheader') {
            return props.groupRowsBy !== field;
        } else if (props.rowGroupMode === 'rowspan') {
            if (isGrouped(column)) {
                let prevRowData = props.value[rowIndex.value - 1];

                if (prevRowData) {
                    const currentRowFieldData = resolveFieldData(props.value[rowIndex.value], field);
                    const previousRowFieldData = resolveFieldData(prevRowData, field);

                    return currentRowFieldData !== previousRowFieldData;
                } else {
                    return true;
                }
            } else {
                return true;
            }
        }
    } else {
        return !isHidden;
    }
}

function calculateRowGroupSize(column) {
    if (isGrouped(column)) {
        let index = rowIndex.value;
        const field = columnProp(column, 'field');
        const currentRowFieldData = resolveFieldData(props.value[index], field);
        let nextRowFieldData = currentRowFieldData;
        let groupRowSpan = 0;

        if ($state.d_rowExpanded) groupRowSpan++;

        while (currentRowFieldData === nextRowFieldData) {
            groupRowSpan++;
            let nextRowData = props.value[++index];

            if (nextRowData) {
                nextRowFieldData = resolveFieldData(nextRowData, field);
            } else {
                break;
            }
        }

        return groupRowSpan === 1 ? null : groupRowSpan;
    } else {
        return null;
    }
}

function isGrouped(column) {
    const field = columnProp(column, 'field');

    if (props.groupRowsBy && field) {
        if (Array.isArray(props.groupRowsBy)) return props.groupRowsBy.indexOf(field) > -1;
        else return props.groupRowsBy === field;
    } else {
        return false;
    }
}

function findIndexInSelection(data) {
    return findIndex(data, props.selection);
}

function findIndex(data, collection) {
    let index = -1;

    if (collection && collection.length) {
        for (let i = 0; i < collection.length; i++) {
            if (equals(data, collection[i])) {
                index = i;
                break;
            }
        }
    }

    return index;
}

function equals(data1, data2) {
    return props.compareSelectionBy === 'equals' ? data1 === data2 : _equals(data1, data2, props.dataKey);
}

function onRowGroupToggle(event) {
    emit('rowgroup-toggle', { originalEvent: event, data: props.rowData });
}

function onRowClick(event) {
    emit('row-click', { originalEvent: event, data: props.rowData, index: rowIndex.value });
}

function onRowDblClick(event) {
    emit('row-dblclick', { originalEvent: event, data: props.rowData, index: rowIndex.value });
}

function onRowRightClick(event) {
    emit('row-rightclick', { originalEvent: event, data: props.rowData, index: rowIndex.value });
}

function onRowTouchEnd(event) {
    emit('row-touchend', event);
}

function onRowKeyDown(event) {
    emit('row-keydown', { originalEvent: event, data: props.rowData, index: rowIndex.value });
}

function onRowMouseDown(event) {
    emit('row-mousedown', event);
}

function onRowDragStart(event) {
    emit('row-dragstart', { originalEvent: event, index: rowIndex.value });
}

function onRowDragOver(event) {
    emit('row-dragover', { originalEvent: event, index: rowIndex.value });
}

function onRowDragLeave(event) {
    emit('row-dragleave', event);
}

function onRowDragEnd(event) {
    emit('row-dragend', event);
}

function onRowDrop(event) {
    emit('row-drop', event);
}

function onRowToggle(event) {
    $state.d_rowExpanded = !$state.d_rowExpanded;

    emit('row-toggle', { ...event, expanded: $state.d_rowExpanded });
}

function onRadioChange(event) {
    emit('radio-change', event);
}

function onCheckboxChange(event) {
    emit('checkbox-change', event);
}

function onCellEditInit(event) {
    emit('cell-edit-init', event);
}

function onCellEditComplete(event) {
    emit('cell-edit-complete', event);
}

function onCellEditCancel(event) {
    emit('cell-edit-cancel', event);
}

function onRowEditInit(event) {
    emit('row-edit-init', event);
}

function onRowEditSave(event) {
    emit('row-edit-save', event);
}

function onRowEditCancel(event) {
    emit('row-edit-cancel', event);
}

function onEditingMetaChange(event) {
    emit('editing-meta-change', event);
}

function getVirtualScrollerProp(option, options) {
    options = options || props.virtualScrollerContentProps;

    return options ? options[option] : null;
}

register({
    rowIndex,
    rowStyles,
    rowClasses,
    rowTabindex,
    isRowEditing,
    isRowGroupExpanded,
    isSelected,
    isSelectedWithContextMenu,
    shouldRenderRowGroupHeader,
    shouldRenderRowGroupFooter,
    columnsLength,
    columnProp,
    getColumnPT,
    getBodyRowPTOptions,
    shouldRenderBodyCell,
    calculateRowGroupSize,
    isGrouped,
    findIndexInSelection,
    findIndex,
    equals,
    onRowGroupToggle,
    onRowClick,
    onRowDblClick,
    onRowRightClick,
    onRowTouchEnd,
    onRowKeyDown,
    onRowMouseDown,
    onRowDragStart,
    onRowDragOver,
    onRowDragLeave,
    onRowDragEnd,
    onRowDrop,
    onRowToggle,
    onRadioChange,
    onCheckboxChange,
    onCellEditInit,
    onCellEditComplete,
    onCellEditCancel,
    onRowEditInit,
    onRowEditSave,
    onRowEditCancel,
    onEditingMetaChange,
    getVirtualScrollerProp
});

watch(
    () => props.expandedRows,
    (newValue) => {
        $state.d_rowExpanded = props.dataKey ? newValue?.[resolveFieldData(props.rowData, props.dataKey)] !== undefined : newValue?.some((d) => equals(props.rowData, d));
    },
    { deep: true, immediate: true }
);
watch(
    () => props.rowData,
    (newValue) => {
        $state.d_rowExpanded = props.dataKey ? props.expandedRows?.[resolveFieldData(newValue, props.dataKey)] !== undefined : props.expandedRows?.some((d) => equals(newValue, d));
    }
);

finishSetup();
</script>
