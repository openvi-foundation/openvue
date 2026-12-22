<template>
    <td v-if="loading" :style="containerStyle" :class="containerClass" role="cell" v-bind="{ ...getColumnPT('root'), ...getColumnPT('bodyCell') }">
        <component :is="column.children.loading" :data="rowData" :column="column" :field="field" :index="rowIndex" :frozenRow="frozenRow" :loadingOptions="loadingOptions" />
    </td>
    <td
        v-else
        :style="containerStyle"
        :class="containerClass"
        :colspan="columnProp('colspan')"
        :rowspan="columnProp('rowspan')"
        @click="onClick"
        @keydown="onKeyDown"
        role="cell"
        v-bind="{ ...getColumnPT('root'), ...getColumnPT('bodyCell') }"
        :data-p-selection-column="columnProp('selectionMode') != null"
        :data-p-editable-column="isEditable()"
        :data-p-cell-editing="d_editing"
        :data-p-frozen-column="columnProp('frozen')"
    >
        <component
            v-if="column.children && column.children.body && !d_editing"
            :is="column.children.body"
            :data="rowData"
            :column="column"
            :field="field"
            :index="rowIndex"
            :frozenRow="frozenRow"
            :editorInitCallback="editorInitCallback"
            :rowTogglerCallback="toggleRow"
        />
        <component
            v-else-if="column.children && column.children.editor && d_editing"
            :is="column.children.editor"
            :data="editingRowData"
            :column="column"
            :field="field"
            :index="rowIndex"
            :frozenRow="frozenRow"
            :editorSaveCallback="editorSaveCallback"
            :editorCancelCallback="editorCancelCallback"
        />
        <component v-else-if="column.children && column.children.body && !column.children.editor && d_editing" :is="column.children.body" :data="editingRowData" :column="column" :field="field" :index="rowIndex" :frozenRow="frozenRow" />
        <template v-else-if="columnProp('selectionMode')">
            <DTRadioButton v-if="columnProp('selectionMode') === 'single'" :value="rowData" :name="name" :checked="selected" @change="toggleRowWithRadio($event, rowIndex)" :column="column" :index="index" :unstyled="unstyled" :pt="pt" />
            <DTCheckbox
                v-else-if="columnProp('selectionMode') === 'multiple'"
                :value="rowData"
                :checked="selected"
                :rowCheckboxIconTemplate="column.children && column.children.rowcheckboxicon"
                :aria-selected="selected ? true : undefined"
                @change="toggleRowWithCheckbox($event, rowIndex)"
                :column="column"
                :index="index"
                :unstyled="unstyled"
                :pt="pt"
            />
        </template>
        <template v-else-if="columnProp('rowReorder')">
            <component v-if="column.children && column.children.rowreordericon" :is="column.children.rowreordericon" :class="cx('reorderableRowHandle')" v-bind="getColumnPT('reorderableRowHandle')" />
            <i v-else-if="columnProp('rowReorderIcon')" :class="[cx('reorderableRowHandle'), columnProp('rowReorderIcon')]" v-bind="getColumnPT('reorderableRowHandle')" />
            <BarsIcon v-else :class="cx('reorderableRowHandle')" v-bind="getColumnPT('reorderableRowHandle')" />
        </template>
        <template v-else-if="columnProp('expander')">
            <button
                v-ripple
                :class="cx('rowToggleButton')"
                type="button"
                :aria-expanded="isRowExpanded"
                :aria-controls="ariaControls"
                :aria-label="expandButtonAriaLabel"
                @click.stop="toggleRow"
                data-p-selected="selected"
                v-bind="getColumnPT('rowToggleButton')"
                data-pc-group-section="rowactionbutton"
            >
                <component v-if="column.children && column.children.rowtoggleicon" :is="column.children.rowtoggleicon" :class="cx('rowToggleIcon')" :rowExpanded="isRowExpanded" />
                <!-- TODO: Deprecated since v4.0-->
                <component v-else-if="column.children && column.children.rowtogglericon" :is="column.children.rowtogglericon" :class="cx('rowToggleIcon')" :rowExpanded="isRowExpanded" />
                <template v-else>
                    <span v-if="isRowExpanded && expandedRowIcon" :class="[cx('rowToggleIcon'), expandedRowIcon]" />
                    <ChevronDownIcon v-else-if="isRowExpanded && !expandedRowIcon" :class="cx('rowToggleIcon')" v-bind="getColumnPT('rowToggleIcon')" />
                    <span v-else-if="!isRowExpanded && collapsedRowIcon" :class="[cx('rowToggleIcon'), collapsedRowIcon]" />
                    <ChevronRightIcon v-else-if="!isRowExpanded && !collapsedRowIcon" :class="cx('rowToggleIcon')" v-bind="getColumnPT('rowToggleIcon')" />
                </template>
            </button>
        </template>
        <template v-else-if="editMode === 'row' && columnProp('rowEditor')">
            <Button
                v-if="!d_editing"
                :class="cx('pcRowEditorInit')"
                :aria-label="initButtonAriaLabel"
                :unstyled="unstyled"
                @click="onRowEditInit"
                v-bind="editButtonProps.init"
                :pt="getColumnPT('pcRowEditorInit')"
                data-pc-group-section="rowactionbutton"
            >
                <template #icon="slotProps">
                    <component :is="(column.children && column.children.roweditoriniticon) || 'PencilIcon'" :class="slotProps.class" v-bind="getColumnPT('pcRowEditorInit')['icon']" />
                </template>
            </Button>
            <Button
                v-if="d_editing"
                :class="cx('pcRowEditorSave')"
                :aria-label="saveButtonAriaLabel"
                :unstyled="unstyled"
                @click="onRowEditSave"
                v-bind="editButtonProps.save"
                :pt="getColumnPT('pcRowEditorSave')"
                data-pc-group-section="rowactionbutton"
            >
                <template #icon="slotProps">
                    <component :is="(column.children && column.children.roweditorsaveicon) || 'CheckIcon'" :class="slotProps.class" v-bind="getColumnPT('pcRowEditorSave')['icon']" />
                </template>
            </Button>
            <Button
                v-if="d_editing"
                :class="cx('pcRowEditorCancel')"
                :aria-label="cancelButtonAriaLabel"
                :unstyled="unstyled"
                @click="onRowEditCancel"
                v-bind="editButtonProps.cancel"
                :pt="getColumnPT('pcRowEditorCancel')"
                data-pc-group-section="rowactionbutton"
            >
                <template #icon="slotProps">
                    <component :is="(column.children && column.children.roweditorcancelicon) || 'TimesIcon'" :class="slotProps.class" v-bind="getColumnPT('pcRowEditorCancel')['icon']" />
                </template>
            </Button>
        </template>
        <template v-else>{{ resolveFieldData() }}</template>
    </td>
