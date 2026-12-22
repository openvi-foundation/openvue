<template>
    <div :ref="containerRef" :id="$id" :class="cx('root')" v-bind="ptmi('root')">
        <div v-if="$slots.start" :class="cx('start')" v-bind="ptm('start')">
            <slot name="start"></slot>
        </div>
        <!--TODO: menubutton deprecated since v4.0. Use button-->
        <slot :id="$id" :name="$slots.button ? 'button' : 'menubutton'" :class="cx('button')" :toggleCallback="(event) => menuButtonClick(event)">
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
                v-bind="ptm('button')"
            >
                <!--TODO: menubuttonicon deprecated since v4.0. Use buttonicon-->
                <slot :name="$slots.buttonicon ? 'buttonicon' : 'menubuttonicon'">
                    <BarsIcon v-bind="ptm('buttonIcon')" />
                </slot>
            </a>
        </slot>
        <MegaMenuSub
            :ref="menubarRef"
            :id="$id + '_list'"
            :tabindex="!disabled ? tabindex : -1"
            role="menubar"
            :aria-label="ariaLabel"
            :aria-labelledby="ariaLabelledby"
            :aria-disabled="disabled || undefined"
            :aria-orientation="orientation"
            :aria-activedescendant="focused ? focusedItemId : undefined"
            :menuId="$id"
            :focusedItemId="focused ? focusedItemId : undefined"
            :items="processedItems"
            :horizontal="horizontal"
            :templates="$slots"
            :activeItem="activeItem"
            :mobileActive="mobileActive"
            :level="0"
            :style="sx('rootList')"
            :pt="pt"
            :unstyled="unstyled"
            @focus="onFocus"
            @blur="onBlur"
            @keydown="onKeyDown"
            @item-click="onItemClick"
            @item-mouseenter="onItemMouseEnter"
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
import MegaMenuStyle from 'openvue/megamenu/style';
import { computed, onBeforeUnmount, onMounted, reactive, toRefs, watch } from 'vue';
import { megaMenuProps, megaMenuEmits } from './BaseMegaMenu.js';
import MegaMenuSub from './MegaMenuSub.vue';

defineOptions({ name: 'MegaMenu', inheritAttrs: false, components: { MegaMenuSub, BarsIcon } });

const props = defineProps(megaMenuProps);
const $state = reactive({});
const emit = defineEmits(megaMenuEmits);
const { cx, ptm, ptmi, sx, $id, getPrimeVue, register, finishSetup } = useComponent({ name: 'MegaMenu', props, state: $state, style: MegaMenuStyle, provides: ['$pcMegaMenu'] });
Object.assign($state, {
    mobileActive: false,
    focused: false,
    focusedItemInfo: { index: -1, key: '', parentKey: '' },
    activeItem: null,
    dirty: false,
    query: null,
    queryMatches: false
});
const { mobileActive, focused, focusedItemInfo, activeItem, dirty, query, queryMatches } = toRefs($state);
const $refs = useTemplateRefs(['menubutton']);
const $fields = {
    outsideClickListener: undefined,
    resizeListener: undefined,
    matchMediaListener: undefined,
    safeTriangle: undefined,
    container: undefined,
    menubar: undefined,
    searchTimeout: undefined,
    searchValue: undefined
};

