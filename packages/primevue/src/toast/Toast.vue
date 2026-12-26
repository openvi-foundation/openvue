<template>
    <Portal>
        <div ref="container" :class="cx('root')" :style="sx('root', true, { position })" :data-p="dataP" @mouseenter="onStackHover" @mousemove="onStackHover" @mouseleave="onStackLeave" @focusin="onStackFocusIn" @focusout="onStackFocusOut" v-bind="ptmi('root')">
            <transition-group name="p-toast-message" tag="div" :style="sx('list', isStacked, { last: lastVisibleItem })" @enter="onEnter" @leave="onLeave" @after-leave="onAfterLeave" v-bind="{ ...ptm('transition') }">
                <ToastMessage
                    v-for="(msg, index) of orderedMessages"
                    :key="msg.id"
                    :message="msg"
                    :templates="$slots"
                    :stack="isStacked ? stackItems[index] : null"
                    :closeIcon="closeIcon"
                    :infoIcon="infoIcon"
                    :warnIcon="warnIcon"
                    :errorIcon="errorIcon"
                    :successIcon="successIcon"
                    :closeButtonProps="closeButtonProps"
                    :onMouseEnter="onMouseEnter"
                    :onMouseLeave="onMouseLeave"
                    :onClick="onClick"
                    :unstyled="unstyled"
                    @close="remove($event)"
                    @measure="onMeasure"
                    :pt="pt"
                />
            </transition-group>
        </div>
    </Portal>
</template>

<script>
import { cn } from '@openuxkit/utils';
import { setAttribute } from '@openuxkit/utils/dom';
import { isEmpty } from '@openuxkit/utils/object';
import { ZIndex } from '@openuxkit/utils/zindex';
import Portal from 'openvue/portal';
import ToastEventBus from 'openvue/toasteventbus';
import BaseToast from './BaseToast.vue';
import ToastMessage from './ToastMessage.vue';

var messageIdx = 0;

