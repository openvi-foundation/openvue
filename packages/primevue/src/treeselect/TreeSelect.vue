<template>
    <div ref="container" :class="cx('root')" :style="sx('root')" @click="onClick" v-bind="ptmi('root')">
        <div class="p-hidden-accessible" v-bind="ptm('hiddenInputContainer')" :data-p-hidden-accessible="true">
            <input
                ref="focusInput"
                :id="inputId"
                type="text"
                role="combobox"
                :class="inputClass"
                :style="inputStyle"
                readonly
                :disabled="disabled"
                :tabindex="!disabled ? tabindex : -1"
                :aria-labelledby="ariaLabelledby"
                :aria-label="ariaLabel"
                aria-haspopup="tree"
                :aria-expanded="overlayVisible"
                :aria-controls="overlayVisible ? listId : undefined"
                @focus="onFocus($event)"
                @blur="onBlur($event)"
                @keydown="onKeyDown($event)"
                v-bind="{ ...inputProps, ...ptm('hiddenInput') }"
            />
        </div>
        <div :class="cx('labelContainer')" v-bind="ptm('labelContainer')">
            <div :class="cx('label')" v-bind="ptm('label')">
                <slot name="value" :value="selectedNodes" :placeholder="placeholder">
                    <template v-if="display === 'comma'">
                        {{ label || 'empty' }}
                    </template>
                    <template v-else-if="display === 'chip'">
                        <template v-if="chipSelectedItems">
                            <span>{{ label }}</span>
                        </template>
                        <template v-else>
                            <div v-for="node of selectedNodes" :key="node.key" :class="cx('chipItem')" v-bind="ptm('chipItem')">
                                <Chip :class="cx('pcChip')" :label="node.label" :unstyled="unstyled" :pt="ptm('pcChip')" />
                            </div>
                            <template v-if="emptyValue">{{ placeholder || 'empty' }}</template>
                        </template>
                    </template>
                </slot>
            </div>
        </div>
        <slot v-if="isClearIconVisible" name="clearicon" :class="cx('clearIcon')" :clearCallback="onClearClick">
            <component :is="clearIcon ? 'i' : 'TimesIcon'" ref="clearIcon" :class="[cx('clearIcon'), clearIcon]" @click="onClearClick" v-bind="ptm('clearIcon')" data-pc-section="clearicon" />
        </slot>
        <div :class="cx('dropdown')" role="button" aria-haspopup="tree" :aria-expanded="overlayVisible" v-bind="ptm('dropdown')">
            <!-- TODO: triggericon is deprecated since v4.0 -->
            <slot :name="$slots.dropdownicon ? 'dropdownicon' : 'triggericon'" :class="cx('dropdownIcon')">
                <component :is="'ChevronDownIcon'" :class="cx('dropdownIcon')" v-bind="ptm('dropdownIcon')" />
            </slot>
        </div>
        <Portal :appendTo="appendTo">
            <transition name="p-anchored-overlay" @enter="onOverlayEnter" @after-enter="onOverlayAfterEnter" @leave="onOverlayLeave" @after-leave="onOverlayAfterLeave" v-bind="ptm('transition')">
                <div v-if="overlayVisible" :ref="overlayRef" @click="onOverlayClick" :class="[cx('panel'), panelClass]" @keydown="onOverlayKeydown" v-bind="{ ...panelProps, ...ptm('panel') }">
                    <span
                        ref="firstHiddenFocusableElementOnOverlay"
                        role="presentation"
                        class="p-hidden-accessible p-hidden-focusable"
                        :tabindex="0"
                        @focus="onFirstHiddenFocus"
                        v-bind="ptm('hiddenFirstFocusableEl')"
                        :data-p-hidden-accessible="true"
                        :data-p-hidden-focusable="true"
                    ></span>
                    <slot name="header" :value="d_value" :options="options"></slot>
                    <div :class="cx('treeContainer')" :style="{ 'max-height': scrollHeight }" v-bind="ptm('treeContainer')">
                        <TSTree
                            v-if="options && options.length > 0"
                            ref="tree"
                            :id="listId"
                            :value="options"
                            :selectionMode="selectionMode"
                            :loading="loading"
                            :loadingIcon="loadingIcon"
                            :loadingMode="loadingMode"
                            :filter="filter"
                            :filterBy="filterBy"
                            :filterMode="filterMode"
                            :filterPlaceholder="filterPlaceholder"
                            :filterLocale="filterLocale"
                            @update:selectionKeys="onSelectionChange"
                            :selectionKeys="d_value"
                            :expandedKeys="d_expandedKeys"
                            @update:expandedKeys="onNodeToggle"
                            :metaKeySelection="metaKeySelection"
                            @node-expand="$emit('node-expand', $event)"
                            @node-collapse="$emit('node-collapse', $event)"
                            @node-select="onNodeSelect"
                            @node-unselect="onNodeUnselect"
                            @filter="$emit('filter', $event)"
                            @click.stop
                            :level="0"
                            :unstyled="unstyled"
                            :pt="ptm('pcTree')"
                        >
                            <template v-if="$slots.option" #default="optionSlotProps">
                                <slot name="option" :node="optionSlotProps.node" :expanded="optionSlotProps.expanded" :selected="optionSlotProps.selected" />
                            </template>
                            <template v-if="$slots.itemtoggleicon" #toggleicon="iconSlotProps">
                                <slot name="itemtoggleicon" :node="iconSlotProps.node" :expanded="iconSlotProps.expanded" :class="iconSlotProps.class" />
                            </template>
                            <!--TODO: itemtogglericon deprecated since v4.0-->
                            <template v-else-if="$slots.itemtogglericon" #togglericon="iconSlotProps">
                                <slot name="itemtogglericon" :node="iconSlotProps.node" :expanded="iconSlotProps.expanded" :class="iconSlotProps.class" />
                            </template>
                            <template v-if="$slots.itemcheckboxicon" #checkboxicon="iconSlotProps">
                                <slot name="itemcheckboxicon" :checked="iconSlotProps.checked" :partialChecked="iconSlotProps.partialChecked" :class="iconSlotProps.class" />
                            </template>
                        </TSTree>
                        <div v-if="emptyOptions && !loading" :class="cx('emptyMessage')" v-bind="ptm('emptyMessage')">
                            <slot name="empty">{{ emptyMessageText }}</slot>
                        </div>
                    </div>
                    <slot name="footer" :value="d_value" :options="options"></slot>
                    <span
                        ref="lastHiddenFocusableElementOnOverlay"
                        role="presentation"
                        class="p-hidden-accessible p-hidden-focusable"
                        :tabindex="0"
                        @focus="onLastHiddenFocus"
                        v-bind="ptm('hiddenLastFocusableEl')"
                        :data-p-hidden-accessible="true"
                        :data-p-hidden-focusable="true"
                    ></span>
                </div>
            </transition>
        </Portal>
    </div>
