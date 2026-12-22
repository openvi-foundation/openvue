<template>
    <li
        v-if="visible()"
        :id="id"
        :class="[cx('item'), item.class]"
        role="menuitem"
        :style="item.style"
        :aria-label="label()"
        :aria-disabled="disabled()"
        :data-p-focused="isItemFocused()"
        :data-p-disabled="disabled() || false"
        :data-p="dataP"
        v-bind="getPTOptions('item')"
    >
        <div :class="cx('itemContent')" @click="onItemClick($event)" @mousemove="onItemMouseMove($event)" :data-p="dataP" v-bind="getPTOptions('itemContent')">
            <template v-if="!templates.item">
                <a v-ripple :href="item.url" :class="cx('itemLink')" :target="item.target" tabindex="-1" v-bind="getPTOptions('itemLink')">
                    <component v-if="templates.itemicon" :is="templates.itemicon" :item="item" :class="cx('itemIcon')" />
                    <span v-else-if="item.icon" :class="[cx('itemIcon'), item.icon]" :data-p="dataP" v-bind="getPTOptions('itemIcon')" />
                    <span :class="cx('itemLabel')" :data-p="dataP" v-bind="getPTOptions('itemLabel')">{{ label() }}</span>
                </a>
            </template>
            <component v-else-if="templates.item" :is="templates.item" :item="item" :label="label()" :props="getMenuItemProps(item)"></component>
        </div>
    </li>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { resolve } from '@openuxkit/utils/object';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import Ripple from 'openvue/ripple';
import { computed, mergeProps } from 'vue';
import { menuitemProps, menuitemEmits } from './BaseMenuitem.js';

defineOptions({ name: 'Menuitem', inheritAttrs: false });

const props = defineProps(menuitemProps);
const emit = defineEmits(menuitemEmits);
const { cx, ptm, finishSetup } = useComponent({ name: 'Menuitem', props, hostName: 'Menu' });
const vRipple = toPlatformDirective(Ripple);

const dataP = computed(() => {
    return cn({
        focus: isItemFocused(),
        disabled: disabled()
    });
});

function getItemProp(processedItem, name) {
    return processedItem && processedItem.item ? resolve(processedItem.item[name]) : undefined;
}

function getPTOptions(key) {
    return ptm(key, {
        context: {
            item: props.item,
            index: props.index,
            focused: isItemFocused(),
            disabled: disabled()
        }
    });
}

function isItemFocused() {
    return props.focusedOptionId === props.id;
}

function onItemClick(event) {
    const command = getItemProp(props.item, 'command');

    command && command({ originalEvent: event, item: props.item.item });
    emit('item-click', { originalEvent: event, item: props.item, id: props.id });
}

function onItemMouseMove(event) {
    emit('item-mousemove', { originalEvent: event, item: props.item, id: props.id });
}

function visible() {
    return typeof props.item.visible === 'function' ? props.item.visible() : props.item.visible !== false;
}

function disabled() {
    return typeof props.item.disabled === 'function' ? props.item.disabled() : props.item.disabled;
}

function label() {
    return typeof props.item.label === 'function' ? props.item.label() : props.item.label;
}

function getMenuItemProps(item) {
    return {
        action: mergeProps(
            {
                class: cx('itemLink'),
                tabindex: '-1'
            },
            getPTOptions('itemLink')
        ),
        icon: mergeProps(
            {
                class: [cx('itemIcon'), item.icon]
            },
            getPTOptions('itemIcon')
        ),
        label: mergeProps(
            {
                class: cx('itemLabel')
            },
            getPTOptions('itemLabel')
        )
    };
}

finishSetup({ dataP, getItemProp, getPTOptions, isItemFocused, onItemClick, onItemMouseMove, visible, disabled, label, getMenuItemProps });
</script>
