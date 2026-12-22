<template>
    <li
        ref="currentNode"
        :class="cx('node')"
        role="treeitem"
        :aria-label="label(node)"
        :aria-selected="ariaSelected"
        :aria-expanded="expanded"
        :aria-setsize="node.children ? node.children.length : 0"
        :aria-posinset="index + 1"
        :aria-level="level"
        :aria-checked="ariaChecked"
        :tabindex="index === 0 ? 0 : -1"
        @keydown="onKeyDown"
        v-bind="getPTOptions('node')"
    >
        <div v-if="isPrevDropPointActive" :class="cx('dropPoint')" aria-hidden="true" />
        <div
            :class="cx('nodeContent')"
            :style="node.style"
            :draggable="isDraggable"
            @click="onClick"
            @touchend="onTouchEnd"
            @dragstart="onNodeDragStart"
            @dragover="onNodeDragOver"
            @dragenter="onNodeDragEnter"
            @dragleave="onNodeDragLeave"
            @dragend="onNodeDragEnd"
            @drop="onNodeDrop"
            v-bind="getPTOptions('nodeContent')"
            :data-p-selected="checkboxMode ? checked : selected"
            :data-p-selectable="selectable"
        >
            <button v-ripple type="button" :class="cx('nodeToggleButton')" @click="toggle" tabindex="-1" :data-p-leaf="leaf" v-bind="getPTOptions('nodeToggleButton')">
                <template v-if="node.loading && loadingMode === 'icon'">
                    <!-- TODO: nodetogglericon deprecated since v4.0-->
                    <component v-if="templates['nodetoggleicon'] || templates['nodetogglericon']" :is="templates['nodetoggleicon'] || templates['nodetogglericon']" :node="node" :expanded="expanded" :class="cx('nodeToggleIcon')" />
                    <SpinnerIcon v-else spin :class="cx('nodeToggleIcon')" v-bind="getPTOptions('nodeToggleIcon')" />
                </template>
                <template v-else>
                    <!-- TODO: togglericon deprecated since v4.0-->
                    <component v-if="templates['nodetoggleicon'] || templates['togglericon']" :is="templates['nodetoggleicon'] || templates['togglericon']" :node="node" :expanded="expanded" :class="cx('nodeToggleIcon')" />
                    <component v-else-if="expanded" :is="node.expandedIcon ? 'span' : 'ChevronDownIcon'" :class="cx('nodeToggleIcon')" v-bind="getPTOptions('nodeToggleIcon')" />
                    <component v-else :is="node.collapsedIcon ? 'span' : 'ChevronRightIcon'" :class="cx('nodeToggleIcon')" v-bind="getPTOptions('nodeToggleIcon')" />
                </template>
            </button>
            <Checkbox
                v-if="checkboxMode"
                :defaultValue="checked"
                :binary="true"
                :indeterminate="partialChecked"
                :class="cx('nodeCheckbox')"
                :tabindex="-1"
                :unstyled="unstyled"
                :pt="getPTOptions('pcNodeCheckbox')"
                :data-p-partialchecked="partialChecked"
            >
                <template #icon="slotProps">
                    <component v-if="templates['checkboxicon']" :is="templates['checkboxicon']" :checked="slotProps.checked" :partialChecked="partialChecked" :class="slotProps.class" />
                </template>
            </Checkbox>
            <component v-if="templates['nodeicon']" :is="templates['nodeicon']" :node="node" :class="[cx('nodeIcon')]" v-bind="getPTOptions('nodeIcon')"></component>
            <span v-else :class="[cx('nodeIcon'), node.icon]" v-bind="getPTOptions('nodeIcon')"></span>
            <span :class="cx('nodeLabel')" v-bind="getPTOptions('nodeLabel')" @keydown.stop>
                <component v-if="templates[node.type] || templates['default']" :is="templates[node.type] || templates['default']" :node="node" :expanded="expanded" :selected="checkboxMode ? checked : selected" />
                <template v-else>{{ label(node) }}</template>
            </span>
        </div>
        <div v-if="isNextDropPointActive" :class="cx('dropPoint')" aria-hidden="true" />
        <ul v-if="hasChildren && expanded" :class="cx('nodeChildren')" role="group" v-bind="ptm('nodeChildren')">
            <TreeNode
                v-for="(childNode, index) of node.children"
                :key="childNode.key"
                :node="childNode"
                :parentNode="node"
                :rootNodes="rootNodes"
                :templates="templates"
                :level="level + 1"
                :index="index"
                :loadingMode="loadingMode"
                :expandedKeys="expandedKeys"
                @node-toggle="onChildNodeToggle"
                @node-click="onChildNodeClick"
                :selectionMode="selectionMode"
                :selectionKeys="selectionKeys"
                @checkbox-change="propagateUp"
                :draggableScope="draggableScope"
                :draggableNodes="draggableNodes"
                :droppableNodes="droppableNodes"
                :validateDrop="validateDrop"
                @node-drop="$emit('node-drop', $event)"
                @node-dragenter="$emit('node-dragenter', $event)"
                @node-dragleave="$emit('node-dragleave', $event)"
                @value-change="$emit('value-change', $event)"
                :unstyled="unstyled"
                :pt="pt"
            />
        </ul>
    </li>
