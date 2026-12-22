<template>
    <div :ref="containerRef" :class="cx('root')" v-bind="ptmi('root')">
        <div v-if="$slots.start" :class="cx('start')" v-bind="ptm('start')">
            <slot name="start"></slot>
        </div>
        <slot :id="$id" :name="$slots.button ? 'button' : 'menubutton'" :class="cx('button')" :toggleCallback="(event) => menuButtonClick(event)">
            <!-- TODO: menubutton deprecated since v4.0-->
            <a
                v-if="model && model.length > 0"
                ref="menubutton"
                role="button"
                tabindex="0"
                :class="cx('button')"
                :aria-haspopup="model.length && model.length > 0 ? true : false"
                :aria-expanded="mobileActive"
                :aria-controls="$id"
                :aria-label="getPrimeVue().config.locale.aria?.navigation"
                @click="menuButtonClick($event)"
                @keydown="menuButtonKeydown($event)"
                v-bind="{ ...buttonProps, ...ptm('button') }"
            >
                <!-- TODO: menubuttonicon deprecated since v4.0-->
                <slot :name="$slots.buttonicon ? 'buttonicon' : 'menubuttonicon'">
                    <BarsIcon v-bind="ptm('buttonicon')" />
                </slot>
            </a>
        </slot>
        <MenubarSub
            :ref="menubarRef"
            :id="$id + '_list'"
            role="menubar"
            :items="processedItems"
            :templates="$slots"
            :root="true"
            :mobileActive="mobileActive"
            tabindex="0"
            :aria-activedescendant="focused ? focusedItemId : undefined"
            :menuId="$id"
            :focusedItemId="focused ? focusedItemId : undefined"
            :activeItemPath="activeItemPath"
            :level="0"
            :aria-labelledby="ariaLabelledby"
            :aria-label="ariaLabel"
            :pt="pt"
            :unstyled="unstyled"
            @focus="onFocus"
            @blur="onBlur"
            @keydown="onKeyDown"
            @item-click="onItemClick"
            @item-mouseenter="onItemMouseEnter"
            @item-mousemove="onItemMouseMove"
        />
        <div v-if="$slots.end" :class="cx('end')" v-bind="ptm('end')">
            <slot name="end"></slot>
        </div>
    </div>
</template>

<script setup>
import { findSingle, focus, isTouchDevice } from '@openuxkit/utils/dom';
import { findLastIndex, isEmpty, isNotEmpty, isPrintableCharacter, resolve } from '@openuxkit/utils/object';
import { ZIndex } from '@openuxkit/utils/zindex';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { SafeTriangle } from '@openvue/core/utils';
import BarsIcon from '@openvue/icons/bars';
import MenubarStyle from 'openvue/menubar/style';
import { computed, onBeforeUnmount, onMounted, reactive, toRefs, watch } from 'vue';
import { menubarProps, menubarEmits } from './BaseMenubar.js';
import MenubarSub from './MenubarSub.vue';

defineOptions({ name: 'Menubar', inheritAttrs: false, components: { MenubarSub, BarsIcon } });

const props = defineProps(menubarProps);
const $state = reactive({});
const emit = defineEmits(menubarEmits);
const { cx, ptm, ptmi, $id, getPrimeVue, register, finishSetup } = useComponent({ name: 'Menubar', props, state: $state, style: MenubarStyle, provides: ['$pcMenubar'] });
Object.assign($state, {
    mobileActive: false,
    focused: false,
    focusedItemInfo: { index: -1, level: 0, parentKey: '' },
    activeItemPath: [],
    dirty: false,
    query: null,
    queryMatches: false
});
const { mobileActive, focused, focusedItemInfo, activeItemPath, dirty, query, queryMatches } = toRefs($state);
const $refs = useTemplateRefs(['menubutton']);
const $fields = {
    matchMediaListener: undefined,
    safeTriangle: undefined,
    outsideClickListener: undefined,
    container: undefined,
    menubar: undefined,
    searchValue: undefined,
    resizeListener: undefined,
    searchTimeout: undefined
};

const processedItems = computed(() => {
    return createProcessedItems(props.model || []);
});
const visibleItems = computed(() => {
    const processedItem = $state.activeItemPath.find((p) => p.key === $state.focusedItemInfo.parentKey);

    return processedItem ? processedItem.items : processedItems.value;
});
const focusedItemId = computed(() => {
    return $state.focusedItemInfo.index !== -1 ? `${$id.value}${isNotEmpty($state.focusedItemInfo.parentKey) ? '_' + $state.focusedItemInfo.parentKey : ''}_${$state.focusedItemInfo.index}` : null;
});

