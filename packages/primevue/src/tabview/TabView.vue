<template>
    <div :class="cx('root')" role="tablist" v-bind="ptmi('root')">
        <div :class="cx('navContainer')" v-bind="ptm('navContainer')">
            <button
                v-if="scrollable && !isPrevButtonDisabled"
                ref="prevBtn"
                v-ripple
                type="button"
                :class="cx('prevButton')"
                :tabindex="tabindex"
                :aria-label="prevButtonAriaLabel"
                @click="onPrevButtonClick"
                v-bind="{ ...prevButtonProps, ...ptm('prevButton') }"
                data-pc-group-section="navbutton"
            >
                <slot name="previcon">
                    <component :is="prevIcon ? 'span' : 'ChevronLeftIcon'" aria-hidden="true" :class="prevIcon" v-bind="ptm('prevIcon')" />
                </slot>
            </button>
            <div ref="content" :class="cx('navContent')" @scroll="onScroll" v-bind="ptm('navContent')">
                <ul ref="nav" :class="cx('nav')" v-bind="ptm('nav')">
                    <li
                        v-for="(tab, index) of tabs"
                        :key="getKey(tab, index)"
                        :style="getTabProp(tab, 'headerStyle')"
                        :class="cx('tab.header', { tab, index })"
                        role="presentation"
                        v-bind="{ ...getTabProp(tab, 'headerProps'), ...getTabPT(tab, 'root', index), ...getTabPT(tab, 'header', index) }"
                        data-pc-name="tabpanel"
                        :data-p-active="d_activeIndex === index"
                        :data-p-disabled="getTabProp(tab, 'disabled')"
                        :data-pc-index="index"
                    >
                        <a
                            :id="getTabHeaderActionId(index)"
                            v-ripple
                            :class="cx('tab.headerAction')"
                            :tabindex="getTabProp(tab, 'disabled') || !isTabActive(index) ? -1 : tabindex"
                            role="tab"
                            :aria-disabled="getTabProp(tab, 'disabled')"
                            :aria-selected="isTabActive(index)"
                            :aria-controls="getTabContentId(index)"
                            @click="onTabClick($event, tab, index)"
                            @keydown="onTabKeyDown($event, tab, index)"
                            v-bind="{ ...getTabProp(tab, 'headerActionProps'), ...getTabPT(tab, 'headerAction', index) }"
                        >
                            <span v-if="tab.props && tab.props.header" :class="cx('tab.headerTitle')" v-bind="getTabPT(tab, 'headerTitle', index)">{{ tab.props.header }}</span>
                            <component v-if="tab.children && tab.children.header" :is="tab.children.header"></component>
                        </a>
                    </li>
                    <li ref="inkbar" :class="cx('inkbar')" role="presentation" aria-hidden="true" v-bind="ptm('inkbar')"></li>
                </ul>
            </div>
            <button
                v-if="scrollable && !isNextButtonDisabled"
                ref="nextBtn"
                v-ripple
                type="button"
                :class="cx('nextButton')"
                :tabindex="tabindex"
                :aria-label="nextButtonAriaLabel"
                @click="onNextButtonClick"
                v-bind="{ ...nextButtonProps, ...ptm('nextButton') }"
                data-pc-group-section="navbutton"
            >
                <slot name="nexticon">
                    <component :is="nextIcon ? 'span' : 'ChevronRightIcon'" aria-hidden="true" :class="nextIcon" v-bind="ptm('nextIcon')" />
                </slot>
            </button>
        </div>
        <div :class="cx('panelContainer')" v-bind="ptm('panelContainer')">
            <template v-for="(tab, index) of tabs" :key="getKey(tab, index)">
                <div
                    v-if="lazy ? isTabActive(index) : true"
                    v-show="lazy ? true : isTabActive(index)"
                    :id="getTabContentId(index)"
                    :style="getTabProp(tab, 'contentStyle')"
                    :class="cx('tab.content', { tab })"
                    role="tabpanel"
                    :aria-labelledby="getTabHeaderActionId(index)"
                    v-bind="{ ...getTabProp(tab, 'contentProps'), ...getTabPT(tab, 'root', index), ...getTabPT(tab, 'content', index) }"
                    data-pc-name="tabpanel"
                    :data-pc-index="index"
                    :data-p-active="d_activeIndex === index"
                >
                    <component :is="tab"></component>
                </div>
            </template>
        </div>
    </div>
</template>

<script setup>
import { findSingle, focus, getAttribute, getOffset, getWidth } from '@openuxkit/utils/dom';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import ChevronLeftIcon from '@openvue/icons/chevronleft';
import ChevronRightIcon from '@openvue/icons/chevronright';
import Ripple from 'openvue/ripple';
import TabViewStyle from 'openvue/tabview/style';
import { computed, mergeProps, onMounted, onUpdated, provide, reactive, toRefs, watch } from 'vue';
import { tabViewProps, tabViewEmits } from './BaseTabView.js';

