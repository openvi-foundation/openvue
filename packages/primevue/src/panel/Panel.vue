<template>
    <div :class="cx('root')" :data-p="dataP" v-bind="ptmi('root')">
        <div :class="cx('header')" :data-p="dataP" v-bind="ptm('header')">
            <slot :id="$id + '_header'" name="header" :class="cx('title')" :collapsed="d_collapsed">
                <span v-if="header" :id="$id + '_header'" :class="cx('title')" v-bind="ptm('title')">{{ header }}</span>
            </slot>
            <div :class="cx('headerActions')" v-bind="ptm('headerActions')">
                <slot name="icons"></slot>
                <slot v-if="toggleable" name="togglebutton" :collapsed="d_collapsed" :toggleCallback="(event) => toggle(event)" :keydownCallback="(event) => onKeyDown(event)">
                    <Button
                        :id="$id + '_header'"
                        :class="cx('pcToggleButton')"
                        :aria-label="buttonAriaLabel"
                        :aria-controls="$id + '_content'"
                        :aria-expanded="!d_collapsed"
                        :unstyled="unstyled"
                        @click="toggle($event)"
                        @keydown="onKeyDown($event)"
                        v-bind="toggleButtonProps"
                        :pt="ptm('pcToggleButton')"
                    >
                        <template #icon="slotProps">
                            <!--TODO: togglericon deprecated since v4.0-->
                            <slot :name="$slots.toggleicon ? 'toggleicon' : 'togglericon'" :collapsed="d_collapsed">
                                <component :is="d_collapsed ? 'PlusIcon' : 'MinusIcon'" :class="slotProps.class" v-bind="ptm('pcToggleButton')['icon']" />
                            </slot>
                        </template>
                    </Button>
                </slot>
            </div>
        </div>
        <transition name="p-collapsible" v-bind="ptm('transition')">
            <div v-show="!d_collapsed" :id="$id + '_content'" :class="cx('contentContainer')" role="region" :aria-labelledby="$id + '_header'" v-bind="ptm('contentContainer')">
                <div :class="cx('contentWrapper')" v-bind="ptm('contentWrapper')">
                    <div :class="cx('content')" v-bind="ptm('content')">
                        <slot></slot>
                    </div>
                    <div v-if="$slots.footer" :class="cx('footer')" v-bind="ptm('footer')">
                        <slot name="footer"></slot>
                    </div>
                </div>
            </div>
        </transition>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import MinusIcon from '@openvue/icons/minus';
import PlusIcon from '@openvue/icons/plus';
import Button from 'openvue/button';
import PanelStyle from 'openvue/panel/style';
import Ripple from 'openvue/ripple';
import { computed, reactive, toRefs, watch } from 'vue';
import { panelProps, panelEmits } from './BasePanel.js';

defineOptions({ name: 'Panel', inheritAttrs: false, components: { PlusIcon, MinusIcon, Button } });

const props = defineProps(panelProps);
const $state = reactive({});
const emit = defineEmits(panelEmits);
const { cx, ptm, ptmi, $id, register, finishSetup } = useComponent({ name: 'Panel', props, state: $state, style: PanelStyle, provides: ['$pcPanel'] });
Object.assign($state, {
    d_collapsed: props.collapsed
});
const { d_collapsed } = toRefs($state);
const vRipple = toPlatformDirective(Ripple);

const buttonAriaLabel = computed(() => {
    return props.toggleButtonProps && props.toggleButtonProps.ariaLabel ? props.toggleButtonProps.ariaLabel : props.header;
});
const dataP = computed(() => {
    return cn({
        toggleable: props.toggleable
    });
});

function toggle(event) {
    $state.d_collapsed = !$state.d_collapsed;
    emit('update:collapsed', $state.d_collapsed);
    emit('toggle', {
        originalEvent: event,
        value: $state.d_collapsed
    });
}

function onKeyDown(event) {
    if (event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space') {
        toggle(event);
        event.preventDefault();
    }
}

register({ buttonAriaLabel, dataP, toggle, onKeyDown });

watch(
    () => props.collapsed,
    (newValue) => {
        $state.d_collapsed = newValue;
    }
);

finishSetup();

defineExpose({ toggle });
</script>
