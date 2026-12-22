<template>
    <tr
        ref="node"
        :class="containerClass"
        :style="node.style"
        :tabindex="tabindex"
        role="row"
        :aria-expanded="node.children && node.children.length ? expanded : undefined"
        :aria-level="level + 1"
        :aria-setsize="ariaSetSize"
        :aria-posinset="ariaPosInset"
        :aria-selected="getAriaSelected"
        :aria-checked="checked || undefined"
        @click="onClick"
        @keydown="onKeyDown"
        @touchend="onTouchEnd"
        @contextmenu="onRowRightClick"
        v-bind="ptm('row', ptmOptions)"
        :data-p-selected="selected"
        :data-p-selected-contextmenu="contextMenuSelection && isSelectedWithContextMenu"
    >
        <template v-for="(col, i) of columns" :key="columnProp(col, 'columnKey') || columnProp(col, 'field') || i">
            <TTBodyCell
                v-if="!columnProp(col, 'hidden')"
                :column="col"
                :node="node"
                :level="level"
                :leaf="leaf"
                :indentation="indentation"
                :expanded="expanded"
                :selectionMode="selectionMode"
                :checked="checked"
                :partialChecked="partialChecked"
                :templates="templates"
                @node-toggle="$emit('node-toggle', $event)"
                @checkbox-toggle="toggleCheckbox"
                :index="i"
                :loadingMode="loadingMode"
                :unstyled="unstyled"
                :pt="pt"
            ></TTBodyCell>
        </template>
    </tr>
    <template v-if="expanded && node.children && node.children.length">
        <TreeTableRow
            v-for="childNode of node.children"
            :key="nodeKey(childNode)"
            :dataKey="dataKey"
            :columns="columns"
            :node="childNode"
            :parentNode="node"
            :level="level + 1"
            :expandedKeys="expandedKeys"
            :selectionMode="selectionMode"
            :selectionKeys="selectionKeys"
            :contextMenu="contextMenu"
            :contextMenuSelection="contextMenuSelection"
            :indentation="indentation"
            :ariaPosInset="node.children.indexOf(childNode) + 1"
            :ariaSetSize="node.children.length"
            :templates="templates"
            @node-toggle="$emit('node-toggle', $event)"
            @node-click="$emit('node-click', $event)"
            @row-rightclick="$emit('row-rightclick', $event)"
            @checkbox-change="onCheckboxChange"
            :unstyled="unstyled"
            :pt="pt"
        />
    </template>
</template>

<script setup>
import { find, findSingle, focus, getAttribute, isClickable } from '@openuxkit/utils/dom';
import { equals, resolveFieldData } from '@openuxkit/utils/object';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { getVNodeProp } from '@openvue/core/utils';
import { computed, nextTick } from 'vue';
import { treeTableRowProps, treeTableRowEmits } from './BaseTreeTableRow.js';
import BodyCell from './BodyCell.vue';

defineOptions({ name: 'TreeTableRow', components: { TTBodyCell: BodyCell } });

const props = defineProps(treeTableRowProps);
const emit = defineEmits(treeTableRowEmits);
const { cx, ptm, $parentInstance, finishSetup } = useComponent({ name: 'TreeTableRow', props, hostName: 'TreeTable' });
const $refs = useTemplateRefs(['node']);
const $fields = {
    nodeTouched: undefined
};

const containerClass = computed(() => {
    return [props.node.styleClass, cx('row')];
});
const expanded = computed(() => {
    return props.expandedKeys && props.expandedKeys[nodeKey(props.node)] === true;
});
const leaf = computed(() => {
    return props.node.leaf === false ? false : !(props.node.children && props.node.children.length);
});
const selected = computed(() => {
    return props.selectionMode && props.selectionKeys ? props.selectionKeys[nodeKey(props.node)] === true : false;
});
const isSelectedWithContextMenu = computed(() => {
    if (props.node && props.contextMenuSelection) {
        return equals(props.node, props.contextMenuSelection, props.dataKey);
    }

    return false;
});
const checked = computed(() => {
    return props.selectionKeys ? props.selectionKeys[nodeKey(props.node)] && props.selectionKeys[nodeKey(props.node)].checked : false;
});
const partialChecked = computed(() => {
    return props.selectionKeys ? props.selectionKeys[nodeKey(props.node)] && props.selectionKeys[nodeKey(props.node)].partialChecked : false;
});
const getAriaSelected = computed(() => {
    return props.selectionMode === 'single' || props.selectionMode === 'multiple' ? selected.value : null;
});
const ptmOptions = computed(() => {
    return {
        context: {
            selectable: $parentInstance.rowHover || $parentInstance.rowSelectionMode,
            selected: selected.value,
            scrollable: $parentInstance.scrollable
        }
    };
});