const processedItems = computed(() => {
    return createProcessedItems(props.model || []);
});
const visibleItems = computed(() => {
    const processedItem = isNotEmpty($state.activeItem) ? $state.activeItem : null;

    return processedItem && processedItem.key === $state.focusedItemInfo.parentKey
        ? processedItem.items.reduce((items, col) => {
              col.forEach((submenu) => {
                  submenu.items.forEach((a) => {
                      items.push(a);
                  });
              });

              return items;
          }, [])
        : processedItems.value;
});
const horizontal = computed(() => {
    return props.orientation === 'horizontal';
});
const vertical = computed(() => {
    return props.orientation === 'vertical';
});
const focusedItemId = computed(() => {
    return isNotEmpty($state.focusedItemInfo.key) ? `${$id.value}_${$state.focusedItemInfo.key}` : null;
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
    $state.focusedItemInfo = { index: findFirstFocusedItemIndex(), level: 0, parentKey: '' };

    focus($fields.menubar);
}

function hide(event, isFocus) {
    if ($state.mobileActive) {
        $state.mobileActive = false;
        setTimeout(() => {
            focus($refs.menubutton, { preventScroll: true });
        }, 1);
    }

    $state.activeItem = null;
    $state.focusedItemInfo = { index: -1, key: '', parentKey: '' };

    isFocus && focus($fields.menubar);
    $state.dirty = false;
}

function onFocus(event) {
    $state.focused = true;

    if ($state.focusedItemInfo.index === -1) {
        const index = findFirstFocusedItemIndex();
        const processedItem = findVisibleItem(index);

        $state.focusedItemInfo = { index, key: processedItem.key, parentKey: processedItem.parentKey };
    }

    emit('focus', event);
}

function onBlur(event) {
    $state.focused = false;
    $state.focusedItemInfo = { index: -1, key: '', parentKey: '' };
    $fields.searchValue = '';
    $state.dirty = false;
    emit('blur', event);
}

function onKeyDown(event) {
    if (props.disabled) {
        event.preventDefault();

        return;
    }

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

function onItemChange(event) {
    const { processedItem, isFocus } = event;

    if (isEmpty(processedItem)) return;

    const { index, key, parentKey, items } = processedItem;
    const grouped = isNotEmpty(items);

    grouped && ($state.activeItem = processedItem);
    $state.focusedItemInfo = { index, key, parentKey };

    grouped && ($state.dirty = true);
    isFocus && focus($fields.menubar);
}

function onItemClick(event) {
    $fields.safeTriangle && $fields.safeTriangle.cancel();

    const { originalEvent, processedItem } = event;
    const grouped = isProccessedItemGroup(processedItem);
    const root = isEmpty(processedItem.parent);
    const selected = isSelected(processedItem);

    if (selected) {
        const { index, key, parentKey } = processedItem;

        $state.activeItem = null;
        $state.focusedItemInfo = { index, key, parentKey };

        $state.dirty = !root;

        if (!$state.mobileActive) {
            focus($fields.menubar, { preventScroll: true });
        }
    } else {
        if (grouped) {
            onItemChange(event);
        } else {
            hide(originalEvent);
        }
    }
}

function onItemMouseEnter(event) {
    if (!$state.mobileActive && $state.dirty && !deferItemChange(event)) {
        onItemChange(event);
    }
}

function deferItemChange(event) {
    const { originalEvent, processedItem } = event;
    const activeItem = $state.activeItem;
    const overlay = activeItem && activeItem.parentKey === processedItem.parentKey && activeItem.key !== processedItem.key ? findSingle($fields.menubar, `[id="${$id.value}_${activeItem.key}"] > [data-pc-section="overlay"]`) : null;

    return !!$fields.safeTriangle && $fields.safeTriangle.defer(originalEvent, overlay, () => onItemChange(event));
}

function menuButtonClick(event) {
    toggle(event);
}

function menuButtonKeydown(event) {
    (event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space') && menuButtonClick(event);
}

function onArrowDownKey(event) {
    if (horizontal.value) {
        if (isNotEmpty($state.activeItem) && $state.activeItem.key === $state.focusedItemInfo.key) {
            $state.focusedItemInfo = { index: -1, key: '', parentKey: $state.activeItem.key };
        } else {
            const processedItem = findVisibleItem($state.focusedItemInfo.index);
            const grouped = isProccessedItemGroup(processedItem);

            if (grouped) {
                onItemChange({ originalEvent: event, processedItem });
                $state.focusedItemInfo = { index: -1, key: processedItem.key, parentKey: processedItem.parentKey };
                $fields.searchValue = '';
            }
        }
    }

    const itemIndex = $state.focusedItemInfo.index !== -1 ? findNextItemIndex($state.focusedItemInfo.index) : findFirstFocusedItemIndex();

    changeFocusedItemInfo(event, itemIndex);
    event.preventDefault();
}

function onArrowUpKey(event) {
    if (event.altKey && horizontal.value) {
        if ($state.focusedItemInfo.index !== -1) {
            const processedItem = findVisibleItem($state.focusedItemInfo.index);
            const grouped = isProccessedItemGroup(processedItem);

            if (!grouped && isNotEmpty($state.activeItem)) {
                if ($state.focusedItemInfo.index === 0) {
                    $state.focusedItemInfo = { index: $state.activeItem.index, key: $state.activeItem.key, parentKey: $state.activeItem.parentKey };
                    $state.activeItem = null;
                } else {
                    changeFocusedItemInfo(event, findFirstItemIndex());
                }
            }
        }

        event.preventDefault();
    } else {
        const itemIndex = $state.focusedItemInfo.index !== -1 ? findPrevItemIndex($state.focusedItemInfo.index) : findLastFocusedItemIndex();

        changeFocusedItemInfo(event, itemIndex);
        event.preventDefault();
    }
}

function onArrowLeftKey(event) {
    const processedItem = findVisibleItem($state.focusedItemInfo.index);
    const grouped = isProccessedItemGroup(processedItem);

    if (grouped) {
        if (horizontal.value) {
            const itemIndex = $state.focusedItemInfo.index !== -1 ? findPrevItemIndex($state.focusedItemInfo.index) : findLastFocusedItemIndex();

            changeFocusedItemInfo(event, itemIndex);
        }
    } else {
        if (vertical.value && isNotEmpty($state.activeItem)) {
            if (processedItem.columnIndex === 0) {
                $state.focusedItemInfo = { index: $state.activeItem.index, key: $state.activeItem.key, parentKey: $state.activeItem.parentKey };
                $state.activeItem = null;
            }
        }

        const columnIndex = processedItem.columnIndex - 1;
        const itemIndex = visibleItems.value.findIndex((item) => item.columnIndex === columnIndex);

        itemIndex !== -1 && changeFocusedItemInfo(event, itemIndex);
    }

    event.preventDefault();
}

function onArrowRightKey(event) {
    const processedItem = findVisibleItem($state.focusedItemInfo.index);
    const grouped = isProccessedItemGroup(processedItem);

    if (grouped) {
        if (vertical.value) {
            if (isNotEmpty($state.activeItem) && $state.activeItem.key === processedItem.key) {
                $state.focusedItemInfo = { index: -1, key: '', parentKey: $state.activeItem.key };
            } else {
                const processedItem = findVisibleItem($state.focusedItemInfo.index);
                const grouped = isProccessedItemGroup(processedItem);

                if (grouped) {
                    onItemChange({ originalEvent: event, processedItem });
                    $state.focusedItemInfo = { index: -1, key: processedItem.key, parentKey: processedItem.parentKey };
                    $fields.searchValue = '';
                }
            }
        }

        const itemIndex = $state.focusedItemInfo.index !== -1 ? findNextItemIndex($state.focusedItemInfo.index) : findFirstFocusedItemIndex();

        changeFocusedItemInfo(event, itemIndex);
    } else {
        const columnIndex = processedItem.columnIndex + 1;
        const itemIndex = visibleItems.value.findIndex((item) => item.columnIndex === columnIndex);

        itemIndex !== -1 && changeFocusedItemInfo(event, itemIndex);
    }

    event.preventDefault();
}

function onHomeKey(event) {
    changeFocusedItemInfo(event, findFirstItemIndex());
    event.preventDefault();
}

function onEndKey(event) {
    changeFocusedItemInfo(event, findLastItemIndex());
    event.preventDefault();
}

function onEnterKey(event) {
    if ($state.focusedItemInfo.index !== -1) {
        const element = findSingle($fields.menubar, `li[id="${`${focusedItemId.value}`}"]`);
        const anchorElement = element && findSingle(element, 'a[data-pc-section="itemlink"]');

        anchorElement ? anchorElement.click() : element && element.click();

        const processedItem = visibleItems.value[$state.focusedItemInfo.index];
        const grouped = isProccessedItemGroup(processedItem);

        !grouped && changeFocusedItemInfo(event, findFirstFocusedItemIndex());
    }

    event.preventDefault();
}

function onSpaceKey(event) {
    onEnterKey(event);
}

function onEscapeKey(event) {
    if (isNotEmpty($state.activeItem)) {
        $state.focusedItemInfo = { index: $state.activeItem.index, key: $state.activeItem.key };
        $state.activeItem = null;
    }

    event.preventDefault();
}

function onTabKey(event) {
    if ($state.focusedItemInfo.index !== -1) {
        const processedItem = findVisibleItem($state.focusedItemInfo.index);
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
    return isNotEmpty($state.activeItem) ? $state.activeItem.key === processedItem.key : false;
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

function findVisibleItem(index) {
    return isNotEmpty(visibleItems.value) ? visibleItems.value[index] : null;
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
        changeFocusedItemInfo(event, itemIndex);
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

function changeFocusedItemInfo(event, index) {
    const processedItem = findVisibleItem(index);

    $state.focusedItemInfo.index = index;
    $state.focusedItemInfo.key = isNotEmpty(processedItem) ? processedItem.key : '';
    scrollInView();
}

function scrollInView(index = -1) {
    const id = index !== -1 ? `${$id.value}_${index}` : focusedItemId.value;
    let element;

    if (id === null && $state.queryMatches) {
        element = $refs.menubutton;
    } else {
        element = findSingle($fields.menubar, `li[id="${id}"]`);
    }

    if (element) {
        element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    }
}

function createProcessedItems(items, level = 0, parent = {}, parentKey = '', columnIndex) {
    const processedItems = [];

    items &&
        items.forEach((item, index) => {
            const key = (parentKey !== '' ? parentKey + '_' : '') + (columnIndex !== undefined ? columnIndex + '_' : '') + index;
            const newItem = {
                item,
                index,
                level,
                key,
                parent,
                parentKey,
                columnIndex: columnIndex !== undefined ? columnIndex : parent.columnIndex !== undefined ? parent.columnIndex : index
            };

            newItem['items'] = level === 0 && item.items && item.items.length > 0 ? item.items.map((_items, _index) => createProcessedItems(_items, level + 1, newItem, key, _index)) : createProcessedItems(item.items, level + 1, newItem, key);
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
    horizontal,
    vertical,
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
    findVisibleItem,
    searchItems,
    changeFocusedItemInfo,
    scrollInView,
    createProcessedItems,
    containerRef,
    menubarRef,
    $fields
});

watch(
    () => $state.activeItem,
    (newItem) => {
        if (isNotEmpty(newItem)) {
            bindOutsideClickListener();
            bindResizeListener();
            bindSafeTriangle();
        } else {
            unbindOutsideClickListener();
            unbindResizeListener();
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
});

defineExpose({ toggle, show, hide });
</script>
