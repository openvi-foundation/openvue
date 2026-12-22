<template>
    <div :class="cx('root')" @dragover="onDragOver" @dragenter="onDragEnter" @dragleave="onDragLeave" @drop="onDrop" :data-p="containerDataP" v-bind="ptmi('root')">
        <transition name="p-overlay-mask">
            <div v-if="loading && loadingMode === 'mask'" :class="cx('mask')" v-bind="ptm('mask')">
                <slot name="loadingicon" :class="cx('loadingIcon')">
                    <i v-if="loadingIcon" :class="[cx('loadingIcon'), 'pi-spin', loadingIcon]" v-bind="ptm('loadingIcon')" />
                    <SpinnerIcon v-else spin :class="cx('loadingIcon')" v-bind="ptm('loadingIcon')" />
                </slot>
            </div>
        </transition>
        <IconField v-if="filter" :unstyled="unstyled" :pt="{ ...ptm('pcFilter'), ...ptm('pcFilterContainer') }" :class="cx('pcFilterContainer')">
            <InputText v-model="filterValue" autocomplete="off" :class="cx('pcFilterInput')" :placeholder="filterPlaceholder" :unstyled="unstyled" @keyup="onFilterKeyup" :pt="ptm('pcFilterInput')" />
            <InputIcon :unstyled="unstyled" :pt="ptm('pcFilterIconContainer')">
                <!--TODO: searchicon deprecated since v4.0-->
                <slot :name="$slots.filtericon ? 'filtericon' : 'searchicon'" :class="cx('filterIcon')">
                    <SearchIcon :class="cx('filterIcon')" v-bind="ptm('filterIcon')" />
                </slot>
            </InputIcon>
        </IconField>
        <div :class="cx('wrapper')" :style="{ maxHeight: scrollHeight }" :data-p="wrapperDataP" v-bind="ptm('wrapper')">
            <slot name="header" :value="value" :expandedKeys="expandedKeys" :selectionKeys="selectionKeys" />
            <ul v-if="!empty" :class="cx('rootChildren')" role="tree" :aria-labelledby="ariaLabelledby" :aria-label="ariaLabel" v-bind="ptm('rootChildren')">
                <TreeNode
                    v-for="(node, index) of valueToRender"
                    :key="node.key"
                    :node="node"
                    :rootNodes="valueToRender"
                    :templates="$slots"
                    :level="level + 1"
                    :index="index"
                    :expandedKeys="d_expandedKeys"
                    @node-toggle="onNodeToggle"
                    @node-click="onNodeClick"
                    :selectionMode="selectionMode"
                    :selectionKeys="selectionKeys"
                    @checkbox-change="onCheckboxChange"
                    :loadingMode="loadingMode"
                    :draggableNodes="draggableNodes"
                    :droppableNodes="droppableNodes"
                    :draggableScope="draggableScope"
                    :validateDrop="validateDrop"
                    @node-drop="onNodeDrop"
                    @node-dragenter="onNodeDragEnter"
                    @node-dragleave="onNodeDragLeave"
                    @value-change="onValueChanged"
                    :unstyled="unstyled"
                    :pt="pt"
                ></TreeNode>
            </ul>
            <div v-else-if="empty && !$pcTreeSelect" :class="cx('emptyMessage')" v-bind="ptm('emptyMessage')">
                <slot name="empty">
                    {{ emptyMessageText }}
                </slot>
            </div>
            <slot name="footer" :value="value" :expandedKeys="expandedKeys" :selectionKeys="selectionKeys" />
        </div>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { isFunction, resolveFieldData } from '@openuxkit/utils/object';
import { useComponent } from '@openvue/core/usecomponent';
import SearchIcon from '@openvue/icons/search';
import SpinnerIcon from '@openvue/icons/spinner';
import IconField from 'openvue/iconfield';
import InputIcon from 'openvue/inputicon';
import InputText from 'openvue/inputtext';
import TreeStyle from 'openvue/tree/style';
import { computed, inject, onBeforeUnmount, onMounted, reactive, toRefs, watch } from 'vue';
import { treeProps, treeEmits } from './BaseTree.js';
import { useTreeDragDropService } from './TreeDragDropService';
import TreeNode from './TreeNode.vue';

defineOptions({ name: 'Tree', inheritAttrs: false, components: { TreeNode, InputText, InputIcon, IconField, SearchIcon, SpinnerIcon } });

