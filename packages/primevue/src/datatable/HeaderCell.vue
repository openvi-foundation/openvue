<template>
    <th
        :style="containerStyle"
        :class="containerClass"
        :tabindex="columnProp('sortable') ? '0' : null"
        role="columnheader"
        :colspan="columnProp('colspan')"
        :rowspan="columnProp('rowspan')"
        :aria-sort="ariaSort"
        @click="onClick"
        @keydown="onKeyDown"
        @mousedown="onMouseDown"
        @dragstart="onDragStart"
        @dragover="onDragOver"
        @dragleave="onDragLeave"
        @drop="onDrop"
        v-bind="{ ...getColumnPT('root'), ...getColumnPT('headerCell') }"
        :data-p-sortable-column="columnProp('sortable')"
        :data-p-resizable-column="resizableColumns"
        :data-p-sorted="isColumnSorted()"
        :data-p-filter-column="filterColumn"
        :data-p-frozen-column="columnProp('frozen')"
        :data-p-reorderable-column="reorderableColumns"
    >
        <span v-if="resizableColumns && !columnProp('frozen')" :class="cx('columnResizer')" @mousedown="onResizeStart" v-bind="getColumnPT('columnResizer')"></span>
        <div :class="cx('columnHeaderContent')" v-bind="getColumnPT('columnHeaderContent')">
            <component v-if="column.children && column.children.header" :is="column.children.header" :column="column" />
            <span v-if="columnProp('header')" :class="cx('columnTitle')" v-bind="getColumnPT('columnTitle')">{{ columnProp('header') }}</span>
            <span v-if="columnProp('sortable')" v-bind="getColumnPT('sort')">
                <component :is="(column.children && column.children.sorticon) || sortableColumnIcon" :sorted="sortState.sorted" :sortOrder="sortState.sortOrder" :class="cx('sortIcon')" v-bind="getColumnPT('sorticon')" />
            </span>
            <Badge v-if="isMultiSorted()" :class="cx('pcSortBadge')" :pt="getColumnPT('pcSortBadge')" :value="getBadgeValue()" size="small" />
            <DTHeaderCheckbox
                v-if="columnProp('selectionMode') === 'multiple' && filterDisplay !== 'row'"
                :checked="allRowsSelected"
                @change="onHeaderCheckboxChange"
                :disabled="empty"
                :headerCheckboxIconTemplate="column.children && column.children.headercheckboxicon"
                :column="column"
                :unstyled="unstyled"
                :pt="pt"
            />
            <DTColumnFilter
                v-if="filterDisplay === 'menu' && column.children && column.children.filter"
                :field="columnProp('filterField') || columnProp('field')"
                :type="columnProp('dataType')"
                display="menu"
                :showMenu="columnProp('showFilterMenu')"
                :filterElement="column.children && column.children.filter"
                :filterHeaderTemplate="column.children && column.children.filterheader"
                :filterFooterTemplate="column.children && column.children.filterfooter"
                :filterClearTemplate="column.children && column.children.filterclear"
                :filterApplyTemplate="column.children && column.children.filterapply"
                :filterIconTemplate="column.children && column.children.filtericon"
                :filterAddIconTemplate="column.children && column.children.filteraddicon"
                :filterRemoveIconTemplate="column.children && column.children.filterremoveicon"
                :filterClearIconTemplate="column.children && column.children.filterclearicon"
                :filters="filters"
                :filtersStore="filtersStore"
                :filterInputProps="filterInputProps"
                :filterButtonProps="filterButtonProps"
                @filter-change="$emit('filter-change', $event)"
                @filter-apply="$emit('filter-apply')"
                :filterMenuStyle="columnProp('filterMenuStyle')"
                :filterMenuClass="columnProp('filterMenuClass')"
                :showOperator="columnProp('showFilterOperator')"
                :showClearButton="columnProp('showClearButton')"
                :showApplyButton="columnProp('showApplyButton')"
                :showMatchModes="columnProp('showFilterMatchModes')"
                :showAddButton="columnProp('showAddButton')"
                :matchModeOptions="columnProp('filterMatchModeOptions')"
                :maxConstraints="columnProp('maxConstraints')"
                @operator-change="$emit('operator-change', $event)"
                @matchmode-change="$emit('matchmode-change', $event)"
                @constraint-add="$emit('constraint-add', $event)"
                @constraint-remove="$emit('constraint-remove', $event)"
                @apply-click="$emit('apply-click', $event)"
                :column="column"
                :unstyled="unstyled"
                :pt="pt"
            />
        </div>
    </th>
