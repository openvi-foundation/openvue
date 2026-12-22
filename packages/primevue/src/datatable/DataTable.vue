<template>
    <div :class="cx('root')" data-scrollselectors=".p-datatable-wrapper" :data-p="dataP" v-bind="ptmi('root')">
        <slot></slot>
        <transition name="p-overlay-mask">
            <div v-if="loading" :class="cx('mask')" v-bind="ptm('mask')">
                <slot v-if="$slots.loading" name="loading"></slot>
                <template v-else>
                    <component v-if="$slots.loadingicon" :is="$slots.loadingicon" :class="cx('loadingIcon')" />
                    <i v-else-if="loadingIcon" :class="[cx('loadingIcon'), 'pi-spin', loadingIcon]" v-bind="ptm('loadingIcon')" />
                    <SpinnerIcon v-else spin :class="cx('loadingIcon')" v-bind="ptm('loadingIcon')" />
                </template>
            </div>
        </transition>
        <div v-if="$slots.header" :class="cx('header')" v-bind="ptm('header')">
            <slot name="header"></slot>
        </div>
        <DTPaginator
            v-if="paginatorTop"
            :rows="d_rows"
            :first="d_first"
            :totalRecords="totalRecordsLength"
            :pageLinkSize="pageLinkSize"
            :template="paginatorTemplate"
            :rowsPerPageOptions="rowsPerPageOptions"
            :currentPageReportTemplate="currentPageReportTemplate"
            :class="cx('pcPaginator', { position: 'top' })"
            @page="onPage($event)"
            :alwaysShow="alwaysShowPaginator"
            :unstyled="unstyled"
            :data-p-top="true"
            :pt="ptm('pcPaginator')"
        >
            <template v-if="$slots.paginatorcontainer" #container="slotProps">
                <slot
                    name="paginatorcontainer"
                    :first="slotProps.first"
                    :last="slotProps.last"
                    :rows="slotProps.rows"
                    :page="slotProps.page"
                    :pageCount="slotProps.pageCount"
                    :pageLinks="slotProps.pageLinks"
                    :totalRecords="slotProps.totalRecords"
                    :firstPageCallback="slotProps.firstPageCallback"
                    :lastPageCallback="slotProps.lastPageCallback"
                    :prevPageCallback="slotProps.prevPageCallback"
                    :nextPageCallback="slotProps.nextPageCallback"
                    :rowChangeCallback="slotProps.rowChangeCallback"
                    :changePageCallback="slotProps.changePageCallback"
                ></slot>
            </template>
            <template v-if="$slots.paginatorstart" #start>
                <slot name="paginatorstart"></slot>
            </template>
            <template v-if="$slots.paginatorend" #end>
                <slot name="paginatorend"></slot>
            </template>
            <template v-if="$slots.paginatorfirstpagelinkicon" #firstpagelinkicon="slotProps">
                <slot name="paginatorfirstpagelinkicon" :class="slotProps.class"></slot>
            </template>
            <template v-if="$slots.paginatorprevpagelinkicon" #prevpagelinkicon="slotProps">
                <slot name="paginatorprevpagelinkicon" :class="slotProps.class"></slot>
            </template>
            <template v-if="$slots.paginatornextpagelinkicon" #nextpagelinkicon="slotProps">
                <slot name="paginatornextpagelinkicon" :class="slotProps.class"></slot>
            </template>
            <template v-if="$slots.paginatorlastpagelinkicon" #lastpagelinkicon="slotProps">
                <slot name="paginatorlastpagelinkicon" :class="slotProps.class"></slot>
            </template>
            <template v-if="$slots.paginatorjumptopagedropdownicon" #jumptopagedropdownicon="slotProps">
                <slot name="paginatorjumptopagedropdownicon" :class="slotProps.class"></slot>
            </template>
            <template v-if="$slots.paginatorrowsperpagedropdownicon" #rowsperpagedropdownicon="slotProps">
                <slot name="paginatorrowsperpagedropdownicon" :class="slotProps.class"></slot>
            </template>
        </DTPaginator>
        <div :class="cx('tableContainer')" :style="[sx('tableContainer'), { maxHeight: virtualScrollerDisabled ? scrollHeight : '' }]" :data-p="dataP" v-bind="ptm('tableContainer')">
            <DTVirtualScroller
                ref="virtualScroller"
                v-bind="virtualScrollerOptions"
                :items="processedData"
                :columns="columns"
                :style="scrollHeight !== 'flex' ? { height: scrollHeight } : undefined"
                :scrollHeight="scrollHeight !== 'flex' ? undefined : '100%'"
                :disabled="virtualScrollerDisabled"
                :getItemSize="getItemSize"
                loaderDisabled
                inline
                autoSize
                :showSpacer="false"
                :pt="ptm('virtualScroller')"
            >
                <template #content="slotProps">
                    <table ref="table" role="table" :class="[cx('table'), tableClass]" :style="[tableStyle, slotProps.spacerStyle]" v-bind="{ ...tableProps, ...ptm('table') }">
                        <DTTableHeader
                            v-if="showHeaders"
                            :columnGroup="headerColumnGroup"
                            :columns="slotProps.columns"
                            :rowGroupMode="rowGroupMode"
                            :groupRowsBy="groupRowsBy"
                            :groupRowSortField="groupRowSortField"
                            :reorderableColumns="reorderableColumns"
                            :resizableColumns="resizableColumns"
                            :allRowsSelected="allRowsSelected"
                            :empty="empty"
                            :sortMode="sortMode"
                            :sortField="d_sortField"
                            :sortOrder="d_sortOrder"
                            :multiSortMeta="d_multiSortMeta"
                            :filters="d_filters"
                            :filtersStore="filters"
                            :filterDisplay="filterDisplay"
                            :filterButtonProps="headerFilterButtonProps"
                            :filterInputProps="filterInputProps"
                            :first="d_first"
                            @column-click="onColumnHeaderClick($event)"
                            @column-mousedown="onColumnHeaderMouseDown($event)"
                            @filter-change="onFilterChange"
                            @filter-apply="onFilterApply"
                            @column-dragstart="onColumnHeaderDragStart($event)"
                            @column-dragover="onColumnHeaderDragOver($event)"
                            @column-dragleave="onColumnHeaderDragLeave($event)"
                            @column-drop="onColumnHeaderDrop($event)"
                            @column-resizestart="onColumnResizeStart($event)"
                            @checkbox-change="toggleRowsWithCheckbox($event)"
                            :unstyled="unstyled"
                            :pt="pt"
                        />
                        <DTTableBody
                            v-if="frozenValue"
                            ref="frozenBodyRef"
                            :value="frozenValue"
                            :frozenRow="true"
                            :columns="slotProps.columns"
                            :first="d_first"
                            :dataKey="dataKey"
                            :selection="selection"
                            :selectionKeys="d_selectionKeys"
                            :selectionSet="selectionSet"
                            :isRowSelected="selectionEquals ? isSelected : null"
                            :selectionMode="selectionMode"
                            :rowHover="rowHover"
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
                            :editingRowKeys="d_editingRowKeys"
                            :templates="$slots"
                            :editButtonProps="rowEditButtonProps"
                            :isVirtualScrollerDisabled="true"
                            @rowgroup-toggle="toggleRowGroup"
                            @row-click="onRowClick($event)"
                            @row-dblclick="onRowDblClick($event)"
                            @row-rightclick="onRowRightClick($event)"
                            @row-touchend="onRowTouchEnd"
                            @row-keydown="onRowKeyDown"
                            @row-mousedown="onRowMouseDown"
                            @row-dragstart="onRowDragStart($event)"
                            @row-dragover="onRowDragOver($event)"
                            @row-dragleave="onRowDragLeave($event)"
                            @row-dragend="onRowDragEnd($event)"
                            @row-drop="onRowDrop($event)"
                            @row-toggle="toggleRow($event)"
                            @radio-change="toggleRowWithRadio($event)"
                            @checkbox-change="toggleRowWithCheckbox($event)"
                            @cell-edit-init="onCellEditInit($event)"
                            @cell-edit-complete="onCellEditComplete($event)"
                            @cell-edit-cancel="onCellEditCancel($event)"
                            @row-edit-init="onRowEditInit($event)"
                            @row-edit-save="onRowEditSave($event)"
                            @row-edit-cancel="onRowEditCancel($event)"
                            :editingMeta="d_editingMeta"
                            @editing-meta-change="onEditingMetaChange"
                            :unstyled="unstyled"
                            :pt="pt"
                        />
                        <DTTableBody
                            ref="bodyRef"
                            :value="dataToRender(slotProps.rows)"
                            :groupRowsValue="virtualScrollerDisabled ? null : processedData"
                            :class="slotProps.styleClass"
                            :columns="slotProps.columns"
                            :empty="empty"
                            :first="d_first"
                            :dataKey="dataKey"
                            :selection="selection"
                            :selectionKeys="d_selectionKeys"
                            :selectionSet="selectionSet"
                            :isRowSelected="selectionEquals ? isSelected : null"
                            :selectionMode="selectionMode"
                            :rowHover="rowHover"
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
                            :editingRowKeys="d_editingRowKeys"
                            :templates="$slots"
                            :editButtonProps="rowEditButtonProps"
                            :virtualScrollerContentProps="slotProps"
                            :isVirtualScrollerDisabled="virtualScrollerDisabled"
                            @rowgroup-toggle="toggleRowGroup"
                            @row-click="onRowClick($event)"
                            @row-dblclick="onRowDblClick($event)"
                            @row-rightclick="onRowRightClick($event)"
                            @row-touchend="onRowTouchEnd"
                            @row-keydown="onRowKeyDown($event, slotProps)"
                            @row-mousedown="onRowMouseDown"
                            @row-dragstart="onRowDragStart($event)"
                            @row-dragover="onRowDragOver($event)"
                            @row-dragleave="onRowDragLeave($event)"
                            @row-dragend="onRowDragEnd($event)"
                            @row-drop="onRowDrop($event)"
                            @row-toggle="toggleRow($event)"
                            @radio-change="toggleRowWithRadio($event)"
                            @checkbox-change="toggleRowWithCheckbox($event)"
                            @cell-edit-init="onCellEditInit($event)"
                            @cell-edit-complete="onCellEditComplete($event)"
                            @cell-edit-cancel="onCellEditCancel($event)"
                            @row-edit-init="onRowEditInit($event)"
                            @row-edit-save="onRowEditSave($event)"
                            @row-edit-cancel="onRowEditCancel($event)"
                            :editingMeta="d_editingMeta"
                            @editing-meta-change="onEditingMetaChange"
                            :unstyled="unstyled"
                            :pt="pt"
                        />
                        <tbody
                            v-if="hasSpacerStyle(slotProps.spacerStyle)"
                            :class="cx('virtualScrollerSpacer')"
                            :style="{ height: `calc(${slotProps.spacerStyle.height} - ${getRenderedWindowSize(slotProps)}px)` }"
                            v-bind="ptm('virtualScrollerSpacer')"
                        ></tbody>
                        <DTTableFooter :columnGroup="footerColumnGroup" :columns="slotProps.columns" :pt="pt" />
                    </table>
                </template>
            </DTVirtualScroller>
        </div>
        <DTPaginator
            v-if="paginatorBottom"
            :rows="d_rows"
            :first="d_first"
            :totalRecords="totalRecordsLength"
            :pageLinkSize="pageLinkSize"
            :template="paginatorTemplate"
            :rowsPerPageOptions="rowsPerPageOptions"
            :currentPageReportTemplate="currentPageReportTemplate"
            :class="cx('pcPaginator', { position: 'bottom' })"
            @page="onPage($event)"
            :alwaysShow="alwaysShowPaginator"
            :unstyled="unstyled"
            :data-p-bottom="true"
            :pt="ptm('pcPaginator')"
        >
            <template v-if="$slots.paginatorcontainer" #container="slotProps">
                <slot
                    name="paginatorcontainer"
                    :first="slotProps.first"
                    :last="slotProps.last"
                    :rows="slotProps.rows"
                    :page="slotProps.page"
                    :pageCount="slotProps.pageCount"
                    :pageLinks="slotProps.pageLinks"
                    :totalRecords="slotProps.totalRecords"
                    :firstPageCallback="slotProps.firstPageCallback"
                    :lastPageCallback="slotProps.lastPageCallback"
                    :prevPageCallback="slotProps.prevPageCallback"
                    :nextPageCallback="slotProps.nextPageCallback"
                    :rowChangeCallback="slotProps.rowChangeCallback"
                    :changePageCallback="slotProps.changePageCallback"
                ></slot>
            </template>
            <template v-if="$slots.paginatorstart" #start>
                <slot name="paginatorstart"></slot>
            </template>
            <template v-if="$slots.paginatorend" #end>
                <slot name="paginatorend"></slot>
            </template>
            <template v-if="$slots.paginatorfirstpagelinkicon" #firstpagelinkicon="slotProps">
                <slot name="paginatorfirstpagelinkicon" :class="slotProps.class"></slot>
            </template>
            <template v-if="$slots.paginatorprevpagelinkicon" #prevpagelinkicon="slotProps">
                <slot name="paginatorprevpagelinkicon" :class="slotProps.class"></slot>
            </template>
            <template v-if="$slots.paginatornextpagelinkicon" #nextpagelinkicon="slotProps">
                <slot name="paginatornextpagelinkicon" :class="slotProps.class"></slot>
            </template>
            <template v-if="$slots.paginatorlastpagelinkicon" #lastpagelinkicon="slotProps">
                <slot name="paginatorlastpagelinkicon" :class="slotProps.class"></slot>
            </template>
            <template v-if="$slots.paginatorjumptopagedropdownicon" #jumptopagedropdownicon="slotProps">
                <slot name="paginatorjumptopagedropdownicon" :class="slotProps.class"></slot>
            </template>
            <template v-if="$slots.paginatorrowsperpagedropdownicon" #rowsperpagedropdownicon="slotProps">
                <slot name="paginatorrowsperpagedropdownicon" :class="slotProps.class"></slot>
            </template>
        </DTPaginator>
        <div v-if="$slots.footer" :class="cx('footer')" v-bind="ptm('footer')">
            <slot name="footer"></slot>
        </div>
        <div ref="resizeHelper" :class="cx('columnResizeIndicator')" style="display: none" v-bind="ptm('columnResizeIndicator')"></div>
        <span v-if="reorderableColumns" ref="reorderIndicatorUp" :class="cx('rowReorderIndicatorUp')" style="position: absolute; display: none" v-bind="ptm('rowReorderIndicatorUp')">
            <component :is="$slots.rowreorderindicatorupicon || $slots.reorderindicatorupicon || 'ArrowDownIcon'" />
        </span>
        <span v-if="reorderableColumns" ref="reorderIndicatorDown" :class="cx('rowReorderIndicatorDown')" style="position: absolute; display: none" v-bind="ptm('rowReorderIndicatorDown')">
            <component :is="$slots.rowreorderindicatordownicon || $slots.reorderindicatordownicon || 'ArrowUpIcon'" />
        </span>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import {
    addClass,
    addStyle,
    clearSelection,
    exportCSV as _exportCSV,
    find,
    findSingle,
    focus,
    getAttribute,
    getHiddenElementOuterHeight,
    getHiddenElementOuterWidth,
    getIndex,
    getOffset,
    getOuterHeight,
    getOuterWidth,
    isClickable,
    isRTL,
    removeClass,
    setAttribute
} from '@openuxkit/utils/dom';
import { equals as _equals, findIndexInList, isEmpty, isNotEmpty, localeComparator, reorderArray, resolveFieldData, sort } from '@openuxkit/utils/object';
import { FilterMatchMode, FilterOperator, FilterService } from '@openvue/core/api';
import { useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { HelperSet, getVNodeProp } from '@openvue/core/utils';
import ArrowDownIcon from '@openvue/icons/arrowdown';
import ArrowUpIcon from '@openvue/icons/arrowup';
import SpinnerIcon from '@openvue/icons/spinner';
import DataTableStyle from 'openvue/datatable/style';
import Paginator from 'openvue/paginator';
import VirtualScroller from 'openvue/virtualscroller';
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, provide, reactive, toRaw, toRefs, watch } from 'vue';
import { dataTableProps, dataTableEmits } from './BaseDataTable.js';
import TableBody from './TableBody.vue';
import TableFooter from './TableFooter.vue';
import TableHeader from './TableHeader.vue';

