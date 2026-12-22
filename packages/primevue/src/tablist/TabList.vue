<template>
    <div ref="list" :class="cx('root')" :data-p="dataP" v-bind="ptmi('root')">
        <button
            v-if="showNavigators && isPrevButtonEnabled"
            ref="prevButton"
            type="button"
            v-ripple
            :class="cx('prevButton')"
            :aria-label="prevButtonAriaLabel"
            :tabindex="$pcTabs.tabindex"
            @click="onPrevButtonClick"
            v-bind="ptm('prevButton')"
            data-pc-group-section="navigator"
        >
            <component :is="templates.previcon || 'ChevronLeftIcon'" aria-hidden="true" v-bind="ptm('prevIcon')" />
        </button>
        <div ref="content" :class="cx('content')" @scroll="onScroll" :data-p="dataP" v-bind="ptm('content')">
            <div ref="tabs" :class="cx('tabList')" role="tablist" :aria-orientation="$pcTabs.isVertical() ? 'vertical' : 'horizontal'" v-bind="ptm('tabList')">
                <slot></slot>
                <span ref="inkbar" :class="cx('activeBar')" role="presentation" aria-hidden="true" v-bind="ptm('activeBar')"></span>
            </div>
        </div>
        <button
            v-if="showNavigators && isNextButtonEnabled"
            ref="nextButton"
            type="button"
            v-ripple
            :class="cx('nextButton')"
            :aria-label="nextButtonAriaLabel"
            :tabindex="$pcTabs.tabindex"
            @click="onNextButtonClick"
            v-bind="ptm('nextButton')"
            data-pc-group-section="navigator"
        >
            <component :is="templates.nexticon || 'ChevronRightIcon'" aria-hidden="true" v-bind="ptm('nextIcon')" />
        </button>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { findSingle, getHeight, getOffset, getOuterHeight, getOuterWidth, getWidth, isRTL } from '@openuxkit/utils/dom';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import ChevronLeftIcon from '@openvue/icons/chevronleft';
import ChevronRightIcon from '@openvue/icons/chevronright';
import Ripple from 'openvue/ripple';
import TabListStyle from 'openvue/tablist/style';
import { computed, inject, onBeforeUnmount, onMounted, onUpdated, reactive, toRefs, watch } from 'vue';
import { tabListProps } from './BaseTabList.js';

defineOptions({ name: 'TabList', inheritAttrs: false, components: { ChevronLeftIcon, ChevronRightIcon } });

const props = defineProps(tabListProps);
const $state = reactive({});
const { cx, ptm, ptmi, getPrimeVue, register, finishSetup } = useComponent({ name: 'TabList', props, state: $state, style: TabListStyle, provides: ['$pcTabList'] });
Object.assign($state, {
    isPrevButtonEnabled: false,
    isNextButtonEnabled: true
});
const { isPrevButtonEnabled, isNextButtonEnabled } = toRefs($state);
const $refs = useTemplateRefs(['list', 'prevButton', 'content', 'tabs', 'inkbar', 'nextButton']);
const $pcTabs = inject('$pcTabs', undefined);
const $fields = {
    resizeObserver: undefined,
    inkBarObserver: undefined,
    inkBarTimeout: undefined
};
const vRipple = toPlatformDirective(Ripple);

const templates = computed(() => {
    return $pcTabs.$slots;
});
const activeValue = computed(() => {
    return $pcTabs.d_value;
});
const showNavigators = computed(() => {
    return $pcTabs.showNavigators;
});
const prevButtonAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.previous : undefined;
});
const nextButtonAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.next : undefined;
});
const dataP = computed(() => {
    return cn({
        scrollable: $pcTabs.scrollable
    });
});

function onScroll(event) {
    showNavigators.value && updateButtonState();

    event.preventDefault();
}

function onPrevButtonClick() {
    const content = $refs.content;
    const buttonWidths = getVisibleButtonWidths();
    const width = getWidth(content) - buttonWidths;
    const currentScrollLeft = Math.abs(content.scrollLeft);
    const scrollStep = width * 0.8;
    const targetScrollLeft = currentScrollLeft - scrollStep;
    const scrollLeft = Math.max(targetScrollLeft, 0);

    content.scrollLeft = isRTL(content) ? -1 * scrollLeft : scrollLeft;
}

