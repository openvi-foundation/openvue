<template>
    <div :id="$id" :class="cx('root')" v-bind="ptmi('root')">
        <template v-for="(item, index) of model" :key="getPanelKey(index)">
            <div v-if="isItemVisible(item)" :style="getItemProp(item, 'style')" :class="[cx('panel'), getItemProp(item, 'class')]" v-bind="ptm('panel')">
                <div
                    :id="getHeaderId(index)"
                    :class="[cx('header', { item }), getItemProp(item, 'headerClass')]"
                    :tabindex="isItemDisabled(item) ? -1 : tabindex"
                    role="button"
                    :aria-label="getItemLabel(item)"
                    :aria-expanded="isItemActive(item)"
                    :aria-controls="getContentId(index)"
                    :aria-disabled="isItemDisabled(item)"
                    @click="onHeaderClick($event, item)"
                    @keydown="onHeaderKeyDown($event, item)"
                    v-bind="getPTOptions('header', item, index)"
                    :data-p-active="isItemActive(item)"
                    :data-p-disabled="isItemDisabled(item)"
                >
                    <div :class="cx('headerContent')" v-bind="getPTOptions('headerContent', item, index)">
                        <template v-if="!$slots.item">
                            <a :href="getItemProp(item, 'url')" :class="cx('headerLink')" :tabindex="-1" v-bind="getPTOptions('headerLink', item, index)">
                                <slot v-if="getItemProp(item, 'items')" name="submenuicon" :active="isItemActive(item)">
                                    <component :is="isItemActive(item) ? 'ChevronDownIcon' : 'ChevronRightIcon'" :class="cx('submenuIcon')" v-bind="getPTOptions('submenuIcon', item, index)" />
                                </slot>
                                <component v-if="$slots.headericon" :is="$slots.headericon" :item="item" :class="[cx('headerIcon'), getItemProp(item, 'icon')]" />
                                <span v-else-if="getItemProp(item, 'icon')" :class="[cx('headerIcon'), getItemProp(item, 'icon')]" v-bind="getPTOptions('headerIcon', item, index)" />
                                <span :class="cx('headerLabel')" v-bind="getPTOptions('headerLabel', item, index)">{{ getItemLabel(item) }}</span>
                            </a>
                        </template>
                        <component v-else :is="$slots.item" :item="item" :root="true" :active="isItemActive(item)" :hasSubmenu="isItemGroup(item)" :label="getItemLabel(item)" :props="getMenuItemProps(item, index)"></component>
                    </div>
                </div>
                <transition name="p-collapsible" v-bind="ptm('transition')">
                    <div v-show="isItemActive(item)" :id="getContentId(index)" :class="cx('contentContainer')" role="region" :aria-labelledby="getHeaderId(index)" v-bind="ptm('contentContainer')">
                        <div :class="cx('contentWrapper')" v-bind="ptm('contentWrapper')">
                            <div v-if="getItemProp(item, 'items')" :class="cx('content')" v-bind="ptm('content')">
                                <PanelMenuList
                                    :panelId="getPanelId(index)"
                                    :items="getItemProp(item, 'items')"
                                    :templates="$slots"
                                    :expandedKeys="expandedKeys"
                                    @item-toggle="changeExpandedKeys"
                                    @header-focus="updateFocusedHeader"
                                    :pt="pt"
                                    :unstyled="unstyled"
                                />
                            </div>
                        </div>
                    </div>
                </transition>
            </div>
        </template>
    </div>
</template>