defineOptions({
    name: 'DataTable',
    inheritAttrs: false,
    components: { DTPaginator: Paginator, DTTableHeader: TableHeader, DTTableBody: TableBody, DTTableFooter: TableFooter, DTVirtualScroller: VirtualScroller, ArrowDownIcon, ArrowUpIcon, SpinnerIcon }
});

const props = defineProps(dataTableProps);
const $state = reactive({});
const emit = defineEmits(dataTableEmits);
const { cx, ptm, ptmi, sx, isUnstyled, $attrSelector, instance, $slots, getPrimeVue, register, finishSetup } = useComponent({ name: 'DataTable', props, state: $state, style: DataTableStyle, provides: ['$pcDataTable'] });
Object.assign($state, {
    d_first: props.first,
    d_rows: props.rows,
    d_sortField: props.sortField,
    d_sortOrder: props.sortOrder,
    d_nullSortOrder: props.nullSortOrder,
    d_multiSortMeta: props.multiSortMeta ? [...props.multiSortMeta] : [],
    d_groupRowsSortMeta: null,
    d_selectionKeys: null,
    d_columnOrder: null,
    d_editingRowKeys: null,
    d_editingMeta: {},
    d_filters: cloneFilters(props.filters),
    d_columns: new HelperSet({ type: 'Column' }),
    d_columnGroups: new HelperSet({ type: 'ColumnGroup' }),
    d_rowGroupHeaderHeight: (props.virtualScrollerOptions && props.virtualScrollerOptions.itemSize) || 0,
    d_rowGroupFooterHeight: (props.virtualScrollerOptions && props.virtualScrollerOptions.itemSize) || 0
});
const {
    d_first,
    d_rows,
    d_sortField,
    d_sortOrder,
    d_nullSortOrder,
    d_multiSortMeta,
    d_groupRowsSortMeta,
    d_selectionKeys,
    d_columnOrder,
    d_editingRowKeys,
    d_editingMeta,
    d_filters,
    d_columns,
    d_columnGroups,
    d_rowGroupHeaderHeight,
    d_rowGroupFooterHeight
} = toRefs($state);
const $refs = useTemplateRefs(['virtualScroller', 'table', 'frozenBodyRef', 'bodyRef', 'resizeHelper', 'reorderIndicatorUp', 'reorderIndicatorDown']);
const $el = useRootElement();
const $fields = {
    rowTouched: undefined,
    anchorRowIndex: undefined,
    rangeRowIndex: undefined,
    documentColumnResizeListener: undefined,
    documentColumnResizeEndListener: undefined,
    lastResizeHelperX: undefined,
    resizeColumnElement: undefined,
    columnResizing: undefined,
    colReorderIconWidth: undefined,
    colReorderIconHeight: undefined,
    draggedColumn: undefined,
    draggedColumnElement: undefined,
    draggedRowIndex: undefined,
    droppedRowIndex: undefined,
    rowDragging: undefined,
    columnWidthsState: undefined,
    columnWidthsByKeyState: undefined,
    columnWidthsByKey: undefined,
    columnWidthsKeys: undefined,
    tableWidthState: undefined,
    columnWidthsRestored: undefined,
    resizeColumn: undefined,
    dropPosition: undefined,
    _lastSavedState: undefined,
    styleElement: undefined
};