</template>

<script>
// All nodes mounted in the same tree share one tab order pass per render.
const pendingTabIndexRoots = new WeakSet();
</script>

<script setup>
import { find, findSingle, getAttribute, getOuterHeight, getOuterWidth } from '@openuxkit/utils';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import CheckIcon from '@openvue/icons/check';
import ChevronDownIcon from '@openvue/icons/chevrondown';
import ChevronRightIcon from '@openvue/icons/chevronright';
import MinusIcon from '@openvue/icons/minus';
import SpinnerIcon from '@openvue/icons/spinner';
import Checkbox from 'openvue/checkbox';
import Ripple from 'openvue/ripple';
import { computed, inject, nextTick, onMounted, reactive, toRefs } from 'vue';
import { treeNodeProps, treeNodeEmits } from './BaseTreeNode.js';

defineOptions({ name: 'TreeNode', components: { Checkbox, ChevronDownIcon, ChevronRightIcon, CheckIcon, MinusIcon, SpinnerIcon } });

const props = defineProps(treeNodeProps);
const $state = reactive({});
const emit = defineEmits(treeNodeEmits);
const { cx, ptm, finishSetup } = useComponent({ name: 'TreeNode', props, state: $state, hostName: 'Tree' });
Object.assign($state, {
    isPrevDropPointHovered: false,
    isNextDropPointHovered: false,
    isNodeDropHovered: false
});
const { isPrevDropPointHovered, isNextDropPointHovered, isNodeDropHovered } = toRefs($state);
const $refs = useTemplateRefs(['currentNode']);
const $pcTree = inject('$pcTree', undefined);
const $fields = {
    nodeTouched: undefined,
    toggleClicked: undefined
};
const vRipple = toPlatformDirective(Ripple);

const hasChildren = computed(() => {
    return props.node.children && props.node.children.length > 0;
});
const expanded = computed(() => {
    return props.expandedKeys && props.expandedKeys[props.node.key] === true;
});
const leaf = computed(() => {
    return props.node.leaf === false ? false : !(props.node.children && props.node.children.length);
});
const selectable = computed(() => {
    return props.node.selectable === false ? false : props.selectionMode != null;
});
const selected = computed(() => {
    return props.selectionMode && props.selectionKeys ? props.selectionKeys[props.node.key] === true : false;
});
const checkboxMode = computed(() => {
    return props.selectionMode === 'checkbox' && props.node.selectable !== false;
});
const checked = computed(() => {
    return props.selectionKeys ? props.selectionKeys[props.node.key] && props.selectionKeys[props.node.key].checked : false;
});
const partialChecked = computed(() => {
    return props.selectionKeys ? props.selectionKeys[props.node.key] && props.selectionKeys[props.node.key].partialChecked : false;
});
const ariaChecked = computed(() => {
    return props.selectionMode === 'single' || props.selectionMode === 'multiple' ? selected.value : undefined;
});
const ariaSelected = computed(() => {
    return checkboxMode.value ? checked.value : undefined;
});
const isPrevDropPointActive = computed(() => {
    return $state.isPrevDropPointHovered && isDroppable.value;
});
const isNextDropPointActive = computed(() => {
    return $state.isNextDropPointHovered && isDroppable.value;
});
const dropPosition = computed(() => {
    return isPrevDropPointActive.value ? -1 : isNextDropPointActive.value ? 1 : 0;
});
const subNodes = computed(() => {
    return props.parentNode ? props.parentNode.children : props.rootNodes;
});
const isDraggable = computed(() => {
    return props.draggableNodes;
});
const isDroppable = computed(() => {
    return props.droppableNodes && $pcTree.allowNodeDrop(props.node);
});
const isNodeDraggable = computed(() => {
    return props.node?.draggable !== false && isDraggable.value;
});
const isNodeDroppable = computed(() => {
    return props.node?.droppable !== false && isDroppable.value;
});
const isNodeDropActive = computed(() => {
    return $state.isNodeDropHovered && isNodeDroppable.value;
});