<script setup>
import { findSingle, focus, getAttribute } from '@openuxkit/utils/dom';
import { equals, isNotEmpty, resolve } from '@openuxkit/utils/object';
import { useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import ChevronDownIcon from '@openvue/icons/chevrondown';
import ChevronRightIcon from '@openvue/icons/chevronright';
import PanelMenuStyle from 'openvue/panelmenu/style';
import { mergeProps, reactive, toRefs } from 'vue';
import { panelMenuProps, panelMenuEmits } from './BasePanelMenu.js';
import PanelMenuList from './PanelMenuList.vue';

defineOptions({ name: 'PanelMenu', inheritAttrs: false, components: { PanelMenuList, ChevronRightIcon, ChevronDownIcon } });

const props = defineProps(panelMenuProps);
const $state = reactive({});
const emit = defineEmits(panelMenuEmits);
const { cx, ptm, ptmi, $id, finishSetup } = useComponent({ name: 'PanelMenu', props, state: $state, style: PanelMenuStyle, provides: ['$pcPanelMenu'] });
Object.assign($state, {
    activeItem: null,
    activeItems: []
});
const { activeItem, activeItems } = toRefs($state);
const $el = useRootElement();

function getItemProp(item, name) {
    return item ? resolve(item[name]) : undefined;
}

function getItemLabel(item) {
    return getItemProp(item, 'label');
}

function getPTOptions(key, item, index) {
    return ptm(key, {
        context: {
            index,
            active: isItemActive(item),
            focused: isItemFocused(item),
            disabled: isItemDisabled(item)
        }
    });
}

function isItemActive(item) {
    return props.expandedKeys ? props.expandedKeys[getItemProp(item, 'key')] : props.multiple ? $state.activeItems.some((subItem) => equals(item, subItem)) : equals(item, $state.activeItem);
}

function isItemVisible(item) {
    return getItemProp(item, 'visible') !== false;
}

function isItemDisabled(item) {
    return getItemProp(item, 'disabled');
}

function isItemFocused(item) {
    return equals(item, $state.activeItem);
}

function isItemGroup(item) {
    return isNotEmpty(item.items);
}

function getPanelId(index) {
    return `${$id.value}_${index}`;
}

function getPanelKey(index) {
    return getPanelId(index);
}

function getHeaderId(index) {
    return `${getPanelId(index)}_header`;
}

function getContentId(index) {
    return `${getPanelId(index)}_content`;
}

function onHeaderClick(event, item) {
    if (isItemDisabled(item)) {
        event.preventDefault();

        return;
    }

    if (item.command) {
        item.command({ originalEvent: event, item });
    }

    changeActiveItem(event, item);
    focus(event.currentTarget);
}

function onHeaderKeyDown(event, item) {
    switch (event.code) {
        case 'ArrowDown':
            onHeaderArrowDownKey(event);
            break;

        case 'ArrowUp':
            onHeaderArrowUpKey(event);
            break;

        case 'Home':
            onHeaderHomeKey(event);
            break;

        case 'End':
            onHeaderEndKey(event);
            break;

        case 'Enter':
        case 'NumpadEnter':
        case 'Space':
            onHeaderEnterKey(event, item);
            break;

        default:
            break;
    }
}

function onHeaderArrowDownKey(event) {
    const rootList = getAttribute(event.currentTarget, 'data-p-active') === true ? findSingle(event.currentTarget.nextElementSibling, '[data-pc-section="rootlist"]') : null;

    rootList ? focus(rootList) : updateFocusedHeader({ originalEvent: event, focusOnNext: true });
    event.preventDefault();
}

function onHeaderArrowUpKey(event) {
    const prevHeader = findPrevHeader(event.currentTarget.parentElement) || findLastHeader();
    const rootList = getAttribute(prevHeader, 'data-p-active') === true ? findSingle(prevHeader.nextElementSibling, '[data-pc-section="rootlist"]') : null;

    rootList ? focus(rootList) : updateFocusedHeader({ originalEvent: event, focusOnNext: false });
    event.preventDefault();
}

function onHeaderHomeKey(event) {
    changeFocusedHeader(event, findFirstHeader());
    event.preventDefault();
}

function onHeaderEndKey(event) {
    changeFocusedHeader(event, findLastHeader());
    event.preventDefault();
}

function onHeaderEnterKey(event, item) {
    const headerAction = findSingle(event.currentTarget, '[data-pc-section="headerlink"]');

    headerAction ? headerAction.click() : onHeaderClick(event, item);
    event.preventDefault();
}

function findNextHeader(panelElement, selfCheck = false) {
    const nextPanelElement = selfCheck ? panelElement : panelElement.nextElementSibling;
    const headerElement = findSingle(nextPanelElement, '[data-pc-section="header"]');

    return headerElement ? (getAttribute(headerElement, 'data-p-disabled') ? findNextHeader(headerElement.parentElement) : headerElement) : null;
}

function findPrevHeader(panelElement, selfCheck = false) {
    const prevPanelElement = selfCheck ? panelElement : panelElement.previousElementSibling;
    const headerElement = findSingle(prevPanelElement, '[data-pc-section="header"]');

    return headerElement ? (getAttribute(headerElement, 'data-p-disabled') ? findPrevHeader(headerElement.parentElement) : headerElement) : null;
}

function findFirstHeader() {
    return findNextHeader($el.value.firstElementChild, true);
}

function findLastHeader() {
    return findPrevHeader($el.value.lastElementChild, true);
}

function updateFocusedHeader(event) {
    const { originalEvent, focusOnNext, selfCheck } = event;
    const panelElement = originalEvent.currentTarget.closest('[data-pc-section="panel"]');
    const header = selfCheck ? findSingle(panelElement, '[data-pc-section="header"]') : focusOnNext ? findNextHeader(panelElement) : findPrevHeader(panelElement);

    header ? changeFocusedHeader(originalEvent, header) : focusOnNext ? onHeaderHomeKey(originalEvent) : onHeaderEndKey(originalEvent);
}

function changeActiveItem(event, item, selfActive = false) {
    if (!isItemDisabled(item)) {
        const active = isItemActive(item);
        const eventName = !active ? 'panel-open' : 'panel-close';

        $state.activeItem = selfActive ? item : $state.activeItem && equals(item, $state.activeItem) ? null : item;

        if (props.multiple) {
            // activeItem and activeItems should be separated because it should be only one focused root item
            if ($state.activeItems.some((subItem) => equals(item, subItem))) {
                $state.activeItems = $state.activeItems.filter((subItem) => !equals(item, subItem));
            } else {
                $state.activeItems.push(item);
            }
        }

        changeExpandedKeys({ item, expanded: !active });
        emit(eventName, { originalEvent: event, item });
    }
}

function changeExpandedKeys({ item, expanded = false }) {
    if (props.expandedKeys) {
        let _keys = { ...props.expandedKeys };

        if (expanded) _keys[item.key] = true;
        else delete _keys[item.key];

        emit('update:expandedKeys', _keys);
    }
}

function changeFocusedHeader(event, element) {
    element && focus(element);
}

function getMenuItemProps(item, index) {
    return {
        icon: mergeProps(
            {
                class: [cx('headerIcon'), getItemProp(item, 'icon')]
            },
            getPTOptions('headerIcon', item, index)
        ),
        label: mergeProps(
            {
                class: cx('headerLabel')
            },
            getPTOptions('headerLabel', item, index)
        )
    };
}

finishSetup({
    getItemProp,
    getItemLabel,
    getPTOptions,
    isItemActive,
    isItemVisible,
    isItemDisabled,
    isItemFocused,
    isItemGroup,
    getPanelId,
    getPanelKey,
    getHeaderId,
    getContentId,
    onHeaderClick,
    onHeaderKeyDown,
    onHeaderArrowDownKey,
    onHeaderArrowUpKey,
    onHeaderHomeKey,
    onHeaderEndKey,
    onHeaderEnterKey,
    findNextHeader,
    findPrevHeader,
    findFirstHeader,
    findLastHeader,
    updateFocusedHeader,
    changeActiveItem,
    changeExpandedKeys,
    changeFocusedHeader,
    getMenuItemProps
});
</script>