const props = defineProps(treeProps);
const $state = reactive({});
const emit = defineEmits(treeEmits);
const { cx, ptm, ptmi, getPrimeVue, register, finishSetup } = useComponent({ name: 'Tree', props, state: $state, style: TreeStyle, provides: ['$pcTree'] });
Object.assign($state, {
    d_expandedKeys: props.expandedKeys || {},
    filterValue: null,
    dragNode: null,
    dragNodeSubNodes: null,
    dragNodeIndex: null,
    dragNodeScope: null,
    dragHover: null
});
const { d_expandedKeys, filterValue, dragNode, dragNodeSubNodes, dragNodeIndex, dragNodeScope, dragHover } = toRefs($state);
const $pcTreeSelect = inject('$pcTreeSelect', null);
const $fields = {
    dragDropService: undefined,
    dragStartCleanup: undefined,
    dragStopCleanup: undefined
};

const filteredValue = computed(() => {
    let filteredNodes = [];
    const searchFields = isFunction(props.filterBy) ? [props.filterBy] : props.filterBy.split(',');
    const filterText = $state.filterValue.trim().toLocaleLowerCase(props.filterLocale);
    const strict = props.filterMode === 'strict';

    for (let node of props.value) {
        let _node = { ...node };
        let paramsWithoutNode = { searchFields, filterText, strict };

        if ((strict && (findFilteredNodes(_node, paramsWithoutNode) || isFilterMatched(_node, paramsWithoutNode))) || (!strict && (isFilterMatched(_node, paramsWithoutNode) || findFilteredNodes(_node, paramsWithoutNode)))) {
            filteredNodes.push(_node);
        }
    }

    return filteredNodes;
});
const valueToRender = computed(() => {
    if ($state.filterValue && $state.filterValue.trim().length > 0) return filteredValue.value;
    else return props.value;
});
const empty = computed(() => {
    return !valueToRender.value || valueToRender.value.length === 0;
});
const emptyMessageText = computed(() => {
    return getPrimeVue().config?.locale?.emptyMessage || '';
});
const containerDataP = computed(() => {
    return cn({
        loading: props.loading,
        scrollable: props.scrollHeight === 'flex'
    });
});
const wrapperDataP = computed(() => {
    return cn({
        scrollable: props.scrollHeight === 'flex'
    });
});

function initDragDropService() {
    if ($fields.dragDropService) return;

    $fields.dragDropService = useTreeDragDropService();

    $fields.dragStartCleanup = $fields.dragDropService.onDragStart((event) => {
        $state.dragNode = event.node;
        $state.dragNodeSubNodes = event.subNodes;
        $state.dragNodeIndex = event.index;
        $state.dragNodeScope = event.scope;
    });

    $fields.dragStopCleanup = $fields.dragDropService.onDragStop(() => {
        $state.dragNode = null;
        $state.dragNodeSubNodes = null;
        $state.dragNodeIndex = null;
        $state.dragNodeScope = null;
        $state.dragHover = false;
    });
}

function cleanupDragDropService() {
    if ($fields.dragStartCleanup) {
        $fields.dragStartCleanup();
        $fields.dragStartCleanup = null;
    }

    if ($fields.dragStopCleanup) {
        $fields.dragStopCleanup();
        $fields.dragStopCleanup = null;
    }

    $fields.dragDropService = null;
}

function onNodeToggle(node) {
    const key = node.key;
    const sourceNode = valueToRender.value === props.value ? node : findNodeByKey(props.value, key) || node;

    if ($state.d_expandedKeys[key]) {
        delete $state.d_expandedKeys[key];
        emit('node-collapse', sourceNode);
    } else {
        $state.d_expandedKeys[key] = true;
        emit('node-expand', sourceNode);
    }

    $state.d_expandedKeys = { ...$state.d_expandedKeys };
    emit('update:expandedKeys', $state.d_expandedKeys);
}

function onNodeClick(event) {
    if (props.selectionMode != null && event.node.selectable !== false) {
        const metaSelection = event.nodeTouched ? false : props.metaKeySelection;
        const _selectionKeys = metaSelection ? handleSelectionWithMetaKey(event) : handleSelectionWithoutMetaKey(event);

        emit('update:selectionKeys', _selectionKeys);
    }
}

function onCheckboxChange(event) {
    emit('update:selectionKeys', event.selectionKeys);

    if (event.check) emit('node-select', event.node);
    else emit('node-unselect', event.node);
}

function handleSelectionWithMetaKey(event) {
    const originalEvent = event.originalEvent;
    const node = event.node;
    const metaKey = originalEvent.metaKey || originalEvent.ctrlKey;
    const selected = isNodeSelected(node);
    let _selectionKeys;

    if (selected && metaKey) {
        if (isSingleSelectionMode()) {
            _selectionKeys = {};
        } else {
            _selectionKeys = { ...props.selectionKeys };
            delete _selectionKeys[node.key];
        }

        emit('node-unselect', node);
    } else {
        if (isSingleSelectionMode()) {
            _selectionKeys = {};
        } else if (isMultipleSelectionMode()) {
            _selectionKeys = !metaKey ? {} : props.selectionKeys ? { ...props.selectionKeys } : {};
        }

        _selectionKeys[node.key] = true;
        emit('node-select', node);
    }

    return _selectionKeys;
}

