<template>
    <ul :class="level === 0 ? cx('rootList') : cx('submenu')" :tabindex="tabindex" v-bind="level === 0 ? ptm('rootList') : ptm('submenu')">
        <li v-if="submenu" :class="[cx('submenuLabel', { submenu }), getItemProp(submenu, 'class')]" :style="getItemProp(submenu, 'style')" role="presentation" v-bind="ptm('submenuLabel')">{{ getItemLabel(submenu) }}</li>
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
                <div :class="cx('itemContent')" @click="onItemClick($event, processedItem)" @mouseenter="onItemMouseEnter($event, processedItem)" v-bind="getPTOptions(processedItem, index, 'itemContent')">
                    <template v-if="!templates.item">
                        <a v-ripple :href="getItemProp(processedItem, 'url')" :class="cx('itemLink')" :target="getItemProp(processedItem, 'target')" tabindex="-1" v-bind="getPTOptions(processedItem, index, 'itemLink')">
                            <component v-if="templates.itemicon" :is="templates.itemicon" :item="processedItem.item" :class="cx('itemIcon')" />
                            <span v-else-if="getItemProp(processedItem, 'icon')" :class="[cx('itemIcon'), getItemProp(processedItem, 'icon')]" v-bind="getPTOptions(processedItem, index, 'itemIcon')" />
                            <span :class="cx('itemLabel')" v-bind="getPTOptions(processedItem, index, 'itemLabel')">
                                {{ getItemLabel(processedItem) }}
                            </span>
                            <template v-if="isItemGroup(processedItem)">
                                <component v-if="templates.submenuicon" :is="templates.submenuicon" :active="isItemActive(processedItem)" :class="cx('submenuIcon')" v-bind="getPTOptions(processedItem, index, 'submenuIcon')" />
                                <component v-else :is="horizontal || mobileActive ? 'AngleDownIcon' : 'AngleRightIcon'" :class="cx('submenuIcon')" v-bind="getPTOptions(processedItem, index, 'submenuIcon')" />
                            </template>
                        </a>
                    </template>
                    <component v-else :is="templates.item" :item="processedItem.item" :hasSubmenu="isItemGroup(processedItem)" :label="getItemLabel(processedItem)" :props="getMenuItemProps(processedItem, index)"></component>
                </div>
                <div v-if="isItemVisible(processedItem) && isItemGroup(processedItem)" :class="cx('overlay')" v-bind="ptm('overlay')">
                    <div :class="cx('grid')" v-bind="ptm('grid')">
                        <div v-for="col of processedItem.items" :key="getItemKey(col)" :class="cx('column', { processedItem })" v-bind="ptm('column')">
                            <MegaMenuSub
                                v-for="submenu of col"
                                :key="getSubListKey(submenu)"
                                :id="getSubListId(submenu)"
                                :style="sx('submenu', true, { processedItem })"
                                role="menu"
                                :menuId="menuId"
                                :focusedItemId="focusedItemId"
                                :submenu="submenu"
                                :items="submenu.items"
                                :templates="templates"
                                :level="level + 1"
                                :mobileActive="mobileActive"
                                :pt="pt"
                                :unstyled="unstyled"
                                @item-click="$emit('item-click', $event)"
                                @item-mouseenter="$emit('item-mouseenter', $event)"
                            />
                        </div>
                    </div>
                </div>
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
import { mergeProps } from 'vue';
import { megaMenuSubProps, megaMenuSubEmits } from './BaseMegaMenuSub.js';

defineOptions({ name: 'MegaMenuSub', components: { AngleRightIcon, AngleDownIcon } });

const props = defineProps(megaMenuSubProps);
const emit = defineEmits(megaMenuSubEmits);
const { cx, ptm, sx, finishSetup } = useComponent({ name: 'MegaMenuSub', props, hostName: 'MegaMenu' });
const vRipple = toPlatformDirective(Ripple);

function getSubListId(processedItem) {
    return `${getItemId(processedItem)}_list`;
}

function getSubListKey(processedItem) {
    return getSubListId(processedItem);
}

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
    return isNotEmpty(props.activeItem) ? props.activeItem.key === processedItem.key : false;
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
                class: cx('label')
            },
            getPTOptions(processedItem, index, 'label')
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
    getSubListId,
    getSubListKey,
    getItemId,
    getItemKey,
    getItemProp,
    getItemLabel,
    getPTOptions,
    isItemActive,
    isItemVisible,
    isItemDisabled,
    isItemFocused,
    isItemGroup,
    onItemClick,
    onItemMouseEnter,
    getAriaSetSize,
    getAriaPosInset,
    getMenuItemProps
});
</script>