</template>

<script setup>
import { absolutePosition, addStyle, find, findSingle, focus as _focus, getFirstFocusableElement, getFocusableElements, getLastFocusableElement, getOuterWidth, isTouchDevice, relativePosition } from '@openuxkit/utils/dom';
import { isEmpty, isNotEmpty } from '@openuxkit/utils/object';
import { ZIndex } from '@openuxkit/utils/zindex';
import { toPlatformDirective, useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { useInput } from '@openvue/core/useinput';
import { ConnectedOverlayScrollHandler, OverlayRegistry } from '@openvue/core/utils';
import ChevronDownIcon from '@openvue/icons/chevrondown';
import TimesIcon from '@openvue/icons/times';
import Chip from 'openvue/chip';
import OverlayEventBus from 'openvue/overlayeventbus';
import Portal from 'openvue/portal';
import Ripple from 'openvue/ripple';
import Tree from 'openvue/tree';
import TreeSelectStyle from 'openvue/treeselect/style';
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, toRef, toRefs, watch } from 'vue';
import { treeSelectProps, treeSelectEmits } from './BaseTreeSelect.js';

defineOptions({ name: 'TreeSelect', inheritAttrs: false, components: { TSTree: Tree, Chip, Portal, ChevronDownIcon, TimesIcon } });

