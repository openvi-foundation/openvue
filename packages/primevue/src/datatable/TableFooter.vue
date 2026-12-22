<template>
    <tfoot
        v-if="hasFooter"
        :class="cx('tfoot')"
        :style="sx('tfoot')"
        role="rowgroup"
        v-bind="columnGroup ? { ...ptm('tfoot', ptmTFootOptions), ...getColumnGroupPT('root') } : ptm('tfoot', ptmTFootOptions)"
        :data-p-scrollable="$parentInstance?.$parentInstance?.scrollable"
        data-pc-section="tfoot"
    >
        <tr v-if="!columnGroup" role="row" v-bind="ptm('footerRow')">
            <template v-for="(col, i) of columns" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i">
                <DTFooterCell v-if="!columnProp(col, 'hidden')" :column="col" :pt="pt" />
            </template>
        </tr>
        <template v-else>
            <tr v-for="(row, i) of getFooterRows()" :key="i" role="row" v-bind="{ ...ptm('footerRow'), ...getRowPT(row, 'root', i) }">
                <template v-for="(col, j) of getFooterColumns(row)" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || j">
                    <DTFooterCell v-if="!columnProp(col, 'hidden')" :column="col" :index="i" :pt="pt" />
                </template>
            </tr>
        </template>
    </tfoot>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import { HelperSet, getVNodeProp } from '@openvue/core/utils';
import { computed, mergeProps, onBeforeUnmount, provide, reactive, toRefs } from 'vue';
import { tableFooterProps } from './BaseTableFooter.js';
import FooterCell from './FooterCell.vue';

defineOptions({ name: 'TableFooter', components: { DTFooterCell: FooterCell } });

const props = defineProps(tableFooterProps);
const $state = reactive({});
const { cx, ptm, ptmo, sx, $parentInstance, instance, finishSetup } = useComponent({ name: 'TableFooter', props, state: $state, hostName: 'DataTable' });
Object.assign($state, {
    d_footerRows: new HelperSet({ type: 'Row' }),
    d_footerColumns: new HelperSet({ type: 'Column' })
});
const { d_footerRows, d_footerColumns } = toRefs($state);

const hasFooter = computed(() => {
    let hasFooter = false;

    if (props.columnGroup) {
        hasFooter = true;
    } else if (props.columns) {
        for (let col of props.columns) {
            if (columnProp(col, 'footer') || (col.children && col.children.footer)) {
                hasFooter = true;
                break;
            }
        }
    }

    return hasFooter;
});
const ptmTFootOptions = computed(() => {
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
            type: 'footer',
            scrollable: ptmTFootOptions.value.context.scrollable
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

function getFooterRows() {
    return $state.d_footerRows?.get(props.columnGroup, props.columnGroup.children);
}

function getFooterColumns(row) {
    return $state.d_footerColumns?.get(row, row.children);
}

finishSetup({ hasFooter, ptmTFootOptions, columnProp, getColumnGroupPT, getColumnGroupProps, getRowPT, getRowProp, getFooterRows, getFooterColumns });

provide('$rows', $state.d_footerRows);
provide('$columns', $state.d_footerColumns);
onBeforeUnmount(() => {
    $state.d_footerRows.clear();
    $state.d_footerColumns.clear();
});
</script>
