<template>
    <div :class="containerClass" :style="style" v-bind="ptmi('root')" :data-p-severity="severity">
        <PVSButton
            type="button"
            :class="cx('pcButton')"
            :label="label"
            :disabled="disabled"
            :severity="severity"
            :text="text"
            :icon="icon"
            :outlined="outlined"
            :size="size"
            :fluid="fluid"
            :aria-label="label"
            @click="onDefaultButtonClick"
            v-bind="buttonProps"
            :pt="ptm('pcButton')"
            :unstyled="unstyled"
        >
            <template v-if="$slots.icon" #icon="slotProps">
                <slot name="icon" :class="slotProps.class">
                    <span :class="[icon, slotProps.class]" v-bind="ptm('pcButton')['icon']" data-pc-section="buttonicon" />
                </slot>
            </template>
            <template #default>
                <slot></slot>
            </template>
        </PVSButton>
        <PVSButton
            ref="button"
            type="button"
            :class="cx('pcDropdown')"
            :disabled="disabled"
            aria-haspopup="true"
            :aria-expanded="isExpanded"
            :aria-controls="isExpanded ? $id + '_overlay' : undefined"
            @click="onDropdownButtonClick"
            @keydown="onDropdownKeydown"
            :severity="severity"
            :text="text"
            :outlined="outlined"
            :size="size"
            :unstyled="unstyled"
            v-bind="menuButtonProps"
            :pt="ptm('pcDropdown')"
        >
            <template #icon="slotProps">
                <!--TODO: menubuttonicon and menuButtonIcon deprecated since v4.0-->
                <slot :name="$slots.dropdownicon ? 'dropdownicon' : 'menubuttonicon'" :class="slotProps.class">
                    <component :is="menuButtonIcon || dropdownIcon ? 'span' : 'ChevronDownIcon'" :class="[dropdownIcon || menuButtonIcon, slotProps.class]" v-bind="ptm('pcDropdown')['icon']" data-pc-section="menubuttonicon" />
                </slot>
            </template>
        </PVSButton>
        <PVSMenu ref="menu" :id="$id + '_overlay'" :model="model" :popup="true" :autoZIndex="autoZIndex" :baseZIndex="baseZIndex" :appendTo="appendTo" :unstyled="unstyled" :pt="ptm('pcMenu')">
            <template v-if="$slots.menuitemicon" #itemicon="slotProps">
                <slot name="menuitemicon" :item="slotProps.item" :class="slotProps.class" />
            </template>
            <template v-if="$slots.item" #item="slotProps">
                <slot name="item" :item="slotProps.item" :hasSubmenu="slotProps.hasSubmenu" :label="slotProps.label" :props="slotProps.props"></slot>
            </template>
        </PVSMenu>
    </div>
</template>

<script setup>
import { isEmpty } from '@openuxkit/utils/object';
import { useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import ChevronDownIcon from '@openvue/icons/chevrondown';
import Button from 'openvue/button';
import SplitButtonStyle from 'openvue/splitbutton/style';
import TieredMenu from 'openvue/tieredmenu';
import { computed, inject, reactive, toRefs, watch } from 'vue';
import { splitButtonProps, splitButtonEmits } from './BaseSplitButton.js';

defineOptions({ name: 'SplitButton', inheritAttrs: false, components: { PVSButton: Button, PVSMenu: TieredMenu, ChevronDownIcon } });

const props = defineProps(splitButtonProps);
const $state = reactive({});
const emit = defineEmits(splitButtonEmits);
const { cx, ptm, ptmi, $id, register, finishSetup } = useComponent({ name: 'SplitButton', props, state: $state, style: SplitButtonStyle, provides: ['$pcSplitButton'] });
Object.assign($state, {
    isExpanded: false
});
const { isExpanded } = toRefs($state);
const $refs = useTemplateRefs(['button', 'menu']);
const $el = useRootElement();
const $pcFluid = inject('$pcFluid', null);

const containerClass = computed(() => {
    return [cx('root'), props.class];
});
const hasFluid = computed(() => {
    return isEmpty(props.fluid) ? !!$pcFluid : props.fluid;
});

function onDropdownButtonClick(event) {
    if (event) {
        event.preventDefault();
    }

    $refs.menu.toggle({ currentTarget: $el.value, relatedTarget: $refs.button.$el });
    $state.isExpanded = $refs.menu.visible;
}

function onDropdownKeydown(event) {
    if (event.code === 'ArrowDown' || event.code === 'ArrowUp') {
        onDropdownButtonClick();
        event.preventDefault();
    }
}

function onDefaultButtonClick(event) {
    if ($state.isExpanded) {
        $refs.menu.hide(event);
    }

    emit('click', event);
}

register({ $pcFluid, containerClass, hasFluid, onDropdownButtonClick, onDropdownKeydown, onDefaultButtonClick });

watch(
    () => $refs.menu?.visible,
    (newValue) => {
        $state.isExpanded = newValue;
    }
);

finishSetup();
</script>