const props = defineProps(treeSelectProps);
const $state = reactive({});
const emit = defineEmits(treeSelectEmits);
const $base = useComponent({ name: 'TreeSelect', props, state: $state, style: TreeSelectStyle, provides: ['$pcTreeSelect'] });
const { cx, ptm, ptmi, sx, $id, $attrSelector, getPrimeVue, register, finishSetup } = $base;
const { formField, $filled, writeValue, $pcFluid } = useInput($base, props, emit, null);
Object.assign($state, {
    focused: false,
    overlayVisible: false,
    d_expandedKeys: props.expandedKeys || {}
});
const { focused, overlayVisible, d_expandedKeys } = toRefs($state);
const d_value = toRef($state, 'd_value');
const $refs = useTemplateRefs(['container', 'focusInput', 'clearIcon', 'firstHiddenFocusableElementOnOverlay', 'tree', 'lastHiddenFocusableElementOnOverlay']);
const $el = useRootElement();
const $fields = {
    outsideClickListener: undefined,
    resizeListener: undefined,
    scrollHandler: undefined,
    overlay: undefined,
    selfChange: undefined
};
const vRipple = toPlatformDirective(Ripple);

const nodeMap = computed(() => {
    const nodeMap = {};

    props.options?.forEach((node) => fillNodeMap(node, nodeMap));

    return nodeMap;
});
const selectedNodes = computed(() => {
    let selectedNodes = [];

    if ($state.d_value && props.options && props.options.length > 0) {
        Object.keys($state.d_value).forEach((key) => {
            const node = nodeMap.value[key];

            if (isSelected(node, $state.d_value)) {
                selectedNodes.push(node);
            }
        });
    }

    return selectedNodes;
});
const label = computed(() => {
    let value = selectedNodes.value;
    let label;

    if (value.length) {
        if (isNotEmpty(props.maxSelectedLabels) && value.length > props.maxSelectedLabels) {
            label = getSelectedItemsLabel();
        } else {
            label = value.map((node) => node.label).join(', ');
        }
    } else {
        label = props.placeholder;
    }

    return label;
});
const chipSelectedItems = computed(() => {
    return isNotEmpty(props.maxSelectedLabels) && $state.d_value && Object.keys($state.d_value).length > props.maxSelectedLabels;
});
const emptyMessageText = computed(() => {
    return props.emptyMessage || getPrimeVue().config.locale.emptyMessage;
});
const emptyValue = computed(() => {
    return !$filled.value;
});
const emptyOptions = computed(() => {
    return !props.options || props.options.length === 0;
});
const listId = computed(() => {
    return $id.value + '_list';
});
const hasFluid = computed(() => {
    return isEmpty(props.fluid) ? !!$pcFluid : props.fluid;
});
const isClearIconVisible = computed(() => {
    return props.showClear && $state.d_value != null && isNotEmpty(props.options) && !props.disabled && !props.loading;
});

function show() {
    emit('before-show');
    $state.overlayVisible = true;
}

function hide() {
    emit('before-hide');
    $state.overlayVisible = false;
    $refs.focusInput.focus();
}

function onFocus(event) {
    $state.focused = true;
    emit('focus', event);
}

function onBlur(event) {
    $state.focused = false;
    emit('blur', event);
    formField.value.onBlur?.();
}

function onClick(event) {
    if (props.disabled) {
        return;
    }

    if (event.target.tagName === 'INPUT' || event.target.getAttribute('data-pc-section') === 'clearicon' || event.target.closest('[data-pc-section="clearicon"]')) {
        return;
    } else if (!$fields.overlay || !$fields.overlay.contains(event.target)) {
        if ($state.overlayVisible) hide();
        else show();

        _focus($refs.focusInput);
    }
}

function onClearClick() {
    onSelectionChange(null);
}

function onSelectionChange(keys) {
    $fields.selfChange = true;
    writeValue(keys);
    emit('change', keys);
}

function onNodeSelect(node) {
    emit('node-select', node);

    if (props.selectionMode === 'single') {
        hide();
    }
}

function onNodeUnselect(node) {
    emit('node-unselect', node);
}

function onNodeToggle(keys) {
    $state.d_expandedKeys = keys;

    emit('update:expandedKeys', $state.d_expandedKeys);
}

function getSelectedItemsLabel() {
    let pattern = /{(.*?)}/;
    const selectedItemsLabel = props.selectedItemsLabel || getPrimeVue().config.locale.selectionMessage;

    if (pattern.test(selectedItemsLabel)) {
        return selectedItemsLabel.replace(selectedItemsLabel.match(pattern)[0], Object.keys($state.d_value).length + '');
    }

    return selectedItemsLabel;
}