function toggle() {
    emit('node-toggle', props.node);
    $fields.toggleClicked = true;
}

function label(node) {
    return typeof node.label === 'function' ? node.label() : node.label;
}

function onChildNodeToggle(node) {
    emit('node-toggle', node);
}

function getPTOptions(key) {
    return ptm(key, {
        context: {
            node: props.node,
            index: props.index,
            expanded: expanded.value,
            selected: selected.value,
            checked: checked.value,
            partialChecked: partialChecked.value,
            leaf: leaf.value
        }
    });
}

function onClick(event) {
    if ($fields.toggleClicked || getAttribute(event.target, '[data-pc-section="nodetogglebutton"]') || getAttribute(event.target.parentElement, '[data-pc-section="nodetogglebutton"]')) {
        $fields.toggleClicked = false;

        return;
    }

    if (isCheckboxSelectionMode()) {
        if (props.node.selectable != false) {
            toggleCheckbox();
        }
    } else {
        emit('node-click', {
            originalEvent: event,
            nodeTouched: $fields.nodeTouched,
            node: props.node
        });
    }

    $fields.nodeTouched = false;
}

function onChildNodeClick(event) {
    emit('node-click', event);
}

function onTouchEnd() {
    $fields.nodeTouched = true;
}

function onKeyDown(event) {
    if (!isSameNode(event)) return;

    switch (event.code) {
        case 'Tab':
            onTabKey(event);

            break;

        case 'ArrowDown':
            onArrowDown(event);

            break;

        case 'ArrowUp':
            onArrowUp(event);

            break;

        case 'ArrowRight':
            onArrowRight(event);

            break;

        case 'ArrowLeft':
            onArrowLeft(event);

            break;

        case 'Enter':
        case 'NumpadEnter':
        case 'Space':
            onEnterKey(event);

            break;

        default:
            break;
    }
}

function onArrowDown(event) {
    const nodeElement = event.target.getAttribute('data-pc-section') === 'nodetogglebutton' ? event.target.closest('[role="treeitem"]') : event.target;
    const listElement = nodeElement.children[1];

    if (listElement) {
        focusRowChange(nodeElement, listElement.children[0]);
    } else {
        if (nodeElement.nextElementSibling) {
            focusRowChange(nodeElement, nodeElement.nextElementSibling);
        } else {
            let nextSiblingAncestor = findNextSiblingOfAncestor(nodeElement);

            if (nextSiblingAncestor) {
                focusRowChange(nodeElement, nextSiblingAncestor);
            }
        }
    }

    event.preventDefault();
}

function onArrowUp(event) {
    const nodeElement = event.target;

    if (nodeElement.previousElementSibling) {
        focusRowChange(nodeElement, nodeElement.previousElementSibling, findLastVisibleDescendant(nodeElement.previousElementSibling));
    } else {
        let parentNodeElement = getParentNodeElement(nodeElement);

        if (parentNodeElement) {
            focusRowChange(nodeElement, parentNodeElement);
        }
    }

    event.preventDefault();
}

function onArrowRight(event) {
    if (leaf.value || expanded.value) return;

    event.currentTarget.tabIndex = -1;

    emit('node-toggle', props.node);
    nextTick(() => {
        onArrowDown(event);
    });
}

