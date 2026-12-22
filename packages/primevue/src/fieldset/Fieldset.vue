<template>
    <fieldset :class="cx('root')" :data-p="dataP" v-bind="ptmi('root')">
        <legend :class="cx('legend')" :data-p="dataP" v-bind="ptm('legend')">
            <slot name="legend" :toggleCallback="toggle">
                <span v-if="!toggleable" :id="$id + '_header'" :class="cx('legendLabel')" v-bind="ptm('legendLabel')">{{ legend }}</span>
                <button
                    v-if="toggleable"
                    :id="$id + '_header'"
                    v-ripple
                    type="button"
                    :aria-controls="$id + '_content'"
                    :aria-expanded="!d_collapsed"
                    :aria-label="buttonAriaLabel"
                    :class="cx('toggleButton')"
                    @click="toggle"
                    @keydown="onKeyDown"
                    v-bind="{ ...toggleButtonProps, ...ptm('toggleButton') }"
                >
                    <!--TODO: togglericon deprecated since v4.0-->
                    <slot :name="$slots.toggleicon ? 'toggleicon' : 'togglericon'" :collapsed="d_collapsed" :class="cx('toggleIcon')">
                        <component :is="d_collapsed ? 'PlusIcon' : 'MinusIcon'" :class="cx('toggleIcon')" v-bind="ptm('toggleIcon')" />
                    </slot>
                    <span :class="cx('legendLabel')" v-bind="ptm('legendLabel')">{{ legend }}</span>
                </button>
            </slot>
        </legend>
        <transition name="p-collapsible" v-bind="ptm('transition')">
            <div v-show="!d_collapsed" :id="$id + '_content'" :class="cx('contentContainer')" role="region" :aria-labelledby="$id + '_header'" v-bind="ptm('contentContainer')">
                <div :class="cx('contentWrapper')" v-bind="ptm('contentWrapper')">
                    <div :class="cx('content')" v-bind="ptm('content')">
                        <slot></slot>
                    </div>
                </div>
            </div>
        </transition>
    </fieldset>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import MinusIcon from '@openvue/icons/minus';
import PlusIcon from '@openvue/icons/plus';
import FieldsetStyle from 'openvue/fieldset/style';
import Ripple from 'openvue/ripple';
import { computed, reactive, toRefs, watch } from 'vue';
import { fieldsetProps, fieldsetEmits } from './BaseFieldset.js';

defineOptions({ name: 'Fieldset', inheritAttrs: false, components: { PlusIcon, MinusIcon } });

const props = defineProps(fieldsetProps);
const $state = reactive({});
const emit = defineEmits(fieldsetEmits);
const { cx, ptm, ptmi, $id, register, finishSetup } = useComponent({ name: 'Fieldset', props, state: $state, style: FieldsetStyle, provides: ['$pcFieldset'] });
Object.assign($state, {
    d_collapsed: props.collapsed
});
const { d_collapsed } = toRefs($state);
const vRipple = toPlatformDirective(Ripple);

const buttonAriaLabel = computed(() => {
    return props.toggleButtonProps && props.toggleButtonProps.ariaLabel ? props.toggleButtonProps.ariaLabel : props.legend;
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