function onFirstHiddenFocus(event) {
    const focusableEl = event.relatedTarget === $refs.focusInput ? getFirstFocusableElement($fields.overlay, ':not([data-p-hidden-focusable="true"])') : $refs.focusInput;

    _focus(focusableEl);
}

function onLastHiddenFocus(event) {
    const focusableEl = event.relatedTarget === $refs.focusInput ? getLastFocusableElement($fields.overlay, ':not([data-p-hidden-focusable="true"])') : $refs.focusInput;

    _focus(focusableEl);
}

function onKeyDown(event) {
    switch (event.code) {
        case 'ArrowDown':
            onArrowDownKey(event);
            break;

        case 'Space':
        case 'Enter':
        case 'NumpadEnter':
            onEnterKey(event);
            break;

        case 'Escape':
            onEscapeKey(event);
            break;

        case 'Tab':
            onTabKey(event);
            break;

        default:
            break;
    }
}

function onArrowDownKey(event) {
    if ($state.overlayVisible) return;

    show();

    nextTick(() => {
        const treeNodeEl = find($refs.tree.$el, '[data-pc-section="treeitem"]');
        const focusedElement = [...treeNodeEl].find((item) => item.getAttribute('tabindex') === '0');

        _focus(focusedElement);
    });

    event.preventDefault();
}

function onEnterKey(event) {
    if ($state.overlayVisible) {
        hide();
    } else {
        onArrowDownKey(event);
    }

    event.preventDefault();
}

function onEscapeKey(event) {
    if ($state.overlayVisible) {
        hide();
        event.preventDefault();
    }
}

function onTabKey(event, pressedInInputText = false) {
    if (!pressedInInputText) {
        if ($state.overlayVisible && hasFocusableElements()) {
            _focus($refs.firstHiddenFocusableElementOnOverlay);

            event.preventDefault();
        }
    }
}

function hasFocusableElements() {
    return getFocusableElements($fields.overlay, ':not([data-p-hidden-focusable="true"])').length > 0;
}

function onOverlayEnter(el) {
    ZIndex.set('overlay', el, getPrimeVue().config.zIndex.overlay);

    addStyle(el, { position: 'absolute', top: '0' });
    alignOverlay();
    focus();

    // Issue: #7508
    $attrSelector && el.setAttribute($attrSelector, '');

    OverlayRegistry.register(el, $el.value);
}

function onOverlayAfterEnter() {
    bindOutsideClickListener();
    bindScrollListener();
    bindResizeListener();
    scrollValueInView();
    emit('show');
}

function onOverlayLeave(el) {
    OverlayRegistry.unregister(el);
    unbindOutsideClickListener();
    unbindScrollListener();
    unbindResizeListener();
    emit('hide');
    $fields.overlay = null;
}

function onOverlayAfterLeave(el) {
    ZIndex.clear(el);
}

function focus() {
    let focusableElements = getFocusableElements($fields.overlay);

    if (focusableElements && focusableElements.length > 0) {
        focusableElements[0].focus();
    }
}

function alignOverlay() {
    if (props.appendTo === 'self') {
        relativePosition($fields.overlay, $el.value);
    } else {
        $fields.overlay.style.minWidth = getOuterWidth($el.value) + 'px';
        absolutePosition($fields.overlay, $el.value);
    }
}

function bindOutsideClickListener() {
    if (!$fields.outsideClickListener) {
        $fields.outsideClickListener = (event) => {
            if ($state.overlayVisible && isOutsideClicked(event) && !OverlayRegistry.isInside(event, $fields.overlay) && !OverlayRegistry.hasNestedOverlay($fields.overlay)) {
                hide();
            }
        };

        document.addEventListener('click', $fields.outsideClickListener, true);
    }
}

function unbindOutsideClickListener() {
    if ($fields.outsideClickListener) {
        document.removeEventListener('click', $fields.outsideClickListener, true);
        $fields.outsideClickListener = null;
    }
}

