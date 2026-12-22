<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <ul ref="nav" :class="cx('tablist')" role="menubar" :aria-labelledby="ariaLabelledby" :aria-label="ariaLabel" v-bind="ptm('tablist')">
            <template v-for="(item, i) of model" :key="label(item) + '_' + i.toString()">
                <li
                    v-if="visible(item)"
                    ref="tab"
                    :class="[cx('item', { item, index: i }), item.class]"
                    role="presentation"
                    @click="onItemClick($event, item, i)"
                    @keydown="onKeydownItem($event, item, i)"
                    v-bind="getPTOptions('item', item, i)"
                    :data-p-active="d_activeIndex === i"
                    :data-p-disabled="disabled(item)"
                >
                    <template v-if="!$slots.item">
                        <a ref="tabLink" v-ripple role="menuitem" :href="item.url" :class="cx('itemLink')" :target="item.target" :aria-label="label(item)" :aria-disabled="disabled(item)" :tabindex="-1" v-bind="getPTOptions('itemLink', item, i)">
                            <component v-if="$slots.itemicon" :is="$slots.itemicon" :item="item" :class="cx('itemIcon')" />
                            <span v-else-if="item.icon" :class="[cx('itemIcon'), item.icon]" v-bind="getPTOptions('itemIcon', item, i)" />
                            <span :class="cx('itemLabel')" v-bind="getPTOptions('itemLabel', item, i)">{{ label(item) }}</span>
                        </a>
                    </template>
                    <component v-else :is="$slots.item" :item="item" :index="i" :active="i === d_activeIndex" :label="label(item)" :props="getMenuItemProps(item, i)"></component>
                </li>
            </template>
            <li ref="inkbar" role="none" :class="cx('activeBar')" v-bind="ptm('activeBar')"></li>
        </ul>
    </div>
</template>

<script setup>
import { getAttribute, find, findSingle, getWidth, getOffset } from '@openuxkit/utils/dom';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import Ripple from 'openvue/ripple';
import TabMenuStyle from 'openvue/tabmenu/style';
import { mergeProps, nextTick, onMounted, onUpdated, reactive, toRefs, watch } from 'vue';
import { tabMenuProps, tabMenuEmits } from './BaseTabMenu.js';

defineOptions({ name: 'TabMenu', inheritAttrs: false });

const props = defineProps(tabMenuProps);
const $state = reactive({});
const emit = defineEmits(tabMenuEmits);
const { cx, ptm, ptmi, register, finishSetup } = useComponent({ name: 'TabMenu', props, state: $state, style: TabMenuStyle, provides: ['$pcTabMenu'] });
Object.assign($state, {
    d_activeIndex: props.activeIndex
});
const { d_activeIndex } = toRefs($state);
const $refs = useTemplateRefs(['nav', 'tab', 'tabLink', 'inkbar']);
const vRipple = toPlatformDirective(Ripple);

function getPTOptions(key, item, index) {
    return ptm(key, {
        context: {
            item,
            index
        }
    });
}

function onItemClick(event, item, index) {
    if (disabled(item)) {
        event.preventDefault();

        return;
    }

    if (item.command) {
        item.command({
            originalEvent: event,
            item: item
        });
    }

    if (index !== $state.d_activeIndex) {
        $state.d_activeIndex = index;
        emit('update:activeIndex', $state.d_activeIndex);
    }

    emit('tab-change', {
        originalEvent: event,
        index: index
    });
}

function onKeydownItem(event, item, index) {
    switch (event.code) {
        case 'ArrowRight': {
            navigateToNextItem(event.target);
            event.preventDefault();
            break;
        }

        case 'ArrowLeft': {
            navigateToPrevItem(event.target);
            event.preventDefault();
            break;
        }

        case 'Home': {
            navigateToFirstItem(event.target);
            event.preventDefault();
            break;
        }

        case 'End': {
            navigateToLastItem(event.target);
            event.preventDefault();
            break;
        }

        case 'Space':
        case 'NumpadEnter':

        case 'Enter': {
            onItemClick(event, item, index);
            event.preventDefault();
            break;
        }

        case 'Tab': {
            onTabKey();
            break;
        }

        default:
            break;
    }
}

function navigateToNextItem(target) {
    const nextItem = findNextItem(target);

    nextItem && setFocusToMenuitem(target, nextItem);
}

function navigateToPrevItem(target) {
    const prevItem = findPrevItem(target);

    prevItem && setFocusToMenuitem(target, prevItem);
}