export default {
    name: 'Toast',
    extends: BaseToast,
    inheritAttrs: false,
    emits: ['close', 'life-end'],
    data() {
        return {
            messages: [],
            hovered: false,
            focused: false,
            heights: {}
        };
    },
    styleElement: null,
    outsidePointerListener: null,
    watch: {
        expanded(value) {
            value ? this.bindOutsidePointerListener() : this.unbindOutsidePointerListener();
        },
        'messages.length'(length) {
            if (length === 0) {
                // The browser may not fire mouseleave or focusout for removed elements.
                this.hovered = false;
                this.focused = false;
            }

            this.heights = Object.fromEntries(this.messages.filter(({ id }) => id in this.heights).map(({ id }) => [id, this.heights[id]]));
        }
    },
    mounted() {
        ToastEventBus.on('add', this.onAdd);
        ToastEventBus.on('remove', this.onRemove);
        ToastEventBus.on('remove-group', this.onRemoveGroup);
        ToastEventBus.on('remove-all-groups', this.onRemoveAllGroups);

        if (this.breakpoints) {
            this.createStyle();
        }
    },
    beforeUnmount() {
        this.destroyStyle();
        this.unbindOutsidePointerListener();

        if (this.$refs.container && this.autoZIndex) {
            ZIndex.clear(this.$refs.container);
        }

        ToastEventBus.off('add', this.onAdd);
        ToastEventBus.off('remove', this.onRemove);
        ToastEventBus.off('remove-group', this.onRemoveGroup);
        ToastEventBus.off('remove-all-groups', this.onRemoveAllGroups);
    },
    methods: {
        add(message) {
            if (message.id == null) {
                message.id = messageIdx++;
            }

            this.messages = [...this.messages, message];
        },
        remove(params) {
            const index = this.messages.findIndex((m) => m.id === params.message.id);

            if (index !== -1) {
                this.messages.splice(index, 1);
                this.$emit(params.type, { message: params.message });
            }
        },
        onAdd(message) {
            if (this.group == message.group) {
                this.add(message);
            }
        },
        onRemove(message) {
            this.remove({ message, type: 'close' });
        },
        onRemoveGroup(group) {
            if (this.group === group) {
                this.messages = [];
            }
        },
        onRemoveAllGroups() {
            this.messages.forEach((message) => this.$emit('close', { message }));
            this.messages = [];
        },
        onEnter() {
            if (this.autoZIndex) {
                ZIndex.set('modal', this.$refs.container, this.baseZIndex || this.$primevue.config.zIndex.modal);
            }
        },
        onLeave(el) {
            // A message closed behind the front one leaves underneath the messages that move into its place.
            if (this.isStacked && Number(el.style.zIndex) <= this.messages.length) {
                el.style.zIndex = 0;
            }

            if (this.$refs.container && this.autoZIndex && isEmpty(this.messages)) {
                setTimeout(() => {
                    ZIndex.clear(this.$refs.container);
                }, 200);
            }
        },
        onAfterLeave() {
            // Removing the focused close button does not reliably fire focusout.
            if (this.focused && !this.$refs.container?.contains(document.activeElement)) {
                this.focused = false;
            }
        },
        onMeasure({ message, height }) {
            if (this.heights[message.id] !== height) {
                this.heights = { ...this.heights, [message.id]: height };
            }
        },
        onStackHover() {
            if (this.isStacked && this.messages.length) {
                this.hovered = true;
            }
        },
        onStackLeave() {
            this.hovered = false;
        },
        onStackFocusIn(event) {
            // Only keyboard focus expands the stack, otherwise it would stay open after a mouse click inside it.
            if (this.isStacked && event.target.matches(':focus-visible')) {
                this.focused = true;
            }
        },
        onStackFocusOut(event) {
            if (!this.$refs.container?.contains(event.relatedTarget)) {
                this.focused = false;
            }
        },
        bindOutsidePointerListener() {
            // Touch devices do not fire mouseleave until something else is tapped.
            if (!this.outsidePointerListener) {
                this.outsidePointerListener = (event) => {
                    if (!this.$refs.container?.contains(event.target)) {
                        this.hovered = false;
                    }
                };

                document.addEventListener('pointerdown', this.outsidePointerListener);
            }
        },
        unbindOutsidePointerListener() {
            if (this.outsidePointerListener) {
                document.removeEventListener('pointerdown', this.outsidePointerListener);
                this.outsidePointerListener = null;
            }
        },
        createStyle() {
            if (!this.styleElement && !this.isUnstyled) {
                this.styleElement = document.createElement('style');
                this.styleElement.type = 'text/css';
                setAttribute(this.styleElement, 'nonce', this.$primevue?.config?.csp?.nonce);
                document.head.appendChild(this.styleElement);

                let innerHTML = '';

                for (let breakpoint in this.breakpoints) {
                    let breakpointStyle = '';

                    for (let styleProp in this.breakpoints[breakpoint]) {
                        breakpointStyle += styleProp + ':' + this.breakpoints[breakpoint][styleProp] + '!important;';
                    }

                    innerHTML += `
                        @media screen and (max-width: ${breakpoint}) {
                            .p-toast[${this.$attrSelector}] {
                                ${breakpointStyle}
                            }
                        }
                    `;
                }

                this.styleElement.innerHTML = innerHTML;
            }
        },
        destroyStyle() {
            if (this.styleElement) {
                document.head.removeChild(this.styleElement);
                this.styleElement = null;
            }
        }
    },
    computed: {
        isStacked() {
            return this.stacked && this.position !== 'center';
        },
        expanded() {
            return this.isStacked && (this.hovered || this.focused);
        },
        visibleLimit() {
            return Math.max(1, this.visibleMessages);
        },
        orderedMessages() {
            // Newest first, so that the front message is also the first one in the tab order.
            return this.isStacked ? [...this.messages].reverse() : this.messages;
        },
        frontHeight() {
            // A new message is not measured until it is mounted, use the previous front message until then.
            return this.orderedMessages.map(({ id }) => this.heights[id]).find((height) => height !== undefined);
        },
        stackItems() {
            // The template reads this on every render, even when the messages are not stacked.
            if (!this.isStacked) {
                return [];
            }

            let offset = 0;

            return this.orderedMessages.map(({ id }, index) => {
                const hidden = index >= this.visibleLimit;
                const item = {
                    index,
                    // Messages over the limit wait right behind the last visible one.
                    level: Math.min(index, this.expanded ? this.visibleLimit - 1 : this.visibleLimit),
                    count: this.messages.length,
                    side: this.position?.startsWith('bottom') ? 'bottom' : 'top',
                    expanded: this.expanded,
                    hidden,
                    offset,
                    height: this.expanded || index === 0 ? this.heights[id] : this.frontHeight
                };

                if (index < this.visibleLimit - 1) {
                    offset += this.heights[id] ?? 0;
                }

                return item;
            });
        },
        lastVisibleItem() {
            return this.stackItems[Math.min(this.messages.length, this.visibleLimit) - 1];
        },
        dataP() {
            return cn({
                [this.position]: this.position,
                stacked: this.isStacked,
                expanded: this.expanded
            });
        }
    },
    components: {
        ToastMessage: ToastMessage,
        Portal: Portal
    }
};
</script>
