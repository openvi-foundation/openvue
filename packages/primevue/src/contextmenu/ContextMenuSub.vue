<template>
    <transition name="p-anchored-overlay" @enter="onEnter" v-bind="transitionPT.props">
        <ul v-if="root ? true : visible" ref="container" :tabindex="tabindex" v-bind="mergeProps(ptm('rootList'), transitionPT.attrs, $attrs)">
            <template v-for="(processedItem, index) of items" :key="getItemKey(processedItem)">
                <li
                    v-if="isItemVisible(processedItem) && !getItemProp(processedItem, 'separator')"
                    :id="getItemId(processedItem)"
                    :style="getItemProp(processedItem, 'style')"
                    :class="[cx('item', { processedItem }), getItemProp(processedItem, 'class')]"
                    role="menuitem"
                    :aria-label="getItemLabel(processedItem)"
                    :aria-disabled="isItemDisabled(processedItem) || undefined"
                    :aria-expanded="isItemGroup(processedItem) ? isItemActive(processedItem) : undefined"
                    :aria-haspopup="isItemGroup(processedItem) && !getItemProp(processedItem, 'to') ? 'menu' : undefined"
                    :aria-setsize="getAriaSetSize()"
                    :aria-posinset="getAriaPosInset(index)"
                    v-bind="getPTOptions('item', processedItem, index)"
                    :data-p-active="isItemActive(processedItem)"
                    :data-p-focused="isItemFocused(processedItem)"
                    :data-p-disabled="isItemDisabled(processedItem)"
                >
                    <div
                        :class="cx('itemContent')"
                        @click="onItemClick($event, processedItem)"
                        @mouseenter="onItemMouseEnter($event, processedItem)"
                        @mousemove="onItemMouseMove($event, processedItem)"
                        v-bind="getPTOptions('itemContent', processedItem, index)"
                    >
                        <template v-if="!templates.item">
                            <a v-ripple :href="getItemProp(processedItem, 'url')" :class="cx('itemLink')" :target="getItemProp(processedItem, 'target')" tabindex="-1" v-bind="getPTOptions('itemLink', processedItem, index)">
                                <component v-if="templates.itemicon" :is="templates.itemicon" :item="processedItem.item" :class="cx('itemIcon')" />
                                <span v-else-if="getItemProp(processedItem, 'icon')" :class="[cx('itemIcon'), getItemProp(processedItem, 'icon')]" v-bind="getPTOptions('itemIcon', processedItem, index)" />
                                <span :id="getItemLabelId(processedItem)" :class="cx('itemLabel')" v-bind="getPTOptions('itemLabel', processedItem, index)">{{ getItemLabel(processedItem) }}</span>
                                <template v-if="getItemProp(processedItem, 'items')">
                                    <component v-if="templates.submenuicon" :is="templates.submenuicon" :active="isItemActive(processedItem)" :class="cx('submenuIcon')" />
                                    <AngleRightIcon v-else :class="cx('submenuIcon')" v-bind="getPTOptions('submenuicon', processedItem, index)" />
                                </template>
                            </a>
                        </template>
                        <component v-else :is="templates.item" :item="processedItem.item" :hasSubmenu="!!getItemProp(processedItem, 'items')" :label="getItemLabel(processedItem)" :props="getMenuItemProps(processedItem, index)"></component>
                    </div>
                    <ContextMenuSub
                        v-if="isItemVisible(processedItem) && isItemGroup(processedItem)"
                        :id="getItemId(processedItem) + '_list'"
                        role="menu"
                        :class="cx('submenu')"
                        :menuId="menuId"
                        :focusedItemId="focusedItemId"
                        :items="processedItem.items"
                        :templates="templates"
                        :activeItemPath="activeItemPath"
                        :level="level + 1"
                        :visible="isItemActive(processedItem) && isItemGroup(processedItem)"
                        :pt="pt"
                        :unstyled="unstyled"
                        @item-click="$emit('item-click', $event)"
                        @item-mouseenter="$emit('item-mouseenter', $event)"
                        @item-mousemove="$emit('item-mousemove', $event)"
                        :aria-labelledby="getItemLabelId(processedItem)"
                        v-bind="ptm('submenu')"
                    />
                </li>
                <li
                    v-if="isItemVisible(processedItem) && getItemProp(processedItem, 'separator')"
                    :id="getItemId(processedItem)"
                    :style="getItemProp(processedItem, 'style')"
                    :class="[cx('separator'), getItemProp(processedItem, 'class')]"
                    role="separator"
                    v-bind="ptm('separator')"
                ></li>
            </template>
        </ul>
    </transition>
