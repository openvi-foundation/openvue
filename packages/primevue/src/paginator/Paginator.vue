<template>
    <nav v-if="alwaysShow ? true : pageLinks && pageLinks.length > 1" v-bind="ptmi('paginatorContainer')">
        <div v-for="(value, key) in templateItems" :key="key" ref="paginator" :class="cx('paginator', { key })" v-bind="ptm('root')">
            <slot
                v-if="$slots.container"
                name="container"
                :first="d_first + 1"
                :last="last"
                :rows="d_rows"
                :page="page"
                :pageCount="pageCount"
                :pageLinks="pageLinks"
                :totalRecords="totalRecords"
                :firstPageCallback="changePageToFirst"
                :lastPageCallback="changePageToLast"
                :prevPageCallback="changePageToPrev"
                :nextPageCallback="changePageToNext"
                :rowChangeCallback="onRowChange"
                :changePageCallback="changePage"
            />
            <template v-else>
                <div v-if="$slots.start" :class="cx('contentStart')" v-bind="ptm('contentStart')">
                    <slot name="start" :state="currentState"></slot>
                </div>
                <div :class="cx('content')" v-bind="ptm('content')">
                    <template v-for="item in value" :key="item">
                        <FirstPageLink
                            v-if="item === 'FirstPageLink'"
                            :aria-label="getAriaLabel('firstPageLabel')"
                            :template="$slots.firsticon || $slots.firstpagelinkicon"
                            @click="changePageToFirst($event)"
                            :disabled="isFirstPage || empty"
                            :unstyled="unstyled"
                            :pt="pt"
                        />
                        <PrevPageLink
                            v-else-if="item === 'PrevPageLink'"
                            :aria-label="getAriaLabel('prevPageLabel')"
                            :template="$slots.previcon || $slots.prevpagelinkicon"
                            @click="changePageToPrev($event)"
                            :disabled="isFirstPage || empty"
                            :unstyled="unstyled"
                            :pt="pt"
                        />
                        <NextPageLink
                            v-else-if="item === 'NextPageLink'"
                            :aria-label="getAriaLabel('nextPageLabel')"
                            :template="$slots.nexticon || $slots.nextpagelinkicon"
                            @click="changePageToNext($event)"
                            :disabled="isLastPage || empty"
                            :unstyled="unstyled"
                            :pt="pt"
                        />
                        <LastPageLink
                            v-else-if="item === 'LastPageLink'"
                            :aria-label="getAriaLabel('lastPageLabel')"
                            :template="$slots.lasticon || $slots.lastpagelinkicon"
                            @click="changePageToLast($event)"
                            :disabled="isLastPage || empty"
                            :unstyled="unstyled"
                            :pt="pt"
                        />
                        <PageLinks v-else-if="item === 'PageLinks'" :aria-label="getAriaLabel('pageLabel')" :value="pageLinks" :page="page" @click="changePageLink($event)" :unstyled="unstyled" :pt="pt" />
                        <CurrentPageReport
                            v-else-if="item === 'CurrentPageReport'"
                            aria-live="polite"
                            :template="currentPageReportTemplate"
                            :currentPage="currentPage"
                            :page="page"
                            :pageCount="pageCount"
                            :first="d_first"
                            :rows="d_rows"
                            :totalRecords="totalRecords"
                            :unstyled="unstyled"
                            :pt="pt"
                        />
                        <RowsPerPageDropdown
                            v-else-if="item === 'RowsPerPageDropdown' && rowsPerPageOptions"
                            :aria-label="getAriaLabel('rowsPerPageLabel')"
                            :rows="d_rows"
                            :options="rowsPerPageOptions"
                            @rows-change="onRowChange($event)"
                            :disabled="empty"
                            :templates="$slots"
                            :unstyled="unstyled"
                            :pt="pt"
                        />
                        <JumpToPageDropdown
                            v-else-if="item === 'JumpToPageDropdown'"
                            :aria-label="getAriaLabel('jumpToPageDropdownLabel')"
                            :page="page"
                            :pageCount="pageCount"
                            @page-change="changePage($event)"
                            :disabled="empty"
                            :templates="$slots"
                            :unstyled="unstyled"
                            :pt="pt"
                        />
                        <JumpToPageInput v-else-if="item === 'JumpToPageInput'" :page="currentPage" @page-change="changePage($event)" :disabled="empty" :unstyled="unstyled" :pt="pt" />
                    </template>
                </div>
                <div v-if="$slots.end" :class="cx('contentEnd')" v-bind="ptm('contentEnd')">
                    <slot name="end" :state="currentState"></slot>
                </div>
            </template>
        </div>
    </nav>
