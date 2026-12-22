<template>
    <transition name="p-message" appear v-bind="ptmi('transition')">
        <div v-if="visible" :class="cx('root')" role="alert" aria-live="assertive" aria-atomic="true" :data-p="dataP" v-bind="ptm('root')">
            <div :class="cx('contentWrapper')" v-bind="ptm('contentWrapper')">
                <slot v-if="$slots.container" name="container" :closeCallback="close"></slot>
                <div v-else :class="cx('content')" :data-p="dataP" v-bind="ptm('content')">
                    <slot name="icon" :class="cx('icon')">
                        <component :is="icon ? 'span' : null" :class="[cx('icon'), icon]" :data-p="dataP" v-bind="ptm('icon')"></component>
                    </slot>
                    <div v-if="$slots.default" :class="cx('text')" :data-p="dataP" v-bind="ptm('text')">
                        <slot></slot>
                    </div>
                    <button v-if="closable" v-ripple :class="cx('closeButton')" :aria-label="closeAriaLabel" type="button" @click="close($event)" :data-p="dataP" v-bind="{ ...closeButtonProps, ...ptm('closeButton') }">
                        <slot name="closeicon">
                            <i v-if="closeIcon" :class="[cx('closeIcon'), closeIcon]" :data-p="dataP" v-bind="ptm('closeIcon')" />
                            <TimesIcon v-else :class="[cx('closeIcon'), closeIcon]" :data-p="dataP" v-bind="ptm('closeIcon')" />
                        </slot>
                    </button>
                </div>
            </div>
        </div>
    </transition>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import TimesIcon from '@openvue/icons/times';
import MessageStyle from 'openvue/message/style';
import Ripple from 'openvue/ripple';
import { computed, onMounted, reactive, toRefs } from 'vue';
import { messageProps, messageEmits } from './BaseMessage.js';

defineOptions({ name: 'Message', inheritAttrs: false, components: { TimesIcon } });

const props = defineProps(messageProps);
const $state = reactive({});
const emit = defineEmits(messageEmits);
const { cx, ptm, ptmi, getPrimeVue, finishSetup } = useComponent({ name: 'Message', props, state: $state, style: MessageStyle, provides: ['$pcMessage'] });
Object.assign($state, {
    visible: true
});
const { visible } = toRefs($state);
const $fields = {
    timeout: undefined
};
const vRipple = toPlatformDirective(Ripple);

const closeAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.close : undefined;
});
const dataP = computed(() => {
    return cn({
        outlined: props.variant === 'outlined',
        simple: props.variant === 'simple',
        [props.severity]: props.severity,
        [props.size]: props.size
    });
});

function close(event) {
    $state.visible = false;
    emit('close', event);
}

finishSetup({ closeAriaLabel, dataP, close, $fields });

onMounted(() => {
    if (props.life) {
        setTimeout(() => {
            $state.visible = false;
            emit('life-end');
        }, props.life);
    }
});
</script>
