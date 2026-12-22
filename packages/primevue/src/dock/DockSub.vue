<template>
    <div :class="cx('listContainer')" v-bind="ptm('listContainer')">
        <ul
            ref="list"
            :id="idx"
            :class="cx('list')"
            role="menu"
            :aria-orientation="position === 'bottom' || position === 'top' ? 'horizontal' : 'vertical'"
            :aria-activedescendant="focused ? focusedOptionId : undefined"
            :tabindex="tabindex"
            :aria-label="ariaLabel"
            :aria-labelledby="ariaLabelledby"
            @focus="onListFocus"
            @blur="onListBlur"
            @keydown="onListKeyDown"
            @mouseleave="onListMouseLeave"
            v-bind="ptm('list')"
        >
            <template v-for="(processedItem, index) of model" :key="index">
                <li
                    :id="getItemId(index)"
                    :class="cx('item', { processedItem, id: getItemId(index) })"
                    role="menuitem"
                    :aria-label="processedItem.label"
                    :aria-disabled="disabled(processedItem)"
                    @click="onItemClick($event, processedItem)"
                    @mouseenter="onItemMouseEnter(index)"
                    v-bind="getPTOptions('item', processedItem, index)"
                    :data-p-focused="isItemActive(getItemId(index))"
                    :data-p-disabled="disabled(processedItem) || false"
                >
                    <div :class="cx('itemContent')" v-bind="getPTOptions('itemContent', processedItem, index)">
                        <template v-if="!templates['item']">
                            <a
                                v-tooltip:[tooltipOptions]="{ value: processedItem.label, disabled: !tooltipOptions }"
                                :href="processedItem.url"
                                :class="cx('itemLink')"
                                :target="processedItem.target"
                                tabindex="-1"
                                v-bind="getPTOptions('itemLink', processedItem, index)"
                            >
                                <!-- TODO: icon deprecated since v4.0-->
                                <template v-if="!templates['icon'] && !templates['itemicon']">
                                    <span v-ripple :class="[cx('itemIcon'), processedItem.icon]" v-bind="getPTOptions('itemIcon', processedItem, index)"></span>
                                </template>
                                <component v-else :is="templates['icon'] || templates['itemicon']" :item="processedItem" :class="cx('itemIcon')"></component>
                            </a>
                        </template>
                        <component v-else :is="templates['item']" :item="processedItem" :index="index" :label="processedItem.label" :props="getMenuItemProps(processedItem, index)"></component>
                    </div>
                </li>
            </template>
        </ul>
    </div>
</template>

<script setup>
import { find, findSingle } from '@openuxkit/utils/dom';
import { resolve } from '@openuxkit/utils/object';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import Ripple from 'openvue/ripple';
import Tooltip from 'openvue/tooltip';
import { computed, mergeProps, reactive, toRefs } from 'vue';
import { dockSubProps, dockSubEmits } from './BaseDockSub.js';

defineOptions({ name: 'DockSub' });

const props = defineProps(dockSubProps);
const $state = reactive({});
const emit = defineEmits(dockSubEmits);
const { cx, ptm, $id, finishSetup } = useComponent({ name: 'DockSub', props, state: $state, hostName: 'Dock' });
Object.assign($state, {
    currentIndex: -3,
    focused: false,
    focusedOptionIndex: -1
});
const { currentIndex, focused, focusedOptionIndex } = toRefs($state);
const $refs = useTemplateRefs(['list']);
const vRipple = toPlatformDirective(Ripple);
const vTooltip = toPlatformDirective(Tooltip);

const focusedOptionId = computed(() => {
    return $state.focusedOptionIndex !== -1 ? $state.focusedOptionIndex : null;
});
const idx = computed(() => {
    return props.menuId || $id.value;
});

function getItemId(index) {
    return `${idx.value}_${index}`;
}

function getItemProp(processedItem, name) {
    return processedItem && processedItem.item ? resolve(processedItem.item[name]) : undefined;
}

function getPTOptions(key, item, index) {
    return ptm(key, {
        context: {
            index,
            item,
            active: isItemActive(getItemId(index))
        }
    });
}

function isSameMenuItem(event) {
    return event.currentTarget && (event.currentTarget.isSameNode(event.target) || event.currentTarget.isSameNode(event.target.closest('[data-pc-section="item"]')));
}

function isItemActive(id) {
    return id === $state.focusedOptionIndex;
}

function onListMouseLeave() {
    $state.currentIndex = -3;
}

