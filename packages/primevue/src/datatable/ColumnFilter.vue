<template>
    <div :class="cx('filter')" v-bind="getColumnPT('filter')">
        <div v-if="display === 'row'" :class="cx('filterElementContainer')" v-bind="{ ...filterInputProps, ...getColumnPT('filterElementContainer') }">
            <component :is="filterElement" :field="field" :filterModel="filters[field]" :filterCallback="filterCallback" />
        </div>
        <Button
            v-if="showMenuButton"
            ref="icon"
            :aria-label="columnFilterButtonAriaLabel"
            aria-haspopup="true"
            :aria-expanded="overlayVisible"
            :aria-controls="overlayVisible ? overlayId : undefined"
            :class="cx('pcColumnFilterButton')"
            :unstyled="unstyled"
            @click="toggleMenu($event)"
            @keydown="onToggleButtonKeyDown($event)"
            v-bind="{ ...getColumnPT('pcColumnFilterButton', ptmFilterMenuParams), ...filterButtonProps.filter }"
        >
            <template #icon="slotProps">
                <component :is="filterIconTemplate || (hasFilter() ? 'FilterFillIcon' : 'FilterIcon')" :class="slotProps.class" v-bind="getColumnPT('filterMenuIcon')" />
            </template>
        </Button>
        <Portal>
            <transition name="p-anchored-overlay" @enter="onOverlayEnter" @after-enter="onOverlayAfterEnter" @leave="onOverlayLeave" @after-leave="onOverlayAfterLeave" v-bind="getColumnPT('transition')">
                <div
                    v-if="overlayVisible"
                    :ref="overlayRef"
                    :id="overlayId"
                    v-focustrap
                    :aria-modal="overlayVisible"
                    role="dialog"
                    :class="[cx('filterOverlay'), filterMenuClass]"
                    @keydown.escape="hide"
                    @click="onContentClick"
                    @mousedown="onContentMouseDown"
                    v-bind="getColumnPT('filterOverlay')"
                >
                    <component :is="filterHeaderTemplate" :field="field" :filterModel="filters[field]" :filterCallback="filterCallback" />
                    <template v-if="display === 'row'">
                        <ul :class="cx('filterConstraintList')" v-bind="getColumnPT('filterConstraintList')">
                            <li
                                v-for="(matchMode, i) of matchModes"
                                :key="matchMode.label"
                                :class="cx('filterConstraint', { matchMode })"
                                @click="onRowMatchModeChange(matchMode.value)"
                                @keydown="onRowMatchModeKeyDown($event)"
                                @keydown.enter.prevent="onRowMatchModeChange(matchMode.value)"
                                :tabindex="i === 0 ? '0' : null"
                                v-bind="getColumnPT('filterConstraint', ptmFilterConstraintOptions(matchMode))"
                            >
                                {{ matchMode.label }}
                            </li>
                            <li :class="cx('filterConstraintSeparator')" v-bind="getColumnPT('filterConstraintSeparator')"></li>
                            <li :class="cx('filterConstraint')" @click="clearFilter()" @keydown="onRowMatchModeKeyDown($event)" @keydown.enter="onRowClearItemClick()" v-bind="getColumnPT('filterConstraint')">
                                {{ noFilterLabel }}
                            </li>
                        </ul>
                    </template>
                    <template v-else>
                        <div v-if="isShowOperator" :class="cx('filterOperator')" v-bind="getColumnPT('filterOperator')">
                            <Select
                                :options="operatorOptions"
                                :modelValue="operator"
                                :aria-label="filterOperatorAriaLabel"
                                :class="cx('pcFilterOperatorDropdown')"
                                optionLabel="label"
                                optionValue="value"
                                @update:modelValue="onOperatorChange($event)"
                                :unstyled="unstyled"
                                :pt="getColumnPT('pcFilterOperatorDropdown')"
                            ></Select>
                        </div>
                        <div :class="cx('filterRuleList')" v-bind="getColumnPT('filterRuleList')">
                            <div v-for="(fieldConstraint, i) of fieldConstraints" :key="i" :class="cx('filterRule')" v-bind="getColumnPT('filterRule')">
                                <Select
                                    v-if="isShowMatchModes"
                                    :options="matchModes"
                                    :modelValue="fieldConstraint.matchMode"
                                    :class="cx('pcFilterConstraintDropdown')"
                                    optionLabel="label"
                                    optionValue="value"
                                    :aria-label="filterRuleAriaLabel"
                                    @update:modelValue="onMenuMatchModeChange($event, i)"
                                    :unstyled="unstyled"
                                    :pt="getColumnPT('pcFilterConstraintDropdown')"
                                ></Select>
                                <component v-if="display === 'menu'" :is="filterElement" :field="field" :filterModel="fieldConstraint" :filterCallback="filterCallback" :applyFilter="applyFilter" />
                                <div v-if="showRemoveIcon" v-bind="getColumnPT('filterRemove')">
                                    <Button
                                        type="button"
                                        :class="cx('pcFilterRemoveRuleButton')"
                                        @click="removeConstraint(i)"
                                        :label="removeRuleButtonLabel"
                                        :unstyled="unstyled"
                                        v-bind="filterButtonProps.popover.removeRule"
                                        :pt="getColumnPT('pcFilterRemoveRuleButton')"
                                    >
                                        <template #icon="iconProps">
                                            <component :is="filterRemoveIconTemplate || 'TrashIcon'" :class="iconProps.class" v-bind="getColumnPT('pcFilterRemoveRuleButton')['icon']" />
                                        </template>
                                    </Button>
                                </div>
                            </div>
                        </div>
                        <div v-if="isShowAddConstraint" v-bind="getColumnPT('filterAddButtonContainer')">
                            <Button
                                type="button"
                                :label="addRuleButtonLabel"
                                iconPos="left"
                                :class="cx('pcFilterAddRuleButton')"
                                @click="addConstraint()"
                                :unstyled="unstyled"
                                v-bind="filterButtonProps.popover.addRule"
                                :pt="getColumnPT('pcFilterAddRuleButton')"
                            >
                                <template #icon="iconProps">
                                    <component :is="filterAddIconTemplate || 'PlusIcon'" :class="iconProps.class" v-bind="getColumnPT('pcFilterAddRuleButton')['icon']" />
                                </template>
                            </Button>
                        </div>
                        <div :class="cx('filterButtonbar')" v-bind="getColumnPT('filterButtonbar')">
                            <Button
                                v-if="!filterClearTemplate && showClearButton"
                                type="button"
                                :class="cx('pcFilterClearButton')"
                                :label="clearButtonLabel"
                                @click="clearFilter()"
                                :unstyled="unstyled"
                                v-bind="filterButtonProps.popover.clear"
                                :pt="getColumnPT('pcFilterClearButton')"
                            ></Button>
                            <component v-else :is="filterClearTemplate" :field="field" :filterModel="filters[field]" :filterCallback="clearFilter" />
                            <template v-if="showApplyButton">
                                <Button
                                    v-if="!filterApplyTemplate"
                                    type="button"
                                    :class="cx('pcFilterApplyButton')"
                                    :label="applyButtonLabel"
                                    @click="applyFilter()"
                                    :unstyled="unstyled"
                                    v-bind="filterButtonProps.popover.apply"
                                    :pt="getColumnPT('pcFilterApplyButton')"
                                ></Button>
                                <component v-else :is="filterApplyTemplate" :field="field" :filterModel="filters[field]" :filterCallback="applyFilter" />
                            </template>
                        </div>
                    </template>
                    <component :is="filterFooterTemplate" :field="field" :filterModel="filters[field]" :filterCallback="filterCallback" />
                </div>
            </transition>
        </Portal>
    </div>
