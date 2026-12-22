<template>
    <nav :class="cx('root')" v-bind="ptmi('root')">
        <ol :class="cx('list')" v-bind="ptm('list')">
            <BreadcrumbItem v-if="home" :item="home" :class="cx('homeItem')" :templates="$slots" :pt="pt" :unstyled="unstyled" v-bind="ptm('homeItem')" />
            <template v-for="(item, i) of model" :key="item.label + '_' + i">
                <li v-if="home || i !== 0" :class="cx('separator')" v-bind="ptm('separator')">
                    <slot name="separator">
                        <ChevronRightIcon aria-hidden="true" :class="cx('separatorIcon')" v-bind="ptm('separatorIcon')" />
                    </slot>
                </li>
                <BreadcrumbItem :item="item" :index="i" :templates="$slots" :pt="pt" :unstyled="unstyled" />
            </template>
        </ol>
    </nav>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import ChevronRightIcon from '@openvue/icons/chevronright';
import BreadcrumbStyle from 'openvue/breadcrumb/style';
import { breadcrumbProps } from './BaseBreadcrumb.js';
import BreadcrumbItem from './BreadcrumbItem.vue';

defineOptions({ name: 'Breadcrumb', inheritAttrs: false, components: { BreadcrumbItem, ChevronRightIcon } });

const props = defineProps(breadcrumbProps);
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'Breadcrumb', props, style: BreadcrumbStyle, provides: ['$pcBreadcrumb'] });

finishSetup();
</script>