function handleSelectionWithoutMetaKey(event) {
    const node = event.node;
    const selected = isNodeSelected(node);
    let _selectionKeys;

    if (isSingleSelectionMode()) {
        if (selected) {
            _selectionKeys = {};
            emit('node-unselect', node);
        } else {
            _selectionKeys = {};
            _selectionKeys[node.key] = true;
            emit('node-select', node);
        }
    } else {
        if (selected) {
            _selectionKeys = { ...props.selectionKeys };
            delete _selectionKeys[node.key];

            emit('node-unselect', node);
        } else {
            _selectionKeys = props.selectionKeys ? { ...props.selectionKeys } : {};
            _selectionKeys[node.key] = true;

            emit('node-select', node);
        }
    }

    return _selectionKeys;
}

function isSingleSelectionMode() {
    return props.selectionMode === 'single';
}

function isMultipleSelectionMode() {
    return props.selectionMode === 'multiple';
}

function isNodeSelected(node) {
    return props.selectionMode && props.selectionKeys ? props.selectionKeys[node.key] === true : false;
}

function isChecked(node) {
    return props.selectionKeys ? props.selectionKeys[node.key] && props.selectionKeys[node.key].checked : false;
}

function isNodeLeaf(node) {
    return node.leaf === false ? false : !(node.children && node.children.length);
}

function onFilterKeyup(event) {
    if (event.code === 'Enter' || event.code === 'NumpadEnter') {
        event.preventDefault();
    }

    emit('filter', { originalEvent: event, value: event.target.value, filteredNodes: valueToRender.value });
}

function findFilteredNodes(node, paramsWithoutNode) {
    if (node) {
        let matched = false;

        if (node.children) {
            let childNodes = [...node.children];

            node.children = [];

            for (let childNode of childNodes) {
                let copyChildNode = { ...childNode };

                if (isFilterMatched(copyChildNode, paramsWithoutNode)) {
                    matched = true;
                    node.children.push(copyChildNode);
                }
            }
        }

        if (matched) {
            return true;
        }
    }
}

function isFilterMatched(node, { searchFields, filterText, strict }) {
    let matched = false;

    for (let field of searchFields) {
        let fieldValue = String(resolveFieldData(node, field)).toLocaleLowerCase(props.filterLocale);

        if (fieldValue.indexOf(filterText) > -1) {
            matched = true;
        }
    }

    if (!matched || (strict && !isNodeLeaf(node))) {
        matched = findFilteredNodes(node, { searchFields, filterText, strict }) || matched;
    }

    return matched;
}

function onNodeDrop(event) {
    emit('node-drop', event);
}

function onNodeDragEnter(event) {
    emit('node-dragenter', event);
}

function onNodeDragLeave(event) {
    emit('node-dragleave', event);
}

function onValueChanged(event) {
    $state.dragNodeSubNodes.splice($state.dragNodeIndex, 1);
    emit('update:value', event.nodes);
}

function findNodeByKey(nodes, key) {
    for (let node of nodes || []) {
        if (node.key === key) return node;

        const found = findNodeByKey(node.children, key);

        if (found) return found;
    }

    return null;
}

function isDescendantOf(node, target) {
    if (!node || !node.children) {
        return false;
    }

    for (let child of node.children) {
        if (child === target || isDescendantOf(child, target)) {
            return true;
        }
    }

    return false;
}

function allowDrop(dragNode, dropNode, dragNodeScope) {
    if (!dragNode) {
        return false;
    }

    if (!isValidDragScope(dragNodeScope)) {
        return false;
    }

    if (dropNode && (dragNode === dropNode || isDescendantOf(dragNode, dropNode))) {
        return false;
    }

    return true;
}

function allowNodeDrop(dropNode) {
    return allowDrop($state.dragNode, dropNode, $state.dragNodeScope);
}

