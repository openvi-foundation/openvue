<template>
    <td :style="containerStyle" :class="containerClass" role="cell" :colspan="columnProp('colspan')" :rowspan="columnProp('rowspan')" v-bind="{ ...getColumnPT('root'), ...getColumnPT('footerCell') }" :data-p-frozen-column="columnProp('frozen')">
        <component v-if="column.children && column.children.footer" :is="column.children.footer" :column="column" />
        <span v-if="columnProp('footer')" :class="cx('columnFooter')" v-bind="getColumnPT('columnFooter')">{{ columnProp('footer') }}</span>
    </td>
</template>

<script setup>
import { getNextElementSibling, getOuterWidth, getPreviousElementSibling } from '@openuxkit/utils/dom';
import { useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { getVNodeProp } from '@openvue/core/utils';
import { computed, mergeProps, onMounted, onUpdated, reactive, toRefs } from 'vue';
import { footerCellProps } from './BaseFooterCell.js';

defineOptions({ name: 'FooterCell' });

const props = defineProps(footerCellProps);
const $state = reactive({});
const { cx, ptm, ptmo, $parentInstance, instance, finishSetup } = useComponent({ name: 'FooterCell', props, state: $state, hostName: 'DataTable' });
Object.assign($state, {
    styleObject: {}
});
const { styleObject } = toRefs($state);
const $el = useRootElement();

const containerClass = computed(() => {
    return [columnProp('footerClass'), columnProp('class'), cx('footerCell')];
});
const containerStyle = computed(() => {
    let bodyStyle = columnProp('footerStyle');
    let columnStyle = columnProp('style');

    return columnProp('frozen') ? [columnStyle, bodyStyle, $state.styleObject] : [columnStyle, bodyStyle];
});

function columnProp(prop) {
    return getVNodeProp(props.column, prop);
}

function getColumnPT(key) {
    const columnMetaData = {
        props: props.column.props,
        parent: {
            instance: instance,
            props: props,
            state: $state
        },
        context: {
            index: props.index,
            size: $parentInstance?.$parentInstance?.size,
            showGridlines: $parentInstance?.$parentInstance?.showGridlines || false
        }
    };

    return mergeProps(ptm(`column.${key}`, { column: columnMetaData }), ptm(`column.${key}`, columnMetaData), ptmo(getColumnProp(), key, columnMetaData));
}

function getColumnProp() {
    return props.column.props && props.column.props.pt ? props.column.props.pt : undefined;
}

function updateStickyPosition() {
    if (columnProp('frozen')) {
        let align = columnProp('alignFrozen');

        if (align === 'right') {
            let pos = 0;
            let next = getNextElementSibling($el.value, '[data-p-frozen-column="true"]');

            if (next) {
                pos = getOuterWidth(next) + parseFloat(next.style['inset-inline-end'] || 0);
            }

            $state.styleObject.insetInlineEnd = pos + 'px';
        } else {
            let pos = 0;
            let prev = getPreviousElementSibling($el.value, '[data-p-frozen-column="true"]');

            if (prev) {
                pos = getOuterWidth(prev) + parseFloat(prev.style['inset-inline-start'] || 0);
            }

            $state.styleObject.insetInlineStart = pos + 'px';
        }
    }
}

finishSetup({ containerClass, containerStyle, columnProp, getColumnPT, getColumnProp, updateStickyPosition });

onMounted(() => {
    if (columnProp('frozen')) {
        updateStickyPosition();
    }
});
onUpdated(() => {
    if (columnProp('frozen')) {
        updateStickyPosition();
    }
});
</script>