function onItemMouseEnter(index) {
    $state.currentIndex = index;
}

function onItemClick(event, processedItem) {
    if (isSameMenuItem(event)) {
        const command = getItemProp(processedItem, 'command');

        command && command({ originalEvent: event, item: processedItem.item });
    }
}

function onListFocus(event) {
    $state.focused = true;
    changeFocusedOptionIndex(0);
    emit('focus', event);
}

function onListBlur(event) {
    $state.focused = false;
    $state.focusedOptionIndex = -1;
    emit('blur', event);
}

function onListKeyDown(event) {
    switch (event.code) {
        case 'ArrowDown': {
            if (props.position === 'left' || props.position === 'right') onArrowDownKey();
            event.preventDefault();
            break;
        }

        case 'ArrowUp': {
            if (props.position === 'left' || props.position === 'right') onArrowUpKey();
            event.preventDefault();
            break;
        }

        case 'ArrowRight': {
            if (props.position === 'top' || props.position === 'bottom') onArrowDownKey();
            event.preventDefault();
            break;
        }

        case 'ArrowLeft': {
            if (props.position === 'top' || props.position === 'bottom') onArrowUpKey();
            event.preventDefault();
            break;
        }

        case 'Home': {
            onHomeKey();
            event.preventDefault();
            break;
        }

        case 'End': {
            onEndKey();
            event.preventDefault();
            break;
        }

        case 'Enter':
        case 'NumpadEnter':

        case 'Space': {
            onSpaceKey(event);
            event.preventDefault();
            break;
        }

        default:
            break;
    }
}

function onArrowDownKey() {
    const optionIndex = findNextOptionIndex($state.focusedOptionIndex);

    changeFocusedOptionIndex(optionIndex);
}

function onArrowUpKey() {
    const optionIndex = findPrevOptionIndex($state.focusedOptionIndex);

    changeFocusedOptionIndex(optionIndex);
}

function onHomeKey() {
    changeFocusedOptionIndex(0);
}

function onEndKey() {
    changeFocusedOptionIndex(find($refs.list, 'li[data-pc-section="item"][data-p-disabled="false"]').length - 1);
}

function onSpaceKey() {
    const element = findSingle($refs.list, `li[id="${`${$state.focusedOptionIndex}`}"]`);
    const anchorElement = element && findSingle(element, '[data-pc-section="itemlink"]');

    anchorElement ? anchorElement.click() : element && element.click();
}

function findNextOptionIndex(index) {
    const menuitems = find($refs.list, 'li[data-pc-section="item"][data-p-disabled="false"]');
    const matchedOptionIndex = [...menuitems].findIndex((link) => link.id === index);

    return matchedOptionIndex > -1 ? matchedOptionIndex + 1 : 0;
}

function findPrevOptionIndex(index) {
    const menuitems = find($refs.list, 'li[data-pc-section="item"][data-p-disabled="false"]');
    const matchedOptionIndex = [...menuitems].findIndex((link) => link.id === index);

    return matchedOptionIndex > -1 ? matchedOptionIndex - 1 : 0;
}

function changeFocusedOptionIndex(index) {
    const menuitems = find($refs.list, 'li[data-pc-section="item"][data-p-disabled="false"]');

    let order = index >= menuitems.length ? menuitems.length - 1 : index < 0 ? 0 : index;

    $state.focusedOptionIndex = menuitems[order].getAttribute('id');
}

function disabled(item) {
    return typeof item.disabled === 'function' ? item.disabled() : item.disabled;
}

function getMenuItemProps(item, index) {
    return {
        action: mergeProps(
            {
                tabindex: -1,
                class: cx('itemLink')
            },
            getPTOptions('itemLink', item, index)
        ),
        icon: mergeProps(
            {
                class: [cx('itemIcon'), item.icon]
            },
            getPTOptions('itemIcon', item, index)
        )
    };
}

finishSetup({
    focusedOptionId,
    idx,
    getItemId,
    getItemProp,
    getPTOptions,
    isSameMenuItem,
    isItemActive,
    onListMouseLeave,
    onItemMouseEnter,
    onItemClick,
    onListFocus,
    onListBlur,
    onListKeyDown,
    onArrowDownKey,
    onArrowUpKey,
    onHomeKey,
    onEndKey,
    onSpaceKey,
    findNextOptionIndex,
    findPrevOptionIndex,
    changeFocusedOptionIndex,
    disabled,
    getMenuItemProps
});
</script>