</template>

<script setup>
import { setAttribute } from '@openuxkit/utils/dom';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import PaginatorStyle from 'openvue/paginator/style';
import { computed, onMounted, reactive, toRefs, watch } from 'vue';
import { paginatorProps, paginatorEmits } from './BasePaginator.js';
import CurrrentPageReport from './CurrentPageReport.vue';
import FirstPageLink from './FirstPageLink.vue';
import JumpToPageDropdown from './JumpToPageDropdown.vue';
import JumpToPageInput from './JumpToPageInput.vue';
import LastPageLink from './LastPageLink.vue';
import NextPageLink from './NextPageLink.vue';
import PageLinks from './PageLinks.vue';
import PrevPageLink from './PrevPageLink.vue';
import RowsPerPageDropdown from './RowsPerPageDropdown.vue';

defineOptions({ name: 'Paginator', inheritAttrs: false, components: { CurrentPageReport: CurrrentPageReport, FirstPageLink, LastPageLink, NextPageLink, PageLinks, PrevPageLink, RowsPerPageDropdown, JumpToPageDropdown, JumpToPageInput } });

const props = defineProps(paginatorProps);
const $state = reactive({});
const emit = defineEmits(paginatorEmits);
const { cx, ptm, ptmi, isUnstyled, $attrSelector, getPrimeVue, register, finishSetup } = useComponent({ name: 'Paginator', props, state: $state, style: PaginatorStyle, provides: ['$pcPaginator'] });
Object.assign($state, {
    d_first: props.first,
    d_rows: props.rows
});
const { d_first, d_rows } = toRefs($state);
const $refs = useTemplateRefs(['paginator']);
const $fields = {
    styleElement: undefined
};

const templateItems = computed(() => {
    let keys = {};

    if (hasBreakpoints()) {
        // copy: the template object belongs to the caller (and may be shared, e.g. DataTable's top + bottom paginators)
        keys = { ...props.template };

        if (!keys.default) {
            keys.default = 'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown';
        }

        for (const item in keys) {
            keys[item] = props.template[item].split(' ').map((value) => {
                return value.trim();
            });
        }

        return keys;
    }

    keys['default'] = props.template.split(' ').map((value) => {
        return value.trim();
    });

    return keys;
});
const page = computed(() => {
    return Math.floor($state.d_first / $state.d_rows);
});
const pageCount = computed(() => {
    return Math.ceil(props.totalRecords / $state.d_rows);
});
const isFirstPage = computed(() => {
    return page.value === 0;
});
const isLastPage = computed(() => {
    return page.value === pageCount.value - 1;
});
const calculatePageLinkBoundaries = computed(() => {
    const numberOfPages = pageCount.value;
    const visiblePages = Math.min(props.pageLinkSize, numberOfPages);

    //calculate range, keep current in middle if necessary
    let start = Math.max(0, Math.ceil(page.value - visiblePages / 2));
    let end = Math.min(numberOfPages - 1, start + visiblePages - 1);

    //check when approaching to last page
    const delta = props.pageLinkSize - (end - start + 1);

    start = Math.max(0, start - delta);

    return [start, end];
});
const pageLinks = computed(() => {
    let pageLinks = [];
    let boundaries = calculatePageLinkBoundaries.value;
    let start = boundaries[0];
    let end = boundaries[1];

    for (var i = start; i <= end; i++) {
        pageLinks.push(i + 1);
    }

    return pageLinks;
});
const currentState = computed(() => {
    return {
        page: page.value,
        first: $state.d_first,
        rows: $state.d_rows
    };
});
const empty = computed(() => {
    return pageCount.value === 0;
});
const currentPage = computed(() => {
    return pageCount.value > 0 ? page.value + 1 : 0;
});
const last = computed(() => {
    return Math.min($state.d_first + props.rows, props.totalRecords);
});