function onArrowLeft(event) {
    const togglerElement = findSingle(event.currentTarget, '[data-pc-section="nodetogglebutton"]');

    if (props.level === 0 && !expanded.value) {
        return false;
    }

    if (expanded.value && !leaf.value) {
        togglerElement.click();

        return false;
    }

    const target = findBeforeClickableNode(event.currentTarget);

    if (target) {
        focusRowChange(event.currentTarget, target);
    }
}

function onEnterKey(event) {
    setTabIndexForSelectionMode(event, $fields.nodeTouched);
    onClick(event);

    event.preventDefault();
}

function onTabKey() {
    setAllNodesTabIndexes();
}

function removeNodeFromTree(nodes, nodeToRemove) {
    return nodes.reduce((acc, node) => {
        if (node.key === nodeToRemove.key) {
            return acc;
        }
        if (node.children && node.children.length > 0) {
            const updatedChildren = removeNodeFromTree(node.children, nodeToRemove);
            acc.push({ ...node, children: updatedChildren });
        } else {
            acc.push(node);
        }

        return acc;
    }, []);
}

function insertNodeInSiblings(nodes, targetKey, nodeToInsert, offset) {
    const targetIndex = nodes.findIndex((n) => n.key === targetKey);

    if (targetIndex !== -1) {
        return nodes.toSpliced(targetIndex + offset, 0, nodeToInsert);
    }

    return nodes.map((node) => {
        if (node.children && node.children.length > 0) {
            return { ...node, children: insertNodeInSiblings(node.children, targetKey, nodeToInsert, offset) };
        }

        return node;
    });
}

function addNodeAsChild(nodes, parentKey, nodeToInsert) {
    return nodes.map((node) => {
        if (node.key === parentKey) {
            return { ...node, children: [...(node.children || []), nodeToInsert] };
        }

        if (node.children && node.children.length > 0) {
            return { ...node, children: addNodeAsChild(node.children, parentKey, nodeToInsert) };
        }

        return node;
    });
}

function insertNodeOnDrop() {
    const { dragNode, dragNodeIndex, dragNodeSubNodes, dragDropService } = $pcTree;

    if (!props.node || dragNodeIndex == null || !dragNode || !dragNodeSubNodes) {
        return null;
    }

    const position = dropPosition.value;
    let updatedNodes = removeNodeFromTree(props.rootNodes, dragNode);

    if (position < 0) {
        // insert before a Node
        updatedNodes = insertNodeInSiblings(updatedNodes, props.node.key, dragNode, 0);
    } else if (position > 0) {
        // insert after a Node
        updatedNodes = insertNodeInSiblings(updatedNodes, props.node.key, dragNode, 1);
    } else {
        // insert as child of a Node
        updatedNodes = addNodeAsChild(updatedNodes, props.node.key, dragNode);
    }

    emit('value-change', { nodes: updatedNodes });

    dragDropService.stopDrag({
        node: dragNode,
        subNodes: updatedNodes,
        index: dragNodeIndex
    });

    return updatedNodes;
}

function onNodeDrop(event) {
    if (isDroppable.value) {
        event.preventDefault();
        event.stopPropagation();

        const { dragNode } = $pcTree;
        const position = dropPosition.value;
        const isValidDrop = position !== 0 || (position === 0 && isNodeDroppable.value);

        if (isValidDrop) {
            if (props.validateDrop) {
                emit('node-drop', {
                    originalEvent: event,
                    value: props.rootNodes,
                    dragNode: dragNode,
                    dropNode: props.node,
                    dropPosition: position,
                    index: props.index,
                    accept: () => {
                        const updatedNodes = insertNodeOnDrop();

                        emit('node-drop', {
                            originalEvent: event,
                            value: updatedNodes,
                            dragNode: dragNode,
                            dropNode: props.node,
                            dropPosition: position,
                            index: props.index
                        });
                    }
                });
            } else {
                const updatedNodes = insertNodeOnDrop();

                emit('node-drop', {
                    originalEvent: event,
                    value: updatedNodes,
                    dragNode: dragNode,
                    dropNode: props.node,
                    dropPosition: position,
                    index: props.index
                });
            }
        }

        $state.isPrevDropPointHovered = false;
        $state.isNextDropPointHovered = false;
        $state.isNodeDropHovered = false;
    }
}

