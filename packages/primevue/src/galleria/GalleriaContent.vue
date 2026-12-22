<template>
    <div
        v-if="$attrs.value && $attrs.value.length > 0"
        :id="$id"
        role="region"
        :class="[cx('root'), $attrs.containerClass]"
        :style="$attrs.containerStyle"
        :aria-label="$attrs.ariaLabel"
        :aria-roledescription="$attrs.ariaRoledescription"
        v-bind="{ ...$attrs.containerProps, ...getPTOptions('root') }"
    >
        <button v-if="$attrs.fullScreen" v-ripple autofocus type="button" :class="cx('closeButton')" :aria-label="closeAriaLabel" @click="$emit('mask-hide')" v-bind="getPTOptions('closeButton')">
            <component :is="$attrs.templates['closeicon'] || 'TimesIcon'" :class="cx('closeIcon')" v-bind="getPTOptions('closeIcon')" />
        </button>
        <div v-if="$attrs.templates && $attrs.templates['header']" :class="cx('header')" v-bind="getPTOptions('header')">
            <component :is="$attrs.templates['header']" />
        </div>
        <div :class="cx('content')" :aria-live="$attrs.autoPlay ? 'polite' : 'off'" v-bind="getPTOptions('content')">
            <GalleriaItem
                :id="$id"
                v-model:activeIndex="activeIndex"
                v-model:slideShowActive="slideShowActive"
                :value="$attrs.value"
                :circular="$attrs.circular"
                :templates="$attrs.templates"
                :showIndicators="$attrs.showIndicators"
                :changeItemOnIndicatorHover="$attrs.changeItemOnIndicatorHover"
                :showItemNavigators="$attrs.showItemNavigators"
                :autoPlay="$attrs.autoPlay"
                @start-slideshow="startSlideShow"
                @stop-slideshow="stopSlideShow"
                :pt="pt"
                :unstyled="unstyled"
            />

            <GalleriaThumbnails
                v-if="$attrs.showThumbnails"
                v-model:activeIndex="activeIndex"
                v-model:slideShowActive="slideShowActive"
                :containerId="$id"
                :value="$attrs.value"
                :templates="$attrs.templates"
                :numVisible="numVisible"
                :responsiveOptions="$attrs.responsiveOptions"
                :circular="$attrs.circular"
                :isVertical="isVertical()"
                :contentHeight="$attrs.verticalThumbnailViewPortHeight"
                :showThumbnailNavigators="$attrs.showThumbnailNavigators"
                :prevButtonProps="$attrs.prevButtonProps"
                :nextButtonProps="$attrs.nextButtonProps"
                @stop-slideshow="stopSlideShow"
                :pt="pt"
                :unstyled="unstyled"
            />
        </div>
        <div v-if="$attrs.templates && $attrs.templates['footer']" :class="cx('footer')" v-bind="getPTOptions('footer')">
            <component :is="$attrs.templates['footer']" />
        </div>
    </div>
</template>

<script setup>
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import TimesIcon from '@openvue/icons/times';
import Ripple from 'openvue/ripple';
import { computed, onBeforeUnmount, onUpdated, reactive, toRefs, watch } from 'vue';
import { galleriaContentProps, galleriaContentEmits } from './BaseGalleriaContent.js';
import GalleriaItem from './GalleriaItem.vue';
import GalleriaThumbnails from './GalleriaThumbnails.vue';

defineOptions({ name: 'GalleriaContent', inheritAttrs: false, components: { GalleriaItem, GalleriaThumbnails, TimesIcon } });

const props = defineProps(galleriaContentProps);
const $state = reactive({});
const emit = defineEmits(galleriaContentEmits);
const { cx, ptm, $id, $attrs, getPrimeVue, register, finishSetup } = useComponent({ name: 'GalleriaContent', props, state: $state, hostName: 'Galleria' });
Object.assign($state, {
    activeIndex: $attrs.activeIndex,
    numVisible: $attrs.numVisible,
    slideShowActive: false
});
const { activeIndex, numVisible, slideShowActive } = toRefs($state);
const $fields = {
    interval: undefined
};
const vRipple = toPlatformDirective(Ripple);

const closeAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.close : undefined;
});

function getPTOptions(key) {
    return ptm(key, {
        props: {
            ...$attrs,
            pt: props.pt,
            unstyled: props.unstyled
        }
    });
}

function isAutoPlayActive() {
    return $state.slideShowActive;
}

function startSlideShow() {
    $fields.interval = setInterval(() => {
        let activeIndex = $attrs.circular && $attrs.value.length - 1 === $state.activeIndex ? 0 : $state.activeIndex + 1;

        $state.activeIndex = activeIndex;
    }, $attrs.transitionInterval);

    $state.slideShowActive = true;
}

function stopSlideShow() {
    if ($fields.interval) {
        clearInterval($fields.interval);
    }

    $state.slideShowActive = false;
}

function getPositionClass(preClassName, position) {
    const positions = ['top', 'left', 'bottom', 'right'];
    const pos = positions.find((item) => item === position);

    return pos ? `${preClassName}-${pos}` : '';
}

function isVertical() {
    return $attrs.thumbnailsPosition === 'left' || $attrs.thumbnailsPosition === 'right';
}

register({ closeAriaLabel, getPTOptions, isAutoPlayActive, startSlideShow, stopSlideShow, getPositionClass, isVertical, $fields });

watch(
    () => $attrs?.value,
    (newVal) => {
        if (newVal && newVal.length < $state.numVisible) {
            $state.numVisible = newVal.length;
        }
    }
);
watch(
    () => $attrs?.activeIndex,
    (newVal) => {
        $state.activeIndex = newVal;
    }
);
watch(
    () => $attrs?.numVisible,
    (newVal) => {
        $state.numVisible = newVal;
    }
);
watch(
    () => $attrs?.autoPlay,
    (newVal) => {
        newVal ? startSlideShow() : stopSlideShow();
    }
);

finishSetup();

onUpdated(() => {
    emit('activeitem-change', $state.activeIndex);
});
onBeforeUnmount(() => {
    if ($state.slideShowActive) {
        stopSlideShow();
    }
});
</script>
