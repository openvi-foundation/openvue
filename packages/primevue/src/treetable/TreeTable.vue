<template>
    <div :class="cx('root')" data-scrollselectors=".p-treetable-scrollable-body" :data-p="dataP" v-bind="ptmi('root')">
        <slot></slot>
        <transition name="p-overlay-mask">
            <div v-if="loading && loadingMode === 'mask'" :class="cx('loading')" v-bind="ptm('loading')">
                <div :class="cx('mask')" v-bind="ptm('mask')">
                    <slot name="loadingicon" :class="cx('loadingIcon')">
                        <component :is="loadingIcon ? 'span' : 'SpinnerIcon'" spin :class="[cx('loadingIcon'), loadingIcon]" v-bind="ptm('loadingIcon')" />
                    </slot>
                </div>
            </div>
        </transition>
        <div v-if="$slots.header" :class="cx('header')" v-bind="ptm('header')">
            <slot name="header"></slot>
        </div>
        <TTPaginator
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
                    :totalRecords="slotProps.totalRecords"
                    :firstPageCallback="slotProps.firstPageCallback"
                    :lastPageCallback="slotProps.lastPageCallback"
                    :prevPageCallback="slotProps.prevPageCallback"
                    :nextPageCallback="slotProps.nextPageCallback"
                    :rowChangeCallback="slotProps.rowChangeCallback"
                    :pageLinks="slotProps.pageLinks"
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
        </TTPaginator>
        <div :class="cx('tableContainer')" :style="[sx('tableContainer'), { maxHeight: scrollHeight }]" v-bind="ptm('tableContainer')">
            <table ref="table" role="treegrid" :class="[cx('table'), tableClass]" :style="tableStyle" v-bind="{ ...tableProps, ...ptm('table') }">
                <thead :class="cx('thead')" :style="sx('thead')" role="rowgroup" v-bind="ptm('thead')">
                    <tr role="row" v-bind="ptm('headerRow')">
                        <template v-for="(col, i) of columns" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i">
                            <TTHeaderCell
                                v-if="!columnProp(col, 'hidden')"
                                :column="col"
                                :resizableColumns="resizableColumns"
                                :sortField="d_sortField"
                                :sortOrder="d_sortOrder"
                                :multiSortMeta="d_multiSortMeta"
                                :sortMode="sortMode"
                                :filters="d_filters"
                                :filtersStore="filters"
                                :filterDisplay="filterDisplay"
                                :filterInputProps="filterInputProps"
                                :filterButtonProps="headerFilterButtonProps"
                                @column-click="onColumnHeaderClick($event)"
                                @column-resizestart="onColumnResizeStart($event)"
                                @filter-change="onFilterChange"
                                @filter-apply="onFilterApply"
                                :index="i"
                                :unstyled="unstyled"
                                :pt="pt"
                            ></TTHeaderCell>
                        </template>
                    </tr>
                    <tr v-if="filterDisplay === 'row' || (!filterDisplay && hasColumnFilter())" v-bind="ptm('headerRow')">
                        <template v-for="(col, i) of columns" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i">
                            <TTFilterHeaderCell
                                v-if="filterDisplay === 'row' && !columnProp(col, 'hidden')"
                                :column="col"
                                :index="i"
                                display="row"
                                :filters="d_filters"
                                :filtersStore="filters"
                                :filterInputProps="filterInputProps"
                                :filterButtonProps="headerFilterButtonProps"
                                @filter-change="onFilterChange"
                                @filter-apply="onFilterApply"
                                :unstyled="unstyled"
                                :pt="pt"
                            />
                            <th v-else-if="!columnProp(col, 'hidden')" :class="getFilterColumnHeaderClass(col)" :style="[columnProp(col, 'style'), columnProp(col, 'filterHeaderStyle')]" v-bind="ptm('headerCell', ptHeaderCellOptions(col))">
                                <component v-if="col.children && col.children.filter" :is="col.children.filter" :column="col" :index="i" />
                            </th>
                        </template>
                    </tr>
                </thead>
                <tbody :class="cx('tbody')" role="rowgroup" v-bind="ptm('tbody')">
                    <template v-if="!empty">
                        <TTRow
                            v-for="(node, index) of dataToRender"
                            :key="nodeKey(node)"
                            :dataKey="dataKey"
                            :columns="columns"
                            :node="node"
                            :level="0"
                            :expandedKeys="d_expandedKeys"
                            :indentation="indentation"
                            :selectionMode="selectionMode"
                            :selectionKeys="selectionKeys"
                            :ariaSetSize="dataToRender.length"
                            :ariaPosInset="index + 1"
                            :tabindex="setTabindex(node, index)"
                            :loadingMode="loadingMode"
                            :contextMenu="contextMenu"
                            :contextMenuSelection="contextMenuSelection"
                            :templates="$slots"
                            @node-toggle="onNodeToggle"
                            @node-click="onNodeClick"
                            @checkbox-change="onCheckboxChange"
                            @row-rightclick="onRowRightClick($event)"
                            :unstyled="unstyled"
                            :pt="pt"
                        ></TTRow>
                    </template>
                    <tr v-else :class="cx('emptyMessage')" v-bind="ptm('emptyMessage')">
                        <td :colspan="columns.length || 1" v-bind="ptm('emptyMessageCell')">
                            <slot name="empty"></slot>
                        </td>
                    </tr>
                </tbody>
                <tfoot v-if="hasFooter" :class="cx('tfoot')" :style="sx('tfoot')" role="rowgroup" v-bind="ptm('tfoot')">
                    <tr role="row" v-bind="ptm('footerRow')">
                        <template v-for="(col, i) of columns" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i">
                            <TTFooterCell v-if="!columnProp(col, 'hidden')" :column="col" :index="i" :unstyled="unstyled" :pt="pt"></TTFooterCell>
                        </template>
                    </tr>
                </tfoot>
            </table>
        </div>
        <TTPaginator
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
        </TTPaginator>
        <div v-if="$slots.footer" :class="cx('footer')" v-bind="ptm('footer')">
            <slot name="footer"></slot>
        </div>
        <div ref="resizeHelper" :class="cx('columnResizeIndicator')" style="display: none" v-bind="ptm('columnResizeIndicator')"></div>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { addStyle, clearSelection, find, getAttribute, getIndex, getOffset, getOuterWidth, isClickable, isRTL, setAttribute } from '@openuxkit/utils/dom';
