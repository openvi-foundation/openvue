<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <div v-if="$slots.header" :class="cx('header')" v-bind="ptm('header')">
            <slot name="header"></slot>
        </div>
        <DVPaginator
            v-if="paginatorTop"
            :rows="d_rows"
            :first="d_first"
            :totalRecords="getTotalRecords"
            :pageLinkSize="pageLinkSize"
            :template="paginatorTemplate"
            :rowsPerPageOptions="rowsPerPageOptions"
            :currentPageReportTemplate="currentPageReportTemplate"
            :class="cx('pcPaginator', { position: 'top' })"
            :alwaysShow="alwaysShowPaginator"
            @page="onPage($event)"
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
        </DVPaginator>
        <div :class="cx('content')" v-bind="ptm('content')">
            <template v-if="!empty">
                <slot v-if="$slots.list && layout === 'list'" name="list" :items="items"></slot>
                <slot v-if="$slots.grid && layout === 'grid'" name="grid" :items="items"></slot>
            </template>
            <div v-else :class="cx('emptyMessage')" v-bind="ptm('emptyMessage')">
                <slot name="empty" :layout="layout">
                    {{ emptyMessageText }}
                </slot>
            </div>
        </div>
        <DVPaginator
            v-if="paginatorBottom"
            :rows="d_rows"
            :first="d_first"
            :totalRecords="getTotalRecords"
            :pageLinkSize="pageLinkSize"
            :template="paginatorTemplate"
            :rowsPerPageOptions="rowsPerPageOptions"
            :currentPageReportTemplate="currentPageReportTemplate"
            :class="cx('pcPaginator', { position: 'bottom' })"
            :alwaysShow="alwaysShowPaginator"
            @page="onPage($event)"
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
        </DVPaginator>
        <div v-if="$slots.footer" :class="cx('footer')" v-bind="ptm('footer')">
            <slot name="footer"></slot>
        </div>
    </div>
</template>

<script setup>
import { localeComparator, resolveFieldData, sort as _sort } from '@openuxkit/utils/object';
import { useComponent } from '@openvue/core/usecomponent';
import DataViewStyle from 'openvue/dataview/style';
import Paginator from 'openvue/paginator';
import { computed, reactive, toRefs, watch } from 'vue';
import { dataViewProps, dataViewEmits } from './BaseDataView.js';

defineOptions({ name: 'DataView', inheritAttrs: false, components: { DVPaginator: Paginator } });

const props = defineProps(dataViewProps);
const $state = reactive({});
const emit = defineEmits(dataViewEmits);
const { cx, ptm, ptmi, getPrimeVue, register, finishSetup } = useComponent({ name: 'DataView', props, state: $state, style: DataViewStyle, provides: ['$pcDataView'] });
Object.assign($state, {
    d_first: props.first,
    d_rows: props.rows
});
const { d_first, d_rows } = toRefs($state);

const getTotalRecords = computed(() => {
    if (props.totalRecords) return props.totalRecords;
    else return props.value ? props.value.length : 0;
});
const empty = computed(() => {
    return !props.value || props.value.length === 0;
});
const emptyMessageText = computed(() => {
    return getPrimeVue().config?.locale?.emptyMessage || '';
});
const paginatorTop = computed(() => {
    return props.paginator && (props.paginatorPosition !== 'bottom' || props.paginatorPosition === 'both');
});
const paginatorBottom = computed(() => {
    return props.paginator && (props.paginatorPosition !== 'top' || props.paginatorPosition === 'both');
});
const items = computed(() => {
    if (props.value && props.value.length) {
        let data = props.value;

        if (data && data.length && props.sortField) {
            data = sort();
        }

        if (props.paginator) {
            const first = props.lazy ? 0 : $state.d_first;

            return data.slice(first, first + $state.d_rows);
        } else {
            return data;
        }
    } else {
        return null;
    }
});

function getKey(item, index) {
    return props.dataKey ? resolveFieldData(item, props.dataKey) : index;
}

function onPage(event) {
    $state.d_first = event.first;
    $state.d_rows = event.rows;

    emit('update:first', $state.d_first);
    emit('update:rows', $state.d_rows);
    emit('page', event);
}

function sort() {
    if (props.value) {
        const value = [...props.value];
        const comparer = localeComparator();

        value.sort((data1, data2) => {
            let value1 = resolveFieldData(data1, props.sortField);
            let value2 = resolveFieldData(data2, props.sortField);

            return _sort(value1, value2, props.sortOrder, comparer);
        });

        return value;
    } else {
        return null;
    }
}

function resetPage() {
    $state.d_first = 0;
    emit('update:first', $state.d_first);
}

register({ getTotalRecords, empty, emptyMessageText, paginatorTop, paginatorBottom, items, getKey, onPage, sort, resetPage });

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
    () => {
        resetPage();
    }
);
watch(
    () => props.sortOrder,
    () => {
        resetPage();
    }
);

finishSetup();

defineExpose({ resetPage });
</script>
