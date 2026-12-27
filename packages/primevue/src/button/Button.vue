<template>
    <component v-if="!asChild" :is="as" v-ripple :class="cx('root')" :data-p="dataP" v-bind="attrs">
        <slot>
            <slot v-if="loading" name="loadingicon" :class="[cx('loadingIcon'), cx('icon')]" v-bind="ptm('loadingIcon')">
                <span v-if="loadingIcon" :class="[cx('loadingIcon'), cx('icon'), loadingIcon]" v-bind="ptm('loadingIcon')" />
                <SpinnerIcon v-else :class="[cx('loadingIcon'), cx('icon')]" spin v-bind="ptm('loadingIcon')" />
            </slot>
            <slot v-else name="icon" :class="[cx('icon')]" v-bind="ptm('icon')">
                <span v-if="icon" :class="[cx('icon'), icon, iconClass]" :data-p="dataIconP" v-bind="ptm('icon')"></span>
            </slot>
            <span v-if="label" :class="cx('label')" v-bind="ptm('label')" :data-p="dataLabelP">{{ label }}</span>
            <Badge v-if="badge" :value="badge" :class="badgeClass" :severity="badgeSeverity" :unstyled="unstyled" :pt="ptm('pcBadge')"></Badge>
        </slot>
    </component>
    <slot v-else :class="cx('root')" :a11yAttrs="a11yAttrs"></slot>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { isEmpty } from '@openuxkit/utils/object';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import SpinnerIcon from '@openvue/icons/spinner';
import Badge from 'openvue/badge';
import ButtonStyle from 'openvue/button/style';
import Ripple from 'openvue/ripple';
import { computed, inject, mergeProps } from 'vue';
import { buttonProps } from './BaseButton.js';

defineOptions({ name: 'Button', inheritAttrs: false, components: { SpinnerIcon, Badge } });

const props = defineProps(buttonProps);
const { cx, ptm, ptmi, $attrs, $slots, finishSetup } = useComponent({ name: 'Button', props, style: ButtonStyle, provides: ['$pcButton'] });
const $pcFluid = inject('$pcFluid', null);
const vRipple = toPlatformDirective(Ripple);

const disabled = computed(() => {
    return $attrs.disabled || $attrs.disabled === '' || props.loading;
});
const defaultAriaLabel = computed(() => {
    return props.label ? props.label + (props.badge ? ' ' + props.badge : '') : $attrs.ariaLabel;
});
const hasIcon = computed(() => {
    return props.icon || $slots.icon;
});
const attrs = computed(() => {
    return mergeProps(asAttrs.value, a11yAttrs.value, getPTOptions('root'), asAttrs.value?.disabled ? { disabled: true } : undefined);
});
const asAttrs = computed(() => {
    return props.as === 'BUTTON' ? { type: 'button', disabled: disabled.value } : undefined;
});
const a11yAttrs = computed(() => {
    return {
        'aria-label': defaultAriaLabel.value,
        'data-pc-name': 'button',
        'data-p-disabled': disabled.value,
        'data-p-severity': props.severity
    };
});
const hasFluid = computed(() => {
    return isEmpty(props.fluid) ? !!$pcFluid : props.fluid;
});
const dataP = computed(() => {
    return cn({
        [props.size]: props.size,
        'icon-only': hasIcon.value && !props.label && !props.badge,
        loading: props.loading,
        fluid: hasFluid.value,
        rounded: props.rounded,
        raised: props.raised,
        outlined: props.outlined || props.variant === 'outlined',
        text: props.text || props.variant === 'text',
        link: props.link || props.variant === 'link',
        vertical: (props.iconPos === 'top' || props.iconPos === 'bottom') && props.label
    });
});
const dataIconP = computed(() => {
    return cn({
        [props.iconPos]: props.iconPos,
        [props.size]: props.size
    });
});
const dataLabelP = computed(() => {
    return cn({
        [props.size]: props.size,
        'icon-only': hasIcon.value && !props.label && !props.badge
    });
});

function getPTOptions(key) {
    const _ptm = key === 'root' ? ptmi : ptm;

    return _ptm(key, {
        context: {
            disabled: disabled.value
        }
    });
}

finishSetup({ $pcFluid, disabled, defaultAriaLabel, hasIcon, attrs, asAttrs, a11yAttrs, hasFluid, dataP, dataIconP, dataLabelP, getPTOptions });
</script>