function columnProp(col, prop) {
    return getVNodeProp(col, prop);
}

function toggle() {
    emit('node-toggle', props.node);
}

function onClick(event) {
    if (isClickable(event.target) || getAttribute(event.target, 'data-pc-section') === 'nodetogglebutton' || getAttribute(event.target, 'data-pc-section') === 'nodetoggleicon' || event.target.tagName === 'path') {
        return;
    }

    setTabIndexForSelectionMode(event, $fields.nodeTouched);

    emit('node-click', {
        originalEvent: event,
        nodeTouched: $fields.nodeTouched,
        node: props.node
    });
    $fields.nodeTouched = false;
}

function onRowRightClick(event) {
    emit('row-rightclick', {
        originalEvent: event,
        node: props.node
    });
}

function onTouchEnd() {
    $fields.nodeTouched = true;
}

function nodeKey(node) {
    return resolveFieldData(node, props.dataKey);
}

function onKeyDown(event, item) {
    switch (event.code) {
        case 'ArrowDown':
            onArrowDownKey(event);
            break;

        case 'ArrowUp':
            onArrowUpKey(event);
            break;

        case 'ArrowLeft':
            onArrowLeftKey(event);
            break;

        case 'ArrowRight':
            onArrowRightKey(event);
            break;

        case 'Home':
            onHomeKey(event);
            break;

        case 'End':
            onEndKey(event);
            break;

        case 'Enter':
        case 'NumpadEnter':
        case 'Space':
            if (!isClickable(event.target)) {
                onEnterKey(event, item);
            }

            break;

        case 'Tab':
            onTabKey(event);
            break;

        default:
            break;
    }
}

function onArrowDownKey(event) {
    const nextElementSibling = event.currentTarget.nextElementSibling;

    nextElementSibling && focusRowChange(event.currentTarget, nextElementSibling);

    event.preventDefault();
}

function onArrowUpKey(event) {
    const previousElementSibling = event.currentTarget.previousElementSibling;

    previousElementSibling && focusRowChange(event.currentTarget, previousElementSibling);

    event.preventDefault();
}

function onArrowRightKey(event) {
    const ishiddenIcon = findSingle(event.currentTarget, 'button').style.visibility === 'hidden';
    const togglerElement = findSingle($refs.node, '[data-pc-section="nodetogglebutton"]');

    if (ishiddenIcon) return;

    !expanded.value && togglerElement.click();

    nextTick(() => {
        onArrowDownKey(event);
    });

    event.preventDefault();
}

function onArrowLeftKey(event) {
    if (props.level === 0 && !expanded.value) {
        return;
    }

    const currentTarget = event.currentTarget;
    const ishiddenIcon = findSingle(currentTarget, 'button').style.visibility === 'hidden';
    const togglerElement = findSingle(currentTarget, '[data-pc-section="nodetogglebutton"]');

    if (expanded.value && !ishiddenIcon) {
        togglerElement.click();

        return;
    }

    const target = findBeforeClickableNode(currentTarget);

    target && focusRowChange(currentTarget, target);
}

function onHomeKey(event) {
    const findFirstElement = findSingle(event.currentTarget.parentElement, `tr[aria-level="${props.level + 1}"]`);

    findFirstElement && focus(findFirstElement);

    event.preventDefault();
}

function onEndKey(event) {
    const nodes = find(event.currentTarget.parentElement, `tr[aria-level="${props.level + 1}"]`);
    const findFirstElement = nodes[nodes.length - 1];

    focus(findFirstElement);

    event.preventDefault();
}

function onEnterKey(event) {
    event.preventDefault();
    setTabIndexForSelectionMode(event, $fields.nodeTouched);

    if (props.selectionMode === 'checkbox') {
        toggleCheckbox();

        return;
    }

    emit('node-click', {
        originalEvent: event,
        nodeTouched: $fields.nodeTouched,
        node: props.node
    });

    $fields.nodeTouched = false;
}

function onTabKey() {
    const rows = [...find($refs.node.parentElement, 'tr')];
    const hasSelectedRow = rows.some((row) => getAttribute(row, 'data-p-selected') || row.getAttribute('aria-checked') === 'true');

    rows.forEach((row) => {
        row.tabIndex = -1;
    });

    if (hasSelectedRow) {
        const selectedNodes = rows.filter((node) => getAttribute(node, 'data-p-selected') || node.getAttribute('aria-checked') === 'true');

        selectedNodes[0].tabIndex = 0;

        return;
    }

    rows[0].tabIndex = 0;
}