function onNodeDragStart(event) {
    if (isNodeDraggable.value) {
        event.dataTransfer.effectAllowed = 'all';
        event.dataTransfer.setData('text', 'data');

        const target = event.currentTarget;
        const dragEl = target.cloneNode(true);
        const toggler = dragEl.querySelector('[data-pc-section="nodetogglebutton"]');
        const checkbox = dragEl.querySelector('[data-pc-name="pcnodecheckbox"]');

        target.setAttribute('data-p-dragging', 'true');
        dragEl.style.width = getOuterWidth(target) + 'px';
        dragEl.style.height = getOuterHeight(target) + 'px';
        dragEl.setAttribute('data-pc-section', 'drag-image');
        toggler.style.visibility = 'hidden';
        checkbox?.remove();
        document.body.appendChild(dragEl);
        event.dataTransfer.setDragImage(dragEl, 0, 0);

        setTimeout(() => document.body.removeChild(dragEl), 0);

        $pcTree.dragDropService.startDrag({
            node: props.node,
            subNodes: subNodes.value,
            index: props.index,
            scope: props.draggableScope
        });
    } else {
        event.preventDefault();
    }
}

function onNodeDragOver(event) {
    if (isDroppable.value) {
        event.dataTransfer.dropEffect = 'copy';
        const nodeElement = event.currentTarget;
        const rect = nodeElement.getBoundingClientRect();
        const y = event.clientY - rect.top;

        $state.isPrevDropPointHovered = false;
        $state.isNextDropPointHovered = false;
        $state.isNodeDropHovered = false;

        if (y < rect.height * 0.25) {
            $state.isPrevDropPointHovered = true;
        } else if (y > rect.height * 0.75) {
            $state.isNextDropPointHovered = true;
        } else if (isNodeDroppable.value) {
            $state.isNodeDropHovered = true;
        }
    } else {
        event.dataTransfer.dropEffect = 'none';
    }

    if (props.droppableNodes) {
        event.preventDefault();
        event.stopPropagation();
    }
}

function onNodeDragEnter() {
    emit('node-dragenter', {
        node: props.node
    });
}

function onNodeDragLeave() {
    emit('node-dragleave', {
        node: props.node
    });

    $state.isPrevDropPointHovered = false;
    $state.isNextDropPointHovered = false;
    $state.isNodeDropHovered = false;
}

function onNodeDragEnd(event) {
    event.currentTarget?.removeAttribute('data-p-dragging');

    $pcTree.dragDropService.stopDrag({
        node: props.node,
        subNodes: subNodes.value,
        index: props.index
    });
}

function getRootChildren() {
    return $refs.currentNode?.closest('[data-pc-section="rootchildren"]');
}

function setAllNodesTabIndexes(root = getRootChildren()) {
    if (!root) return;

    const nodes = find(root, '[role="treeitem"]');
    let selected;

    for (const node of nodes) {
        node.tabIndex = -1;
        if (!selected && (node.getAttribute('aria-selected') === 'true' || node.getAttribute('aria-checked') === 'true')) selected = node;
    }

    if (nodes.length) (selected || nodes[0]).tabIndex = 0;
}

function setTabIndexForSelectionMode(event, nodeTouched) {
    if (props.selectionMode !== null) {
        const elements = [...find($refs.currentNode.parentElement, '[role="treeitem"]')];

        event.currentTarget.tabIndex = nodeTouched === false ? -1 : 0;

        if (elements.every((element) => element.tabIndex === -1)) {
            elements[0].tabIndex = 0;
        }
    }
}

function focusRowChange(firstFocusableRow, currentFocusedRow, lastVisibleDescendant) {
    firstFocusableRow.tabIndex = '-1';
    currentFocusedRow.tabIndex = '0';

    focusNode(lastVisibleDescendant || currentFocusedRow);
}