function bindScrollListener() {
    if (!$fields.scrollHandler) {
        $fields.scrollHandler = new ConnectedOverlayScrollHandler($refs.container, () => {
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

function isOutsideClicked(event) {
    return !($el.value.isSameNode(event.target) || $el.value.contains(event.target) || ($fields.overlay && $fields.overlay.contains(event.target)));
}

function overlayRef(el) {
    $fields.overlay = el;
}

function onOverlayClick(event) {
    OverlayEventBus.emit('overlay-click', {
        originalEvent: event,
        target: $el.value
    });
}

function onOverlayKeydown(event) {
    if (event.code === 'Escape') hide();
}

function fillNodeMap(node, nodeMap) {
    nodeMap[node.key] = node;

    if (node.children && node.children.length > 0) {
        node.children.forEach((children) => fillNodeMap(children, nodeMap));
    }
}

function isSelected(node, keys) {
    return props.selectionMode === 'checkbox' ? keys[node?.key] && keys[node?.key].checked : keys[node?.key];
}

function updateTreeState() {
    let keys = { ...$state.d_value };

    if (keys && props.options && props.options.length > 0) {
        updateTreeBranchState(null, null, keys);
    }
}

function updateTreeBranchState(node, path, keys) {
    if (node) {
        if (isSelected(node, keys)) {
            expandPath(path);
            delete keys[node.key];
        }

        if (Object.keys(keys).length && node.children) {
            for (let childNode of node.children) {
                path.push(node.key);
                updateTreeBranchState(childNode, path, keys);
            }
        }
    } else {
        for (let childNode of props.options) {
            updateTreeBranchState(childNode, [], keys);
        }
    }
}

function expandPath(path) {
    if (path.length > 0) {
        for (let key of path) {
            $state.d_expandedKeys[key] = true;
        }

        $state.d_expandedKeys = { ...$state.d_expandedKeys };
        emit('update:expandedKeys', $state.d_expandedKeys);
    }
}

function scrollValueInView() {
    if ($fields.overlay) {
        let selectedItem = findSingle($fields.overlay, '[data-p-selected="true"]');

        if (selectedItem) {
            selectedItem.scrollIntoView({ block: 'nearest', inline: 'start' });
        }
    }
}

register({
    nodeMap,
    selectedNodes,
    label,
    chipSelectedItems,
    emptyMessageText,
    emptyValue,
    emptyOptions,
    listId,
    hasFluid,
    isClearIconVisible,
    show,
    hide,
    onFocus,
    onBlur,
    onClick,
    onClearClick,
    onSelectionChange,
    onNodeSelect,
    onNodeUnselect,
    onNodeToggle,
    getSelectedItemsLabel,
    onFirstHiddenFocus,
    onLastHiddenFocus,
    onKeyDown,
    onArrowDownKey,
    onEnterKey,
    onEscapeKey,
    onTabKey,
    hasFocusableElements,
    onOverlayEnter,
    onOverlayAfterEnter,
    onOverlayLeave,
    onOverlayAfterLeave,
    focus,
    alignOverlay,
    bindOutsideClickListener,
    unbindOutsideClickListener,
    bindScrollListener,
    unbindScrollListener,
    bindResizeListener,
    unbindResizeListener,
    isOutsideClicked,
    overlayRef,
    onOverlayClick,
    onOverlayKeydown,
    fillNodeMap,
    isSelected,
    updateTreeState,
    updateTreeBranchState,
    expandPath,
    scrollValueInView,
    $fields
});

watch(
    () => props.modelValue,
    () => {
        if (!$fields.selfChange) {
            updateTreeState();
        }

        $fields.selfChange = false;
    },
    { immediate: true }
);
watch(
    () => props.options,
    () => {
        updateTreeState();
    }
);
watch(
    () => props.expandedKeys,
    (value) => {
        $state.d_expandedKeys = value;
    }
);

finishSetup();

onMounted(() => {
    updateTreeState();
});
onBeforeUnmount(() => {
    unbindOutsideClickListener();
    unbindResizeListener();

    if ($fields.scrollHandler) {
        $fields.scrollHandler.destroy();
        $fields.scrollHandler = null;
    }

    if ($fields.overlay) {
        OverlayRegistry.unregister($fields.overlay);
        ZIndex.clear($fields.overlay);
        $fields.overlay = null;
    }
});
defineExpose({ show, hide });
</script>