function focusRowChange(firstFocusableRow, currentFocusedRow) {
    firstFocusableRow.tabIndex = '-1';
    currentFocusedRow.tabIndex = '0';
    focus(currentFocusedRow);
}

function findBeforeClickableNode(node) {
    const prevNode = node.previousElementSibling;

    if (prevNode) {
        const prevNodeButton = prevNode.querySelector('button');

        if (prevNodeButton && prevNodeButton.style.visibility !== 'hidden') {
            return prevNode;
        }

        return findBeforeClickableNode(prevNode);
    }

    return null;
}

function toggleCheckbox() {
    let _selectionKeys = props.selectionKeys ? { ...props.selectionKeys } : {};
    const _check = !checked.value;

    propagateDown(props.node, _check, _selectionKeys);

    emit('checkbox-change', {
        node: props.node,
        check: _check,
        selectionKeys: _selectionKeys
    });
}

function propagateDown(node, check, selectionKeys) {
    if (check) selectionKeys[nodeKey(node)] = { checked: true, partialChecked: false };
    else delete selectionKeys[nodeKey(node)];

    if (node.children && node.children.length) {
        for (let child of node.children) {
            propagateDown(child, check, selectionKeys);
        }
    }
}

function propagateUp(event) {
    let check = event.check;
    let _selectionKeys = { ...event.selectionKeys };
    let checkedChildCount = 0;
    let childPartialSelected = false;

    for (let child of props.node.children) {
        if (_selectionKeys[nodeKey(child)] && _selectionKeys[nodeKey(child)].checked) checkedChildCount++;
        else if (_selectionKeys[nodeKey(child)] && _selectionKeys[nodeKey(child)].partialChecked) childPartialSelected = true;
    }

    if (check && checkedChildCount === props.node.children.length) {
        _selectionKeys[nodeKey(props.node)] = { checked: true, partialChecked: false };
    } else {
        if (!check) {
            delete _selectionKeys[nodeKey(props.node)];
        }

        if (childPartialSelected || (checkedChildCount > 0 && checkedChildCount !== props.node.children.length)) _selectionKeys[nodeKey(props.node)] = { checked: false, partialChecked: true };
        else _selectionKeys[nodeKey(props.node)] = { checked: false, partialChecked: false };
    }

    emit('checkbox-change', {
        node: event.node,
        check: event.check,
        selectionKeys: _selectionKeys
    });
}

function onCheckboxChange(event) {
    let check = event.check;
    let _selectionKeys = { ...event.selectionKeys };
    let checkedChildCount = 0;
    let childPartialSelected = false;

    for (let child of props.node.children) {
        if (_selectionKeys[nodeKey(child)] && _selectionKeys[nodeKey(child)].checked) checkedChildCount++;
        else if (_selectionKeys[nodeKey(child)] && _selectionKeys[nodeKey(child)].partialChecked) childPartialSelected = true;
    }

    if (check && checkedChildCount === props.node.children.length) {
        _selectionKeys[nodeKey(props.node)] = { checked: true, partialChecked: false };
    } else {
        if (!check) {
            delete _selectionKeys[nodeKey(props.node)];
        }

        if (childPartialSelected || (checkedChildCount > 0 && checkedChildCount !== props.node.children.length)) _selectionKeys[nodeKey(props.node)] = { checked: false, partialChecked: true };
        else _selectionKeys[nodeKey(props.node)] = { checked: false, partialChecked: false };
    }

    emit('checkbox-change', {
        node: event.node,
        check: event.check,
        selectionKeys: _selectionKeys
    });
}

function setTabIndexForSelectionMode(event, nodeTouched) {
    if (props.selectionMode !== null) {
        const elements = [...find($refs.node.parentElement, 'tr')];

        event.currentTarget.tabIndex = nodeTouched === false ? -1 : 0;

        if (elements.every((element) => element.tabIndex === -1)) {
            elements[0].tabIndex = 0;
        }
    }
}

finishSetup({
    containerClass,
    expanded,
    leaf,
    selected,
    isSelectedWithContextMenu,
    checked,
    partialChecked,
    getAriaSelected,
    ptmOptions,
    columnProp,
    toggle,
    onClick,
    onRowRightClick,
    onTouchEnd,
    nodeKey,
    onKeyDown,
    onArrowDownKey,
    onArrowUpKey,
    onArrowRightKey,
    onArrowLeftKey,
    onHomeKey,
    onEndKey,
    onEnterKey,
    onTabKey,
    focusRowChange,
    findBeforeClickableNode,
    toggleCheckbox,
    propagateDown,
    propagateUp,
    onCheckboxChange,
    setTabIndexForSelectionMode,
    $fields
});
</script>