function findBeforeClickableNode(node) {
    const parentListElement = node.closest('ul').closest('li');

    if (parentListElement) {
        const prevNodeButton = findSingle(parentListElement, 'button');

        if (prevNodeButton && prevNodeButton.style.visibility !== 'hidden') {
            return parentListElement;
        }

        return findBeforeClickableNode(node.previousElementSibling);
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
    if (check && node.selectable != false) selectionKeys[node.key] = { checked: true, partialChecked: false };
    else delete selectionKeys[node.key];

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
        if (_selectionKeys[child.key] && _selectionKeys[child.key].checked) checkedChildCount++;
        else if (_selectionKeys[child.key] && _selectionKeys[child.key].partialChecked) childPartialSelected = true;
    }

    if (check && checkedChildCount === props.node.children.length) {
        _selectionKeys[props.node.key] = { checked: true, partialChecked: false };
    } else {
        if (!check) {
            delete _selectionKeys[props.node.key];
        }

        if (childPartialSelected || (checkedChildCount > 0 && checkedChildCount !== props.node.children.length)) _selectionKeys[props.node.key] = { checked: false, partialChecked: true };
        else delete _selectionKeys[props.node.key];
    }

    emit('checkbox-change', {
        node: event.node,
        check: event.check,
        selectionKeys: _selectionKeys
    });
}

function onChildCheckboxChange(event) {
    emit('checkbox-change', event);
}

function findNextSiblingOfAncestor(nodeElement) {
    let parentNodeElement = getParentNodeElement(nodeElement);

    if (parentNodeElement) {
        if (parentNodeElement.nextElementSibling) return parentNodeElement.nextElementSibling;
        else return findNextSiblingOfAncestor(parentNodeElement);
    } else {
        return null;
    }
}

function findLastVisibleDescendant(nodeElement) {
    const childrenListElement = nodeElement.children[1];

    if (childrenListElement) {
        const lastChildElement = childrenListElement.children[childrenListElement.children.length - 1];

        return findLastVisibleDescendant(lastChildElement);
    } else {
        return nodeElement;
    }
}

function getParentNodeElement(nodeElement) {
    const parentNodeElement = nodeElement.parentElement.parentElement;

    return getAttribute(parentNodeElement, 'role') === 'treeitem' ? parentNodeElement : null;
}

function focusNode(element) {
    element.focus();
}

function isCheckboxSelectionMode() {
    return props.selectionMode === 'checkbox';
}

function isSameNode(event) {
    return event.currentTarget && (event.currentTarget.isSameNode(event.target) || event.currentTarget.isSameNode(event.target.closest('[role="treeitem"]')));
}

finishSetup({
    $pcTree,
    hasChildren,
    expanded,
    leaf,
    selectable,
    selected,
    checkboxMode,
    checked,
    partialChecked,
    ariaChecked,
    ariaSelected,
    isPrevDropPointActive,
    isNextDropPointActive,
    dropPosition,
    subNodes,
    isDraggable,
    isDroppable,
    isNodeDraggable,
    isNodeDroppable,
    isNodeDropActive,
    toggle,
    label,
    onChildNodeToggle,
    getPTOptions,
    onClick,
    onChildNodeClick,
    onTouchEnd,
    onKeyDown,
    onArrowDown,
    onArrowUp,
    onArrowRight,
    onArrowLeft,
    onEnterKey,
    onTabKey,
    removeNodeFromTree,
    insertNodeInSiblings,
    addNodeAsChild,
    insertNodeOnDrop,
    onNodeDrop,
    onNodeDragStart,
    onNodeDragOver,
    onNodeDragEnter,
    onNodeDragLeave,
    onNodeDragEnd,
    getRootChildren,
    setAllNodesTabIndexes,
    setTabIndexForSelectionMode,
    focusRowChange,
    findBeforeClickableNode,
    toggleCheckbox,
    propagateDown,
    propagateUp,
    onChildCheckboxChange,
    findNextSiblingOfAncestor,
    findLastVisibleDescendant,
    getParentNodeElement,
    focusNode,
    isCheckboxSelectionMode,
    isSameNode,
    $fields
});

onMounted(() => {
    const root = getRootChildren();

    if (!root || pendingTabIndexRoots.has(root)) return;
    pendingTabIndexRoots.add(root);
    nextTick(() => {
        pendingTabIndexRoots.delete(root);
        if (root.isConnected) setAllNodesTabIndexes(root);
    });
});
</script>
