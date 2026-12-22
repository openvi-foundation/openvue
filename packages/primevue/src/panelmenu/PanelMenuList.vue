<template>
    <PanelMenuSub
        :id="panelId + '_list'"
        :class="cx('rootList')"
        role="tree"
        :tabindex="-1"
        :aria-activedescendant="focused ? focusedItemId : undefined"
        :panelId="panelId"
        :focusedItemId="focused && focusVisible ? focusedItemId : undefined"
        :items="processedItems"
        :templates="templates"
        :activeItemPath="activeItemPath"
        @focus="onFocus"
        @blur="onBlur"
        @keydown="onKeyDown"
        @mousedown="onMouseDown"
        @item-toggle="onItemToggle"
        @item-mousemove="onItemMouseMove"
        :pt="pt"
        :unstyled="unstyled"
        v-bind="ptm('rootList')"
    />
</template>

<script setup>
import { findSingle, focus } from '@openuxkit/utils/dom';
import { resolve, isNotEmpty, isPrintableCharacter, findLast, isEmpty } from '@openuxkit/utils/object';
import { runSetupHook, useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { computed, reactive, toRefs, watch } from 'vue';
import { panelMenuListProps, panelMenuListEmits } from './BasePanelMenuList.js';
import PanelMenuSub from './PanelMenuSub.vue';

defineOptions({ name: 'PanelMenuList', components: { PanelMenuSub } });

const props = defineProps(panelMenuListProps);
const $state = reactive({});
const emit = defineEmits(panelMenuListEmits);
const { cx, ptm, register, finishSetup } = useComponent({ name: 'PanelMenuList', props, state: $state, hostName: 'PanelMenu' });
Object.assign($state, {
    focused: false,
    focusVisible: false,
    focusedItem: null,
    activeItemPath: []
});
const { focused, focusVisible, focusedItem, activeItemPath } = toRefs($state);
const $el = useRootElement();
const $fields = {
    pointerFocus: false,
    searchTimeout: undefined,
    searchValue: undefined
};

const processedItems = computed(() => {
    return createProcessedItems(props.items || []);
});
const visibleItems = computed(() => {
    return flatItems(processedItems.value);
});
const focusedItemId = computed(() => {
    return isNotEmpty($state.focusedItem) ? `${props.panelId}_${$state.focusedItem.key}` : null;
});

function getItemProp(processedItem, name) {
    return processedItem && processedItem.item ? resolve(processedItem.item[name]) : undefined;
}

function getItemLabel(processedItem) {
    return getItemProp(processedItem, 'label');
}

function isItemVisible(processedItem) {
    return getItemProp(processedItem, 'visible') !== false;
}

function isItemDisabled(processedItem) {
    return getItemProp(processedItem, 'disabled');
}

function isItemActive(processedItem) {
    return $state.activeItemPath.some((path) => path.key === processedItem.parentKey);
}

function isItemGroup(processedItem) {
    return isNotEmpty(processedItem.items);
}

function onFocus(event) {
    $state.focused = true;
    $state.focusVisible = !$fields.pointerFocus;
    $state.focusedItem = $state.focusedItem || (isElementInPanel(event, event.relatedTarget) ? findFirstItem() : findLastItem());
}

function onBlur() {
    $state.focused = false;
    $state.focusVisible = false;
    $fields.pointerFocus = false;
    $state.focusedItem = null;
    $fields.searchValue = '';
}

function onKeyDown(event) {
    const metaKey = event.metaKey || event.ctrlKey;

    $fields.pointerFocus = false;
    $state.focusVisible = true;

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

        case 'Space':
            onSpaceKey(event);
            break;

        case 'Enter':
        case 'NumpadEnter':
            onEnterKey(event);
            break;

        case 'Escape':
        case 'Tab':
        case 'PageDown':
        case 'PageUp':
        case 'Backspace':
        case 'ShiftLeft':
        case 'ShiftRight':
            //NOOP
            break;

        default:
            if (!metaKey && isPrintableCharacter(event.key)) {
                searchItems(event, event.key);
            }

            break;
    }
}

function onArrowDownKey(event) {
    const processedItem = isNotEmpty($state.focusedItem) ? findNextItem($state.focusedItem) : findFirstItem();

    changeFocusedItem({ originalEvent: event, processedItem, focusOnNext: true });
    event.preventDefault();
}

function onArrowUpKey(event) {
    const processedItem = isNotEmpty($state.focusedItem) ? findPrevItem($state.focusedItem) : findLastItem();

    changeFocusedItem({ originalEvent: event, processedItem, selfCheck: true });
    event.preventDefault();
}