import { localeComparator, resolveFieldData, sort } from '@openuxkit/utils/object';
import { FilterMatchMode, FilterOperator, FilterService } from '@openvue/core/api';
import { useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { getVNodeProp, HelperSet } from '@openvue/core/utils';
import SpinnerIcon from '@openvue/icons/spinner';
import Paginator from 'openvue/paginator';
import TreeTableStyle from 'openvue/treetable/style';
import { computed, onBeforeUnmount, provide, reactive, toRefs, watch } from 'vue';
import { treeTableProps, treeTableEmits } from './BaseTreeTable.js';
import FilterHeaderCell from './FilterHeaderCell.vue';
import FooterCell from './FooterCell.vue';
import HeaderCell from './HeaderCell.vue';
import TreeTableRow from './TreeTableRow.vue';

defineOptions({ name: 'TreeTable', inheritAttrs: false, components: { TTRow: TreeTableRow, TTPaginator: Paginator, TTHeaderCell: HeaderCell, TTFilterHeaderCell: FilterHeaderCell, TTFooterCell: FooterCell, SpinnerIcon } });

const props = defineProps(treeTableProps);
const $state = reactive({});
const emit = defineEmits(treeTableEmits);
const { cx, ptm, ptmi, sx, isUnstyled, $attrSelector, instance, getPrimeVue, register, finishSetup } = useComponent({ name: 'TreeTable', props, state: $state, style: TreeTableStyle, provides: ['$pcTreeTable'] });
Object.assign($state, {
    d_expandedKeys: props.expandedKeys || {},
    d_first: props.first,
    d_rows: props.rows,
    d_sortField: props.sortField,
    d_sortOrder: props.sortOrder,
    d_multiSortMeta: props.multiSortMeta ? [...props.multiSortMeta] : [],
    d_filters: cloneFilters(props.filters),
    hasASelectedNode: false,
    d_columns: new HelperSet({ type: 'Column' })
});
const { d_expandedKeys, d_first, d_rows, d_sortField, d_sortOrder, d_multiSortMeta, d_filters, hasASelectedNode, d_columns } = toRefs($state);
const $refs = useTemplateRefs(['table', 'resizeHelper']);
const $el = useRootElement();
const $fields = {
    documentColumnResizeListener: undefined,
    documentColumnResizeEndListener: undefined,
    lastResizeHelperX: undefined,
    resizeColumnElement: undefined,
    columnResizing: undefined,
    resizeColumn: undefined,
    styleElement: undefined
};

const columns = computed(() => {
    return $state.d_columns.get(instance) ?? [];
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
const processedData = computed(() => {
    if (props.lazy) {
        return props.value;
    } else {
        if (props.value && props.value.length) {
            let data = props.value;

            if (sorted.value) {
                if (props.sortMode === 'single') data = sortSingle(data);
                else if (props.sortMode === 'multiple') data = sortMultiple(data);
            }

            if (hasFilters()) {
                data = filter(data);
            }

            return data;
        } else {
            return null;
        }
    }
});
const dataToRender = computed(() => {
    const data = processedData.value;

    if (props.paginator) {
        const first = props.lazy ? 0 : $state.d_first;

        return data.slice(first, first + $state.d_rows);
    } else {
        return data;
    }
});
const empty = computed(() => {
    const data = processedData.value;

    return !data || data.length === 0;
});
const sorted = computed(() => {
    return $state.d_sortField || ($state.d_multiSortMeta && $state.d_multiSortMeta.length > 0);
});
const hasFooter = computed(() => {
    let hasFooter = false;

    for (let col of columns.value) {
        if (columnProp(col, 'footer') || (col.children && col.children.footer)) {
            hasFooter = true;
            break;
        }
    }

    return hasFooter;
});
const paginatorTop = computed(() => {
    return props.paginator && (props.paginatorPosition !== 'bottom' || props.paginatorPosition === 'both');
});
const paginatorBottom = computed(() => {
    return props.paginator && (props.paginatorPosition !== 'top' || props.paginatorPosition === 'both');
});
const singleSelectionMode = computed(() => {
    return props.selectionMode && props.selectionMode === 'single';
});
const multipleSelectionMode = computed(() => {
    return props.selectionMode && props.selectionMode === 'multiple';
});
const rowSelectionMode = computed(() => {
    return singleSelectionMode.value || multipleSelectionMode.value;
});
const totalRecordsLength = computed(() => {
    if (props.lazy) {
        return props.totalRecords;
    } else {
        const data = processedData.value;

        return data ? data.length : 0;
    }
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

function ptHeaderCellOptions(column) {
    return {
        context: {
            frozen: columnProp(column, 'frozen')
        }
    };
}

function onNodeToggle(node) {
    const key = nodeKey(node);

    if ($state.d_expandedKeys[key]) {
        delete $state.d_expandedKeys[key];
        emit('node-collapse', node);
    } else {
        $state.d_expandedKeys[key] = true;
        emit('node-expand', node);
    }

    $state.d_expandedKeys = { ...$state.d_expandedKeys };
    emit('update:expandedKeys', $state.d_expandedKeys);
}

function onNodeClick(event) {
    if (rowSelectionMode.value && event.node.selectable !== false) {
        const metaSelection = event.nodeTouched ? false : props.metaKeySelection;
        const _selectionKeys = metaSelection ? handleSelectionWithMetaKey(event) : handleSelectionWithoutMetaKey(event);

        emit('update:selectionKeys', _selectionKeys);
    }
}

function nodeKey(node) {
    return resolveFieldData(node, props.dataKey);
}

function handleSelectionWithMetaKey(event) {
    const originalEvent = event.originalEvent;
    const node = event.node;
    const localNodeKey = nodeKey(node);
    const metaKey = originalEvent.metaKey || originalEvent.ctrlKey;
    const selected = isNodeSelected(node);
    let _selectionKeys;

    if (selected && metaKey) {
        if (isSingleSelectionMode()) {
            _selectionKeys = {};
        } else {
            _selectionKeys = { ...props.selectionKeys };
            delete _selectionKeys[localNodeKey];
        }

        emit('node-unselect', node);
    } else {
        if (isSingleSelectionMode()) {
            _selectionKeys = {};
        } else if (isMultipleSelectionMode()) {
            _selectionKeys = !metaKey ? {} : props.selectionKeys ? { ...props.selectionKeys } : {};
        }

        _selectionKeys[localNodeKey] = true;
        emit('node-select', node);
    }

    return _selectionKeys;
}

function handleSelectionWithoutMetaKey(event) {
    const node = event.node;
    const localNodeKey = nodeKey(node);
    const selected = isNodeSelected(node);
    let _selectionKeys;

    if (isSingleSelectionMode()) {
        if (selected) {
            _selectionKeys = {};
            emit('node-unselect', node);
        } else {
            _selectionKeys = {};
            _selectionKeys[localNodeKey] = true;
            emit('node-select', node);
        }
    } else {
        if (selected) {
            _selectionKeys = { ...props.selectionKeys };
            delete _selectionKeys[localNodeKey];

            emit('node-unselect', node);
        } else {
            _selectionKeys = props.selectionKeys ? { ...props.selectionKeys } : {};
            _selectionKeys[localNodeKey] = true;

            emit('node-select', node);
        }
    }

    return _selectionKeys;
}

function onCheckboxChange(event) {
    emit('update:selectionKeys', event.selectionKeys);

    if (event.check) emit('node-select', event.node);
    else emit('node-unselect', event.node);
}

function onRowRightClick(event) {
    if (props.contextMenu) {
        clearSelection();
        event.originalEvent.target.focus();
    }

    emit('update:contextMenuSelection', event.node);
    emit('row-contextmenu', event);
}

function isSingleSelectionMode() {
    return props.selectionMode === 'single';
}

function isMultipleSelectionMode() {
    return props.selectionMode === 'multiple';
}

function onPage(event) {
    $state.d_first = event.first;
    $state.d_rows = event.rows;

    let pageEvent = createLazyLoadEvent(event);

    pageEvent.pageCount = event.pageCount;
    pageEvent.page = event.page;

    $state.d_expandedKeys = {};
    emit('update:expandedKeys', $state.d_expandedKeys);
    emit('update:first', $state.d_first);
    emit('update:rows', $state.d_rows);
    emit('page', pageEvent);
}

function resetPage() {
    $state.d_first = 0;
    emit('update:first', $state.d_first);
}

function getFilterColumnHeaderClass(column) {
    return [cx('headerCell', { column }), columnProp(column, 'filterHeaderClass')];
}

function onColumnHeaderClick(e) {
    let event = e.originalEvent;
    let column = e.column;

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
        }
    }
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

function sortSingle(nodes) {
    return sortNodesSingle(nodes);
}

function sortNodesSingle(nodes) {
    const comparer = localeComparator();

    return [...nodes]
        .sort((node1, node2) => {
            const value1 = resolveFieldData(node1.data, $state.d_sortField);
            const value2 = resolveFieldData(node2.data, $state.d_sortField);

            return sort(value1, value2, $state.d_sortOrder, comparer);
        })
        .map((node) => (node.children && node.children.length ? { ...node, children: sortNodesSingle(node.children) } : node));
}

function sortMultiple(nodes) {
    return sortNodesMultiple(nodes);
}

function sortNodesMultiple(nodes) {
    return [...nodes]
        .sort((node1, node2) => {
            return multisortField(node1, node2, 0);
        })
        .map((node) => (node.children && node.children.length ? { ...node, children: sortNodesMultiple(node.children) } : node));
}

function multisortField(node1, node2, index) {
    const value1 = resolveFieldData(node1.data, $state.d_multiSortMeta[index].field);
    const value2 = resolveFieldData(node2.data, $state.d_multiSortMeta[index].field);
    const comparer = localeComparator();

    if (value1 === value2) {
        return $state.d_multiSortMeta.length - 1 > index ? multisortField(node1, node2, index + 1) : 0;
    }

    return sort(value1, value2, $state.d_multiSortMeta[index].order, comparer);
}

function filter(value) {
    const strict = props.filterMode === 'strict';
    const activeFilters = getActiveFilters(props.filters);
    const hasGlobalFilter = Object.prototype.hasOwnProperty.call(activeFilters, 'global');
    let filteredNodes = value;

    if (Object.keys(activeFilters).length > 0) {
        const globalFilterFields = hasGlobalFilter ? props.globalFilterFields || columns.value.map((col) => columnProp(col, 'filterField') || columnProp(col, 'field')) : [];

        filteredNodes = [];

        for (let node of value) {
            let copyNode = { ...node };
            let localMatch = true;
            let globalMatch = false;

            //local
            for (let j = 0; j < columns.value.length; j++) {
                let col = columns.value[j];
                let filterField = columnProp(col, 'filterField') || columnProp(col, 'field');

                if (Object.prototype.hasOwnProperty.call(activeFilters, filterField)) {
                    localMatch = isColumnFilterMatched(copyNode, col, filterField, activeFilters[filterField], strict);
                }

                if (!localMatch) {
                    break;
                }
            }

            //global
            if (localMatch && hasGlobalFilter) {
                const globalFilterMeta = activeFilters['global'];
                const filterValue = isFilterMetaObject(globalFilterMeta) ? globalFilterMeta.value : globalFilterMeta;
                const filterConstraint = resolveFilterConstraint(isFilterMetaObject(globalFilterMeta) ? globalFilterMeta.matchMode || FilterMatchMode.CONTAINS : FilterMatchMode.CONTAINS);

                for (let filterField of globalFilterFields) {
                    let copyNodeForGlobal = { ...copyNode };

                    if (isNodeFilterMatched(copyNodeForGlobal, { filterField, filterValue, filterConstraint, strict })) {
                        globalMatch = true;
                        copyNode = copyNodeForGlobal;
                        break;
                    }
                }
            }

            if (hasGlobalFilter ? localMatch && globalMatch : localMatch) {
                filteredNodes.push(copyNode);
            }
        }
    }

    let filterEvent = createLazyLoadEvent();

    filterEvent.filteredValue = filteredNodes;
    emit('filter', filterEvent);

    return filteredNodes;
}

function isFilterMetaObject(filterMeta) {
    return filterMeta !== null && typeof filterMeta === 'object';
}

function resolveFilterConstraint(matchMode) {
    return FilterService.filters[matchMode || FilterMatchMode.STARTS_WITH];
}

function isColumnFilterMatched(node, col, filterField, filterMeta, strict) {
    if (!isFilterMetaObject(filterMeta)) {
        // legacy flat value, the match mode comes from the column
        return isNodeFilterMatched(node, { filterField, filterValue: filterMeta, filterConstraint: resolveFilterConstraint(columnProp(col, 'filterMatchMode')), strict });
    }

    if (filterMeta.operator) {
        const constraints = filterMeta.constraints;

        if (filterMeta.operator === FilterOperator.OR) {
            // single pass with a combined predicate, keeps every branch matching any constraint
            const filterConstraint = (dataFieldValue, filterValue, filterLocale) => constraints.some((constraint) => resolveFilterConstraint(constraint.matchMode)(dataFieldValue, constraint.value, filterLocale));

            return isNodeFilterMatched(node, { filterField, filterValue: null, filterConstraint, strict });
        }

        // each constraint prunes the subtree left by the previous one
        return constraints.every((constraint) => isNodeFilterMatched(node, { filterField, filterValue: constraint.value, filterConstraint: resolveFilterConstraint(constraint.matchMode), strict }));
    }

    return isNodeFilterMatched(node, { filterField, filterValue: filterMeta.value, filterConstraint: resolveFilterConstraint(filterMeta.matchMode || columnProp(col, 'filterMatchMode')), strict });
}

function isNodeFilterMatched(node, paramsWithoutNode) {
    // evaluation order matters, findFilteredNodes prunes the children of the node copy
    return paramsWithoutNode.strict ? !!(findFilteredNodes(node, paramsWithoutNode) || isFilterMatched(node, paramsWithoutNode)) : !!(isFilterMatched(node, paramsWithoutNode) || findFilteredNodes(node, paramsWithoutNode));
}

function getActiveFilters(filters) {
    const removeEmptyFilters = ([key, value]) => {
        if (!isFilterMetaObject(value)) {
            return [key, value];
        }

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
    const entries = Object.entries(filters || {})
        .map(removeEmptyFilters)
        .filter(filterValidEntries);

    return Object.fromEntries(entries);
}

function cloneFilters(filters) {
    let cloned = {};

    if (filters) {
        Object.entries(filters).forEach(([prop, value]) => {
            if (!isFilterMetaObject(value)) {
                cloned[prop] = value;
            } else if (value.operator) {
                cloned[prop] = {
                    operator: value.operator,
                    constraints: value.constraints.map((constraint) => {
                        return { ...constraint };
                    })
                };
            } else {
                cloned[prop] = { ...value };
            }
        });
    }

    return cloned;
}

function onFilterChange(filters) {
    $state.d_filters = filters;
}

function onFilterApply() {
    $state.d_first = 0;
    emit('update:first', $state.d_first);
    emit('update:filters', $state.d_filters);

    if (props.lazy) {
        const filterEvent = createLazyLoadEvent();

        filterEvent.filters = $state.d_filters;
        emit('filter', filterEvent);
    }
}

function findFilteredNodes(node, paramsWithoutNode) {
    if (node) {
        let matched = false;

        if (node.children) {
            let childNodes = [...node.children];

            node.children = [];

            for (let childNode of childNodes) {
                let copyChildNode = { ...childNode };

                if (isFilterMatched(copyChildNode, paramsWithoutNode)) {
                    matched = true;
                    node.children.push(copyChildNode);
                }
            }
        }

        if (matched) {
            return true;
        }
    }
}

function isFilterMatched(node, { filterField, filterValue, filterConstraint, strict }) {
    let matched = false;
    let dataFieldValue = resolveFieldData(node.data, filterField);

    if (filterConstraint(dataFieldValue, filterValue, props.filterLocale)) {
        matched = true;
    }

    if (!matched || (strict && !isNodeLeaf(node))) {
        matched = findFilteredNodes(node, { filterField, filterValue, filterConstraint, strict }) || matched;
    }

    return matched;
}

function isNodeSelected(node) {
    return props.selectionMode && props.selectionKeys ? props.selectionKeys[nodeKey(node)] === true : false;
}

function isNodeLeaf(node) {
    return node.leaf === false ? false : !(node.children && node.children.length);
}

function createLazyLoadEvent(event) {
    let filterMatchModes;

    if (hasFilters()) {
        filterMatchModes = {};
        columns.value.forEach((col) => {
            if (columnProp(col, 'field')) {
                filterMatchModes[col.props.field] = columnProp(col, 'filterMatchMode');
            }
        });
    }

    return {
        originalEvent: event,
        first: $state.d_first,
        rows: $state.d_rows,
        sortField: $state.d_sortField,
        sortOrder: $state.d_sortOrder,
        multiSortMeta: $state.d_multiSortMeta,
        filters: props.filters,
        filterMatchModes: filterMatchModes
    };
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

            const updateTableWidth = (el) => {
                !!el && (el.style.width = el.style.minWidth = tableWidth);
            };

            // Reasoning: resize table cells before updating the table width so that it can use existing computed cell widths and adjust only the one column.
            resizeTableCells(newColumnWidth);
            updateTableWidth($refs.table);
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
}

function resizeTableCells(newColumnWidth, nextColumnWidth) {
    let colIndex = getIndex($fields.resizeColumnElement);
    let widths = [];
    let headers = find($refs.table, 'thead[data-pc-section="thead"] > tr > th');

    headers.forEach((header) => widths.push(getOuterWidth(header)));

    destroyStyleElement();
    createStyleElement();

    let innerHTML = '';
    let selector = `[data-pc-name="treetable"][${$attrSelector}] > [data-pc-section="tablecontainer"] > table[data-pc-section="table"]`;

    widths.forEach((width, index) => {
        let colWidth = index === colIndex ? newColumnWidth : nextColumnWidth && index === colIndex + 1 ? nextColumnWidth : width;
        let style = `width: ${colWidth}px !important; max-width: ${colWidth}px !important`;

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

function bindColumnResizeEvents() {
    if (!$fields.documentColumnResizeListener) {
        $fields.documentColumnResizeListener = document.addEventListener('mousemove', (event) => {
            if ($fields.columnResizing) {
                onColumnResize(event);
            }
        });
    }

    if (!$fields.documentColumnResizeEndListener) {
        $fields.documentColumnResizeEndListener = document.addEventListener('mouseup', () => {
            if ($fields.columnResizing) {
                $fields.columnResizing = false;
                onColumnResizeEnd();
            }
        });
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

function onColumnKeyDown(event, col) {
    if ((event.code === 'Enter' || event.code === 'NumpadEnter') && event.currentTarget.nodeName === 'TH' && getAttribute(event.currentTarget, 'data-p-sortable-column')) {
        onColumnHeaderClick(event, col);
    }
}

function hasColumnFilter() {
    if (columns.value) {
        for (let col of columns.value) {
            if (col.children && col.children.filter) {
                return true;
            }
        }
    }

    return false;
}

function hasFilters() {
    return props.filters && Object.keys(props.filters).length > 0 && props.filters.constructor === Object;
}

function hasGlobalFilter() {
    return props.filters && Object.prototype.hasOwnProperty.call(props.filters, 'global');
}

function getItemLabel(node) {
    return node.data.name;
}

function createStyleElement() {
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

function setTabindex(node, index) {
    if (isNodeSelected(node)) {
        $state.hasASelectedNode = true;

        return 0;
    }

    if (props.selectionMode) {
        if (!isNodeSelected(node) && index === 0 && !$state.hasASelectedNode) return 0;
    } else if (!props.selectionMode && index === 0) {
        return 0;
    }

    return -1;
}

register({
    columns,
    headerFilterButtonProps,
    processedData,
    dataToRender,
    empty,
    sorted,
    hasFooter,
    paginatorTop,
    paginatorBottom,
    singleSelectionMode,
    multipleSelectionMode,
    rowSelectionMode,
    totalRecordsLength,
    dataP,
    columnProp,
    ptHeaderCellOptions,
    onNodeToggle,
    onNodeClick,
    nodeKey,
    handleSelectionWithMetaKey,
    handleSelectionWithoutMetaKey,
    onCheckboxChange,
    onRowRightClick,
    isSingleSelectionMode,
    isMultipleSelectionMode,
    onPage,
    resetPage,
    getFilterColumnHeaderClass,
    onColumnHeaderClick,
    addMultiSortField,
    sortSingle,
    sortNodesSingle,
    sortMultiple,
    sortNodesMultiple,
    multisortField,
    filter,
    isFilterMetaObject,
    resolveFilterConstraint,
    isColumnFilterMatched,
    isNodeFilterMatched,
    getActiveFilters,
    cloneFilters,
    onFilterChange,
    onFilterApply,
    findFilteredNodes,
    isFilterMatched,
    isNodeSelected,
    isNodeLeaf,
    createLazyLoadEvent,
    onColumnResizeStart,
    onColumnResize,
    onColumnResizeEnd,
    resizeTableCells,
    bindColumnResizeEvents,
    unbindColumnResizeEvents,
    onColumnKeyDown,
    hasColumnFilter,
    hasFilters,
    hasGlobalFilter,
    getItemLabel,
    createStyleElement,
    destroyStyleElement,
    setTabindex,
    $fields
});

provide('$columns', $state.d_columns);
watch(
    () => props.expandedKeys,
    (newValue) => {
        $state.d_expandedKeys = newValue;
    }
);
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
    () => props.multiSortMeta,
    (newValue) => {
        $state.d_multiSortMeta = newValue;
    }
);
watch(
    () => props.filters,
    (newValue) => {
        $state.d_filters = cloneFilters(newValue);
    },
    { deep: true }
);

finishSetup();

onBeforeUnmount(() => {
    destroyStyleElement();
    $state.d_columns.clear();
});

defineExpose({ resetPage });
</script>