const columns = computed(() => {
    const cols = $state.d_columns.get(instance);

    if (cols && props.reorderableColumns && $state.d_columnOrder) {
        let orderedColumns = [];

        for (let columnKey of $state.d_columnOrder) {
            let column = findColumnByKey(cols, columnKey);

            if (column && !columnProp(column, 'hidden')) {
                orderedColumns.push(column);
            }
        }

        return [...orderedColumns, ...cols.filter((item) => orderedColumns.indexOf(item) < 0)];
    }

    return cols;
});
const columnGroups = computed(() => {
    return $state.d_columnGroups.get(instance);
});
const headerColumnGroup = computed(() => {
    return columnGroups.value?.find((group) => columnProp(group, 'type') === 'header');
});
const footerColumnGroup = computed(() => {
    return columnGroups.value?.find((group) => columnProp(group, 'type') === 'footer');
});
const hasFilters = computed(() => {
    return props.filters && Object.keys(props.filters).length > 0 && props.filters.constructor === Object;
});
const processedData = computed(() => {
    let data = props.value || [];

    if (!props.lazy && !props.virtualScrollerOptions?.lazy) {
        if (data && data.length) {
            if (hasFilters.value) {
                data = filter(data);
            }

            if (sorted.value) {
                if (props.sortMode === 'single') data = sortSingle(data);
                else if (props.sortMode === 'multiple') data = sortMultiple(data);
            }
        }
    }

    return data;
});
const totalRecordsLength = computed(() => {
    if (props.lazy) {
        return props.totalRecords;
    } else {
        const data = processedData.value;

        return data ? data.length : 0;
    }
});
const empty = computed(() => {
    const data = processedData.value;

    return !data || data.length === 0;
});
const getItemSize = computed(() => {
    const itemSize = (props.virtualScrollerOptions && props.virtualScrollerOptions.itemSize) || 0;
    const customItemSize = props.virtualScrollerOptions && props.virtualScrollerOptions.getItemSize;
    const groupRowsBy = props.groupRowsBy;
    const subheader = props.rowGroupMode === 'subheader' && !!groupRowsBy;

    if (!subheader) {
        return customItemSize || null;
    }

    const items = processedData.value;
    const expandable = props.expandableRowGroups;
    const expandedGroups = props.expandedRowGroups;
    const headerHeight = $state.d_rowGroupHeaderHeight;
    const footerHeight = $state.d_rowGroupFooterHeight;
    const hasGroupHeader = !!$slots.groupheader;
    const hasGroupFooter = !!$slots.groupfooter;

    return (index) => {
        if (!items || index < 0 || index >= items.length) {
            return itemSize;
        }

        const groupValue = resolveFieldData(items[index], groupRowsBy);
        const isFirstOfGroup = index === 0 || resolveFieldData(items[index - 1], groupRowsBy) !== groupValue;
        const isLastOfGroup = index === items.length - 1 || resolveFieldData(items[index + 1], groupRowsBy) !== groupValue;
        const isExpanded = !expandable || (expandedGroups && expandedGroups.indexOf(groupValue) > -1);
        const rowHeight = isExpanded ? (typeof customItemSize === 'function' ? customItemSize(index) : itemSize) : 0;
        const groupHeaderHeight = isFirstOfGroup && hasGroupHeader ? headerHeight || itemSize : 0;
        const groupFooterHeight = isLastOfGroup && hasGroupFooter && isExpanded ? footerHeight || itemSize : 0;

        return groupHeaderHeight + rowHeight + groupFooterHeight;
    };
});
const paginatorTop = computed(() => {
    return props.paginator && (props.paginatorPosition !== 'bottom' || props.paginatorPosition === 'both');
});
const paginatorBottom = computed(() => {
    return props.paginator && (props.paginatorPosition !== 'top' || props.paginatorPosition === 'both');
});
const sorted = computed(() => {
    return $state.d_sortField || ($state.d_multiSortMeta && $state.d_multiSortMeta.length > 0);
});
const allRowsSelected = computed(() => {
    if (props.selectAll !== null) {
        return props.selectAll;
    } else {
        const val = props.frozenValue ? [...props.frozenValue, ...processedData.value] : processedData.value;

        // One lookup per row (d_selectionKeys with dataKey, selectionSet without), the same check as the row checkboxes,
        // instead of comparing every row against every selected row.
        return isNotEmpty(val) && props.selection && Array.isArray(props.selection) && val.every((rowData) => isSelected(rowData));
    }
});
const selectionSet = computed(() => {
    return !usesCustomEquality.value && !props.dataKey && Array.isArray(props.selection) ? new Set(props.selection.map((rowData) => getSelectionKey(rowData))) : null;
});
const mayMatchEqualCopy = computed(() => {
    return usesCustomEquality.value || props.compareSelectionBy !== 'equals';
});
const usesCustomEquality = computed(() => {
    return !!props.selectionEquals;
});
const groupRowSortField = computed(() => {
    return props.sortMode === 'single' ? props.sortField : $state.d_groupRowsSortMeta ? $state.d_groupRowsSortMeta.field : null;
});
const headerFilterButtonProps = computed(() => {
    return {
        filter: { severity: 'secondary', text: true, rounded: true },
        ...props.filterButtonProps,
        inline: {
            clear: { severity: 'secondary', text: true, rounded: true },
            ...props.filterButtonProps.inline
        },
        popover: {
            addRule: { severity: 'info', text: true, size: 'small' },
            removeRule: { severity: 'danger', text: true, size: 'small' },
            apply: { size: 'small' },
            clear: { outlined: true, size: 'small' },
            ...props.filterButtonProps.popover
        }
    };
});
const rowEditButtonProps = computed(() => {
    return {
        ...{
            init: { severity: 'secondary', text: true, rounded: true },
            save: { severity: 'secondary', text: true, rounded: true },
            cancel: { severity: 'secondary', text: true, rounded: true }
        },
        ...props.editButtonProps
    };
});
const virtualScrollerDisabled = computed(() => {
    return isEmpty(props.virtualScrollerOptions) || !props.scrollable;
});
const dataP = computed(() => {
    return cn({
        scrollable: props.scrollable,
        'flex-scrollable': props.scrollable && props.scrollHeight === 'flex',
        [props.size]: props.size,
        loading: props.loading,
        empty: empty.value
    });
});

function columnProp(col, prop) {
    return getVNodeProp(col, prop);
}

function onPage(event) {
    clearEditingMetaData();

    $state.d_first = event.first;
    $state.d_rows = event.rows;

    let pageEvent = createLazyLoadEvent(event);

    pageEvent.pageCount = event.pageCount;
    pageEvent.page = event.page;

    emit('update:first', $state.d_first);
    emit('update:rows', $state.d_rows);
    emit('page', pageEvent);
    nextTick(() => {
        emit('value-change', processedData.value);
    });
}

function onColumnHeaderClick(e) {
    const event = e.originalEvent;
    const column = e.column;

    if (columnProp(column, 'sortable')) {
        const targetNode = event.target;
        const columnField = columnProp(column, 'sortField') || columnProp(column, 'field');

        if (
            getAttribute(targetNode, 'data-p-sortable-column') === true ||
            getAttribute(targetNode, 'data-pc-section') === 'columntitle' ||
            getAttribute(targetNode, 'data-pc-section') === 'columnheadercontent' ||
            getAttribute(targetNode, 'data-pc-section') === 'sorticon' ||
            getAttribute(targetNode.parentElement, 'data-pc-section') === 'sorticon' ||
            getAttribute(targetNode.parentElement.parentElement, 'data-pc-section') === 'sorticon' ||
            (targetNode.closest('[data-p-sortable-column="true"]') && !targetNode.closest('[data-pc-section="columnfilterbutton"]') && !isClickable(event.target))
        ) {
            clearSelection();

            if (props.sortMode === 'single') {
                if ($state.d_sortField === columnField) {
                    if (props.removableSort && $state.d_sortOrder * -1 === props.defaultSortOrder) {
                        $state.d_sortOrder = null;
                        $state.d_sortField = null;
                    } else {
                        $state.d_sortOrder = $state.d_sortOrder * -1;
                    }
                } else {
                    $state.d_sortOrder = props.defaultSortOrder;
                    $state.d_sortField = columnField;
                }

                emit('update:sortField', $state.d_sortField);
                emit('update:sortOrder', $state.d_sortOrder);
                resetPage();
            } else if (props.sortMode === 'multiple') {
                let metaKey = event.metaKey || event.ctrlKey;

                if (!metaKey) {
                    $state.d_multiSortMeta = $state.d_multiSortMeta.filter((meta) => meta.field === columnField);
                }

                addMultiSortField(columnField);
                emit('update:multiSortMeta', $state.d_multiSortMeta);
            }

            emit('sort', createLazyLoadEvent(event));
            nextTick(() => {
                emit('value-change', processedData.value);
            });
        }
    }
}

function sortSingle(value) {
    clearEditingMetaData();

    if (props.groupRowsBy && props.groupRowsBy === props.sortField) {
        $state.d_multiSortMeta = [
            { field: props.sortField, order: props.sortOrder || props.defaultSortOrder },
            { field: $state.d_sortField, order: $state.d_sortOrder }
        ];

        return sortMultiple(value);
    }

    let data = [...value];
    let resolvedFieldData = new Map();

    for (let item of data) {
        resolvedFieldData.set(item, resolveFieldData(item, $state.d_sortField));
    }

    const comparer = localeComparator();

    data.sort((data1, data2) => {
        let value1 = resolvedFieldData.get(data1);
        let value2 = resolvedFieldData.get(data2);

        return sort(value1, value2, $state.d_sortOrder, comparer, $state.d_nullSortOrder);
    });

    return data;
}

function sortMultiple(value) {
    clearEditingMetaData();

    if (props.groupRowsBy && ($state.d_groupRowsSortMeta || ($state.d_multiSortMeta.length && props.groupRowsBy === $state.d_multiSortMeta[0].field))) {
        const firstSortMeta = $state.d_multiSortMeta[0];

        !$state.d_groupRowsSortMeta && ($state.d_groupRowsSortMeta = firstSortMeta);

        if (firstSortMeta.field !== $state.d_groupRowsSortMeta.field) {
            $state.d_multiSortMeta = [$state.d_groupRowsSortMeta, ...$state.d_multiSortMeta];
        }
    }

    let data = [...value];

    data.sort((data1, data2) => {
        return multisortField(data1, data2, 0);
    });

    return data;
}

function multisortField(data1, data2, index) {
    const value1 = resolveFieldData(data1, $state.d_multiSortMeta[index].field);
    const value2 = resolveFieldData(data2, $state.d_multiSortMeta[index].field);
    const comparer = localeComparator();

    if (value1 === value2) {
        return $state.d_multiSortMeta.length - 1 > index ? multisortField(data1, data2, index + 1) : 0;
    }

    return sort(value1, value2, $state.d_multiSortMeta[index].order, comparer, $state.d_nullSortOrder);
}

function addMultiSortField(field) {
    let index = $state.d_multiSortMeta.findIndex((meta) => meta.field === field);

    if (index >= 0) {
        if (props.removableSort && $state.d_multiSortMeta[index].order * -1 === props.defaultSortOrder) $state.d_multiSortMeta.splice(index, 1);
        else $state.d_multiSortMeta[index] = { field: field, order: $state.d_multiSortMeta[index].order * -1 };
    } else {
        $state.d_multiSortMeta.push({ field: field, order: props.defaultSortOrder });
    }

    $state.d_multiSortMeta = [...$state.d_multiSortMeta];
}

function getActiveFilters(filters) {
    const removeEmptyFilters = ([key, value]) => {
        if (value.constraints) {
            const filteredConstraints = value.constraints.filter((constraint) => constraint.value !== null);

            if (filteredConstraints.length > 0) {
                return [key, { ...value, constraints: filteredConstraints }];
            }
        } else if (value.value !== null) {
            return [key, value];
        }

        return undefined;
    };

    const filterValidEntries = (entry) => entry !== undefined;
    const entries = Object.entries(filters).map(removeEmptyFilters).filter(filterValidEntries);

    return Object.fromEntries(entries);
}

