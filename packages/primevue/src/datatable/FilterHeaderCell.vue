<template>
    <th
        v-if="!columnProp('hidden') && (rowGroupMode !== 'subheader' || groupRowsBy !== columnProp('field'))"
        :style="getFilterColumnHeaderStyle"
        :class="getFilterColumnHeaderClass"
        v-bind="{ ...getColumnPT('root'), ...getColumnPT('headerCell') }"
        :data-p-frozen-column="columnProp('frozen')"
    >
        <DTHeaderCheckbox v-if="columnProp('selectionMode') === 'multiple'" :checked="allRowsSelected" :disabled="empty" @change="$emit('checkbox-change', $event)" :column="column" :unstyled="unstyled" :pt="pt" />
        <DTColumnFilter
            v-if="column.children && column.children.filter"
            :field="columnProp('filterField') || columnProp('field')"
            :type="columnProp('dataType')"
            display="row"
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
    </th>
</template>

<script setup>
import { getNextElementSibling, getOuterWidth, getPreviousElementSibling } from '@openuxkit/utils/dom';
import { useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { getVNodeProp } from '@openvue/core/utils';
import { computed, mergeProps, onMounted, onUpdated, reactive, toRefs } from 'vue';
import { filterHeaderCellProps, filterHeaderCellEmits } from './BaseFilterHeaderCell.js';
import ColumnFilter from './ColumnFilter.vue';
import HeaderCheckbox from './HeaderCheckbox.vue';

defineOptions({ name: 'FilterHeaderCell', components: { DTHeaderCheckbox: HeaderCheckbox, DTColumnFilter: ColumnFilter } });

const props = defineProps(filterHeaderCellProps);
const $state = reactive({});
const emit = defineEmits(filterHeaderCellEmits);
const { cx, ptm, ptmo, instance, finishSetup } = useComponent({ name: 'FilterHeaderCell', props, state: $state, hostName: 'DataTable' });
Object.assign($state, {
    styleObject: {}
});
const { styleObject } = toRefs($state);
const $el = useRootElement();

const getFilterColumnHeaderClass = computed(() => {
    return [cx('headerCell', { column: props.column }), columnProp('filterHeaderClass'), columnProp('class')];
});
const getFilterColumnHeaderStyle = computed(() => {
    return columnProp('frozen') ? [columnProp('filterHeaderStyle'), columnProp('style'), $state.styleObject] : [columnProp('filterHeaderStyle'), columnProp('style')];
});

function columnProp(prop) {
    return getVNodeProp(props.column, prop);
}

function getColumnPT(key) {
    if (!props.column) return null;

    const columnMetaData = {
        props: props.column.props,
        parent: {
            instance: instance,
            props: props,
            state: $state
        },
        context: {
            index: props.index
        }
    };

    return mergeProps(ptm(`column.${key}`, { column: columnMetaData }), ptm(`column.${key}`, columnMetaData), ptmo(getColumnProp(), key, columnMetaData));
}

function getColumnProp() {
    return props.column.props && props.column.props.pt ? props.column.props.pt : undefined; //@todo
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
    }
}

finishSetup({ getFilterColumnHeaderClass, getFilterColumnHeaderStyle, columnProp, getColumnPT, getColumnProp, updateStickyPosition });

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