function getItemProp(item, name) {
    return item ? resolve(item[name]) : undefined;
}

function getItemLabel(item) {
    return getItemProp(item, 'label');
}

function isItemDisabled(item) {
    return getItemProp(item, 'disabled');
}

function isItemVisible(item) {
    return getItemProp(item, 'visible') !== false;
}

function isItemGroup(item) {
    return isNotEmpty(getItemProp(item, 'items'));
}

function isItemSeparator(item) {
    return getItemProp(item, 'separator');
}

function getProccessedItemLabel(processedItem) {
    return processedItem ? getItemLabel(processedItem.item) : undefined;
}

function isProccessedItemGroup(processedItem) {
    return processedItem && isNotEmpty(processedItem.items);
}

function toggle(event) {
    if ($state.mobileActive) {
        $state.mobileActive = false;
        ZIndex.clear($fields.menubar);
        hide();
    } else {
        $state.mobileActive = true;
        ZIndex.set('menu', $fields.menubar, getPrimeVue().config.zIndex.menu);
        setTimeout(() => {
            show();
        }, 1);
    }

    bindOutsideClickListener();
    event.preventDefault();
}

function show() {
    focus($fields.menubar);
}

function hide(event, isFocus) {
    if ($state.mobileActive) {
        $state.mobileActive = false;
        setTimeout(() => {
            focus($refs.menubutton);
        }, 0);
    }

    $state.activeItemPath = [];
    $state.focusedItemInfo = { index: -1, level: 0, parentKey: '' };

    isFocus && focus($fields.menubar);
    $state.dirty = false;
}

function onFocus(event) {
    $state.focused = true;
    $state.focusedItemInfo = $state.focusedItemInfo.index !== -1 ? $state.focusedItemInfo : { index: findFirstFocusedItemIndex(), level: 0, parentKey: '' };

    emit('focus', event);
}

function onBlur(event) {
    $state.focused = false;
    $state.focusedItemInfo = { index: -1, level: 0, parentKey: '' };
    $fields.searchValue = '';
    $state.dirty = false;
    emit('blur', event);
}