function changePage(p) {
    const pc = pageCount.value;

    if (p >= 0 && p < pc) {
        $state.d_first = $state.d_rows * p;
        const state = {
            page: p,
            first: $state.d_first,
            rows: $state.d_rows,
            pageCount: pc
        };

        emit('update:first', $state.d_first);
        emit('update:rows', $state.d_rows);
        emit('page', state);
    }
}

function changePageToFirst(event) {
    if (!isFirstPage.value) {
        changePage(0);
    }

    event.preventDefault();
}

function changePageToPrev(event) {
    changePage(page.value - 1);
    event.preventDefault();
}

function changePageLink(event) {
    changePage(event.value - 1);
    event.originalEvent.preventDefault();
}

function changePageToNext(event) {
    changePage(page.value + 1);
    event.preventDefault();
}

function changePageToLast(event) {
    if (!isLastPage.value) {
        changePage(pageCount.value - 1);
    }

    event.preventDefault();
}

function onRowChange(value) {
    $state.d_rows = value;
    changePage(page.value);
}

function createStyle() {
    if (hasBreakpoints() && !isUnstyled.value) {
        $fields.styleElement = document.createElement('style');
        $fields.styleElement.type = 'text/css';
        setAttribute($fields.styleElement, 'nonce', getPrimeVue()?.config?.csp?.nonce);
        document.body.appendChild($fields.styleElement);

        let innerHTML = '';

        const keys = Object.keys(props.template);
        const sortedBreakpoints = {};

        keys.sort((a, b) => parseInt(a) - parseInt(b)).forEach((key) => {
            sortedBreakpoints[key] = props.template[key];
        });

        for (const [index, [key]] of Object.entries(Object.entries(sortedBreakpoints))) {
            let minValue, calculatedMinValue;

            if (key !== 'default' && typeof Object.keys(sortedBreakpoints)[index - 1] === 'string') {
                calculatedMinValue = Number(Object.keys(sortedBreakpoints)[index - 1].slice(0, -2)) + 1 + 'px';
            } else {
                calculatedMinValue = Object.keys(sortedBreakpoints)[index - 1];
            }

            minValue = Object.entries(sortedBreakpoints)[index - 1] ? `and (min-width:${calculatedMinValue})` : '';

            if (key === 'default') {
                innerHTML += `
                            @media screen ${minValue} {
                                .p-paginator[${$attrSelector}],
                                    display: flex;
                                }
                            }
                        `;
            } else {
                innerHTML += `
.p-paginator-${key} {
    display: none;
}
@media screen ${minValue} and (max-width: ${key}) {
    .p-paginator-${key} {
        display: flex;
    }

    .p-paginator-default{
        display: none;
    }
}
                    `;
            }
        }

        $fields.styleElement.innerHTML = innerHTML;
    }
}

function hasBreakpoints() {
    return typeof props.template === 'object';
}

function getAriaLabel(labelType) {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria[labelType] : undefined;
}

register({
    templateItems,
    page,
    pageCount,
    isFirstPage,
    isLastPage,
    calculatePageLinkBoundaries,
    pageLinks,
    currentState,
    empty,
    currentPage,
    last,
    changePage,
    changePageToFirst,
    changePageToPrev,
    changePageLink,
    changePageToNext,
    changePageToLast,
    onRowChange,
    createStyle,
    hasBreakpoints,
    getAriaLabel,
    $fields
});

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
    () => props.totalRecords,
    (newValue) => {
        if (page.value > 0 && newValue && $state.d_first >= newValue) {
            changePage(pageCount.value - 1);
        }
    }
);

finishSetup();

onMounted(() => {
    createStyle();
});
</script>