</template>

<script setup>
import { absolutePosition, addStyle, focus, getAttribute, isTouchDevice } from '@openuxkit/utils/dom';
import { ZIndex } from '@openuxkit/utils/zindex';
import { FilterOperator } from '@openvue/core/api';
import { toPlatformDirective, useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { ConnectedOverlayScrollHandler, OverlayRegistry } from '@openvue/core/utils';
import FilterIcon from '@openvue/icons/filter';
import FilterFillIcon from '@openvue/icons/filterfill';
import FilterSlashIcon from '@openvue/icons/filterslash';
import PlusIcon from '@openvue/icons/plus';
import TrashIcon from '@openvue/icons/trash';
import Button from 'openvue/button';
import FocusTrap from 'openvue/focustrap';
import OverlayEventBus from 'openvue/overlayeventbus';
import Portal from 'openvue/portal';
import Select from 'openvue/select';
import { computed, mergeProps, onBeforeUnmount, onMounted, reactive, toRefs } from 'vue';
import { columnFilterProps, columnFilterEmits } from './BaseColumnFilter.js';

defineOptions({ name: 'ColumnFilter', components: { Select, Button, Portal, FilterSlashIcon, FilterFillIcon, FilterIcon, TrashIcon, PlusIcon } });

const props = defineProps(columnFilterProps);
const $state = reactive({});
const emit = defineEmits(columnFilterEmits);
const { cx, ptm, ptmo, $id, instance, getPrimeVue, finishSetup } = useComponent({ name: 'ColumnFilter', props, state: $state, hostName: 'DataTable' });
Object.assign($state, {
    overlayVisible: false,
    defaultMatchMode: null,
    defaultOperator: null
});
const { overlayVisible, defaultMatchMode, defaultOperator } = toRefs($state);
const $refs = useTemplateRefs(['icon']);
const $el = useRootElement();
const $fields = {
    overlay: undefined,
    selfClick: undefined,
    overlayEventListener: undefined,
    outsideClickListener: undefined,
    scrollHandler: undefined,
    resizeListener: undefined
};
const vFocustrap = toPlatformDirective(FocusTrap);

const showMenuButton = computed(() => {
    return props.showMenu && (props.display === 'row' ? props.type !== 'boolean' : true);
});
const overlayId = computed(() => {
    return $id.value + '_overlay';
});
const matchModes = computed(() => {
    return (
        props.matchModeOptions ||
        getPrimeVue().config.filterMatchModeOptions[props.type].map((key) => {
            return { label: getPrimeVue().config.locale[key], value: key };
        })
    );
});
const isShowMatchModes = computed(() => {
    return props.type !== 'boolean' && props.showMatchModes && matchModes.value;
});
const operatorOptions = computed(() => {
    return [
        { label: getPrimeVue().config.locale.matchAll, value: FilterOperator.AND },
        { label: getPrimeVue().config.locale.matchAny, value: FilterOperator.OR }
    ];
});
const noFilterLabel = computed(() => {
    return getPrimeVue().config.locale ? getPrimeVue().config.locale.noFilter : undefined;
});
const isShowOperator = computed(() => {
    return props.showOperator && props.filters[props.field].operator;
});
const operator = computed(() => {
    return props.filters[props.field].operator;
});
const fieldConstraints = computed(() => {
    return props.filters[props.field].constraints || [props.filters[props.field]];
});
const showRemoveIcon = computed(() => {
    return fieldConstraints.value.length > 1;
});
const removeRuleButtonLabel = computed(() => {
    return getPrimeVue().config.locale ? getPrimeVue().config.locale.removeRule : undefined;
});
const addRuleButtonLabel = computed(() => {
    return getPrimeVue().config.locale ? getPrimeVue().config.locale.addRule : undefined;
});
const isShowAddConstraint = computed(() => {
    return props.showAddButton && props.filters[props.field].operator && fieldConstraints.value && fieldConstraints.value.length < props.maxConstraints;
});
const clearButtonLabel = computed(() => {
    return getPrimeVue().config.locale ? getPrimeVue().config.locale.clear : undefined;
});
const applyButtonLabel = computed(() => {
    return getPrimeVue().config.locale ? getPrimeVue().config.locale.apply : undefined;
});
const columnFilterButtonAriaLabel = computed(() => {
    return getPrimeVue().config.locale?.aria ? ($state.overlayVisible ? getPrimeVue().config.locale.aria.hideFilterMenu : getPrimeVue().config.locale.aria.showFilterMenu) : undefined;
});
const filterOperatorAriaLabel = computed(() => {
    return getPrimeVue().config.locale ? getPrimeVue().config.locale.filterOperator : undefined;
});
const filterRuleAriaLabel = computed(() => {
    return getPrimeVue().config.locale ? getPrimeVue().config.locale.filterConstraint : undefined;
});
const ptmHeaderFilterClearParams = computed(() => {
    return {
        context: {
            hidden: hasRowFilter()
        }
    };
});
const ptmFilterMenuParams = computed(() => {
    return {
        context: {
            overlayVisible: $state.overlayVisible,
            active: hasFilter()
        }
    };
});

function getColumnPT(key, params) {
    const columnMetaData = {
        props: props.column.props,
        parent: {
            instance: instance,
            props: props,
            state: $state
        },
        ...params
    };

    return mergeProps(ptm(`column.${key}`, { column: columnMetaData }), ptm(`column.${key}`, columnMetaData), ptmo(getColumnProp(), key, columnMetaData));
}

function getColumnProp() {
    return props.column.props && props.column.props.pt ? props.column.props.pt : undefined;
}

function ptmFilterConstraintOptions(matchMode) {
    return {
        context: {
            highlighted: matchMode && isRowMatchModeSelected(matchMode.value)
        }
    };
}

function clearFilter() {
    let _filters = { ...props.filters };

    if (_filters[props.field].operator) {
        _filters[props.field].constraints.splice(1);
        _filters[props.field].operator = $state.defaultOperator;
        _filters[props.field].constraints[0] = { value: null, matchMode: $state.defaultMatchMode };
    } else {
        _filters[props.field].value = null;
        _filters[props.field].matchMode = $state.defaultMatchMode;
    }

    emit('filter-clear');
    emit('filter-change', _filters);
    emit('filter-apply');
    hide();
}

function applyFilter() {
    emit('apply-click', { field: props.field, constraints: props.filters[props.field] });
    emit('filter-apply');
    hide();
}

function hasFilter() {
    if (props.filtersStore) {
        let fieldFilter = props.filtersStore[props.field];

        if (fieldFilter) {
            if (fieldFilter.operator) return !isFilterBlank(fieldFilter.constraints[0].value);
            else return !isFilterBlank(fieldFilter.value);
        }
    }

    return false;
}

function hasRowFilter() {
    return props.filters[props.field] && !isFilterBlank(props.filters[props.field].value);
}

function isFilterBlank(filter) {
    if (filter !== null && filter !== undefined) {
        if ((typeof filter === 'string' && filter.trim().length == 0) || (filter instanceof Array && filter.length == 0)) return true;
        else return false;
    }

    return true;
}

function toggleMenu(event) {
    $state.overlayVisible = !$state.overlayVisible;

    event.preventDefault();
}

function onToggleButtonKeyDown(event) {
    switch (event.code) {
        case 'Enter':
        case 'NumpadEnter':
        case 'Space':
            toggleMenu(event);

            break;

        case 'Escape':
            $state.overlayVisible = false;
            break;
    }
}

function onRowMatchModeChange(matchMode) {
    let _filters = { ...props.filters };

    _filters[props.field].matchMode = matchMode;
    emit('matchmode-change', { field: props.field, matchMode: matchMode });
    emit('filter-change', _filters);
    emit('filter-apply');
    hide();
}

function onRowMatchModeKeyDown(event) {
    let item = event.target;

    switch (event.code) {
        case 'ArrowDown':
            var nextItem = findNextItem(item);

            if (nextItem) {
                item.removeAttribute('tabindex');
                nextItem.tabIndex = '0';
                nextItem.focus();
            }

            event.preventDefault();
            break;

        case 'ArrowUp':
            var prevItem = findPrevItem(item);

            if (prevItem) {
                item.removeAttribute('tabindex');
                prevItem.tabIndex = '0';
                prevItem.focus();
            }

            event.preventDefault();
            break;
    }
}

function isRowMatchModeSelected(matchMode) {
    return props.filters[props.field].matchMode === matchMode;
}

function onOperatorChange(value) {
    let _filters = { ...props.filters };

    _filters[props.field].operator = value;
    emit('filter-change', _filters);

    emit('operator-change', { field: props.field, operator: value });

    if (!props.showApplyButton) {
        emit('filter-apply');
    }
}

function onMenuMatchModeChange(value, index) {
    let _filters = { ...props.filters };

    _filters[props.field].constraints[index].matchMode = value;
    emit('matchmode-change', { field: props.field, matchMode: value, index: index });

    if (!props.showApplyButton) {
        emit('filter-apply');
    }
}

function addConstraint() {
    let _filters = { ...props.filters };
    let newConstraint = { value: null, matchMode: $state.defaultMatchMode };

    _filters[props.field].constraints.push(newConstraint);
    emit('constraint-add', { field: props.field, constraint: newConstraint });
    emit('filter-change', _filters);

    if (!props.showApplyButton) {
        emit('filter-apply');
    }
}

function removeConstraint(index) {
    let _filters = { ...props.filters };
    let removedConstraint = _filters[props.field].constraints.splice(index, 1);

    emit('constraint-remove', { field: props.field, constraint: removedConstraint });
    emit('filter-change', _filters);

    if (!props.showApplyButton) {
        emit('filter-apply');
    }
}

function filterCallback() {
    emit('filter-apply');
}

function findNextItem(item) {
    let nextItem = item.nextElementSibling;

    if (nextItem) return getAttribute(nextItem, 'data-pc-section') === 'filterconstraintseparator' ? findNextItem(nextItem) : nextItem;
    else return item.parentElement.firstElementChild;
}

function findPrevItem(item) {
    let prevItem = item.previousElementSibling;

    if (prevItem) return getAttribute(prevItem, 'data-pc-section') === 'filterconstraintseparator' ? findPrevItem(prevItem) : prevItem;
    else return item.parentElement.lastElementChild;
}

function hide() {
    $state.overlayVisible = false;

    showMenuButton.value && focus($refs.icon.$el);
}

function onContentClick(event) {
    $fields.selfClick = true;

    OverlayEventBus.emit('overlay-click', {
        originalEvent: event,
        target: $fields.overlay
    });

    $fields.selfClick = false;
}

function onContentMouseDown() {
    $fields.selfClick = true;
}

function onOverlayEnter(el) {
    if (props.filterMenuStyle) {
        addStyle($fields.overlay, props.filterMenuStyle);
    }

    ZIndex.set('overlay', el, getPrimeVue().config.zIndex.overlay);
    addStyle(el, { position: 'absolute', top: '0' });
    absolutePosition($fields.overlay, $refs.icon.$el);
    bindOutsideClickListener();
    bindScrollListener();
    bindResizeListener();

    $fields.overlayEventListener = (e) => {
        if (!isOutsideClicked(e.target)) {
            $fields.selfClick = true;
        }
    };

    OverlayEventBus.on('overlay-click', $fields.overlayEventListener);
    OverlayRegistry.register(el, $el.value);
}

function onOverlayAfterEnter() {
    $fields.overlay?.$focustrap?.autoFocus();
}

function onOverlayLeave(el) {
    OverlayRegistry.unregister(el);
    onOverlayHide();
}

function onOverlayAfterLeave(el) {
    ZIndex.clear(el);
}

function onOverlayHide() {
    OverlayRegistry.unregister($fields.overlay);
    unbindOutsideClickListener();
    unbindResizeListener();
    unbindScrollListener();
    $fields.overlay = null;
    OverlayEventBus.off('overlay-click', $fields.overlayEventListener);
    $fields.overlayEventListener = null;
}

function overlayRef(el) {
    $fields.overlay = el;
}

function isOutsideClicked(target) {
    return !isTargetClicked(target) && $fields.overlay && !($fields.overlay.isSameNode(target) || $fields.overlay.contains(target) || isNestedOverlayClicked(target));
}

function isNestedOverlayClicked(target) {
    let node = target;

    while (node && node !== document.body) {
        const attrSelectors = [...(node.attributes || [])].filter((attr) => attr.value === '' && /^pc\w+$/.test(attr.name)).map((attr) => attr.name);

        if (attrSelectors.some((attrSelector) => $fields.overlay.querySelector(`[${attrSelector}]`))) return true;

        node = node.parentElement;
    }

    return false;
}

function isTargetClicked(target) {
    return $refs.icon && ($refs.icon.$el.isSameNode(target) || $refs.icon.$el.contains(target));
}

function bindOutsideClickListener() {
    if (!$fields.outsideClickListener) {
        $fields.outsideClickListener = (event) => {
            if ($state.overlayVisible && !$fields.selfClick && isOutsideClicked(event.target)) {
                $state.overlayVisible = false;
            }

            $fields.selfClick = false;
        };

        document.addEventListener('click', $fields.outsideClickListener, true);
    }
}

function unbindOutsideClickListener() {
    if ($fields.outsideClickListener) {
        document.removeEventListener('click', $fields.outsideClickListener, true);
        $fields.outsideClickListener = null;
        $fields.selfClick = false;
    }
}

function bindScrollListener() {
    if (!$fields.scrollHandler) {
        $fields.scrollHandler = new ConnectedOverlayScrollHandler($refs.icon.$el, () => {
            if ($state.overlayVisible) {
                hide();
            }
        });
    }

    $fields.scrollHandler.bindScrollListener();
}

function unbindScrollListener() {
    if ($fields.scrollHandler) {
        $fields.scrollHandler.unbindScrollListener();
    }
}

function bindResizeListener() {
    if (!$fields.resizeListener) {
        $fields.resizeListener = () => {
            if ($state.overlayVisible && !isTouchDevice()) {
                hide();
            }
        };

        window.addEventListener('resize', $fields.resizeListener);
    }
}

function unbindResizeListener() {
    if ($fields.resizeListener) {
        window.removeEventListener('resize', $fields.resizeListener);
        $fields.resizeListener = null;
    }
}

finishSetup({
    showMenuButton,
    overlayId,
    matchModes,
    isShowMatchModes,
    operatorOptions,
    noFilterLabel,
    isShowOperator,
    operator,
    fieldConstraints,
    showRemoveIcon,
    removeRuleButtonLabel,
    addRuleButtonLabel,
    isShowAddConstraint,
    clearButtonLabel,
    applyButtonLabel,
    columnFilterButtonAriaLabel,
    filterOperatorAriaLabel,
    filterRuleAriaLabel,
    ptmHeaderFilterClearParams,
    ptmFilterMenuParams,
    getColumnPT,
    getColumnProp,
    ptmFilterConstraintOptions,
    clearFilter,
    applyFilter,
    hasFilter,
    hasRowFilter,
    isFilterBlank,
    toggleMenu,
    onToggleButtonKeyDown,
    onRowMatchModeChange,
    onRowMatchModeKeyDown,
    isRowMatchModeSelected,
    onOperatorChange,
    onMenuMatchModeChange,
    addConstraint,
    removeConstraint,
    filterCallback,
    findNextItem,
    findPrevItem,
    hide,
    onContentClick,
    onContentMouseDown,
    onOverlayEnter,
    onOverlayAfterEnter,
    onOverlayLeave,
    onOverlayAfterLeave,
    onOverlayHide,
    overlayRef,
    isOutsideClicked,
    isNestedOverlayClicked,
    isTargetClicked,
    bindOutsideClickListener,
    unbindOutsideClickListener,
    bindScrollListener,
    unbindScrollListener,
    bindResizeListener,
    unbindResizeListener,
    $fields
});

onMounted(() => {
    if (props.filters && props.filters[props.field]) {
        let fieldFilters = props.filters[props.field];

        if (fieldFilters.operator) {
            $state.defaultMatchMode = fieldFilters.constraints[0].matchMode;
            $state.defaultOperator = fieldFilters.operator;
        } else {
            $state.defaultMatchMode = props.filters[props.field].matchMode;
        }
    }
});
onBeforeUnmount(() => {
    if ($fields.overlayEventListener) {
        OverlayEventBus.off('overlay-click', $fields.overlayEventListener);
        $fields.overlayEventListener = null;
    }

    if ($fields.overlay) {
        ZIndex.clear($fields.overlay);
        onOverlayHide();
    }
});
</script>