</template>

<script setup>
import { getAttribute, getFirstFocusableElement, getNextElementSibling, getOuterWidth, getPreviousElementSibling, invokeElementMethod } from '@openuxkit/utils/dom';
import { resolveFieldData as _resolveFieldData } from '@openuxkit/utils/object';
import { toPlatformDirective, useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { getVNodeProp } from '@openvue/core/utils';
import BarsIcon from '@openvue/icons/bars';
import CheckIcon from '@openvue/icons/check';
import ChevronDownIcon from '@openvue/icons/chevrondown';
import ChevronRightIcon from '@openvue/icons/chevronright';
import PencilIcon from '@openvue/icons/pencil';
import TimesIcon from '@openvue/icons/times';
import Button from 'openvue/button';
import OverlayEventBus from 'openvue/overlayeventbus';
import Ripple from 'openvue/ripple';
import { computed, inject, mergeProps, nextTick, onBeforeUnmount, onMounted, onUpdated, reactive, toRefs, watch } from 'vue';
import { bodyCellProps, bodyCellEmits } from './BaseBodyCell.js';
import RowCheckbox from './RowCheckbox.vue';
import RowRadioButton from './RowRadioButton.vue';

defineOptions({ name: 'BodyCell', components: { DTRadioButton: RowRadioButton, DTCheckbox: RowCheckbox, Button, ChevronDownIcon, ChevronRightIcon, BarsIcon, PencilIcon, CheckIcon, TimesIcon } });

const props = defineProps(bodyCellProps);
const $state = reactive({});
const emit = defineEmits(bodyCellEmits);
const { cx, ptm, ptmo, canSkipPT, $parentInstance, instance, getPrimeVue, register, finishSetup } = useComponent({ name: 'BodyCell', props, state: $state, hostName: 'DataTable' });
Object.assign($state, {
    d_editing: props.editing,
    styleObject: {}
});
const { d_editing, styleObject } = toRefs($state);
const $el = useRootElement();
const $pcDataTable = inject('$pcDataTable', undefined);
const $fields = {
    documentEditListener: undefined,
    selfClick: undefined,
    overlayEventListener: undefined,
    editCompleteTimeout: undefined
};
const vRipple = toPlatformDirective(Ripple);

const editingRowData = computed(() => {
    return props.editingMeta[props.rowIndex] ? props.editingMeta[props.rowIndex].data : props.rowData;
});
const field = computed(() => {
    return columnProp('field');
});
const containerClass = computed(() => {
    return [columnProp('bodyClass'), columnProp('class'), cx('bodyCell')];
});
const containerStyle = computed(() => {
    let bodyStyle = columnProp('bodyStyle');
    let columnStyle = columnProp('style');

    return columnProp('frozen') ? [columnStyle, bodyStyle, $state.styleObject] : [columnStyle, bodyStyle];
});
const loading = computed(() => {
    return props.column.children?.loading && (getVirtualScrollerProp('loading') || $pcDataTable?.loading);
});
const loadingOptions = computed(() => {
    const getLoaderOptions = getVirtualScrollerProp('getLoaderOptions');

    return (
        getLoaderOptions &&
        getLoaderOptions(props.rowIndex, {
            cellIndex: props.index,
            cellFirst: props.index === 0,
            cellLast: props.index === getVirtualScrollerProp('columns').length - 1,
            cellEven: props.index % 2 === 0,
            cellOdd: props.index % 2 !== 0,
            column: props.column,
            field: field.value
        })
    );
});
const expandButtonAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? (props.isRowExpanded ? getPrimeVue().config.locale.aria.expandRow : getPrimeVue().config.locale.aria.collapseRow) : undefined;
});
const initButtonAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.editRow : undefined;
});
const saveButtonAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.saveEdit : undefined;
});
const cancelButtonAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.cancelEdit : undefined;
});