function filter(data) {
    if (!data) {
        return;
    }

    clearEditingMetaData();

    let activeFilters = getActiveFilters(props.filters);
    let globalFilterFieldsArray;

    if (activeFilters['global']) {
        globalFilterFieldsArray = props.globalFilterFields || columns.value.map((col) => columnProp(col, 'filterField') || columnProp(col, 'field'));
    }

    let filteredValue = [];

    for (let i = 0; i < data.length; i++) {
        let localMatch = true;
        let globalMatch = false;
        let localFiltered = false;

        for (let prop in activeFilters) {
            if (Object.prototype.hasOwnProperty.call(activeFilters, prop) && prop !== 'global') {
                localFiltered = true;
                let filterField = prop;
                let filterMeta = activeFilters[filterField];

                if (filterMeta.operator) {
                    for (let filterConstraint of filterMeta.constraints) {
                        localMatch = executeLocalFilter(filterField, data[i], filterConstraint);

                        if ((filterMeta.operator === FilterOperator.OR && localMatch) || (filterMeta.operator === FilterOperator.AND && !localMatch)) {
                            break;
                        }
                    }
                } else {
                    localMatch = executeLocalFilter(filterField, data[i], filterMeta);
                }

                if (!localMatch) {
                    break;
                }
            }
        }

        if (localMatch && activeFilters['global'] && !globalMatch && globalFilterFieldsArray) {
            for (let j = 0; j < globalFilterFieldsArray.length; j++) {
                let globalFilterField = globalFilterFieldsArray[j];

                globalMatch = FilterService.filters[activeFilters['global'].matchMode || FilterMatchMode.CONTAINS](resolveFieldData(data[i], globalFilterField), activeFilters['global'].value, props.filterLocale);

                if (globalMatch) {
                    break;
                }
            }
        }

        let matches;

        if (activeFilters['global']) {
            matches = localFiltered ? localFiltered && localMatch && globalMatch : globalMatch;
        } else {
            matches = localFiltered && localMatch;
        }

        if (matches) {
            filteredValue.push(data[i]);
        }
    }

    if (filteredValue.length === props.value.length || Object.keys(activeFilters).length == 0) {
        filteredValue = data;
    }

    let filterEvent = createLazyLoadEvent();

    filterEvent.filteredValue = filteredValue;
    emit('filter', filterEvent);
    emit('value-change', filteredValue);

    return filteredValue;
}

function executeLocalFilter(field, rowData, filterMeta) {
    let filterValue = filterMeta.value;
    let filterMatchMode = filterMeta.matchMode || FilterMatchMode.STARTS_WITH;
    let dataFieldValue = resolveFieldData(rowData, field);
    let filterConstraint = FilterService.filters[filterMatchMode];

    return filterConstraint(dataFieldValue, filterValue, props.filterLocale);
}

function onRowClick(e) {
    const event = e.originalEvent;
    const body = $refs.bodyRef && $refs.bodyRef.$el;
    const focusedItem = findSingle(body, 'tr[data-p-selectable-row="true"][tabindex="0"]');

    if (isClickable(event.target)) {
        return;
    }

    emit('row-click', e);

    if (props.selectionMode) {
        const rowData = e.data;
        const rowIndex = $state.d_first + e.index;

        if (isMultipleSelectionMode() && event.shiftKey && $fields.anchorRowIndex != null) {
            clearSelection();
            $fields.rangeRowIndex = rowIndex;
            selectRange(event);
        } else {
            const selected = isSelected(rowData);
            const metaSelection = $fields.rowTouched ? false : props.metaKeySelection;

            $fields.anchorRowIndex = rowIndex;
            $fields.rangeRowIndex = rowIndex;

            if (metaSelection) {
                let metaKey = event.metaKey || event.ctrlKey;

                if (selected && metaKey) {
                    if (isSingleSelectionMode()) {
                        emit('update:selection', null);
                    } else {
                        const selectionIndex = findIndexInSelection(rowData);
                        const _selection = props.selection.filter((val, i) => i != selectionIndex);

                        emit('update:selection', _selection);
                    }

                    emit('row-unselect', { originalEvent: event, data: rowData, index: rowIndex, type: 'row' });
                } else {
                    if (isSingleSelectionMode()) {
                        emit('update:selection', rowData);
                    } else if (isMultipleSelectionMode()) {
                        let _selection = metaKey ? props.selection || [] : [];

                        _selection = [..._selection, rowData];
                        emit('update:selection', _selection);
                    }

                    emit('row-select', { originalEvent: event, data: rowData, index: rowIndex, type: 'row' });
                }
            } else {
                if (props.selectionMode === 'single') {
                    if (selected) {
                        emit('update:selection', null);
                        emit('row-unselect', { originalEvent: event, data: rowData, index: rowIndex, type: 'row' });
                    } else {
                        emit('update:selection', rowData);
                        emit('row-select', { originalEvent: event, data: rowData, index: rowIndex, type: 'row' });
                    }
                } else if (props.selectionMode === 'multiple') {
                    if (selected) {
                        const selectionIndex = findIndexInSelection(rowData);
                        const _selection = props.selection.filter((val, i) => i != selectionIndex);

                        emit('update:selection', _selection);
                        emit('row-unselect', { originalEvent: event, data: rowData, index: rowIndex, type: 'row' });
                    } else {
                        const _selection = props.selection ? [...props.selection, rowData] : [rowData];

                        emit('update:selection', _selection);
                        emit('row-select', { originalEvent: event, data: rowData, index: rowIndex, type: 'row' });
                    }
                }
            }
        }
    }

    $fields.rowTouched = false;

    if (focusedItem) {
        if (event.target?.getAttribute('data-pc-section') === 'rowtoggleicon') return;

        const targetRow = event.currentTarget?.closest('tr[data-p-selectable-row="true"]');

        focusedItem.tabIndex = '-1';
        if (targetRow) targetRow.tabIndex = '0';
    }
}

function onRowDblClick(e) {
    const event = e.originalEvent;

    if (isClickable(event.target)) {
        return;
    }

    emit('row-dblclick', e);
}

function onRowRightClick(event) {
    if (props.contextMenu) {
        clearSelection();
        event.originalEvent.target.focus();
    }

    emit('update:contextMenuSelection', event.data);
    emit('row-contextmenu', event);
}

function onRowTouchEnd() {
    $fields.rowTouched = true;
}

function onRowKeyDown(e, slotProps) {
    const event = e.originalEvent;
    const rowData = e.data;
    const rowIndex = e.index;
    const metaKey = event.metaKey || event.ctrlKey;

    if (props.selectionMode) {
        const row = event.target;

        switch (event.code) {
            case 'ArrowDown':
                onArrowDownKey(event, row, rowIndex, slotProps);
                break;

            case 'ArrowUp':
                onArrowUpKey(event, row, rowIndex, slotProps);
                break;

            case 'Home':
                onHomeKey(event, row, rowIndex, slotProps);
                break;

            case 'End':
                onEndKey(event, row, rowIndex, slotProps);
                break;

            case 'Enter':
            case 'NumpadEnter':
                onEnterKey(event, rowData, rowIndex);
                break;

            case 'Space':
                onSpaceKey(event, rowData, rowIndex, slotProps);
                break;

            case 'Tab':
                onTabKey(event, rowIndex);
                break;

            default:
                if (event.code === 'KeyA' && metaKey && isMultipleSelectionMode()) {
                    const data = dataToRender(slotProps.rows);

                    emit('update:selection', data);
                }

                const isCopyShortcut = event.code === 'KeyC' && metaKey;

                if (!isCopyShortcut) event.preventDefault();

                break;
        }
    }
}

function onArrowDownKey(event, row, rowIndex, slotProps) {
    const nextRow = findNextSelectableRow(row);

    nextRow && focusRowChange(row, nextRow);

    if (event.shiftKey) {
        const data = dataToRender(slotProps.rows);
        const nextRowIndex = rowIndex + 1 >= data.length ? data.length - 1 : rowIndex + 1;

        onRowClick({ originalEvent: event, data: data[nextRowIndex], index: nextRowIndex });
    }

    event.preventDefault();
}

function onArrowUpKey(event, row, rowIndex, slotProps) {
    const prevRow = findPrevSelectableRow(row);

    prevRow && focusRowChange(row, prevRow);

    if (event.shiftKey) {
        const data = dataToRender(slotProps.rows);
        const prevRowIndex = rowIndex - 1 <= 0 ? 0 : rowIndex - 1;

        onRowClick({ originalEvent: event, data: data[prevRowIndex], index: prevRowIndex });
    }

    event.preventDefault();
}

function onHomeKey(event, row, rowIndex, slotProps) {
    const firstRow = findFirstSelectableRow();

    firstRow && focusRowChange(row, firstRow);

    if (event.ctrlKey && event.shiftKey) {
        const data = dataToRender(slotProps.rows);

        emit('update:selection', data.slice(0, rowIndex + 1));
    }

    event.preventDefault();
}

function onEndKey(event, row, rowIndex, slotProps) {
    const lastRow = findLastSelectableRow();

    lastRow && focusRowChange(row, lastRow);

    if (event.ctrlKey && event.shiftKey) {
        const data = dataToRender(slotProps.rows);

        emit('update:selection', data.slice(rowIndex, data.length));
    }

    event.preventDefault();
}

function onEnterKey(event, rowData, rowIndex) {
    onRowClick({ originalEvent: event, data: rowData, index: rowIndex });
    event.preventDefault();
}

function onSpaceKey(event, rowData, rowIndex, slotProps) {
    onEnterKey(event, rowData, rowIndex);

    if (event.shiftKey && props.selection !== null) {
        const data = dataToRender(slotProps.rows);
        let index;
        const indexOfRow = (selected) => (props.selectionEquals ? data.findIndex((row) => props.selectionEquals(selected, row)) : findIndexInList(selected, data));

        if (props.selection.length > 0) {
            let firstSelectedRowIndex, lastSelectedRowIndex;

            firstSelectedRowIndex = indexOfRow(props.selection[0]);
            lastSelectedRowIndex = indexOfRow(props.selection[props.selection.length - 1]);

            index = rowIndex <= firstSelectedRowIndex ? lastSelectedRowIndex : firstSelectedRowIndex;
        } else {
            index = indexOfRow(props.selection);
        }

        const _selection = index !== rowIndex ? data.slice(Math.min(index, rowIndex), Math.max(index, rowIndex) + 1) : rowData;

        emit('update:selection', _selection);
    }
}

function onTabKey(event, rowIndex) {
    const body = $refs.bodyRef && $refs.bodyRef.$el;
    const rows = find(body, 'tr[data-p-selectable-row="true"]');

    if (event.code === 'Tab' && rows && rows.length > 0) {
        const firstSelectedRow = findSingle(body, 'tr[data-p-selected="true"]');
        const focusedItem = findSingle(body, 'tr[data-p-selectable-row="true"][tabindex="0"]');

        if (firstSelectedRow) {
            firstSelectedRow.tabIndex = '0';
            focusedItem && focusedItem !== firstSelectedRow && (focusedItem.tabIndex = '-1');
        } else {
            rows[0].tabIndex = '0';
            focusedItem !== rows[0] && rows[rowIndex] && (rows[rowIndex].tabIndex = '-1');
        }
    }
}

function findNextSelectableRow(row) {
    let nextRow = row.nextElementSibling;

    if (nextRow) {
        if (getAttribute(nextRow, 'data-p-selectable-row') === true) return nextRow;
        else return findNextSelectableRow(nextRow);
    } else {
        return null;
    }
}

function findPrevSelectableRow(row) {
    let prevRow = row.previousElementSibling;

    if (prevRow) {
        if (getAttribute(prevRow, 'data-p-selectable-row') === true) return prevRow;
        else return findPrevSelectableRow(prevRow);
    } else {
        return null;
    }
}

function findFirstSelectableRow() {
    const firstRow = findSingle($refs.table, 'tr[data-p-selectable-row="true"]');

    return firstRow;
}

