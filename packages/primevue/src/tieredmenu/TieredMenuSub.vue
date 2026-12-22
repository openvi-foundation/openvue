<template>
    <transition name="p-anchored-overlay" @enter="onEnter" v-bind="transitionPT.props">
        <ul v-if="level === 0 ? true : visible" :ref="containerRef" :tabindex="tabindex" v-bind="mergeProps(transitionPT.attrs, $attrs)">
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
                    v-bind="getPTOptions(processedItem, index, 'item')"
                    :data-p-active="isItemActive(processedItem)"
                    :data-p-focused="isItemFocused(processedItem)"
                    :data-p-disabled="isItemDisabled(processedItem)"
                >
                    <div
                        :class="cx('itemContent')"
                        @click="onItemClick($event, processedItem)"
                        @mouseenter="onItemMouseEnter($event, processedItem)"
                        @mousemove="onItemMouseMove($event, processedItem)"
                        v-bind="getPTOptions(processedItem, index, 'itemContent')"
                    >
                        <template v-if="!templates.item">
                            <a v-ripple :href="getItemProp(processedItem, 'url')" :class="cx('itemLink')" :target="getItemProp(processedItem, 'target')" tabindex="-1" v-bind="getPTOptions(processedItem, index, 'itemLink')">
                                <component v-if="templates.itemicon" :is="templates.itemicon" :item="processedItem.item" :class="cx('itemIcon')" />
                                <span v-else-if="getItemProp(processedItem, 'icon')" :class="[cx('itemIcon'), getItemProp(processedItem, 'icon')]" v-bind="getPTOptions(processedItem, index, 'itemIcon')" />
                                <span :id="getItemLabelId(processedItem)" :class="cx('itemLabel')" v-bind="getPTOptions(processedItem, index, 'itemLabel')">{{ getItemLabel(processedItem) }}</span>
                                <template v-if="getItemProp(processedItem, 'items')">
                                    <component v-if="templates.submenuicon" :is="templates.submenuicon" :class="cx('submenuIcon')" :active="isItemActive(processedItem)" v-bind="getPTOptions(processedItem, index, 'submenuIcon')" />
                                    <AngleRightIcon v-else :class="cx('submenuIcon')" v-bind="getPTOptions(processedItem, index, 'submenuIcon')" />
                                </template>
                            </a>
                        </template>
                        <component v-else :is="templates.item" :item="processedItem.item" :hasSubmenu="!!getItemProp(processedItem, 'items')" :label="getItemLabel(processedItem)" :props="getMenuItemProps(processedItem, index)"></component>
                    </div>
                    <TieredMenuSub
                        v-if="isItemVisible(processedItem) && isItemGroup(processedItem)"
                        :id="getItemId(processedItem) + '_list'"
                        :class="cx('submenu')"
                        :style="sx('submenu', true, { processedItem })"
                        :aria-labelledby="getItemLabelId(processedItem)"
                        role="menu"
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
import { splitTransitionAttrs, useComponent } from '@openvue/core/usecomponent';
import AngleRightIcon from '@openvue/icons/angleright';
import Ripple from 'openvue/ripple';
import { computed, mergeProps } from 'vue';
import { tieredMenuSubProps, tieredMenuSubEmits } from './BaseTieredMenuSub.js';

defineOptions({ name: 'TieredMenuSub', inheritAttrs: false, components: { AngleRightIcon } });

const props = defineProps(tieredMenuSubProps);
const emit = defineEmits(tieredMenuSubEmits);
const { cx, ptm, sx, finishSetup } = useComponent({ name: 'TieredMenuSub', props, hostName: 'TieredMenu' });
// root <transition>: its own props stay on it, the rest is bound on the <ul> with $attrs (see splitTransitionAttrs)
const transitionPT = computed(() => splitTransitionAttrs(ptm('menu.transition')));
const $fields = {
    container: undefined
};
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

function getPTOptions(processedItem, index, key) {
    return ptm(key, {
        context: {
            item: processedItem.item,
            index,
            active: isItemActive(processedItem),
            focused: isItemFocused(processedItem),
            disabled: isItemDisabled(processedItem)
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

function onEnter() {
    nestedPosition($fields.container, props.level);
}

function onItemClick(event, processedItem) {
    getItemProp(processedItem, 'command', { originalEvent: event, item: processedItem.item });
    emit('item-click', { originalEvent: event, processedItem, isFocus: true });
}

function onItemMouseEnter(event, processedItem) {
    emit('item-mouseenter', { originalEvent: event, processedItem });
}

function onItemMouseMove(event, processedItem) {
    emit('item-mousemove', { originalEvent: event, processedItem });
}

function getAriaSetSize() {
    return props.items.filter((processedItem) => isItemVisible(processedItem) && !getItemProp(processedItem, 'separator')).length;
}

function getAriaPosInset(index) {
    return index - props.items.slice(0, index).filter((processedItem) => isItemVisible(processedItem) && getItemProp(processedItem, 'separator')).length + 1;
}

function getMenuItemProps(processedItem, index) {
    return {
        action: mergeProps(
            {
                class: cx('itemLink'),
                tabindex: -1
            },
            getPTOptions(processedItem, index, 'itemLink')
        ),
        icon: mergeProps(
            {
                class: [cx('itemIcon'), getItemProp(processedItem, 'icon')]
            },
            getPTOptions(processedItem, index, 'itemIcon')
        ),
        label: mergeProps(
            {
                class: cx('itemLabel')
            },
            getPTOptions(processedItem, index, 'itemLabel')
        ),
        submenuicon: mergeProps(
            {
                class: cx('submenuIcon')
            },
            getPTOptions(processedItem, index, 'submenuIcon')
        )
    };
}

function containerRef(el) {
    $fields.container = el;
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
    onEnter,
    onItemClick,
    onItemMouseEnter,
    onItemMouseMove,
    getAriaSetSize,
    getAriaPosInset,
    getMenuItemProps,
    containerRef,
    $fields
});
</script>