function columnProp(prop) {
    return getVNodeProp(props.column, prop);
}

function getColumnPT(key) {
    if (!getColumnProp() && canSkipPT()) {
        // The column section precedes the root dataset in serialized HTML.
        return key === 'root' ? { 'data-pc-section': key, ...ptm(key) } : ptm(key);
    }

    const columnMetaData = {
        props: props.column.props,
        parent: {
            instance: instance,
            props: props,
            state: $state
        },
        context: {
            index: props.index,
            size: $parentInstance?.$parentInstance?.size,
            showGridlines: $parentInstance?.$parentInstance?.showGridlines
        }
    };

    return mergeProps(ptm(`column.${key}`, { column: columnMetaData }), ptm(`column.${key}`, columnMetaData), ptmo(getColumnProp(), key, columnMetaData));
}

function getColumnProp() {
    return props.column.props && props.column.props.pt ? props.column.props.pt : undefined;
}

function resolveFieldData() {
    return _resolveFieldData(props.rowData, field.value);
}

function toggleRow(event) {
    emit('row-toggle', {
        originalEvent: event,
        data: props.rowData
    });
}

function toggleRowWithRadio(event, index) {
    emit('radio-change', { originalEvent: event.originalEvent, index: index, data: event.data });
}

function toggleRowWithCheckbox(event, index) {
    emit('checkbox-change', { originalEvent: event.originalEvent, index: index, data: event.data });
}

function isEditable() {
    return props.column.children && props.column.children.editor != null;
}

