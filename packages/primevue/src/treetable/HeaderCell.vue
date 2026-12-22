<template>
    <th
        :class="containerClass"
        :style="[containerStyle]"
        @click="onClick"
        @keydown="onKeyDown"
        :tabindex="columnProp('sortable') ? '0' : null"
        :aria-sort="ariaSort"
        role="columnheader"
        v-bind="{ ...getColumnPT('root'), ...getColumnPT('headerCell') }"
        :data-p-sortable-column="columnProp('sortable')"
        :data-p-resizable-column="resizableColumns"
        :data-p-sorted="isColumnSorted()"
        :data-p-frozen-column="columnProp('frozen')"
    >
        <span v-if="resizableColumns && !columnProp('frozen')" :class="cx('columnResizer')" @mousedown="onResizeStart" v-bind="getColumnPT('columnResizer')"></span>
        <div :class="cx('columnHeaderContent')" v-bind="getColumnPT('columnHeaderContent')">
            <component v-if="column.children && column.children.header" :is="column.children.header" :column="column" />
            <span v-if="columnProp('header')" :class="cx('columnTitle')" v-bind="getColumnPT('columnTitle')">{{ columnProp('header') }}</span>
            <span v-if="columnProp('sortable')" v-bind="getColumnPT('sort')">
                <component :is="(column.children && column.children.sorticon) || sortableColumnIcon" :sorted="sortState.sorted" :sortOrder="sortState.sortOrder" :class="cx('sortIcon')" v-bind="getColumnPT('sortIcon')" />
            </span>
            <Badge v-if="isMultiSorted()" :class="cx('pcSortBadge')" v-bind="getColumnPT('pcSortBadge')" :value="getMultiSortMetaIndex() + 1" size="small" />
            <TTColumnFilter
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

defineOptions({ name: 'HeaderCell', components: { Badge, TTColumnFilter: ColumnFilter, SortAltIcon, SortAmountUpAltIcon, SortAmountDownIcon } });

const props = defineProps(headerCellProps);
const $state = reactive({});
const emit = defineEmits(headerCellEmits);
const { cx, ptm, ptmo, $parentInstance, instance, finishSetup } = useComponent({ name: 'HeaderCell', props, state: $state, hostName: 'TreeTable' });
Object.assign($state, {
    styleObject: {}
});
const { styleObject } = toRefs($state);
const $el = useRootElement();

const containerClass = computed(() => {
    return [columnProp('headerClass'), columnProp('class'), cx('headerCell')];
});
const containerStyle = computed(() => {
    let headerStyle = columnProp('headerStyle');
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
            sorted: isColumnSorted(),
            frozen: $parentInstance.scrollable && columnProp('frozen'),
            resizable: props.resizableColumns,
            scrollable: $parentInstance.scrollable,
            showGridlines: $parentInstance.showGridlines,
            size: $parentInstance?.size
        }
    };

    return mergeProps(ptm(`column.${key}`, { column: columnMetaData }), ptm(`column.${key}`, columnMetaData), ptmo(getColumnProp(), key, columnMetaData));
}

function getColumnProp() {
    return props.column.props && props.column.props.pt ? props.column.props.pt : undefined; //@todo:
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

            filterRow.children[index].style['inset-inline-start'] = $state.styleObject['inset-inline-start'];
            filterRow.children[index].style['inset-inline-end'] = $state.styleObject['inset-inline-end'];
        }
    }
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

function onResizeStart(event) {
    emit('column-resizestart', event);
}

function getMultiSortMetaIndex() {
    let index = -1;

    for (let i = 0; i < props.multiSortMeta.length; i++) {
        let meta = props.multiSortMeta[i];

        if (meta.field === columnProp('field') || meta.field === columnProp('sortField')) {
            index = i;
            break;
        }
    }

    return index;
}

function isMultiSorted() {
    return columnProp('sortable') && getMultiSortMetaIndex() > -1;
}

function isColumnSorted() {
    return props.sortMode === 'single' ? props.sortField && (props.sortField === columnProp('field') || props.sortField === columnProp('sortField')) : isMultiSorted();
}

finishSetup({ containerClass, containerStyle, sortState, sortableColumnIcon, ariaSort, columnProp, getColumnPT, getColumnProp, updateStickyPosition, onClick, onKeyDown, onResizeStart, getMultiSortMetaIndex, isMultiSorted, isColumnSorted });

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
