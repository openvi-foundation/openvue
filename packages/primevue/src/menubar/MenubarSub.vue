<template>
    <ul :class="level === 0 ? cx('rootList') : cx('submenu')" v-bind="level === 0 ? ptm('rootList') : ptm('submenu')">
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
                :aria-setsize="getAriaSetSize"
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
                                <component v-if="templates.submenuicon" :is="templates.submenuicon" :root="root" :active="isItemActive(processedItem)" :class="cx('submenuIcon')" />
                                <component v-else :is="root ? 'AngleDownIcon' : 'AngleRightIcon'" :class="cx('submenuIcon')" v-bind="getPTOptions(processedItem, index, 'submenuIcon')" />
                            </template>
                        </a>
                    </template>
                    <component v-else :is="templates.item" :item="processedItem.item" :root="root" :hasSubmenu="!!getItemProp(processedItem, 'items')" :label="getItemLabel(processedItem)" :props="getMenuItemProps(processedItem, index)"></component>
                </div>
                <MenubarSub
                    v-if="isItemVisible(processedItem) && isItemGroup(processedItem)"
                    :id="getItemId(processedItem) + '_list'"
                    :menuId="menuId"
                    role="menu"
                    :style="sx('submenu', true, { processedItem })"
                    :focusedItemId="focusedItemId"
                    :items="processedItem.items"
                    :mobileActive="mobileActive"
                    :activeItemPath="activeItemPath"
                    :templates="templates"
                    :level="level + 1"
                    :aria-labelledby="getItemLabelId(processedItem)"
                    :pt="pt"
                    :unstyled="unstyled"
                    @item-click="$emit('item-click', $event)"
                    @item-mouseenter="$emit('item-mouseenter', $event)"
                    @item-mousemove="$emit('item-mousemove', $event)"
                />
            </li>
            <li
                v-if="isItemVisible(processedItem) && getItemProp(processedItem, 'separator')"
                :id="getItemId(processedItem)"
                :class="[cx('separator'), getItemProp(processedItem, 'class')]"
                :style="getItemProp(processedItem, 'style')"
                role="separator"
                v-bind="ptm('separator')"
            ></li>
        </template>
    </ul>
</template>

<script setup>
import { isNotEmpty, resolve } from '@openuxkit/utils/object';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import AngleDownIcon from '@openvue/icons/angledown';
import AngleRightIcon from '@openvue/icons/angleright';
import Ripple from 'openvue/ripple';
import { computed, mergeProps } from 'vue';
import { menubarSubProps, menubarSubEmits } from './BaseMenubarSub.js';

defineOptions({ name: 'MenubarSub', components: { AngleRightIcon, AngleDownIcon } });

const props = defineProps(menubarSubProps);
const emit = defineEmits(menubarSubEmits);
const { cx, ptm, sx, finishSetup } = useComponent({ name: 'MenubarSub', props, hostName: 'Menubar' });
const $fields = {
    list: undefined
};
const vRipple = toPlatformDirective(Ripple);

const calculateAriaSetSize = computed(() => {
    return props.items.filter((processedItem) => isItemVisible(processedItem) && getItemProp(processedItem, 'separator'));
});
const getAriaSetSize = computed(() => {
    return props.items.filter((processedItem) => isItemVisible(processedItem) && !getItemProp(processedItem, 'separator')).length;
});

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
            disabled: isItemDisabled(processedItem),
            level: props.level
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
    emit('item-mousemove', { originalEvent: event, processedItem });
}

function getAriaPosInset(index) {
    return index - calculateAriaSetSize.value.slice(0, index).length + 1;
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

finishSetup({
    calculateAriaSetSize,
    getAriaSetSize,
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
    getAriaPosInset,
    getMenuItemProps,
    $fields
});
</script>