function bindDocumentEditListener() {
    if (!$fields.documentEditListener) {
        $fields.documentEditListener = (event) => {
            $fields.selfClick = $el.value && ($el.value.contains(event.target) || event.target.closest('[data-pc-section="overlay"]') || event.target.closest('[data-pc-section="panel"]'));

            if ($fields.editCompleteTimeout) {
                clearTimeout($fields.editCompleteTimeout);
            }

            if (!$fields.selfClick) {
                $fields.editCompleteTimeout = setTimeout(() => {
                    completeEdit(event, 'outside');
                }, 1);
            }
        };

        document.addEventListener('mousedown', $fields.documentEditListener);
    }
}

function unbindDocumentEditListener() {
    if ($fields.documentEditListener) {
        document.removeEventListener('mousedown', $fields.documentEditListener);
        $fields.documentEditListener = null;
        $fields.selfClick = false;

        if ($fields.editCompleteTimeout) {
            clearTimeout($fields.editCompleteTimeout);
            $fields.editCompleteTimeout = null;
        }
    }
}

function switchCellToViewMode() {
    $state.d_editing = false;
    unbindDocumentEditListener();
    OverlayEventBus.off('overlay-click', $fields.overlayEventListener);
    $fields.overlayEventListener = null;
}

function onClick(event) {
    if (props.editMode === 'cell' && isEditable()) {
        if (!$state.d_editing) {
            $state.d_editing = true;
            bindDocumentEditListener();
            emit('cell-edit-init', { originalEvent: event, data: props.rowData, field: field.value, index: props.rowIndex });

            $fields.overlayEventListener = (e) => {
                $fields.selfClick = $el.value && $el.value.contains(e.target);
            };

            OverlayEventBus.on('overlay-click', $fields.overlayEventListener);
        }
    }
}

function completeEdit(event, type) {
    const completeEvent = {
        originalEvent: event,
        data: props.rowData,
        newData: editingRowData.value,
        value: props.rowData[field.value],
        newValue: editingRowData.value[field.value],
        field: field.value,
        index: props.rowIndex,
        type: type,
        defaultPrevented: false,
        preventDefault: function () {
            this.defaultPrevented = true;
        }
    };

    emit('cell-edit-complete', completeEvent);

    if (!completeEvent.defaultPrevented) {
        switchCellToViewMode();
    }
}

function onKeyDown(event) {
    if (props.editMode === 'cell') {
        switch (event.code) {
            case 'Enter':
            case 'NumpadEnter':
                completeEdit(event, 'enter');
                break;

            case 'Escape':
                switchCellToViewMode();
                emit('cell-edit-cancel', { originalEvent: event, data: props.rowData, field: field.value, index: props.rowIndex });
                break;

            case 'Tab':
                completeEdit(event, 'tab');

                if (event.shiftKey) moveToPreviousCell(event);
                else moveToNextCell(event);
                break;

            default:
                break;
        }
    }
}

async function moveToPreviousCell(event) {
    let currentCell = findCell(event.target);
    let targetCell = findPreviousEditableColumn(currentCell);

    if (targetCell) {
        await nextTick();
        invokeElementMethod(targetCell, 'click');
        event.preventDefault();
    }
}

async function moveToNextCell(event) {
    let currentCell = findCell(event.target);
    let targetCell = findNextEditableColumn(currentCell);

    if (targetCell) {
        await nextTick();
        invokeElementMethod(targetCell, 'click');
        event.preventDefault();
    }
}

function findCell(element) {
    if (element) {
        let cell = element;

        while (cell && !getAttribute(cell, 'data-p-cell-editing')) {
            cell = cell.parentElement;
        }

        return cell;
    } else {
        return null;
    }
}

function findPreviousEditableColumn(cell) {
    let prevCell = cell.previousElementSibling;

    if (!prevCell) {
        let previousRow = cell.parentElement.previousElementSibling;

        if (previousRow) {
            prevCell = previousRow.lastElementChild;
        }
    }

    if (prevCell) {
        if (getAttribute(prevCell, 'data-p-editable-column')) return prevCell;
        else return findPreviousEditableColumn(prevCell);
    } else {
        return null;
    }
}