function onArrowLeftKey(event) {
    if (isNotEmpty($state.focusedItem)) {
        const matched = $state.activeItemPath.some((p) => p.key === $state.focusedItem.key);

        if (matched) {
            $state.activeItemPath = $state.activeItemPath.filter((p) => p.key !== $state.focusedItem.key);
        } else {
            $state.focusedItem = isNotEmpty($state.focusedItem.parent) ? $state.focusedItem.parent : $state.focusedItem;
        }

        event.preventDefault();
    }
}

function onArrowRightKey(event) {
    if (isNotEmpty($state.focusedItem)) {
        const grouped = isItemGroup($state.focusedItem);

        if (grouped) {
            const matched = $state.activeItemPath.some((p) => p.key === $state.focusedItem.key);

            if (matched) {
                onArrowDownKey(event);
            } else {
                $state.activeItemPath = $state.activeItemPath.filter((p) => p.parentKey !== $state.focusedItem.parentKey);
                $state.activeItemPath.push($state.focusedItem);
            }
        }

        event.preventDefault();
    }
}

function onHomeKey(event) {
    changeFocusedItem({ originalEvent: event, processedItem: findFirstItem(), allowHeaderFocus: false });
    event.preventDefault();
}

function onEndKey(event) {
    changeFocusedItem({ originalEvent: event, processedItem: findLastItem(), focusOnNext: true, allowHeaderFocus: false });
    event.preventDefault();
}

function onEnterKey(event) {
    if (isNotEmpty($state.focusedItem)) {
        const element = findSingle($el.value, `li[id="${`${focusedItemId.value}`}"]`);
        const anchorElement = element && (findSingle(element, '[data-pc-section="itemlink"]') || findSingle(element, 'a,button'));

        anchorElement ? anchorElement.click() : element && element.click();
    }

    event.preventDefault();
}

function onSpaceKey(event) {
    onEnterKey(event);
}

function onItemToggle(event) {
    const { processedItem, expanded } = event;

    if (props.expandedKeys) {
        emit('item-toggle', { item: processedItem.item, expanded });
    } else {
        $state.activeItemPath = $state.activeItemPath.filter((p) => p.parentKey !== processedItem.parentKey);
        expanded && $state.activeItemPath.push(processedItem);
    }

    $state.focusedItem = processedItem;
    focus($el.value);
}

function onMouseDown() {
    $fields.pointerFocus = true;
    $state.focusVisible = false;
}

function onItemMouseMove(event) {
    if ($state.focused) {
        // Resume keyboard navigation from the hovered item without leaving a focus ring.
        $state.focusedItem = event.processedItem;
        $state.focusVisible = false;
    }
}

function isElementInPanel(event, element) {
    const panel = event.currentTarget.closest('[data-pc-section="panel"]');

    return panel && panel.contains(element);
}

function isItemMatched(processedItem) {
    return isValidItem(processedItem) && getItemLabel(processedItem)?.toLocaleLowerCase().startsWith($fields.searchValue.toLocaleLowerCase());
}

function isVisibleItem(processedItem) {
    return !!processedItem && (processedItem.level === 0 || isItemActive(processedItem)) && isItemVisible(processedItem);
}

function isValidItem(processedItem) {
    return !!processedItem && !isItemDisabled(processedItem) && !getItemProp(processedItem, 'separator');
}

function findFirstItem() {
    return visibleItems.value.find((processedItem) => isValidItem(processedItem));
}

function findLastItem() {
    return findLast(visibleItems.value, (processedItem) => isValidItem(processedItem));
}

function findNextItem(processedItem) {
    const index = visibleItems.value.findIndex((item) => item.key === processedItem.key);
    const matchedItem = index < visibleItems.value.length - 1 ? visibleItems.value.slice(index + 1).find((pItem) => isValidItem(pItem)) : undefined;

    return matchedItem || processedItem;
}

function findPrevItem(processedItem) {
    const index = visibleItems.value.findIndex((item) => item.key === processedItem.key);
    const matchedItem = index > 0 ? findLast(visibleItems.value.slice(0, index), (pItem) => isValidItem(pItem)) : undefined;

    return matchedItem || processedItem;
}