</template>

<script setup>
import { nestedPosition } from '@openuxkit/utils/dom';
import { isNotEmpty, resolve } from '@openuxkit/utils/object';
import { toPlatformDirective } from '@openvue/core/platform';
import { splitTransitionAttrs, useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import AngleRightIcon from '@openvue/icons/angleright';
import Ripple from 'openvue/ripple';
import { computed, mergeProps } from 'vue';
import { contextMenuSubProps, contextMenuSubEmits } from './BaseContextMenuSub.js';

defineOptions({ name: 'ContextMenuSub', inheritAttrs: false, components: { AngleRightIcon } });

const props = defineProps(contextMenuSubProps);
const emit = defineEmits(contextMenuSubEmits);
const { cx, ptm, finishSetup } = useComponent({ name: 'ContextMenuSub', props, hostName: 'ContextMenu' });
// root <transition>: its own props stay on it, the rest is bound on the <ul> with $attrs (see splitTransitionAttrs)
const transitionPT = computed(() => splitTransitionAttrs(ptm('menu.transition')));
const $refs = useTemplateRefs(['container']);
const vRipple = toPlatformDirective(Ripple);

function getItemId(processedItem) {
    return `${props.menuId}_${processedItem.key}`;
}

function getItemKey(processedItem) {
    return getItemId(processedItem);
}

function getItemProp(processedItem, name, params) {
    return processedItem && processedItem.item ? resolve(processedItem.item[name], params) : undefined;
}

function getItemLabel(processedItem) {
    return getItemProp(processedItem, 'label');
}

function getItemLabelId(processedItem) {
    return `${props.menuId}_${processedItem.key}_label`;
}

function getPTOptions(key, processedItem, index) {
    return ptm(key, {
        context: {
            item: processedItem.item,
            active: isItemActive(processedItem),
            focused: isItemFocused(processedItem),
            disabled: isItemDisabled(processedItem),
            index
        }
    });
}

function isItemActive(processedItem) {
    return props.activeItemPath.some((path) => path.key === processedItem.key);
}

function isItemVisible(processedItem) {
    return getItemProp(processedItem, 'visible') !== false;
}

function isItemDisabled(processedItem) {
    return getItemProp(processedItem, 'disabled');
}

function isItemFocused(processedItem) {
    return props.focusedItemId === getItemId(processedItem);
}

function isItemGroup(processedItem) {
    return isNotEmpty(processedItem.items);
}

function onItemClick(event, processedItem) {
    getItemProp(processedItem, 'command', { originalEvent: event, item: processedItem.item });
    emit('item-click', { originalEvent: event, processedItem, isFocus: true });
}

function onItemMouseEnter(event, processedItem) {
    emit('item-mouseenter', { originalEvent: event, processedItem });
}

function onItemMouseMove(event, processedItem) {
    emit('item-mousemove', { originalEvent: event, processedItem, isFocus: true });
}

function getAriaSetSize() {
    return props.items.filter((processedItem) => isItemVisible(processedItem) && !getItemProp(processedItem, 'separator')).length;
}

function getAriaPosInset(index) {
    return index - props.items.slice(0, index).filter((processedItem) => isItemVisible(processedItem) && getItemProp(processedItem, 'separator')).length + 1;
}

function onEnter() {
    nestedPosition($refs.container, props.level);
}

function getMenuItemProps(processedItem, index) {
    return {
        action: mergeProps(
            {
                class: cx('itemLink'),
                tabindex: -1
            },
            getPTOptions('itemLink', processedItem, index)
        ),
        icon: mergeProps(
            {
                class: [cx('itemIcon'), getItemProp(processedItem, 'icon')]
            },
            getPTOptions('itemIcon', processedItem, index)
        ),
        label: mergeProps(
            {
                class: cx('itemLabel')
            },
            getPTOptions('itemLabel', processedItem, index)
        ),
        submenuicon: mergeProps(
            {
                class: cx('submenuIcon')
            },
            getPTOptions('submenuicon', processedItem, index)
        )
    };
}

finishSetup({
    transitionPT,
    getItemId,
    getItemKey,
    getItemProp,
    getItemLabel,
    getItemLabelId,
    getPTOptions,
    isItemActive,
    isItemVisible,
    isItemDisabled,
    isItemFocused,
    isItemGroup,
    onItemClick,
    onItemMouseEnter,
    onItemMouseMove,
    getAriaSetSize,
    getAriaPosInset,
    onEnter,
    getMenuItemProps
});
</script>