function findLastSelectableRow() {
    const rows = find($refs.table, 'tr[data-p-selectable-row="true"]');

    return rows ? rows[rows.length - 1] : null;
}

function focusRowChange(firstFocusableRow, currentFocusedRow) {
    firstFocusableRow.tabIndex = '-1';
    currentFocusedRow.tabIndex = '0';
    focus(currentFocusedRow);
}

function toggleRowWithRadio(event) {
    const rowData = event.data;

    if (isSelected(rowData)) {
        emit('update:selection', null);
        emit('row-unselect', { originalEvent: event.originalEvent, data: rowData, index: event.index, type: 'radiobutton' });
    } else {
        emit('update:selection', rowData);
        emit('row-select', { originalEvent: event.originalEvent, data: rowData, index: event.index, type: 'radiobutton' });
    }
}

function toggleRowWithCheckbox(event) {
    const rowData = event.data;

    if (isSelected(rowData)) {
        const selectionIndex = findIndexInSelection(rowData);
        const _selection = props.selection.filter((val, i) => i != selectionIndex);

        emit('update:selection', _selection);
        emit('row-unselect', { originalEvent: event.originalEvent, data: rowData, index: event.index, type: 'checkbox' });
    } else {
        let _selection = props.selection ? [...props.selection] : [];

        _selection = [..._selection, rowData];
        emit('update:selection', _selection);
        emit('row-select', { originalEvent: event.originalEvent, data: rowData, index: event.index, type: 'checkbox' });
    }
}

function toggleRowsWithCheckbox(event) {
    if (props.selectAll !== null) {
        emit('select-all-change', event);
    } else {
        const { originalEvent, checked } = event;
        let _selection = [];

        if (checked) {
            _selection = props.frozenValue ? [...props.frozenValue, ...processedData.value] : processedData.value;
            emit('row-select-all', { originalEvent, data: _selection });
        } else {
            emit('row-unselect-all', { originalEvent });
        }

        emit('update:selection', _selection);
    }
}

function isSingleSelectionMode() {
    return props.selectionMode === 'single';
}

function isMultipleSelectionMode() {
    return props.selectionMode === 'multiple';
}

function isSelected(rowData) {
    if (rowData && props.selection) {
        if (usesCustomEquality.value) return Array.isArray(props.selection) ? findIndexInSelection(rowData) > -1 : props.selectionEquals(props.selection, rowData);

        if (props.dataKey) {
            return $state.d_selectionKeys ? $state.d_selectionKeys[resolveFieldData(rowData, props.dataKey)] !== undefined : false;
        } else {
            if (props.selection instanceof Array) return selectionSet.value.has(getSelectionKey(rowData)) || (mayMatchEqualCopy.value && findIndexInSelection(rowData) > -1);
            else return equals(rowData, props.selection);
        }
    }

    return false;
}

function getSelectionKey(rowData) {
    return props.compareSelectionBy === 'equals' ? rowData : toRaw(rowData);
}

function findIndexInSelection(rowData) {
    if (usesCustomEquality.value) return props.selection.findIndex((selected) => props.selectionEquals(selected, rowData));

    return findIndex(rowData, props.selection);
}

function findIndex(rowData, collection) {
    let index = -1;

    if (collection && collection.length) {
        for (let i = 0; i < collection.length; i++) {
            if (equals(rowData, collection[i])) {
                index = i;
                break;
            }
        }
    }

    return index;
}

function updateSelectionKeys(selection) {
    $state.d_selectionKeys = {};

    if (Array.isArray(selection)) {
        for (let data of selection) {
            $state.d_selectionKeys[String(resolveFieldData(data, props.dataKey))] = 1;
        }
    } else {
        $state.d_selectionKeys[String(resolveFieldData(selection, props.dataKey))] = 1;
    }
}

function updateEditingRowKeys(editingRows) {
    if (editingRows && editingRows.length) {
        $state.d_editingRowKeys = {};

        for (let data of editingRows) {
            $state.d_editingRowKeys[String(resolveFieldData(data, props.dataKey))] = 1;
        }
    } else {
        $state.d_editingRowKeys = null;
    }
}

function equals(data1, data2) {
    return props.compareSelectionBy === 'equals' ? data1 === data2 : _equals(data1, data2, props.dataKey);
}

function selectRange(event) {
    let rangeStart, rangeEnd;

    if ($fields.rangeRowIndex > $fields.anchorRowIndex) {
        rangeStart = $fields.anchorRowIndex;
        rangeEnd = $fields.rangeRowIndex;
    } else if ($fields.rangeRowIndex < $fields.anchorRowIndex) {
        rangeStart = $fields.rangeRowIndex;
        rangeEnd = $fields.anchorRowIndex;
    } else {
        rangeStart = $fields.rangeRowIndex;
        rangeEnd = $fields.rangeRowIndex;
    }

    if (props.lazy && props.paginator) {
        rangeStart -= $state.d_first;
        rangeEnd -= $state.d_first;
    }

    const value = processedData.value;
    let _selection = [];

    for (let i = rangeStart; i <= rangeEnd; i++) {
        let rangeRowData = value[i];

        _selection.push(rangeRowData);
        emit('row-select', { originalEvent: event, data: rangeRowData, type: 'row' });
    }

    emit('update:selection', _selection);
}