function hasCommonScope(dragScope, dropScope) {
    if (dragScope === null && dropScope === null) {
        return true;
    } else if (dragScope === null || dropScope === null) {
        return false;
    }

    if (typeof dropScope === 'string') {
        if (typeof dragScope === 'string') {
            return dragScope === dropScope;
        } else if (Array.isArray(dragScope)) {
            return dragScope.indexOf(dropScope) !== -1;
        }
    } else if (Array.isArray(dropScope)) {
        if (typeof dragScope === 'string') {
            return dropScope.indexOf(dragScope) !== -1;
        } else if (Array.isArray(dragScope)) {
            for (let ds of dragScope) {
                if (dropScope.indexOf(ds) !== -1) {
                    return true;
                }
            }
            return false;
        }
    }

    return false;
}

function isValidDragScope(dragScope) {
    if (props.droppableScope === null) {
        return true;
    }

    return hasCommonScope(dragScope, props.droppableScope);
}

function isSameTreeScope(dragScope) {
    return hasCommonScope(dragScope, props.draggableScope);
}

function onDragOver(event) {
    if (props.droppableNodes && allowDrop($state.dragNode, null, $state.dragNodeScope)) {
        event.dataTransfer.dropEffect = 'copy';
    } else {
        event.dataTransfer.dropEffect = 'none';
    }

    event.preventDefault();
}

function onDragEnter(event) {
    if (props.droppableNodes && allowDrop($state.dragNode, null, $state.dragNodeScope)) {
        $state.dragHover = true;

        emit('drag-enter', {
            originalEvent: event,
            value: props.value,
            dragNode: $state.dragNode,
            dragNodeScope: $state.dragNodeScope
        });
    }
}

function onDragLeave(event) {
    if (props.droppableNodes) {
        let rect = event.currentTarget.getBoundingClientRect();

        if (event.x >= parseInt(rect.right) || event.x <= parseInt(rect.left) || event.y >= parseInt(rect.bottom) || event.y <= parseInt(rect.top)) {
            $state.dragHover = false;
        }

        emit('drag-leave', {
            originalEvent: event,
            value: props.value,
            dragNode: $state.dragNode,
            dragNodeScope: $state.dragNodeScope
        });
    }
}

function processTreeDrop(dragNode, dragNodeIndex) {
    $state.dragNodeSubNodes.splice(dragNodeIndex, 1);
    const newValue = [...(props.value || []), dragNode];
    emit('update:value', newValue);

    $fields.dragDropService.stopDrag({
        node: dragNode
    });
}

function onDrop(event) {
    if (props.droppableNodes) {
        event.preventDefault();
        let dragNode = $state.dragNode;

        if (allowDrop(dragNode, null, $state.dragNodeScope)) {
            let dragNodeIndex = $state.dragNodeIndex;

            if (isSameTreeScope($state.dragNodeScope)) {
                $fields.dragDropService.stopDrag({
                    node: dragNode
                });

                return;
            }

            if (props.validateDrop) {
                emit('node-drop', {
                    originalEvent: event,
                    value: props.value,
                    dragNode: dragNode,
                    dropNode: null,
                    index: dragNodeIndex,
                    accept: () => {
                        processTreeDrop(dragNode, dragNodeIndex);
                    }
                });
            } else {
                emit('node-drop', {
                    originalEvent: event,
                    value: props.value,
                    dragNode: dragNode,
                    dropNode: null,
                    index: dragNodeIndex
                });

                processTreeDrop(dragNode, dragNodeIndex);
            }
        }
    }
}

register({
    $pcTreeSelect,
    filteredValue,
    valueToRender,
    empty,
    emptyMessageText,
    containerDataP,
    wrapperDataP,
    initDragDropService,
    cleanupDragDropService,
    onNodeToggle,
    onNodeClick,
    onCheckboxChange,
    handleSelectionWithMetaKey,
    handleSelectionWithoutMetaKey,
    isSingleSelectionMode,
    isMultipleSelectionMode,
    isNodeSelected,
    isChecked,
    isNodeLeaf,
    onFilterKeyup,
    findFilteredNodes,
    isFilterMatched,
    onNodeDrop,
    onNodeDragEnter,
    onNodeDragLeave,
    onValueChanged,
    findNodeByKey,
    isDescendantOf,
    allowDrop,
    allowNodeDrop,
    hasCommonScope,
    isValidDragScope,
    isSameTreeScope,
    onDragOver,
    onDragEnter,
    onDragLeave,
    processTreeDrop,
    onDrop,
    $fields
});

watch(
    () => props.expandedKeys,
    (newValue) => {
        $state.d_expandedKeys = newValue;
    }
);
watch(
    () => props.droppableNodes,
    (newValue) => {
        if (newValue) {
            initDragDropService();
        } else {
            cleanupDragDropService();
        }
    }
);

finishSetup();

onMounted(() => {
    if (props.droppableNodes) {
        initDragDropService();
    }
});
onBeforeUnmount(() => {
    cleanupDragDropService();
});
</script>