function findNextEditableColumn(cell) {
    let nextCell = cell.nextElementSibling;

    if (!nextCell) {
        let nextRow = cell.parentElement.nextElementSibling;

        if (nextRow) {
            nextCell = nextRow.firstElementChild;
        }
    }

    if (nextCell) {
        if (getAttribute(nextCell, 'data-p-editable-column')) return nextCell;
        else return findNextEditableColumn(nextCell);
    } else {
        return null;
    }
}

function onRowEditInit(event) {
    emit('row-edit-init', { originalEvent: event, data: props.rowData, newData: editingRowData.value, field: field.value, index: props.rowIndex });
}

function onRowEditSave(event) {
    emit('row-edit-save', { originalEvent: event, data: props.rowData, newData: editingRowData.value, field: field.value, index: props.rowIndex });
}

function onRowEditCancel(event) {
    emit('row-edit-cancel', { originalEvent: event, data: props.rowData, newData: editingRowData.value, field: field.value, index: props.rowIndex });
}

function editorInitCallback(event) {
    emit('row-edit-init', { originalEvent: event, data: props.rowData, newData: editingRowData.value, field: field.value, index: props.rowIndex });
}

function editorSaveCallback(event) {
    if (props.editMode === 'row') {
        emit('row-edit-save', { originalEvent: event, data: props.rowData, newData: editingRowData.value, field: field.value, index: props.rowIndex });
    } else {
        completeEdit(event, 'enter');
    }
}

function editorCancelCallback(event) {
    if (props.editMode === 'row') {
        emit('row-edit-cancel', { originalEvent: event, data: props.rowData, newData: editingRowData.value, field: field.value, index: props.rowIndex });
    } else {
        switchCellToViewMode();
        emit('cell-edit-cancel', { originalEvent: event, data: props.rowData, field: field.value, index: props.rowIndex });
    }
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

function getVirtualScrollerProp(option) {
    return props.virtualScrollerContentProps ? props.virtualScrollerContentProps[option] : null;
}

register({
    $pcDataTable,
    editingRowData,
    field,
    containerClass,
    containerStyle,
    loading,
    loadingOptions,
    expandButtonAriaLabel,
    initButtonAriaLabel,
    saveButtonAriaLabel,
    cancelButtonAriaLabel,
    columnProp,
    getColumnPT,
    getColumnProp,
    resolveFieldData,
    toggleRow,
    toggleRowWithRadio,
    toggleRowWithCheckbox,
    isEditable,
    bindDocumentEditListener,
    unbindDocumentEditListener,
    switchCellToViewMode,
    onClick,
    completeEdit,
    onKeyDown,
    moveToPreviousCell,
    moveToNextCell,
    findCell,
    findPreviousEditableColumn,
    findNextEditableColumn,
    onRowEditInit,
    onRowEditSave,
    onRowEditCancel,
    editorInitCallback,
    editorSaveCallback,
    editorCancelCallback,
    updateStickyPosition,
    getVirtualScrollerProp,
    $fields
});

watch(
    () => props.editing,
    (newValue) => {
        $state.d_editing = newValue;
    }
);
watch(
    () => $state?.d_editing,
    (newValue) => {
        emit('editing-meta-change', { data: props.rowData, field: field.value || `field_${props.index}`, index: props.rowIndex, editing: newValue });
    }
);

finishSetup();

onMounted(() => {
    if (columnProp('frozen')) {
        updateStickyPosition();
    }
});
onUpdated(() => {
    if (columnProp('frozen')) {
        updateStickyPosition();
    }

    if ($state.d_editing && (props.editMode === 'cell' || (props.editMode === 'row' && columnProp('rowEditor')))) {
        setTimeout(() => {
            const focusableEl = getFirstFocusableElement($el.value);

            focusableEl && focusableEl.focus();
        }, 1);
    }
});
onBeforeUnmount(() => {
    if ($fields.overlayEventListener) {
        OverlayEventBus.off('overlay-click', $fields.overlayEventListener);
        $fields.overlayEventListener = null;
    }
});
</script>