defineOptions({ name: 'TabView', inheritAttrs: false, components: { ChevronLeftIcon, ChevronRightIcon } });

const props = defineProps(tabViewProps);
const $state = reactive({});
const emit = defineEmits(tabViewEmits);
const { cx, ptm, ptmi, ptmo, $id, instance, $slots, getPrimeVue, register, finishSetup } = useComponent({ name: 'TabView', props, state: $state, style: TabViewStyle, provides: ['$pcTabView'] });
Object.assign($state, {
    d_activeIndex: props.activeIndex,
    isPrevButtonDisabled: true,
    isNextButtonDisabled: false
});
const { d_activeIndex, isPrevButtonDisabled, isNextButtonDisabled } = toRefs($state);
const $refs = useTemplateRefs(['prevBtn', 'content', 'nav', 'inkbar', 'nextBtn']);
const vRipple = toPlatformDirective(Ripple);

const tabs = computed(() => {
    return ($slots.default?.() ?? []).reduce((tabs, child) => {
        if (isTabPanel(child)) {
            tabs.push(child);
        } else if (child.children && child.children instanceof Array) {
            child.children.forEach((nestedChild) => {
                if (isTabPanel(nestedChild)) {
                    tabs.push(nestedChild);
                }
            });
        }

        return tabs;
    }, []);
});
const prevButtonAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.previous : undefined;
});
const nextButtonAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.next : undefined;
});

function isTabPanel(child) {
    return child.type.name === 'TabPanel';
}

function isTabActive(index) {
    return $state.d_activeIndex === index;
}

function getTabProp(tab, name) {
    return tab.props ? tab.props[name] : undefined;
}

function getKey(tab, index) {
    return getTabProp(tab, 'header') || index;
}

function getTabHeaderActionId(index) {
    return `${$id.value}_${index}_header_action`;
}

function getTabContentId(index) {
    return `${$id.value}_${index}_content`;
}

function getTabPT(tab, key, index) {
    const count = tabs.value.length;
    const tabMetaData = {
        props: tab.props,
        parent: {
            instance: instance,
            props: props,
            state: $state
        },
        context: {
            index,
            count,
            first: index === 0,
            last: index === count - 1,
            active: isTabActive(index)
        }
    };

    return mergeProps(ptm(`tabpanel.${key}`, { tabpanel: tabMetaData }), ptm(`tabpanel.${key}`, tabMetaData), ptmo(getTabProp(tab, 'pt'), key, tabMetaData));
}

function onScroll(event) {
    props.scrollable && updateButtonState();

    event.preventDefault();
}

function onPrevButtonClick() {
    const content = $refs.content;
    const width = getWidth(content);
    const pos = content.scrollLeft - width;

    content.scrollLeft = pos <= 0 ? 0 : pos;
}

function onNextButtonClick() {
    const content = $refs.content;
    const width = getWidth(content) - getVisibleButtonWidths();
    const pos = content.scrollLeft + width;
    const lastPos = content.scrollWidth - width;

    content.scrollLeft = pos >= lastPos ? lastPos : pos;
}

function onTabClick(event, tab, index) {
    changeActiveIndex(event, tab, index);
    emit('tab-click', { originalEvent: event, index });
}

function onTabKeyDown(event, tab, index) {
    switch (event.code) {
        case 'ArrowLeft':
            onTabArrowLeftKey(event);
            break;

        case 'ArrowRight':
            onTabArrowRightKey(event);
            break;

        case 'Home':
            onTabHomeKey(event);
            break;

        case 'End':
            onTabEndKey(event);
            break;

        case 'PageDown':
            onPageDownKey(event);
            break;

        case 'PageUp':
            onPageUpKey(event);
            break;

        case 'Enter':
        case 'NumpadEnter':
        case 'Space':
            onTabEnterKey(event, tab, index);
            break;

        default:
            break;
    }
}

function onTabArrowRightKey(event) {
    const nextHeaderAction = findNextHeaderAction(event.target.parentElement);

    nextHeaderAction ? changeFocusedTab(event, nextHeaderAction) : onTabHomeKey(event);
    event.preventDefault();
}

function onTabArrowLeftKey(event) {
    const prevHeaderAction = findPrevHeaderAction(event.target.parentElement);

    prevHeaderAction ? changeFocusedTab(event, prevHeaderAction) : onTabEndKey(event);
    event.preventDefault();
}