function generateCSV(options, data) {
    let csv = '\ufeff';

    if (!data) {
        data = processedData.value;

        if (options && options.selectionOnly) data = props.selection || [];
        else if (props.frozenValue) data = data ? [...props.frozenValue, ...data] : props.frozenValue;
    }

    //headers
    let headerInitiated = false;

    for (let i = 0; i < columns.value.length; i++) {
        let column = columns.value[i];

        if (columnProp(column, 'exportable') !== false && columnProp(column, 'field')) {
            if (headerInitiated) csv += props.csvSeparator;
            else headerInitiated = true;

            csv += '"' + (columnProp(column, 'exportHeader') || columnProp(column, 'header') || columnProp(column, 'field')) + '"';
        }
    }

    //body
    if (data) {
        data.forEach((record) => {
            csv += '\n';
            let rowInitiated = false;

            for (let i = 0; i < columns.value.length; i++) {
                let column = columns.value[i];

                if (columnProp(column, 'exportable') !== false && columnProp(column, 'field')) {
                    if (rowInitiated) csv += props.csvSeparator;
                    else rowInitiated = true;

                    let cellData = resolveFieldData(record, columnProp(column, 'field'));

                    if (cellData != null) {
                        if (props.exportFunction) {
                            cellData = props.exportFunction({
                                data: cellData,
                                field: columnProp(column, 'field')
                            });
                        } else cellData = String(cellData).replace(/"/g, '""');
                    } else cellData = '';

                    csv += '"' + cellData + '"';
                }
            }
        });
    }

    //footers
    let footerInitiated = false;

    for (let i = 0; i < columns.value.length; i++) {
        let column = columns.value[i];

        if (i === 0) csv += '\n';

        if (columnProp(column, 'exportable') !== false && columnProp(column, 'exportFooter')) {
            if (footerInitiated) csv += props.csvSeparator;
            else footerInitiated = true;

            csv += '"' + (columnProp(column, 'exportFooter') || columnProp(column, 'footer') || columnProp(column, 'field')) + '"';
        }
    }

    return csv;
}

function exportCSV(options, data) {
    const csv = generateCSV(options, data);
    _exportCSV(csv, props.exportFilename);
}

function resetPage() {
    $state.d_first = 0;
    emit('update:first', $state.d_first);
}

function onColumnResizeStart(event) {
    let containerLeft = getOffset($el.value).left;

    $fields.resizeColumnElement = event.target.parentElement;
    $fields.columnResizing = true;
    $fields.lastResizeHelperX = event.pageX - containerLeft + $el.value.scrollLeft;

    bindColumnResizeEvents();
}

function onColumnResize(event) {
    let containerLeft = getOffset($el.value).left;

    $el.value.setAttribute('data-p-unselectable-text', 'true');
    !isUnstyled.value && addStyle($el.value, { 'user-select': 'none' });
    $refs.resizeHelper.style.height = $el.value.offsetHeight + 'px';
    $refs.resizeHelper.style.top = 0 + 'px';
    $refs.resizeHelper.style.left = event.pageX - containerLeft + $el.value.scrollLeft + 'px';

    $refs.resizeHelper.style.display = 'block';
}

function onColumnResizeEnd() {
    let delta = isRTL($el.value) ? $fields.lastResizeHelperX - $refs.resizeHelper.offsetLeft : $refs.resizeHelper.offsetLeft - $fields.lastResizeHelperX;
    let columnWidth = $fields.resizeColumnElement.offsetWidth;
    let newColumnWidth = columnWidth + delta;
    let minWidth = $fields.resizeColumnElement.style.minWidth || 15;

    if (columnWidth + delta > parseInt(minWidth, 10)) {
        if (props.columnResizeMode === 'fit') {
            let nextColumn = $fields.resizeColumnElement.nextElementSibling;
            let nextColumnWidth = nextColumn.offsetWidth - delta;

            if (newColumnWidth > 15 && nextColumnWidth > 15) {
                resizeTableCells(newColumnWidth, nextColumnWidth);
            }
        } else if (props.columnResizeMode === 'expand') {
            const tableWidth = $refs.table.offsetWidth + delta + 'px';

            // Reasoning: resize table cells before updating the table width so that it can use existing computed cell widths and adjust only the one column.
            resizeTableCells(newColumnWidth);
            updateTableWidth(tableWidth);
        }

        emit('column-resize-end', {
            element: $fields.resizeColumnElement,
            delta: delta
        });
    }

    $refs.resizeHelper.style.display = 'none';
    $fields.resizeColumn = null;
    $el.value.removeAttribute('data-p-unselectable-text');
    !isUnstyled.value && ($el.value.style['user-select'] = '');

    unbindColumnResizeEvents();

    if (isStateful()) {
        saveState();
    }
}

function resizeTableCells(newColumnWidth, nextColumnWidth) {
    let colIndex = getIndex($fields.resizeColumnElement);
    let widths = [];
    let headers = find($refs.table, 'thead[data-pc-section="thead"] > tr > th');
    let columnCount = $fields.resizeColumnElement.parentElement.children.length;

    headers.forEach((header) => widths.push(getOuterWidth(header)));

    widths[colIndex] = newColumnWidth;
    nextColumnWidth && (widths[colIndex + 1] = nextColumnWidth);

    cacheColumnWidthsByKey(widths.slice(0, columnCount));
    addColumnWidthStyles(widths);
}

function getVisibleColumnKeys() {
    if (headerColumnGroup.value) {
        return null;
    }

    const keys = [];

    (columns.value || []).forEach((column, index) => {
        if (columnProp(column, 'hidden') || (props.rowGroupMode === 'subheader' && props.groupRowsBy === columnProp(column, 'field'))) {
            return;
        }

        keys.push(columnProp(column, 'columnKey') || columnProp(column, 'field') || index);
    });

    return keys.length > 0 && new Set(keys).size === keys.length ? keys : null;
}

function cacheColumnWidthsByKey(widths) {
    const keys = getVisibleColumnKeys();
    const values = (keys || []).map((key, index) => parseFloat(widths[index]));

    if (!keys || widths.length !== keys.length || values.some((value) => !isFinite(value) || value <= 0)) {
        return;
    }

    $fields.columnWidthsByKey ||= new Map();
    keys.forEach((key, index) => $fields.columnWidthsByKey.set(key, values[index]));
    $fields.columnWidthsKeys = keys;
}

function restoreColumnWidthsByKey() {
    if (!props.resizableColumns || !$fields.columnWidthsByKey) {
        return;
    }

    const keys = getVisibleColumnKeys();

    if (!keys || isSameColumnWidthKeys(keys) || !keys.some((key) => $fields.columnWidthsByKey.has(key))) {
        return;
    }

    const widths = keys.map((key) => $fields.columnWidthsByKey.get(key));

    addColumnWidthStyles(widths);

    if (props.columnResizeMode === 'expand' && widths.every((width) => width !== undefined)) {
        updateTableWidth(widths.reduce((total, width) => total + width, 0) + 'px');
    }

    $fields.columnWidthsKeys = keys;
}

function isSameColumnWidthKeys(keys) {
    return !!$fields.columnWidthsKeys && $fields.columnWidthsKeys.length === keys.length && $fields.columnWidthsKeys.every((key, index) => key === keys[index]);
}

function updateTableWidth(width) {
    const applyWidth = (el) => {
        !!el && (el.style.width = el.style.minWidth = width);
    };

    applyWidth($refs.table);

    if (!virtualScrollerDisabled.value) {
        applyWidth($refs.bodyRef && $refs.bodyRef.$el);
        applyWidth($refs.frozenBodyRef && $refs.frozenBodyRef.$el);
    }
}

function bindColumnResizeEvents() {
    if (!$fields.documentColumnResizeListener) {
        $fields.documentColumnResizeListener = (event) => {
            if ($fields.columnResizing) {
                onColumnResize(event);
            }
        };

        document.addEventListener('mousemove', $fields.documentColumnResizeListener);
    }

    if (!$fields.documentColumnResizeEndListener) {
        $fields.documentColumnResizeEndListener = () => {
            if ($fields.columnResizing) {
                $fields.columnResizing = false;
                onColumnResizeEnd();
            }
        };

        document.addEventListener('mouseup', $fields.documentColumnResizeEndListener);
    }
}

function unbindColumnResizeEvents() {
    if ($fields.documentColumnResizeListener) {
        document.removeEventListener('document', $fields.documentColumnResizeListener);
        $fields.documentColumnResizeListener = null;
    }

    if ($fields.documentColumnResizeEndListener) {
        document.removeEventListener('document', $fields.documentColumnResizeEndListener);
        $fields.documentColumnResizeEndListener = null;
    }
}

function onColumnHeaderMouseDown(e) {
    const event = e.originalEvent;
    const column = e.column;

    if (props.reorderableColumns && columnProp(column, 'reorderableColumn') !== false) {
        if (event.target.nodeName === 'INPUT' || event.target.nodeName === 'TEXTAREA' || getAttribute(event.target, '[data-pc-section="columnresizer"]')) event.currentTarget.draggable = false;
        else event.currentTarget.draggable = true;
    }
}

function onColumnHeaderDragStart(e) {
    const { originalEvent: event, column } = e;

    if ($fields.columnResizing) {
        event.preventDefault();

        return;
    }

    $fields.colReorderIconWidth = getHiddenElementOuterWidth($refs.reorderIndicatorUp);
    $fields.colReorderIconHeight = getHiddenElementOuterHeight($refs.reorderIndicatorUp);

    $fields.draggedColumn = column;
    $fields.draggedColumnElement = findParentHeader(event.target);
    event.dataTransfer.setData('text', 'b'); // Firefox requires this to make dragging possible
}

function onColumnHeaderDragOver(e) {
    const { originalEvent: event, column } = e;
    let dropHeader = findParentHeader(event.target);

    if (props.reorderableColumns && $fields.draggedColumnElement && dropHeader && !columnProp(column, 'frozen')) {
        event.preventDefault();
        let containerOffset = getOffset($el.value);
        let dropHeaderOffset = getOffset(dropHeader);

        if ($fields.draggedColumnElement !== dropHeader) {
            let targetLeft = dropHeaderOffset.left - containerOffset.left;
            let columnCenter = dropHeaderOffset.left + dropHeader.offsetWidth / 2;

            $refs.reorderIndicatorUp.style.top = dropHeaderOffset.top - containerOffset.top - ($fields.colReorderIconHeight - 1) + 'px';
            $refs.reorderIndicatorDown.style.top = dropHeaderOffset.top - containerOffset.top + dropHeader.offsetHeight + 'px';

            if (event.pageX > columnCenter) {
                $refs.reorderIndicatorUp.style.left = targetLeft + dropHeader.offsetWidth - Math.ceil($fields.colReorderIconWidth / 2) + 'px';
                $refs.reorderIndicatorDown.style.left = targetLeft + dropHeader.offsetWidth - Math.ceil($fields.colReorderIconWidth / 2) + 'px';
                $fields.dropPosition = 1;
            } else {
                $refs.reorderIndicatorUp.style.left = targetLeft - Math.ceil($fields.colReorderIconWidth / 2) + 'px';
                $refs.reorderIndicatorDown.style.left = targetLeft - Math.ceil($fields.colReorderIconWidth / 2) + 'px';
                $fields.dropPosition = -1;
            }

            $refs.reorderIndicatorUp.style.display = 'block';
            $refs.reorderIndicatorDown.style.display = 'block';
        }
    }
}

function onColumnHeaderDragLeave(e) {
    const { originalEvent: event } = e;

    if (props.reorderableColumns && $fields.draggedColumnElement) {
        event.preventDefault();
        $refs.reorderIndicatorUp.style.display = 'none';
        $refs.reorderIndicatorDown.style.display = 'none';
    }
}

function onColumnHeaderDrop(e) {
    const { originalEvent: event, column } = e;

    event.preventDefault();

    if ($fields.draggedColumnElement) {
        let dragIndex = getIndex($fields.draggedColumnElement);
        let dropIndex = getIndex(findParentHeader(event.target));
        let allowDrop = dragIndex !== dropIndex;

        if (allowDrop && ((dropIndex - dragIndex === 1 && $fields.dropPosition === -1) || (dropIndex - dragIndex === -1 && $fields.dropPosition === 1))) {
            allowDrop = false;
        }

        if (allowDrop) {
            let isSameColumn = (col1, col2) => (columnProp(col1, 'columnKey') || columnProp(col2, 'columnKey') ? columnProp(col1, 'columnKey') === columnProp(col2, 'columnKey') : columnProp(col1, 'field') === columnProp(col2, 'field'));
            let dragColIndex = columns.value.findIndex((child) => isSameColumn(child, $fields.draggedColumn));
            let dropColIndex = columns.value.findIndex((child) => isSameColumn(child, column));
            let widths = [];
            let headers = find($el.value, 'thead[data-pc-section="thead"] > tr > th');

            headers.forEach((header) => widths.push(getOuterWidth(header)));
            const movedItem = widths.find((_, index) => index === dragColIndex);
            const remainingItems = widths.filter((_, index) => index !== dragColIndex);
            const reorderedWidths = [...remainingItems.slice(0, dropColIndex), movedItem, ...remainingItems.slice(dropColIndex)];

            addColumnWidthStyles(reorderedWidths);

            if (dropColIndex < dragColIndex && $fields.dropPosition === 1) {
                dropColIndex++;
            }

            if (dropColIndex > dragColIndex && $fields.dropPosition === -1) {
                dropColIndex--;
            }

            reorderArray(columns.value, dragColIndex, dropColIndex);
            updateReorderableColumns();

            emit('column-reorder', {
                originalEvent: event,
                dragIndex: dragColIndex,
                dropIndex: dropColIndex
            });
        }

        $refs.reorderIndicatorUp.style.display = 'none';
        $refs.reorderIndicatorDown.style.display = 'none';
        $fields.draggedColumnElement.draggable = false;
        $fields.draggedColumnElement = null;
        $fields.draggedColumn = null;
        $fields.dropPosition = null;
    }
}

function findParentHeader(element) {
    if (element.nodeName === 'TH') {
        return element;
    } else {
        let parent = element.parentElement;

        while (parent.nodeName !== 'TH') {
            parent = parent.parentElement;
            if (!parent) break;
        }

        return parent;
    }
}

function findColumnByKey(columns, key) {
    if (columns && columns.length) {
        for (let i = 0; i < columns.length; i++) {
            let column = columns[i];

            if (columnProp(column, 'columnKey') === key || columnProp(column, 'field') === key) {
                return column;
            }
        }
    }

    return null;
}

function onRowMouseDown(event) {
    if (getAttribute(event.target, 'data-pc-section') === 'reorderablerowhandle' || getAttribute(event.target.parentElement, 'data-pc-section') === 'reorderablerowhandle') event.currentTarget.draggable = true;
    else event.currentTarget.draggable = false;
}

function onRowDragStart(e) {
    const event = e.originalEvent;
    const index = e.index;

    $fields.rowDragging = true;
    $fields.draggedRowIndex = index;
    event.dataTransfer.setData('text', 'b'); // For firefox
}

function onRowDragOver(e) {
    const event = e.originalEvent;
    const index = e.index;

    if ($fields.rowDragging && $fields.draggedRowIndex !== index) {
        let rowElement = event.currentTarget;
        let rowY = getOffset(rowElement).top;
        let pageY = event.pageY;
        let rowMidY = rowY + getOuterHeight(rowElement) / 2;
        let prevRowElement = rowElement.previousElementSibling;

        if (pageY < rowMidY) {
            rowElement.setAttribute('data-p-datatable-dragpoint-bottom', 'false');
            !isUnstyled.value && removeClass(rowElement, 'p-datatable-dragpoint-bottom');

            $fields.droppedRowIndex = index;

            if (prevRowElement) {
                prevRowElement.setAttribute('data-p-datatable-dragpoint-bottom', 'true');
                !isUnstyled.value && addClass(prevRowElement, 'p-datatable-dragpoint-bottom');
            } else {
                rowElement.setAttribute('data-p-datatable-dragpoint-top', 'true');
                !isUnstyled.value && addClass(rowElement, 'p-datatable-dragpoint-top');
            }
        } else {
            if (prevRowElement) {
                prevRowElement.setAttribute('data-p-datatable-dragpoint-bottom', 'false');
                !isUnstyled.value && removeClass(prevRowElement, 'p-datatable-dragpoint-bottom');
            } else {
                rowElement.setAttribute('data-p-datatable-dragpoint-top', 'true');
                !isUnstyled.value && addClass(rowElement, 'p-datatable-dragpoint-top');
            }

            $fields.droppedRowIndex = index + 1;
            rowElement.setAttribute('data-p-datatable-dragpoint-bottom', 'true');
            !isUnstyled.value && addClass(rowElement, 'p-datatable-dragpoint-bottom');
        }

        event.preventDefault();
    }
}

function onRowDragLeave(event) {
    let rowElement = event.currentTarget;
    let prevRowElement = rowElement.previousElementSibling;

    if (prevRowElement) {
        prevRowElement.setAttribute('data-p-datatable-dragpoint-bottom', 'false');
        !isUnstyled.value && removeClass(prevRowElement, 'p-datatable-dragpoint-bottom');
    }

    rowElement.setAttribute('data-p-datatable-dragpoint-bottom', 'false');
    !isUnstyled.value && removeClass(rowElement, 'p-datatable-dragpoint-bottom');
    rowElement.setAttribute('data-p-datatable-dragpoint-top', 'false');
    !isUnstyled.value && removeClass(rowElement, 'p-datatable-dragpoint-top');
}

function onRowDragEnd(event) {
    $fields.rowDragging = false;
    $fields.draggedRowIndex = null;
    $fields.droppedRowIndex = null;
    event.currentTarget.draggable = false;
}

function onRowDrop(event) {
    if ($fields.droppedRowIndex != null) {
        let dropIndex = $fields.draggedRowIndex > $fields.droppedRowIndex ? $fields.droppedRowIndex : $fields.droppedRowIndex === 0 ? 0 : $fields.droppedRowIndex - 1;
        let localProcessedData = [...processedData.value];

        reorderArray(localProcessedData, $fields.draggedRowIndex + $state.d_first, dropIndex + $state.d_first);

        emit('row-reorder', {
            originalEvent: event,
            dragIndex: $fields.draggedRowIndex,
            dropIndex: dropIndex,
            value: localProcessedData
        });
    }

    //cleanup
    onRowDragLeave(event);
    onRowDragEnd(event);
    event.preventDefault();
}

function toggleRow(event) {
    const { expanded, ...rest } = event;
    const rowData = event.data;
    let expandedRows;

    if (props.dataKey) {
        const value = resolveFieldData(rowData, props.dataKey);

        expandedRows = props.expandedRows ? { ...props.expandedRows } : {};
        expanded ? (expandedRows[value] = true) : delete expandedRows[value];
    } else {
        expandedRows = props.expandedRows ? [...props.expandedRows] : [];
        expanded ? expandedRows.push(rowData) : (expandedRows = expandedRows.filter((d) => !equals(rowData, d)));
    }

    emit('update:expandedRows', expandedRows);
    expanded ? emit('row-expand', rest) : emit('row-collapse', rest);
}

function toggleRowGroup(e) {
    const event = e.originalEvent;
    const data = e.data;
    const groupFieldValue = resolveFieldData(data, props.groupRowsBy);
    let _expandedRowGroups = props.expandedRowGroups ? [...props.expandedRowGroups] : [];

    if (isRowGroupExpanded(data)) {
        _expandedRowGroups = _expandedRowGroups.filter((group) => group !== groupFieldValue);
        emit('update:expandedRowGroups', _expandedRowGroups);
        emit('rowgroup-collapse', { originalEvent: event, data: groupFieldValue });
    } else {
        _expandedRowGroups.push(groupFieldValue);
        emit('update:expandedRowGroups', _expandedRowGroups);
        emit('rowgroup-expand', { originalEvent: event, data: groupFieldValue });
    }
}

function isRowGroupExpanded(rowData) {
    if (props.expandableRowGroups && props.expandedRowGroups) {
        let groupFieldValue = resolveFieldData(rowData, props.groupRowsBy);

        return props.expandedRowGroups.indexOf(groupFieldValue) > -1;
    }

    return false;
}

function isStateful() {
    return props.stateKey != null;
}

function getStorage() {
    switch (props.stateStorage) {
        case 'local':
            return window.localStorage;

        case 'session':
            return window.sessionStorage;

        default:
            throw new Error(props.stateStorage + ' is not a valid value for the state storage, supported values are "local" and "session".');
    }
}

function saveState() {
    const storage = getStorage();
    let state = {};

    if (props.paginator) {
        state.first = $state.d_first;
        state.rows = $state.d_rows;
    }

    if ($state.d_sortField) {
        // Functions can't be serialized, so don't attempt to save them
        if (typeof $state.d_sortField !== 'function') state.sortField = $state.d_sortField;
        state.sortOrder = $state.d_sortOrder;
    }

    if ($state.d_multiSortMeta) {
        state.multiSortMeta = $state.d_multiSortMeta;
    }

    if (hasFilters.value) {
        state.filters = props.filters;
    }

    if (props.resizableColumns) {
        saveColumnWidths(state);
    }

    if (props.reorderableColumns) {
        state.columnOrder = $state.d_columnOrder;
    }

    if (props.expandedRows) {
        state.expandedRows = props.expandedRows;
    }

    if (props.expandedRowGroups) {
        state.expandedRowGroups = props.expandedRowGroups;
    }

    if (props.selection) {
        state.selection = props.selection;
        state.selectionKeys = $state.d_selectionKeys;
    }

    if (Object.keys(state).length) {
        const serializedState = JSON.stringify(state);

        if (serializedState !== $fields._lastSavedState) {
            storage.setItem(props.stateKey, serializedState);
            $fields._lastSavedState = serializedState;
            emit('state-save', state);
        }
    }
}

function restoreState() {
    const storage = getStorage();
    const stateString = storage.getItem(props.stateKey);
    const dateFormat = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z/;

    const reviver = function (key, value) {
        if (typeof value === 'string' && dateFormat.test(value)) {
            return new Date(value);
        }

        return value;
    };

    let parsedState;
    try {
        parsedState = JSON.parse(stateString, reviver);
    } catch (error) {}
    if (!parsedState || typeof parsedState !== 'object') {
        storage.removeItem(props.stateKey);
        return;
    }

    const restoredState = {};

    if (props.paginator) {
        if (typeof parsedState.first === 'number') {
            $state.d_first = parsedState.first;
            emit('update:first', $state.d_first);
            restoredState.first = $state.d_first;
        }
        if (typeof parsedState.rows === 'number') {
            $state.d_rows = parsedState.rows;
            emit('update:rows', $state.d_rows);
            restoredState.rows = $state.d_rows;
        }
    }

    if (typeof parsedState.sortField === 'string') {
        $state.d_sortField = parsedState.sortField;
        emit('update:sortField', $state.d_sortField);
        restoredState.sortField = $state.d_sortField;
    }

    if (typeof parsedState.sortOrder === 'number') {
        $state.d_sortOrder = parsedState.sortOrder;
        emit('update:sortOrder', $state.d_sortOrder);
        restoredState.sortOrder = $state.d_sortOrder;
    }

    if (Array.isArray(parsedState.multiSortMeta)) {
        $state.d_multiSortMeta = parsedState.multiSortMeta;
        emit('update:multiSortMeta', $state.d_multiSortMeta);
        restoredState.multiSortMeta = $state.d_multiSortMeta;
    }

    if (hasFilters.value && typeof parsedState.filters === 'object' && parsedState.filters !== null) {
        $state.d_filters = cloneFilters(parsedState.filters);
        emit('update:filters', $state.d_filters);
        restoredState.filters = $state.d_filters;
    }

    if (props.resizableColumns) {
        if (typeof parsedState.columnWidths === 'string') {
            $fields.columnWidthsState = parsedState.columnWidths;
            restoredState.columnWidths = $fields.columnWidthsState;
        }
        if (typeof parsedState.columnWidthsByKey === 'object' && parsedState.columnWidthsByKey !== null) {
            $fields.columnWidthsByKeyState = parsedState.columnWidthsByKey;
            restoredState.columnWidthsByKey = $fields.columnWidthsByKeyState;
        }
        if (typeof parsedState.tableWidth === 'string') {
            $fields.tableWidthState = parsedState.tableWidth;
            restoredState.tableWidth = $fields.tableWidthState;
        }
    }

    if (props.reorderableColumns && Array.isArray(parsedState.columnOrder)) {
        $state.d_columnOrder = parsedState.columnOrder;
        restoredState.columnOrder = $state.d_columnOrder;
    }

    if (typeof parsedState.expandedRows === 'object' && parsedState.expandedRows !== null) {
        emit('update:expandedRows', parsedState.expandedRows);
        restoredState.expandedRows = parsedState.expandedRows;
    }

    if (Array.isArray(parsedState.expandedRowGroups)) {
        emit('update:expandedRowGroups', parsedState.expandedRowGroups);
        restoredState.expandedRowGroups = parsedState.expandedRowGroups;
    }

    if (typeof parsedState.selection === 'object' && parsedState.selection !== null) {
        if (typeof parsedState.selectionKeys === 'object' && parsedState.selectionKeys !== null) {
            $state.d_selectionKeys = parsedState.selectionKeys;
            restoredState.selectionKeys = $state.d_selectionKeys;
        }
        emit('update:selection', parsedState.selection);
        restoredState.selection = parsedState.selection;
    }

    emit('state-restore', restoredState);
}

function saveColumnWidths(state) {
    let widths = [];
    let headers = find($el.value, 'thead[data-pc-section="thead"] > tr > th');

    headers.forEach((header) => widths.push(getOuterWidth(header)));
    state.columnWidths = widths.join(',');

    const widthsByKey = getPersistableColumnWidths();

    widthsByKey && (state.columnWidthsByKey = widthsByKey);

    if (props.columnResizeMode === 'expand') {
        state.tableWidth = getOuterWidth($refs.table) + 'px';
    }
}

function getPersistableColumnWidths() {
    const widths = {};

    $fields.columnWidthsByKey &&
        $fields.columnWidthsByKey.forEach((width, key) => {
            typeof key === 'string' && (widths[key] = width);
        });

    return Object.keys(widths).length ? widths : null;
}

function addColumnWidthStyles(widths) {
    createStyleElement();

    let innerHTML = '';
    let selector = `[data-pc-name="datatable"][${$attrSelector}] > [data-pc-section="tablecontainer"] ${virtualScrollerDisabled.value ? '' : '> [data-pc-name="virtualscroller"]'} > table[data-pc-section="table"]`;

    widths.forEach((width, index) => {
        if (width === undefined) {
            return;
        }

        let style = `width: ${width}px !important; max-width: ${width}px !important`;

        innerHTML += `
        ${selector} > thead[data-pc-section="thead"] > tr > th:nth-child(${index + 1}),
        ${selector} > tbody[data-pc-section="tbody"] > tr > td:nth-child(${index + 1}),
        ${selector} > tfoot[data-pc-section="tfoot"] > tr > td:nth-child(${index + 1}) {
            ${style}
        }
    `;
    });

    $fields.styleElement.innerHTML = innerHTML;
}

function restoreColumnWidths() {
    if (props.columnResizeMode === 'expand' && $fields.tableWidthState) {
        $refs.table.style.width = $fields.tableWidthState;
        $refs.table.style.minWidth = $fields.tableWidthState;
    }

    const entries = Object.entries($fields.columnWidthsByKeyState || {})
        .map(([key, width]) => [key, parseFloat(width)])
        .filter(([, width]) => isFinite(width) && width > 0);

    if (entries.length) {
        $fields.columnWidthsByKey = new Map(entries);
        $fields.columnWidthsKeys = null;
        restoreColumnWidthsByKey();

        return;
    }

    if ($fields.columnWidthsState) {
        let widths = $fields.columnWidthsState.split(',');

        if (isNotEmpty(widths)) {
            cacheColumnWidthsByKey(widths);
            addColumnWidthStyles(widths);
        }
    }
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
    let _editingRows = props.editingRows ? [...props.editingRows] : [];

    _editingRows.push(event.data);
    emit('update:editingRows', _editingRows);
    emit('row-edit-init', event);
}

function onRowEditSave(event) {
    let _editingRows = [...props.editingRows];

    _editingRows.splice(findIndex(event.data, _editingRows), 1);
    emit('update:editingRows', _editingRows);
    emit('row-edit-save', event);
}

function onRowEditCancel(event) {
    let _editingRows = [...props.editingRows];

    _editingRows.splice(findIndex(event.data, _editingRows), 1);
    emit('update:editingRows', _editingRows);
    emit('row-edit-cancel', event);
}

function onEditingMetaChange(event) {
    let { data, field, index, editing } = event;
    let editingMeta = { ...$state.d_editingMeta };
    let meta = editingMeta[index];

    if (editing) {
        !meta && (meta = editingMeta[index] = { data: { ...data }, fields: [] });
        meta['fields'].push(field);
    } else if (meta) {
        const fields = meta['fields'].filter((f) => f !== field);

        !fields.length ? delete editingMeta[index] : (meta['fields'] = fields);
    }

    $state.d_editingMeta = editingMeta;
}

function clearEditingMetaData() {
    if (props.editMode) {
        $state.d_editingMeta = {};
    }
}

function createLazyLoadEvent(event) {
    return {
        originalEvent: event,
        first: $state.d_first,
        rows: $state.d_rows,
        sortField: $state.d_sortField,
        sortOrder: $state.d_sortOrder,
        multiSortMeta: $state.d_multiSortMeta,
        filters: $state.d_filters
    };
}

function hasGlobalFilter() {
    return props.filters && Object.prototype.hasOwnProperty.call(props.filters, 'global');
}

function onFilterChange(filters) {
    $state.d_filters = filters;
}

function onFilterApply() {
    $state.d_first = 0;
    emit('update:first', $state.d_first);
    emit('update:filters', $state.d_filters);

    if (props.lazy) {
        emit('filter', createLazyLoadEvent());
    }
}

function cloneFilters(filters) {
    let cloned = {};

    if (filters) {
        Object.entries(filters).forEach(([prop, value]) => {
            cloned[prop] = value.operator
                ? {
                      operator: value.operator,
                      constraints: value.constraints.map((constraint) => {
                          return { ...constraint };
                      })
                  }
                : { ...value };
        });
    }

    return cloned;
}

function updateReorderableColumns() {
    let columnOrder = [];

    columns.value.forEach((col) => columnOrder.push(columnProp(col, 'columnKey') || columnProp(col, 'field')));
    $state.d_columnOrder = columnOrder;
}

function createStyleElement() {
    if ($fields.styleElement) {
        return;
    }

    $fields.styleElement = document.createElement('style');
    $fields.styleElement.type = 'text/css';
    setAttribute($fields.styleElement, 'nonce', getPrimeVue()?.config?.csp?.nonce);
    document.head.appendChild($fields.styleElement);
}

function destroyStyleElement() {
    if ($fields.styleElement) {
        document.head.removeChild($fields.styleElement);
        $fields.styleElement = null;
    }
}

function dataToRender(data) {
    const _data = data || processedData.value;

    if (_data && props.paginator) {
        const first = props.lazy ? 0 : $state.d_first;

        return _data.slice(first, first + $state.d_rows);
    }

    return _data;
}

function getVirtualScrollerRef() {
    return $refs.virtualScroller;
}

function hasSpacerStyle(style) {
    return isNotEmpty(style);
}

function updateRowGroupHeights() {
    if (props.rowGroupMode !== 'subheader' || !props.groupRowsBy || virtualScrollerDisabled.value) {
        return;
    }

    const header = $refs.table && findSingle($refs.table, '[data-pc-section="rowgroupheader"]');
    const footer = $refs.table && findSingle($refs.table, '[data-pc-section="rowgroupfooter"]');

    if (header) {
        const height = getOuterHeight(header);

        if (height && height !== $state.d_rowGroupHeaderHeight) {
            $state.d_rowGroupHeaderHeight = height;
        }
    }

    if (footer) {
        const height = getOuterHeight(footer);

        if (height && height !== $state.d_rowGroupFooterHeight) {
            $state.d_rowGroupFooterHeight = height;
        }
    }
}

function getRenderedWindowSize(slotProps) {
    if (!slotProps || !slotProps.rows || !slotProps.rows.length) {
        return 0;
    }

    const rows = dataToRender(slotProps.rows);
    const fn = getItemSize.value;

    if (typeof fn !== 'function') {
        return rows.length * (slotProps.itemSize || 0);
    }

    let total = 0;

    for (let i = 0; i < rows.length; i++) {
        total += fn(slotProps.getItemOptions(i).index);
    }

    return total;
}

register({
    columns,
    columnGroups,
    headerColumnGroup,
    footerColumnGroup,
    hasFilters,
    processedData,
    totalRecordsLength,
    empty,
    getItemSize,
    paginatorTop,
    paginatorBottom,
    sorted,
    allRowsSelected,
    selectionSet,
    mayMatchEqualCopy,
    usesCustomEquality,
    groupRowSortField,
    headerFilterButtonProps,
    rowEditButtonProps,
    virtualScrollerDisabled,
    dataP,
    columnProp,
    onPage,
    onColumnHeaderClick,
    sortSingle,
    sortMultiple,
    multisortField,
    addMultiSortField,
    getActiveFilters,
    filter,
    executeLocalFilter,
    onRowClick,
    onRowDblClick,
    onRowRightClick,
    onRowTouchEnd,
    onRowKeyDown,
    onArrowDownKey,
    onArrowUpKey,
    onHomeKey,
    onEndKey,
    onEnterKey,
    onSpaceKey,
    onTabKey,
    findNextSelectableRow,
    findPrevSelectableRow,
    findFirstSelectableRow,
    findLastSelectableRow,
    focusRowChange,
    toggleRowWithRadio,
    toggleRowWithCheckbox,
    toggleRowsWithCheckbox,
    isSingleSelectionMode,
    isMultipleSelectionMode,
    isSelected,
    getSelectionKey,
    findIndexInSelection,
    findIndex,
    updateSelectionKeys,
    updateEditingRowKeys,
    equals,
    selectRange,
    generateCSV,
    exportCSV,
    resetPage,
    onColumnResizeStart,
    onColumnResize,
    onColumnResizeEnd,
    resizeTableCells,
    getVisibleColumnKeys,
    cacheColumnWidthsByKey,
    restoreColumnWidthsByKey,
    isSameColumnWidthKeys,
    updateTableWidth,
    bindColumnResizeEvents,
    unbindColumnResizeEvents,
    onColumnHeaderMouseDown,
    onColumnHeaderDragStart,
    onColumnHeaderDragOver,
    onColumnHeaderDragLeave,
    onColumnHeaderDrop,
    findParentHeader,
    findColumnByKey,
    onRowMouseDown,
    onRowDragStart,
    onRowDragOver,
    onRowDragLeave,
    onRowDragEnd,
    onRowDrop,
    toggleRow,
    toggleRowGroup,
    isRowGroupExpanded,
    isStateful,
    getStorage,
    saveState,
    restoreState,
    saveColumnWidths,
    getPersistableColumnWidths,
    addColumnWidthStyles,
    restoreColumnWidths,
    onCellEditInit,
    onCellEditComplete,
    onCellEditCancel,
    onRowEditInit,
    onRowEditSave,
    onRowEditCancel,
    onEditingMetaChange,
    clearEditingMetaData,
    createLazyLoadEvent,
    hasGlobalFilter,
    onFilterChange,
    onFilterApply,
    cloneFilters,
    updateReorderableColumns,
    createStyleElement,
    destroyStyleElement,
    dataToRender,
    getVirtualScrollerRef,
    hasSpacerStyle,
    updateRowGroupHeights,
    getRenderedWindowSize,
    $fields
});

provide('$columns', $state.d_columns);
provide('$columnGroups', $state.d_columnGroups);
watch(
    () => props.first,
    (newValue) => {
        $state.d_first = newValue;
    }
);
watch(
    () => props.rows,
    (newValue) => {
        $state.d_rows = newValue;
    }
);
watch(
    () => props.sortField,
    (newValue) => {
        $state.d_sortField = newValue;
    }
);
watch(
    () => props.sortOrder,
    (newValue) => {
        $state.d_sortOrder = newValue;
    }
);
watch(
    () => props.nullSortOrder,
    (newValue) => {
        $state.d_nullSortOrder = newValue;
    }
);
watch(
    () => props.multiSortMeta,
    (newValue) => {
        $state.d_multiSortMeta = newValue;
    }
);
watch(
    () => props.selection,
    (newValue) => {
        if (props.dataKey) {
            updateSelectionKeys(newValue);
        }
    },
    { immediate: true, deep: 1 }
);
watch(
    () => props.editingRows,
    (newValue) => {
        if (props.dataKey) {
            updateEditingRowKeys(newValue);
        }
    },
    { immediate: true }
);
watch(
    () => props.filters,
    (newValue) => {
        $state.d_filters = cloneFilters(newValue);
    },
    { deep: true }
);
watch(
    () => totalRecordsLength.value,
    (newValue) => {
        emit('update:totalRecords', newValue);
    }
);

finishSetup();

onMounted(() => {
    if (isStateful()) {
        restoreState();

        props.resizableColumns && restoreColumnWidths();
    }

    if (props.editMode === 'row' && props.dataKey && !$state.d_editingRowKeys) {
        updateEditingRowKeys(props.editingRows);
    }

    updateRowGroupHeights();
});
onUpdated(() => {
    restoreColumnWidthsByKey();

    if (isStateful()) {
        saveState();
    }

    if (props.editMode === 'row' && props.dataKey && !$state.d_editingRowKeys) {
        updateEditingRowKeys(props.editingRows);
    }

    updateRowGroupHeights();
});
onBeforeUnmount(() => {
    unbindColumnResizeEvents();
    destroyStyleElement();

    $state.d_columns.clear();
    $state.d_columnGroups.clear();
});
defineExpose({ exportCSV, getVirtualScrollerRef, resetPage });
</script>
