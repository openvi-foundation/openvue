<template>
    <ul :class="cx('submenu')" :tabindex="tabindex">
        <template v-for="(processedItem, index) of items" :key="getItemKey(processedItem)">
            <li
                v-if="isItemVisible(processedItem) && !getItemProp(processedItem, 'separator')"
                :id="getItemId(processedItem)"
                :class="[cx('item', { processedItem }), getItemProp(processedItem, 'class')]"
                :style="getItemProp(processedItem, 'style')"
                role="treeitem"
                :aria-label="getItemLabel(processedItem)"
                :aria-expanded="isItemGroup(processedItem) ? isItemActive(processedItem) : undefined"
                :aria-level="level + 1"
                :aria-setsize="getAriaSetSize()"
                :aria-posinset="getAriaPosInset(index)"
                v-bind="getPTOptions('item', processedItem, index)"
                :data-p-focused="isItemFocused(processedItem)"
                :data-p-disabled="isItemDisabled(processedItem)"
            >
                <div :class="cx('itemContent')" @click="onItemClick($event, processedItem)" @mousemove="onItemMouseMove($event, processedItem)" v-bind="getPTOptions('itemContent', processedItem, index)">
                    <template v-if="!templates.item">
                        <a v-ripple :href="getItemProp(processedItem, 'url')" :class="cx('itemLink')" :target="getItemProp(processedItem, 'target')" tabindex="-1" v-bind="getPTOptions('itemLink', processedItem, index)">
                            <template v-if="isItemGroup(processedItem)">
                                <component v-if="templates.submenuicon" :is="templates.submenuicon" :class="cx('submenuIcon')" :active="isItemActive(processedItem)" v-bind="getPTOptions('submenuIcon', processedItem, index)" />
                                <component v-else :is="isItemActive(processedItem) ? 'ChevronDownIcon' : 'ChevronRightIcon'" :class="cx('submenuIcon')" v-bind="getPTOptions('submenuIcon', processedItem, index)" />
                            </template>
                            <component v-if="templates.itemicon" :is="templates.itemicon" :item="processedItem.item" :class="cx('itemIcon')" />
                            <span v-else-if="getItemProp(processedItem, 'icon')" :class="[cx('itemIcon'), getItemProp(processedItem, 'icon')]" v-bind="getPTOptions('itemIcon', processedItem, index)" />
                            <span :class="cx('itemLabel')" v-bind="getPTOptions('itemLabel', processedItem, index)">{{ getItemLabel(processedItem) }}</span>
                        </a>
                    </template>
                    <component
                        v-else
                        :is="templates.item"
                        :item="processedItem.item"
                        :root="false"
                        :active="isItemActive(processedItem)"
                        :hasSubmenu="isItemGroup(processedItem)"
                        :label="getItemLabel(processedItem)"
                        :props="getMenuItemProps(processedItem, index)"
                    ></component>
                </div>
                <transition name="p-collapsible" v-bind="ptm('transition')">
                    <div v-show="isItemActive(processedItem)" :class="cx('contentContainer')" v-bind="ptm('contentContainer')">
                        <div :class="cx('contentWrapper')" v-bind="ptm('contentWrapper')">
                            <PanelMenuSub
                                v-if="isItemVisible(processedItem) && isItemGroup(processedItem)"
                                :id="getItemId(processedItem) + '_list'"
                                role="group"
                                :panelId="panelId"
                                :focusedItemId="focusedItemId"
                                :items="processedItem.items"
                                :level="level + 1"
                                :templates="templates"
                                :activeItemPath="activeItemPath"
                                @item-toggle="onItemToggle"
                                @item-mousemove="$emit('item-mousemove', $event)"
                                :pt="pt"
                                :unstyled="unstyled"
                                v-bind="ptm('submenu')"
                            />
                        </div>
                    </div>
                </transition>
            </li>
            <li
                v-if="isItemVisible(processedItem) && getItemProp(processedItem, 'separator')"
                :style="getItemProp(processedItem, 'style')"
                :class="[cx('separator'), getItemProp(processedItem, 'class')]"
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
import ChevronDownIcon from '@openvue/icons/chevrondown';
import ChevronRightIcon from '@openvue/icons/chevronright';
import Ripple from 'openvue/ripple';
import { mergeProps } from 'vue';
import { panelMenuSubProps, panelMenuSubEmits } from './BasePanelMenuSub.js';

defineOptions({ name: 'PanelMenuSub', components: { ChevronRightIcon, ChevronDownIcon } });

const props = defineProps(panelMenuSubProps);
const emit = defineEmits(panelMenuSubEmits);
const { cx, ptm, finishSetup } = useComponent({ name: 'PanelMenuSub', props, hostName: 'PanelMenu' });
const vRipple = toPlatformDirective(Ripple);

function getItemId(processedItem) {
    return `${props.panelId}_${processedItem.key}`;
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

function getPTOptions(key, processedItem, index) {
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

function onItemClick(event, processedItem) {
    getItemProp(processedItem, 'command', { originalEvent: event, item: processedItem.item });
    emit('item-toggle', { processedItem, expanded: !isItemActive(processedItem) });
}

function onItemToggle(event) {
    emit('item-toggle', event);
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

finishSetup({ getItemId, getItemKey, getItemProp, getItemLabel, getPTOptions, isItemActive, isItemVisible, isItemDisabled, isItemFocused, isItemGroup, onItemClick, onItemToggle, onItemMouseMove, getAriaSetSize, getAriaPosInset, getMenuItemProps });
</script>