function onNextButtonClick() {
    const content = $refs.content;
    const buttonWidths = getVisibleButtonWidths();
    const width = getWidth(content) - buttonWidths;
    const currentScrollLeft = Math.abs(content.scrollLeft);
    const scrollStep = width * 0.8;
    const targetScrollLeft = currentScrollLeft + scrollStep;
    const maxScrollLeft = content.scrollWidth - width;
    const scrollLeft = Math.min(targetScrollLeft, maxScrollLeft);

    content.scrollLeft = isRTL(content) ? -1 * scrollLeft : scrollLeft;
}

function bindResizeObserver() {
    $fields.resizeObserver = new ResizeObserver(() => updateButtonState());
    $fields.resizeObserver.observe($refs.list);
}

function unbindResizeObserver() {
    $fields.resizeObserver?.disconnect();
    $fields.resizeObserver = undefined;
}

function bindInkBarObserver() {
    unbindInkBarObserver();

    const { content } = $refs;
    const activeTab = findSingle(content, '[data-pc-name="tab"][data-p-active="true"]');

    if (activeTab) {
        $fields.inkBarObserver = new ResizeObserver(() => updateInkBar());
        $fields.inkBarObserver.observe(activeTab);
    }
}

function unbindInkBarObserver() {
    $fields.inkBarObserver?.disconnect();
    $fields.inkBarObserver = undefined;
}

function updateInkBar() {
    const { content, inkbar, tabs } = $refs;

    if (!inkbar) return;

    const activeTab = findSingle(content, '[data-pc-name="tab"][data-p-active="true"]');

    if ($pcTabs.isVertical()) {
        inkbar.style.height = getOuterHeight(activeTab) + 'px';
        inkbar.style.top = getOffset(activeTab).top - getOffset(tabs).top + 'px';
    } else {
        inkbar.style.width = getOuterWidth(activeTab) + 'px';
        inkbar.style.left = getOffset(activeTab).left - getOffset(tabs).left + 'px';
    }
}

function updateButtonState() {
    const { list, content } = $refs;

    if (!list || !content) return;

    const { scrollTop, scrollWidth, scrollHeight, offsetWidth, offsetHeight } = content;
    const scrollLeft = Math.abs(content.scrollLeft);
    const [width, height] = [getWidth(content), getHeight(content)];

    if ($pcTabs.isVertical()) {
        $state.isPrevButtonEnabled = scrollTop !== 0;
        $state.isNextButtonEnabled = list.offsetHeight >= offsetHeight && parseInt(scrollTop) !== scrollHeight - height;
    } else {
        $state.isPrevButtonEnabled = scrollLeft !== 0;
        $state.isNextButtonEnabled = list.offsetWidth >= offsetWidth && parseInt(scrollLeft) !== scrollWidth - width;
    }
}

function getVisibleButtonWidths() {
    const { prevButton, nextButton } = $refs;
    let width = 0;

    if (showNavigators.value) {
        width = (prevButton?.offsetWidth || 0) + (nextButton?.offsetWidth || 0);
    }

    return width;
}

register({
    $pcTabs,
    templates,
    activeValue,
    showNavigators,
    prevButtonAriaLabel,
    nextButtonAriaLabel,
    dataP,
    onScroll,
    onPrevButtonClick,
    onNextButtonClick,
    bindResizeObserver,
    unbindResizeObserver,
    bindInkBarObserver,
    unbindInkBarObserver,
    updateInkBar,
    updateButtonState,
    getVisibleButtonWidths,
    $fields
});

watch(
    () => showNavigators.value,
    (newValue) => {
        newValue ? bindResizeObserver() : unbindResizeObserver();
    }
);
watch(
    () => activeValue.value,
    () => {
        updateInkBar();
        bindInkBarObserver();
    },
    { flush: 'post' }
);

finishSetup();

onMounted(() => {
    $fields.inkBarTimeout = setTimeout(() => {
        updateInkBar();
        bindInkBarObserver();
    }, 150);

    if (showNavigators.value) {
        updateButtonState();
        bindResizeObserver();
    }
});
onUpdated(() => {
    showNavigators.value && updateButtonState();
});
onBeforeUnmount(() => {
    clearTimeout($fields.inkBarTimeout);
    unbindResizeObserver();
    unbindInkBarObserver();
});
</script>