function onTabHomeKey(event) {
    const firstHeaderAction = findFirstHeaderAction();

    changeFocusedTab(event, firstHeaderAction);
    event.preventDefault();
}

function onTabEndKey(event) {
    const lastHeaderAction = findLastHeaderAction();

    changeFocusedTab(event, lastHeaderAction);
    event.preventDefault();
}

function onPageDownKey(event) {
    scrollInView({ index: $refs.nav.children.length - 2 });
    event.preventDefault();
}

function onPageUpKey(event) {
    scrollInView({ index: 0 });
    event.preventDefault();
}

function onTabEnterKey(event, tab, index) {
    changeActiveIndex(event, tab, index);

    event.preventDefault();
}

function findNextHeaderAction(tabElement, selfCheck = false) {
    const headerElement = selfCheck ? tabElement : tabElement.nextElementSibling;

    return headerElement ? (getAttribute(headerElement, 'data-p-disabled') || getAttribute(headerElement, 'data-pc-section') === 'inkbar' ? findNextHeaderAction(headerElement) : findSingle(headerElement, '[data-pc-section="headeraction"]')) : null;
}

function findPrevHeaderAction(tabElement, selfCheck = false) {
    const headerElement = selfCheck ? tabElement : tabElement.previousElementSibling;

    return headerElement ? (getAttribute(headerElement, 'data-p-disabled') || getAttribute(headerElement, 'data-pc-section') === 'inkbar' ? findPrevHeaderAction(headerElement) : findSingle(headerElement, '[data-pc-section="headeraction"]')) : null;
}

function findFirstHeaderAction() {
    return findNextHeaderAction($refs.nav.firstElementChild, true);
}

function findLastHeaderAction() {
    return findPrevHeaderAction($refs.nav.lastElementChild, true);
}

function changeActiveIndex(event, tab, index) {
    if (!getTabProp(tab, 'disabled') && $state.d_activeIndex !== index) {
        $state.d_activeIndex = index;

        emit('update:activeIndex', index);
        emit('tab-change', { originalEvent: event, index });

        scrollInView({ index });
    }
}

function changeFocusedTab(event, element) {
    if (element) {
        focus(element);
        scrollInView({ element });

        if (props.selectOnFocus) {
            const index = parseInt(element.parentElement.dataset.pcIndex, 10);
            const tab = tabs.value[index];

            changeActiveIndex(event, tab, index);
        }
    }
}

function scrollInView({ element, index = -1 }) {
    const currentElement = element || $refs.nav.children[index];

    if (currentElement) {
        currentElement.scrollIntoView && currentElement.scrollIntoView({ block: 'nearest' });
    }
}

function updateInkBar() {
    let tabHeader = $refs.nav.children[$state.d_activeIndex];

    $refs.inkbar.style.width = getWidth(tabHeader) + 'px';
    $refs.inkbar.style.left = getOffset(tabHeader).left - getOffset($refs.nav).left + 'px';
}

function updateButtonState() {
    const content = $refs.content;
    const { scrollLeft, scrollWidth } = content;
    const width = getWidth(content);

    $state.isPrevButtonDisabled = scrollLeft === 0;
    $state.isNextButtonDisabled = parseInt(scrollLeft) === scrollWidth - width;
}

function getVisibleButtonWidths() {
    const { prevBtn, nextBtn } = $refs;

    return [prevBtn, nextBtn].reduce((acc, el) => (el ? acc + getWidth(el) : acc), 0);
}

register({
    tabs,
    prevButtonAriaLabel,
    nextButtonAriaLabel,
    isTabPanel,
    isTabActive,
    getTabProp,
    getKey,
    getTabHeaderActionId,
    getTabContentId,
    getTabPT,
    onScroll,
    onPrevButtonClick,
    onNextButtonClick,
    onTabClick,
    onTabKeyDown,
    onTabArrowRightKey,
    onTabArrowLeftKey,
    onTabHomeKey,
    onTabEndKey,
    onPageDownKey,
    onPageUpKey,
    onTabEnterKey,
    findNextHeaderAction,
    findPrevHeaderAction,
    findFirstHeaderAction,
    findLastHeaderAction,
    changeActiveIndex,
    changeFocusedTab,
    scrollInView,
    updateInkBar,
    updateButtonState,
    getVisibleButtonWidths
});

provide('$pcTabs', undefined);
watch(
    () => props.activeIndex,
    (newValue) => {
        $state.d_activeIndex = newValue;

        scrollInView({ index: newValue });
    }
);

finishSetup();

onMounted(() => {
    console.warn('Deprecated since v4. Use Tabs component instead.');

    updateInkBar();
    props.scrollable && updateButtonState();
});
onUpdated(() => {
    updateInkBar();
    props.scrollable && updateButtonState();
});
</script>
