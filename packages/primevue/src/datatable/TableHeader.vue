<template>
    <thead
        :class="cx('thead')"
        :style="sx('thead')"
        role="rowgroup"
        v-bind="columnGroup ? { ...ptm('thead', ptmTHeadOptions), ...getColumnGroupPT('root') } : ptm('thead', ptmTHeadOptions)"
        :data-p-scrollable="$parentInstance?.$parentInstance?.scrollable"
        data-pc-section="thead"
    >
        <template v-if="!columnGroup">
            <tr role="row" v-bind="ptm('headerRow')">
                <template v-for="(col, i) of columns" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i">
                    <DTHeaderCell
                        v-if="!columnProp(col, 'hidden') && (rowGroupMode !== 'subheader' || groupRowsBy !== columnProp(col, 'field'))"
                        :column="col"
                        :index="i"
                        @column-click="$emit('column-click', $event)"
                        @column-mousedown="$emit('column-mousedown', $event)"
                        @column-dragstart="$emit('column-dragstart', $event)"
                        @column-dragover="$emit('column-dragover', $event)"
                        @column-dragleave="$emit('column-dragleave', $event)"
                        @column-drop="$emit('column-drop', $event)"
                        :groupRowsBy="groupRowsBy"
                        :groupRowSortField="groupRowSortField"
                        :reorderableColumns="reorderableColumns"
                        :resizableColumns="resizableColumns"
                        @column-resizestart="$emit('column-resizestart', $event)"
                        :sortMode="sortMode"
                        :sortField="sortField"
                        :sortOrder="sortOrder"
                        :multiSortMeta="multiSortMeta"
                        :allRowsSelected="allRowsSelected"
                        :empty="empty"
                        @checkbox-change="$emit('checkbox-change', $event)"
                        :filters="filters"
                        :filterDisplay="filterDisplay"
                        :filtersStore="filtersStore"
                        :filterInputProps="filterInputProps"
                        :filterButtonProps="filterButtonProps"
                        :first="first"
                        @filter-change="$emit('filter-change', $event)"
                        @filter-apply="$emit('filter-apply')"
                        @operator-change="$emit('operator-change', $event)"
                        @matchmode-change="$emit('matchmode-change', $event)"
                        @constraint-add="$emit('constraint-add', $event)"
                        @constraint-remove="$emit('constraint-remove', $event)"
                        @apply-click="$emit('apply-click', $event)"
                        :unstyled="unstyled"
                        :pt="pt"
                    />
                </template>
            </tr>
        </template>
        <template v-else>
            <tr v-for="(row, i) of getHeaderRows()" :key="i" role="row" v-bind="{ ...ptm('headerRow'), ...getRowPT(row, 'root', i) }">
                <template v-for="(col, j) of getHeaderColumns(row)" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || j">
                    <DTHeaderCell
                        v-if="!columnProp(col, 'hidden') && (rowGroupMode !== 'subheader' || groupRowsBy !== columnProp(col, 'field')) && typeof col.children !== 'string'"
                        :column="col"
                        @column-click="$emit('column-click', $event)"
                        @column-mousedown="$emit('column-mousedown', $event)"
                        :groupRowsBy="groupRowsBy"
                        :groupRowSortField="groupRowSortField"
                        :sortMode="sortMode"
                        :sortField="sortField"
                        :sortOrder="sortOrder"
                        :multiSortMeta="multiSortMeta"
                        :allRowsSelected="allRowsSelected"
                        :empty="empty"
                        @checkbox-change="$emit('checkbox-change', $event)"
                        :filters="filters"
                        :filterDisplay="filterDisplay"
                        :filtersStore="filtersStore"
                        :filterInputProps="filterInputProps"
                        :filterButtonProps="filterButtonProps"
                        @filter-change="$emit('filter-change', $event)"
                        @filter-apply="$emit('filter-apply')"
                        @operator-change="$emit('operator-change', $event)"
                        @matchmode-change="$emit('matchmode-change', $event)"
                        @constraint-add="$emit('constraint-add', $event)"
                        @constraint-remove="$emit('constraint-remove', $event)"
                        @apply-click="$emit('apply-click', $event)"
                        :unstyled="unstyled"
                        :pt="pt"
                    />
                </template>
            </tr>
        </template>
        <tr v-if="filterDisplay === 'row'" role="row" v-bind="ptm('headerRow')">
            <template v-for="(col, i) of columns" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i">
                <DTFilterHeaderCell
                    v-if="!columnProp(col, 'hidden') && (rowGroupMode !== 'subheader' || groupRowsBy !== columnProp(col, 'field'))"
                    :column="col"
                    :index="i"
                    :allRowsSelected="allRowsSelected"
                    :empty="empty"
                    display="row"
                    :filters="filters"
                    :filtersStore="filtersStore"
                    :filterInputProps="filterInputProps"
                    :filterButtonProps="filterButtonProps"
                    @filter-change="$emit('filter-change', $event)"
                    @filter-apply="$emit('filter-apply')"
                    @operator-change="$emit('operator-change', $event)"
                    @matchmode-change="$emit('matchmode-change', $event)"
                    @constraint-add="$emit('constraint-add', $event)"
                    @constraint-remove="$emit('constraint-remove', $event)"
                    @apply-click="$emit('apply-click', $event)"
                    @checkbox-change="$emit('checkbox-change', $event)"
                    :unstyled="unstyled"
                    :pt="pt"
                />
            </template>
        </tr>
    </thead>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import { HelperSet, getVNodeProp } from '@openvue/core/utils';
