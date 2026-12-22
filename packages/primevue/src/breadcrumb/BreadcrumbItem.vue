<template>
    <li v-if="visible()" :class="[cx('item'), item.class]" v-bind="ptm('item', ptmOptions)">
        <template v-if="!templates.item">
            <a :href="item.url || '#'" :class="cx('itemLink')" :target="item.target" :aria-current="isCurrentUrl()" @click="onClick" v-bind="ptm('itemLink', ptmOptions)">
                <component v-if="templates && templates.itemicon" :is="templates.itemicon" :item="item" :class="cx('itemIcon', ptmOptions)" />
                <span v-else-if="item.icon" :class="[cx('itemIcon'), item.icon]" v-bind="ptm('itemIcon', ptmOptions)" />
                <span v-if="item.label" :class="cx('itemLabel')" v-bind="ptm('itemLabel', ptmOptions)">{{ label() }}</span>
            </a>
        </template>
        <component v-else :is="templates.item" :item="item" :label="label()" :props="getMenuItemProps"></component>
    </li>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import { computed, mergeProps } from 'vue';
import { breadcrumbItemProps } from './BaseBreadcrumbItem.js';

defineOptions({ name: 'BreadcrumbItem' });

const props = defineProps(breadcrumbItemProps);
const { cx, ptm, finishSetup } = useComponent({ name: 'BreadcrumbItem', props, hostName: 'Breadcrumb' });

const ptmOptions = computed(() => {
    return {
        context: {
            item: props.item,
            index: props.index
        }
    };
});
const getMenuItemProps = computed(() => {
    return {
        action: mergeProps(
            {
                class: cx('itemLink'),
                'aria-current': isCurrentUrl(),
                onClick: ($event) => onClick($event)
            },
            ptm('itemLink', ptmOptions.value)
        ),
        icon: mergeProps(
            {
                class: [cx('icon'), props.item.icon]
            },
            ptm('icon', ptmOptions.value)
        ),
        label: mergeProps(
            {
                class: cx('label')
            },
            ptm('label', ptmOptions.value)
        )
    };
});

function onClick(event) {
    if (props.item.command) {
        props.item.command({
            originalEvent: event,
            item: props.item
        });
    }
}

function visible() {
    return typeof props.item.visible === 'function' ? props.item.visible() : props.item.visible !== false;
}

function disabled() {
    return typeof props.item.disabled === 'function' ? props.item.disabled() : props.item.disabled;
}

function label() {
    return typeof props.item.label === 'function' ? props.item.label() : props.item.label;
}

function isCurrentUrl() {
    const { to, url } = props.item;
    const lastPath = typeof window !== 'undefined' ? window.location.pathname : '';

    return to === lastPath || url === lastPath ? 'page' : undefined;
}

finishSetup({ ptmOptions, getMenuItemProps, onClick, visible, disabled, label, isCurrentUrl });
</script>