function navigateToFirstItem(target) {
    const firstItem = findFirstItem(target);

    firstItem && setFocusToMenuitem(target, firstItem);
}

function navigateToLastItem(target) {
    const lastItem = findLastItem(target);

    lastItem && setFocusToMenuitem(target, lastItem);
}

function findNextItem(item) {
    const nextItem = item.parentElement.nextElementSibling;

    return nextItem ? (getAttribute(nextItem, 'data-p-disabled') === true ? findNextItem(nextItem.children[0]) : nextItem.children[0]) : null;
}

function findPrevItem(item) {
    const prevItem = item.parentElement.previousElementSibling;

    return prevItem ? (getAttribute(prevItem, 'data-p-disabled') === true ? findPrevItem(prevItem.children[0]) : prevItem.children[0]) : null;
}

function findFirstItem() {
    const firstSibling = findSingle($refs.nav, '[data-pc-section="item"][data-p-disabled="false"]');

    return firstSibling ? firstSibling.children[0] : null;
}

function findLastItem() {
    const siblings = find($refs.nav, '[data-pc-section="item"][data-p-disabled="false"]');

    return siblings ? siblings[siblings.length - 1].children[0] : null;
}

function findActiveItem() {
    const activeItem = findSingle($refs.nav, '[data-pc-section="item"][data-p-disabled="false"][data-p-active="true"]');

    return activeItem ? activeItem.children[0] : null;
}

function setFocusToMenuitem(target, focusableItem) {
    target.tabIndex = '-1';
    focusableItem.tabIndex = '0';
    focusableItem.focus();
}

function onTabKey() {
    const activeItem = findSingle($refs.nav, '[data-pc-section="item"][data-p-disabled="false"][data-p-active="true"]');
    const focusedItem = findSingle($refs.nav, '[data-pc-section="itemlink"][tabindex="0"]');

    if (focusedItem !== activeItem.children[0]) {
        activeItem && (activeItem.children[0].tabIndex = '0');
        focusedItem.tabIndex = '-1';
    }
}

function visible(item) {
    return typeof item.visible === 'function' ? item.visible() : item.visible !== false;
}

function disabled(item) {
    return typeof item.disabled === 'function' ? item.disabled() : item.disabled === true;
}

function label(item) {
    return typeof item.label === 'function' ? item.label() : item.label;
}

function updateInkBar() {
    let tabs = $refs.nav.children;
    let inkHighlighted = false;

    for (let i = 0; i < tabs.length; i++) {
        let tab = tabs[i];

        if (getAttribute(tab, 'data-p-active')) {
            $refs.inkbar.style.width = getWidth(tab) + 'px';
            $refs.inkbar.style.left = getOffset(tab).left - getOffset($refs.nav).left + 'px';
            inkHighlighted = true;
        }
    }

    if (!inkHighlighted) {
        $refs.inkbar.style.width = '0px';
        $refs.inkbar.style.left = '0px';
    }
}

function getMenuItemProps(item, index) {
    return {
        action: mergeProps(
            {
                class: cx('itemLink'),
                tabindex: -1,
                onClick: ($event) => onItemClick($event, item, index),
                onKeyDown: ($event) => onKeydownItem($event, item, index)
            },
            getPTOptions('itemLink', item, index)
        ),
        icon: mergeProps(
            {
                class: [cx('itemIcon'), item.icon]
            },
            getPTOptions('itemIcon', item, index)
        ),
        label: mergeProps(
            {
                class: cx('itemLabel')
            },
            getPTOptions('itemLabel', item, index)
        )
    };
}

register({
    getPTOptions,
    onItemClick,
    onKeydownItem,
    navigateToNextItem,
    navigateToPrevItem,
    navigateToFirstItem,
    navigateToLastItem,
    findNextItem,
    findPrevItem,
    findFirstItem,
    findLastItem,
    findActiveItem,
    setFocusToMenuitem,
    onTabKey,
    visible,
    disabled,
    label,
    updateInkBar,
    getMenuItemProps
});

watch(
    () => props.activeIndex,
    (newValue) => {
        $state.d_activeIndex = newValue;
        updateInkBar();
    },
    { flush: 'post' }
);

finishSetup();

onMounted(() => {
    nextTick(() => {
        updateInkBar();
    });

    const activeItem = findActiveItem();

    activeItem && (activeItem.tabIndex = '0');
});
onUpdated(() => {
    updateInkBar();
});
</script>