function onKeyDown(event) {
    const metaKey = event.metaKey || event.ctrlKey;

    $fields.safeTriangle && $fields.safeTriangle.cancel();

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
            onEscapeKey(event);
            break;

        case 'Tab':
            onTabKey(event);
            break;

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

function onItemChange(event, type) {
    const { processedItem, isFocus } = event;

    if (isEmpty(processedItem)) return;

    const { index, key, level, parentKey, items } = processedItem;
    const grouped = isNotEmpty(items);
    const activeItemPath = $state.activeItemPath.filter((p) => p.parentKey !== parentKey && p.parentKey !== key);

    grouped && activeItemPath.push(processedItem);

    $state.focusedItemInfo = { index, level, parentKey };

    grouped && ($state.dirty = true);
    isFocus && focus($fields.menubar);

    if (type === 'hover' && $state.queryMatches) {
        return;
    }

    $state.activeItemPath = activeItemPath;
}

function onItemClick(event) {
    $fields.safeTriangle && $fields.safeTriangle.cancel();

    const { originalEvent, processedItem } = event;
    const grouped = isProccessedItemGroup(processedItem);
    const root = isEmpty(processedItem.parent);
    const selected = isSelected(processedItem);

    if (selected) {
        const { index, key, level, parentKey } = processedItem;

        $state.activeItemPath = $state.activeItemPath.filter((p) => key !== p.key && key.startsWith(p.key));
        $state.focusedItemInfo = { index, level, parentKey };

        $state.dirty = !root;
        focus($fields.menubar);
    } else {
        if (grouped) {
            onItemChange(event);
        } else {
            const rootProcessedItem = root ? processedItem : $state.activeItemPath.find((p) => p.parentKey === '');

            hide(originalEvent);
            changeFocusedItemIndex(originalEvent, rootProcessedItem ? rootProcessedItem.index : -1);

            $state.mobileActive = false;
            focus($fields.menubar);
        }
    }
}

function onItemMouseEnter(event) {
    if ($state.dirty && !deferItemChange(event)) {
        onItemChange(event, 'hover');
    }
}

function onItemMouseMove(event) {
    if ($state.focused && !($fields.safeTriangle && $fields.safeTriangle.isPending())) {
        changeFocusedItemIndex(event, event.processedItem.index);
    }
}

function deferItemChange(event) {
    const { originalEvent, processedItem } = event;
    const activeItem = $state.activeItemPath.find((p) => p.parentKey === processedItem.parentKey);
    const submenu = activeItem && activeItem.key !== processedItem.key ? findSingle($fields.menubar, `[id="${$id.value}_${activeItem.key}_list"]`) : null;

    return !!$fields.safeTriangle && $fields.safeTriangle.defer(originalEvent, submenu, () => onItemChange(event, 'hover'));
}

function menuButtonClick(event) {
    toggle(event);
}

function menuButtonKeydown(event) {
    (event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space') && menuButtonClick(event);
}

function onArrowDownKey(event) {
    const processedItem = visibleItems.value[$state.focusedItemInfo.index];
    const root = processedItem ? isEmpty(processedItem.parent) : null;

    if (root) {
        const grouped = isProccessedItemGroup(processedItem);

        if (grouped) {
            onItemChange({ originalEvent: event, processedItem });
            $state.focusedItemInfo = { index: -1, parentKey: processedItem.key };
            onArrowRightKey(event);
        }
    } else {
        const itemIndex = $state.focusedItemInfo.index !== -1 ? findNextItemIndex($state.focusedItemInfo.index) : findFirstFocusedItemIndex();

        changeFocusedItemIndex(event, itemIndex);
    }

    event.preventDefault();
}

function onArrowUpKey(event) {
    const processedItem = visibleItems.value[$state.focusedItemInfo.index];
    const root = isEmpty(processedItem.parent);

    if (root) {
        const grouped = isProccessedItemGroup(processedItem);

        if (grouped) {
            onItemChange({ originalEvent: event, processedItem });
            $state.focusedItemInfo = { index: -1, parentKey: processedItem.key };
            const itemIndex = findLastItemIndex();

            changeFocusedItemIndex(event, itemIndex);
        }
    } else {
        const parentItem = $state.activeItemPath.find((p) => p.key === processedItem.parentKey);

        if ($state.focusedItemInfo.index === 0) {
            $state.focusedItemInfo = { index: -1, parentKey: parentItem ? parentItem.parentKey : '' };
            $fields.searchValue = '';
            onArrowLeftKey(event);
            $state.activeItemPath = $state.activeItemPath.filter((p) => p.parentKey !== $state.focusedItemInfo.parentKey);
        } else {
            const itemIndex = $state.focusedItemInfo.index !== -1 ? findPrevItemIndex($state.focusedItemInfo.index) : findLastFocusedItemIndex();

            changeFocusedItemIndex(event, itemIndex);
        }
    }

    event.preventDefault();
}

function onArrowLeftKey(event) {
    const processedItem = visibleItems.value[$state.focusedItemInfo.index];
    const parentItem = processedItem ? $state.activeItemPath.find((p) => p.key === processedItem.parentKey) : null;

    if (parentItem) {
        onItemChange({ originalEvent: event, processedItem: parentItem });
        $state.activeItemPath = $state.activeItemPath.filter((p) => p.parentKey !== $state.focusedItemInfo.parentKey);

        event.preventDefault();
    } else {
        const itemIndex = $state.focusedItemInfo.index !== -1 ? findPrevItemIndex($state.focusedItemInfo.index) : findLastFocusedItemIndex();

        changeFocusedItemIndex(event, itemIndex);
        event.preventDefault();
    }
}

function onArrowRightKey(event) {
    const processedItem = visibleItems.value[$state.focusedItemInfo.index];
    const parentItem = processedItem ? $state.activeItemPath.find((p) => p.key === processedItem.parentKey) : null;

    if (parentItem) {
        const grouped = isProccessedItemGroup(processedItem);

        if (grouped) {
            onItemChange({ originalEvent: event, processedItem });
            $state.focusedItemInfo = { index: -1, parentKey: processedItem.key };
            onArrowDownKey(event);
        }
    } else {
        const itemIndex = $state.focusedItemInfo.index !== -1 ? findNextItemIndex($state.focusedItemInfo.index) : findFirstFocusedItemIndex();

        changeFocusedItemIndex(event, itemIndex);
        event.preventDefault();
    }
}

function onHomeKey(event) {
    changeFocusedItemIndex(event, findFirstItemIndex());
    event.preventDefault();
}

function onEndKey(event) {
    changeFocusedItemIndex(event, findLastItemIndex());
    event.preventDefault();
}

function onEnterKey(event) {
    if ($state.focusedItemInfo.index !== -1) {
        const element = findSingle($fields.menubar, `li[id="${`${focusedItemId.value}`}"]`);
        const anchorElement = element && findSingle(element, 'a[data-pc-section="itemlink"]');

        anchorElement ? anchorElement.click() : element && element.click();

        const processedItem = visibleItems.value[$state.focusedItemInfo.index];
        const grouped = isProccessedItemGroup(processedItem);

        !grouped && ($state.focusedItemInfo.index = findFirstFocusedItemIndex());
    }

    event.preventDefault();
}

function onSpaceKey(event) {
    onEnterKey(event);
}

function onEscapeKey(event) {
    if ($state.focusedItemInfo.level !== 0) {
        const _focusedItemInfo = $state.focusedItemInfo;

        hide(event, false);
        $state.focusedItemInfo = { index: Number(_focusedItemInfo.parentKey.split('_')[0]), level: 0, parentKey: '' };
    }

    event.preventDefault();
}

function onTabKey(event) {
    if ($state.focusedItemInfo.index !== -1) {
        const processedItem = visibleItems.value[$state.focusedItemInfo.index];
        const grouped = isProccessedItemGroup(processedItem);

        !grouped && onItemChange({ originalEvent: event, processedItem });
    }

    hide();
}

function bindOutsideClickListener() {
    if (!$fields.outsideClickListener) {
        $fields.outsideClickListener = (event) => {
            const isOutsideContainer = $fields.container && !$fields.container.contains(event.target);

            if (isOutsideContainer) {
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

function bindResizeListener() {
    if (!$fields.resizeListener) {
        $fields.resizeListener = (event) => {
            if (!isTouchDevice()) {
                hide(event, true);
            }

            $state.mobileActive = false;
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

function bindSafeTriangle() {
    if (!$fields.safeTriangle) {
        $fields.safeTriangle = new SafeTriangle();
    }

    $fields.safeTriangle.bind();
}

function unbindSafeTriangle() {
    if ($fields.safeTriangle) {
        $fields.safeTriangle.unbind();
    }
}

function bindMatchMediaListener() {
    if (!$fields.matchMediaListener) {
        const query = matchMedia(`(max-width: ${props.breakpoint})`);

        $state.query = query;
        $state.queryMatches = query.matches;

        $fields.matchMediaListener = () => {
            $state.queryMatches = query.matches;
            $state.mobileActive = false;
        };

        $state.query.addEventListener('change', $fields.matchMediaListener);
    }
}

function unbindMatchMediaListener() {
    if ($fields.matchMediaListener) {
        $state.query.removeEventListener('change', $fields.matchMediaListener);
        $fields.matchMediaListener = null;
    }
}

function isItemMatched(processedItem) {
    return isValidItem(processedItem) && getProccessedItemLabel(processedItem)?.toLocaleLowerCase().startsWith($fields.searchValue.toLocaleLowerCase());
}

function isValidItem(processedItem) {
    return !!processedItem && !isItemDisabled(processedItem.item) && !isItemSeparator(processedItem.item) && isItemVisible(processedItem.item);
}

function isValidSelectedItem(processedItem) {
    return isValidItem(processedItem) && isSelected(processedItem);
}

function isSelected(processedItem) {
    return $state.activeItemPath.some((p) => p.key === processedItem.key);
}

function findFirstItemIndex() {
    return visibleItems.value.findIndex((processedItem) => isValidItem(processedItem));
}

function findLastItemIndex() {
    return findLastIndex(visibleItems.value, (processedItem) => isValidItem(processedItem));
}

function findNextItemIndex(index) {
    const matchedItemIndex = index < visibleItems.value.length - 1 ? visibleItems.value.slice(index + 1).findIndex((processedItem) => isValidItem(processedItem)) : -1;

    return matchedItemIndex > -1 ? matchedItemIndex + index + 1 : index;
}

function findPrevItemIndex(index) {
    const matchedItemIndex = index > 0 ? findLastIndex(visibleItems.value.slice(0, index), (processedItem) => isValidItem(processedItem)) : -1;

    return matchedItemIndex > -1 ? matchedItemIndex : index;
}

function findSelectedItemIndex() {
    return visibleItems.value.findIndex((processedItem) => isValidSelectedItem(processedItem));
}

function findFirstFocusedItemIndex() {
    const selectedIndex = findSelectedItemIndex();

    return selectedIndex < 0 ? findFirstItemIndex() : selectedIndex;
}

function findLastFocusedItemIndex() {
    const selectedIndex = findSelectedItemIndex();

    return selectedIndex < 0 ? findLastItemIndex() : selectedIndex;
}

function searchItems(event, char) {
    $fields.searchValue = ($fields.searchValue || '') + char;

    let itemIndex = -1;
    let matched = false;

    if ($state.focusedItemInfo.index !== -1) {
        itemIndex = visibleItems.value.slice($state.focusedItemInfo.index).findIndex((processedItem) => isItemMatched(processedItem));
        itemIndex = itemIndex === -1 ? visibleItems.value.slice(0, $state.focusedItemInfo.index).findIndex((processedItem) => isItemMatched(processedItem)) : itemIndex + $state.focusedItemInfo.index;
    } else {
        itemIndex = visibleItems.value.findIndex((processedItem) => isItemMatched(processedItem));
    }

    if (itemIndex !== -1) {
        matched = true;
    }

    if (itemIndex === -1 && $state.focusedItemInfo.index === -1) {
        itemIndex = findFirstFocusedItemIndex();
    }

    if (itemIndex !== -1) {
        changeFocusedItemIndex(event, itemIndex);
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

function changeFocusedItemIndex(event, index) {
    if ($state.focusedItemInfo.index !== index) {
        $state.focusedItemInfo.index = index;
        scrollInView();
    }
}

function scrollInView(index = -1) {
    const id = index !== -1 ? `${$id.value}_${index}` : focusedItemId.value;
    const element = findSingle($fields.menubar, `li[id="${id}"]`);

    if (element) {
        element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'start' });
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

function containerRef(el) {
    $fields.container = el;
}

function menubarRef(el) {
    $fields.menubar = el ? el.$el : undefined;
}

register({
    processedItems,
    visibleItems,
    focusedItemId,
    getItemProp,
    getItemLabel,
    isItemDisabled,
    isItemVisible,
    isItemGroup,
    isItemSeparator,
    getProccessedItemLabel,
    isProccessedItemGroup,
    toggle,
    show,
    hide,
    onFocus,
    onBlur,
    onKeyDown,
    onItemChange,
    onItemClick,
    onItemMouseEnter,
    onItemMouseMove,
    deferItemChange,
    menuButtonClick,
    menuButtonKeydown,
    onArrowDownKey,
    onArrowUpKey,
    onArrowLeftKey,
    onArrowRightKey,
    onHomeKey,
    onEndKey,
    onEnterKey,
    onSpaceKey,
    onEscapeKey,
    onTabKey,
    bindOutsideClickListener,
    unbindOutsideClickListener,
    bindResizeListener,
    unbindResizeListener,
    bindSafeTriangle,
    unbindSafeTriangle,
    bindMatchMediaListener,
    unbindMatchMediaListener,
    isItemMatched,
    isValidItem,
    isValidSelectedItem,
    isSelected,
    findFirstItemIndex,
    findLastItemIndex,
    findNextItemIndex,
    findPrevItemIndex,
    findSelectedItemIndex,
    findFirstFocusedItemIndex,
    findLastFocusedItemIndex,
    searchItems,
    changeFocusedItemIndex,
    scrollInView,
    createProcessedItems,
    containerRef,
    menubarRef,
    $fields
});

watch(
    () => $state.activeItemPath,
    (newPath) => {
        if (isNotEmpty(newPath)) {
            bindOutsideClickListener();
            bindResizeListener();
        } else {
            unbindOutsideClickListener();
            unbindResizeListener();
        }

        if (isNotEmpty(newPath)) {
            bindSafeTriangle();
        } else {
            unbindSafeTriangle();
        }
    }
);

finishSetup();

onMounted(() => {
    bindMatchMediaListener();
});
onBeforeUnmount(() => {
    $state.mobileActive = false;
    unbindOutsideClickListener();
    unbindResizeListener();
    unbindMatchMediaListener();
    unbindSafeTriangle();

    if ($fields.container) {
        ZIndex.clear($fields.container);
    }

    $fields.container = null;
});

defineExpose({ toggle, show, hide });
</script>