function searchItems(event, char) {
    $fields.searchValue = ($fields.searchValue || '') + char;

    let matchedItem = null;
    let matched = false;

    if (isNotEmpty($state.focusedItem)) {
        const focusedItemIndex = visibleItems.value.findIndex((processedItem) => processedItem.key === $state.focusedItem.key);

        matchedItem = visibleItems.value.slice(focusedItemIndex).find((processedItem) => isItemMatched(processedItem));
        matchedItem = isEmpty(matchedItem) ? visibleItems.value.slice(0, focusedItemIndex).find((processedItem) => isItemMatched(processedItem)) : matchedItem;
    } else {
        matchedItem = visibleItems.value.find((processedItem) => isItemMatched(processedItem));
    }

    if (isNotEmpty(matchedItem)) {
        matched = true;
    }

    if (isEmpty(matchedItem) && isEmpty($state.focusedItem)) {
        matchedItem = findFirstItem();
    }

    if (isNotEmpty(matchedItem)) {
        changeFocusedItem({
            originalEvent: event,
            processedItem: matchedItem,
            allowHeaderFocus: false
        });
    }

    if ($fields.searchTimeout) {
        clearTimeout($fields.searchTimeout);
    }

    $fields.searchTimeout = setTimeout(() => {
        $fields.searchValue = '';
        $fields.searchTimeout = null;
    }, 500);

    return matched;
}

function changeFocusedItem(event) {
    const { originalEvent, processedItem, focusOnNext, selfCheck, allowHeaderFocus = true } = event;

    if (isNotEmpty($state.focusedItem) && $state.focusedItem.key !== processedItem.key) {
        $state.focusedItem = processedItem;
        scrollInView();
    } else if (allowHeaderFocus) {
        emit('header-focus', { originalEvent, focusOnNext, selfCheck });
    }
}

function scrollInView() {
    const element = findSingle($el.value, `li[id="${`${focusedItemId.value}`}"]`);

    if (element) {
        element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'start' });
    }
}

function autoUpdateActiveItemPath(expandedKeys) {
    $state.activeItemPath = Object.entries(expandedKeys || {}).reduce((acc, [key, val]) => {
        if (val) {
            const processedItem = findProcessedItemByItemKey(key);

            processedItem && acc.push(processedItem);
        }

        return acc;
    }, []);
}

function findProcessedItemByItemKey(key, localProcessedItems, level = 0) {
    localProcessedItems = localProcessedItems || (level === 0 && processedItems.value);

    if (!localProcessedItems) return null;

    for (let i = 0; i < localProcessedItems.length; i++) {
        const processedItem = localProcessedItems[i];

        if (getItemProp(processedItem, 'key') === key) return processedItem;

        const matchedItem = findProcessedItemByItemKey(key, processedItem.items, level + 1);

        if (matchedItem) return matchedItem;
    }
}

function createProcessedItems(items, level = 0, parent = {}, parentKey = '') {
    const processedItems = [];

    items &&
        items.forEach((item, index) => {
            const key = (parentKey !== '' ? parentKey + '_' : '') + index;
            const newItem = {
                item,
                index,
                level,
                key,
                parent,
                parentKey
            };

            newItem['items'] = createProcessedItems(item.items, level + 1, newItem, key);
            processedItems.push(newItem);
        });

    return processedItems;
}

function flatItems(processedItems, processedFlattenItems = []) {
    processedItems &&
        processedItems.forEach((processedItem) => {
            if (isVisibleItem(processedItem)) {
                processedFlattenItems.push(processedItem);
                flatItems(processedItem.items, processedFlattenItems);
            }
        });

    return processedFlattenItems;
}

register({
    processedItems,
    visibleItems,
    focusedItemId,
    getItemProp,
    getItemLabel,
    isItemVisible,
    isItemDisabled,
    isItemActive,
    isItemGroup,
    onFocus,
    onBlur,
    onKeyDown,
    onArrowDownKey,
    onArrowUpKey,
    onArrowLeftKey,
    onArrowRightKey,
    onHomeKey,
    onEndKey,
    onEnterKey,
    onSpaceKey,
    onItemToggle,
    onMouseDown,
    onItemMouseMove,
    isElementInPanel,
    isItemMatched,
    isVisibleItem,
    isValidItem,
    findFirstItem,
    findLastItem,
    findNextItem,
    findPrevItem,
    searchItems,
    changeFocusedItem,
    scrollInView,
    autoUpdateActiveItemPath,
    findProcessedItemByItemKey,
    createProcessedItems,
    flatItems,
    $fields
});

watch(
    () => props.expandedKeys,
    (newValue) => {
        autoUpdateActiveItemPath(newValue);
    }
);

finishSetup();

runSetupHook(() => {
    autoUpdateActiveItemPath(props.expandedKeys);
}, 'c');
</script>