import { computed, mergeProps, onBeforeUnmount, provide, reactive, toRefs } from 'vue';
import { tableHeaderProps, tableHeaderEmits } from './BaseTableHeader.js';
import FilterHeaderCell from './FilterHeaderCell.vue';
import HeaderCell from './HeaderCell.vue';

defineOptions({ name: 'TableHeader', components: { DTHeaderCell: HeaderCell, DTFilterHeaderCell: FilterHeaderCell } });

const props = defineProps(tableHeaderProps);
const $state = reactive({});
const emit = defineEmits(tableHeaderEmits);
const { cx, ptm, ptmo, sx, $parentInstance, instance, finishSetup } = useComponent({ name: 'TableHeader', props, state: $state, hostName: 'DataTable' });
Object.assign($state, {
    d_headerRows: new HelperSet({ type: 'Row' }),
    d_headerColumns: new HelperSet({ type: 'Column' })
});
const { d_headerRows, d_headerColumns } = toRefs($state);

const ptmTHeadOptions = computed(() => {
    return {
        context: {
            scrollable: $parentInstance?.$parentInstance?.scrollable
        }
    };
});

function columnProp(col, prop) {
    return getVNodeProp(col, prop);
}

function getColumnGroupPT(key) {
    const columnGroupMetaData = {
        props: getColumnGroupProps(),
        parent: {
            instance: instance,
            props: props,
            state: $state
        },
        context: {
            type: 'header',
            scrollable: $parentInstance?.$parentInstance?.scrollable
        }
    };

    return mergeProps(ptm(`columnGroup.${key}`, { columnGroup: columnGroupMetaData }), ptm(`columnGroup.${key}`, columnGroupMetaData), ptmo(getColumnGroupProps(), key, columnGroupMetaData));
}

function getColumnGroupProps() {
    return props.columnGroup && props.columnGroup.props && props.columnGroup.props.pt ? props.columnGroup.props.pt : undefined; //@todo
}

function getRowPT(row, key, index) {
    const rowMetaData = {
        props: row.props,
        parent: {
            instance: instance,
            props: props,
            state: $state
        },
        context: {
            index
        }
    };

    return mergeProps(ptm(`row.${key}`, { row: rowMetaData }), ptm(`row.${key}`, rowMetaData), ptmo(getRowProp(row), key, rowMetaData));
}

function getRowProp(row) {
    return row.props && row.props.pt ? row.props.pt : undefined; //@todo
}

function getColumnPT(column, key, index) {
    const columnMetaData = {
        props: column.props,
        parent: {
            instance: instance,
            props: props,
            state: $state
        },
        context: {
            index
        }
    };

    return mergeProps(ptm(`column.${key}`, { column: columnMetaData }), ptm(`column.${key}`, columnMetaData), ptmo(getColumnProp(column), key, columnMetaData));
}

function getColumnProp(column) {
    return column.props && column.props.pt ? column.props.pt : undefined; //@todo
}

function getFilterColumnHeaderClass(column) {
    return [cx('headerCell', { column }), columnProp(column, 'filterHeaderClass'), columnProp(column, 'class')];
}

function getFilterColumnHeaderStyle(column) {
    return [columnProp(column, 'filterHeaderStyle'), columnProp(column, 'style')];
}

function getHeaderRows() {
    return $state.d_headerRows?.get(props.columnGroup, props.columnGroup.children);
}

function getHeaderColumns(row) {
    return $state.d_headerColumns?.get(row, row.children);
}

finishSetup({ ptmTHeadOptions, columnProp, getColumnGroupPT, getColumnGroupProps, getRowPT, getRowProp, getColumnPT, getColumnProp, getFilterColumnHeaderClass, getFilterColumnHeaderStyle, getHeaderRows, getHeaderColumns });

provide('$rows', $state.d_headerRows);
provide('$columns', $state.d_headerColumns);
onBeforeUnmount(() => {
    $state.d_headerRows.clear();
    $state.d_headerColumns.clear();
});
</script>
