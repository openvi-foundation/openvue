<template>
    <td :style="containerStyle" :class="containerClass" role="cell" v-bind="{ ...getColumnPT('root'), ...getColumnPT('bodyCell') }" :data-p-frozen-column="columnProp('frozen')">
        <div :class="cx('bodyCellContent')" v-bind="getColumnPT('bodyCellContent')">
            <button v-if="columnProp('expander')" v-ripple type="button" :class="cx('nodeToggleButton')" @click="toggle" :style="togglerStyle" tabindex="-1" v-bind="getColumnPT('nodeToggleButton')" data-pc-group-section="rowactionbutton">
                <template v-if="node.loading && loadingMode === 'icon'">
                    <component v-if="templates['nodetoggleicon']" :is="templates['nodetoggleicon']" />
                    <!-- TODO: Deprecated since v4.0-->
                    <component v-if="templates['nodetogglericon']" :is="templates['nodetogglericon']" />
                    <SpinnerIcon v-else spin v-bind="ptm('nodetoggleicon')" />
                </template>
                <template v-else>
                    <component v-if="column.children && column.children.rowtoggleicon" :is="column.children.rowtoggleicon" :node="node" :expanded="expanded" :class="cx('nodeToggleIcon')" />
                    <component v-else-if="templates['nodetoggleicon']" :is="templates['nodetoggleicon']" :node="node" :expanded="expanded" :class="cx('nodeToggleIcon')" />
                    <!-- TODO: Deprecated since v4.0-->
                    <component v-else-if="column.children && column.children.rowtogglericon" :is="column.children.rowtogglericon" :node="node" :expanded="expanded" :class="cx('nodeToggleIcon')" />
                    <component v-else-if="expanded" :is="node.expandedIcon ? 'span' : 'ChevronDownIcon'" :class="cx('nodeToggleIcon')" v-bind="getColumnPT('nodeToggleIcon')" />
                    <component v-else :is="node.collapsedIcon ? 'span' : 'ChevronRightIcon'" :class="cx('nodeToggleIcon')" v-bind="getColumnPT('nodeToggleIcon')" />
                </template>
            </button>
            <Checkbox
                v-if="checkboxSelectionMode && columnProp('expander')"
                :modelValue="checked"
                :binary="true"
                :class="cx('pcNodeCheckbox')"
                :disabled="node.selectable === false"
                @change="toggleCheckbox"
                :tabindex="-1"
                :indeterminate="partialChecked"
                :unstyled="unstyled"
                :pt="getColumnCheckboxPT('pcNodeCheckbox')"
                :data-p-partialchecked="partialChecked"
            >
                <template #icon="slotProps">
                    <component v-if="templates['checkboxicon']" :is="templates['checkboxicon']" :checked="slotProps.checked" :partialChecked="partialChecked" :class="slotProps.class" />
                </template>
            </Checkbox>
            <component v-if="column.children && column.children.body" :is="column.children.body" :node="node" :column="column" />
            <template v-else>{{ resolveFieldData(node.data, columnProp('field')) }}</template>
        </div>
    </td>
</template>

<script setup>
import { getNextElementSibling, getOuterWidth, getPreviousElementSibling } from '@openuxkit/utils/dom';
import { resolveFieldData as _resolveFieldData } from '@openuxkit/utils/object';
import { toPlatformDirective, useRenderParent, useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { getVNodeProp } from '@openvue/core/utils';
import CheckIcon from '@openvue/icons/check';
import ChevronDownIcon from '@openvue/icons/chevrondown';
import ChevronRightIcon from '@openvue/icons/chevronright';
import MinusIcon from '@openvue/icons/minus';
import SpinnerIcon from '@openvue/icons/spinner';
import Checkbox from 'openvue/checkbox';
import Ripple from 'openvue/ripple';
import { computed, mergeProps, onMounted, onUpdated, reactive, toRefs } from 'vue';
import { bodyCellProps, bodyCellEmits } from './BaseBodyCell.js';

defineOptions({ name: 'BodyCell', components: { Checkbox, ChevronRightIcon, ChevronDownIcon, CheckIcon, MinusIcon, SpinnerIcon } });

const props = defineProps(bodyCellProps);
const $state = reactive({});
const emit = defineEmits(bodyCellEmits);
const { cx, ptm, ptmo, $parentInstance, instance, finishSetup } = useComponent({ name: 'BodyCell', props, state: $state, hostName: 'TreeTable' });
Object.assign($state, {
    styleObject: {}
});
const { styleObject } = toRefs($state);
const $el = useRootElement();
const vRipple = toPlatformDirective(Ripple);

const containerClass = computed(() => {
    return [columnProp('bodyClass'), columnProp('class'), cx('bodyCell')];
});
const containerStyle = computed(() => {
    let bodyStyle = columnProp('bodyStyle');
    let columnStyle = columnProp('style');

    return columnProp('frozen') ? [columnStyle, bodyStyle, $state.styleObject] : [columnStyle, bodyStyle];
});
const togglerStyle = computed(() => {
    return {
        marginLeft: props.level * props.indentation + 'rem',
        visibility: props.leaf ? 'hidden' : 'visible'
    };
});
const checkboxSelectionMode = computed(() => {
    return props.selectionMode === 'checkbox';
});

function toggle() {
    emit('node-toggle', props.node);
}

function columnProp(prop) {
    return getVNodeProp(props.column, prop);
}

const renderParent = useRenderParent();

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
            selectable: $parentInstance.rowHover || $parentInstance.rowSelectionMode,
            selected: renderParent()?.selected,
            frozen: columnProp('frozen'),
            scrollable: $parentInstance.scrollable,
            showGridlines: $parentInstance.showGridlines,
            size: $parentInstance?.size,
            node: props.node
        }
    };

    return mergeProps(ptm(`column.${key}`, { column: columnMetaData }), ptm(`column.${key}`, columnMetaData), ptmo(getColumnProp(), key, columnMetaData));
}

function getColumnProp() {
    return props.column.props && props.column.props.pt ? props.column.props.pt : undefined; //@todo
}

function getColumnCheckboxPT(key) {
    const columnMetaData = {
        props: props.column.props,
        parent: {
            instance: instance,
            props: props,
            state: $state
        },
        context: {
            checked: props.checked,
            partialChecked: props.partialChecked,
            node: props.node
        }
    };

    return mergeProps(ptm(`column.${key}`, { column: columnMetaData }), ptm(`column.${key}`, columnMetaData), ptmo(getColumnProp(), key, columnMetaData));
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

function resolveFieldData(rowData, field) {
    return _resolveFieldData(rowData, field);
}

function toggleCheckbox() {
    emit('checkbox-toggle');
}

finishSetup({ containerClass, containerStyle, togglerStyle, checkboxSelectionMode, toggle, columnProp, getColumnPT, getColumnProp, getColumnCheckboxPT, updateStickyPosition, resolveFieldData, toggleCheckbox });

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