</template>

<script setup>
import { getAttribute, getIndex, getNextElementSibling, getOuterWidth, getPreviousElementSibling } from '@openuxkit/utils/dom';
import { useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { getVNodeProp } from '@openvue/core/utils';
import SortAltIcon from '@openvue/icons/sortalt';
import SortAmountDownIcon from '@openvue/icons/sortamountdown';
import SortAmountUpAltIcon from '@openvue/icons/sortamountupalt';
import Badge from 'openvue/badge';
import { computed, mergeProps, onMounted, onUpdated, reactive, toRefs } from 'vue';
import { headerCellProps, headerCellEmits } from './BaseHeaderCell.js';
import ColumnFilter from './ColumnFilter.vue';
import HeaderCheckbox from './HeaderCheckbox.vue';

defineOptions({ name: 'HeaderCell', components: { Badge, DTHeaderCheckbox: HeaderCheckbox, DTColumnFilter: ColumnFilter, SortAltIcon, SortAmountUpAltIcon, SortAmountDownIcon } });

const props = defineProps(headerCellProps);
const $state = reactive({});
const emit = defineEmits(headerCellEmits);
const { cx, ptm, ptmo, $parentInstance, instance, finishSetup } = useComponent({ name: 'HeaderCell', props, state: $state, hostName: 'DataTable' });
Object.assign($state, {
    styleObject: {}
});
const { styleObject } = toRefs($state);
const $el = useRootElement();

const containerClass = computed(() => {
    return [cx('headerCell'), props.filterColumn ? columnProp('filterHeaderClass') : columnProp('headerClass'), columnProp('class')];
});
const containerStyle = computed(() => {
    let headerStyle = props.filterColumn ? columnProp('filterHeaderStyle') : columnProp('headerStyle');
    let columnStyle = columnProp('style');

    return columnProp('frozen') ? [columnStyle, headerStyle, $state.styleObject] : [columnStyle, headerStyle];
});
const sortState = computed(() => {
    let sorted = false;
    let sortOrder = null;

    if (props.sortMode === 'single') {
        sorted = props.sortField && (props.sortField === columnProp('field') || props.sortField === columnProp('sortField'));
        sortOrder = sorted ? props.sortOrder : 0;
    } else if (props.sortMode === 'multiple') {
        let metaIndex = getMultiSortMetaIndex();

        if (metaIndex > -1) {
            sorted = true;
            sortOrder = props.multiSortMeta[metaIndex].order;
        }
    }

    return {
        sorted,
        sortOrder
    };
});
const sortableColumnIcon = computed(() => {
    const { sorted, sortOrder } = sortState.value;

    if (!sorted) return SortAltIcon;
    else if (sorted && sortOrder > 0) return SortAmountUpAltIcon;
    else if (sorted && sortOrder < 0) return SortAmountDownIcon;

    return null;
});
const ariaSort = computed(() => {
    if (columnProp('sortable')) {
        const { sorted, sortOrder } = sortState.value;

        if (sorted && sortOrder < 0) return 'descending';
        else if (sorted && sortOrder > 0) return 'ascending';
        else return 'none';
    } else {
        return null;
    }
});

function columnProp(prop) {
    return getVNodeProp(props.column, prop);
}

function getColumnPT(key) {
    const columnMetaData = {
        props: props.column.props,
        parent: {
            instance: instance,
            props: props,
            state: $state
        },
        context: {
            index: props.index,
            sortable: columnProp('sortable') === '' || columnProp('sortable'),
            sorted: isColumnSorted(),
            resizable: props.resizableColumns,
            size: $parentInstance?.$parentInstance?.size,
            showGridlines: $parentInstance?.$parentInstance?.showGridlines || false
        }
    };

    return mergeProps(ptm(`column.${key}`, { column: columnMetaData }), ptm(`column.${key}`, columnMetaData), ptmo(getColumnProp(), key, columnMetaData));
}

function getColumnProp() {
    return props.column.props && props.column.props.pt ? props.column.props.pt : undefined; //@todo:
}

function onClick(event) {
    emit('column-click', { originalEvent: event, column: props.column });
}

function onKeyDown(event) {
    if ((event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space') && event.currentTarget.nodeName === 'TH' && getAttribute(event.currentTarget, 'data-p-sortable-column')) {
        emit('column-click', { originalEvent: event, column: props.column });
        event.preventDefault();
    }
}

function onMouseDown(event) {
    emit('column-mousedown', { originalEvent: event, column: props.column });
}

function onDragStart(event) {
    emit('column-dragstart', { originalEvent: event, column: props.column });
}

function onDragOver(event) {
    emit('column-dragover', { originalEvent: event, column: props.column });
}

function onDragLeave(event) {
    emit('column-dragleave', { originalEvent: event, column: props.column });
}

function onDrop(event) {
    emit('column-drop', { originalEvent: event, column: props.column });
}

function onResizeStart(event) {
    emit('column-resizestart', event);
}

function getMultiSortMetaIndex() {
    return props.multiSortMeta.findIndex((meta) => meta.field === columnProp('field') || meta.field === columnProp('sortField'));
}

function getBadgeValue() {
    let index = getMultiSortMetaIndex();

    return props.groupRowsBy && props.groupRowsBy === props.groupRowSortField && index > -1 ? index : index + 1;
}

function isMultiSorted() {
    return props.sortMode === 'multiple' && columnProp('sortable') && getMultiSortMetaIndex() > -1;
}

function isColumnSorted() {
    return props.sortMode === 'single' ? props.sortField && (props.sortField === columnProp('field') || props.sortField === columnProp('sortField')) : isMultiSorted();
}

function updateStickyPosition() {
    if (columnProp('frozen')) {
        let align = columnProp('alignFrozen');

        if (align === 'right') {
            let pos = 0;
            let next = getNextElementSibling($el.value, '[data-p-frozen-column="true"]');

            if (next) {
                pos = getOuterWidth(next) + parseFloat(next.style['inset-inline-end'] || 0);
            }

            $state.styleObject.insetInlineEnd = pos + 'px';
        } else {
            let pos = 0;
            let prev = getPreviousElementSibling($el.value, '[data-p-frozen-column="true"]');

            if (prev) {
                pos = getOuterWidth(prev) + parseFloat(prev.style['inset-inline-start'] || 0);
            }

            $state.styleObject.insetInlineStart = pos + 'px';
        }

        let filterRow = $el.value.parentElement.nextElementSibling;

        if (filterRow) {
            let index = getIndex($el.value);

            if (filterRow.children[index]) {
                filterRow.children[index].style['inset-inline-start'] = $state.styleObject['inset-inline-start'];
                filterRow.children[index].style['inset-inline-end'] = $state.styleObject['inset-inline-end'];
            }
        }
    }
}

function onHeaderCheckboxChange(event) {
    emit('checkbox-change', event);
}

finishSetup({
    containerClass,
    containerStyle,
    sortState,
    sortableColumnIcon,
    ariaSort,
    columnProp,
    getColumnPT,
    getColumnProp,
    onClick,
    onKeyDown,
    onMouseDown,
    onDragStart,
    onDragOver,
    onDragLeave,
    onDrop,
    onResizeStart,
    getMultiSortMetaIndex,
    getBadgeValue,
    isMultiSorted,
    isColumnSorted,
    updateStickyPosition,
    onHeaderCheckboxChange
});

onMounted(() => {
    if (columnProp('frozen')) {
        updateStickyPosition();
    }
});
onUpdated(() => {
    if (columnProp('frozen')) {
        updateStickyPosition();
    }
});
</script>
