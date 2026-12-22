<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <template v-if="hasAccordionTab">
            <AccordionPanel v-for="(tab, i) of tabs" :key="getKey(tab, i)" :value="`${i}`" :pt="{ root: getTabPT(tab, 'root', i) }" :disabled="getTabProp(tab, 'disabled')">
                <AccordionHeader :class="getTabProp(tab, 'headerClass')" :pt="getHeaderPT(tab, i)">
                    <component v-if="tab.children && tab.children.headericon" :is="tab.children.headericon" :isTabActive="isItemActive(`${i}`)" :active="isItemActive(`${i}`)" :index="i"></component>
                    <span v-if="tab.props && tab.props.header" v-bind="getTabPT(tab, 'headertitle', i)">{{ tab.props.header }}</span>
                    <template #toggleicon="slotProps">
                        <component
                            v-if="slotProps.active"
                            :is="$slots.collapseicon ? $slots.collapseicon : collapseIcon ? 'span' : 'ChevronDownIcon'"
                            :class="[collapseIcon, slotProps.class]"
                            aria-hidden="true"
                            v-bind="getTabPT(tab, 'headericon', i)"
                        />
                        <component v-else :is="$slots.expandicon ? $slots.expandicon : expandIcon ? 'span' : 'ChevronUpIcon'" :class="[expandIcon, slotProps.class]" aria-hidden="true" v-bind="getTabPT(tab, 'headericon', i)" />
                    </template>
                    <component v-if="tab.children && tab.children.header" :is="tab.children.header"></component>
                </AccordionHeader>
                <AccordionContent :pt="getContentPT(tab, i)">
                    <component :is="tab"></component>
                </AccordionContent>
            </AccordionPanel>
        </template>

        <slot v-else></slot>
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import ChevronRightIcon from '@openvue/icons/chevronright';
import ChevronUpIcon from '@openvue/icons/chevronup';
import AccordionStyle from 'openvue/accordion/style';
import AccordionContent from 'openvue/accordioncontent';
import AccordionHeader from 'openvue/accordionheader';
import AccordionPanel from 'openvue/accordionpanel';
import { computed, mergeProps, reactive, toRefs, watch } from 'vue';
import { accordionProps, accordionEmits } from './BaseAccordion.js';

defineOptions({ name: 'Accordion', inheritAttrs: false, components: { AccordionPanel, AccordionHeader, AccordionContent, ChevronUpIcon, ChevronRightIcon } });

const props = defineProps(accordionProps);
const $state = reactive({});
const emit = defineEmits(accordionEmits);
const { cx, ptm, ptmi, ptmo, instance, $slots, register, finishSetup } = useComponent({ name: 'Accordion', props, state: $state, style: AccordionStyle, provides: ['$pcAccordion'] });
Object.assign($state, {
    d_value: props.value
});
const { d_value } = toRefs($state);

const tabs = computed(() => {
    return ($slots.default?.() ?? []).reduce((tabs, child) => {
        if (isAccordionTab(child)) {
            tabs.push(child);
        } else if (child.children && child.children instanceof Array) {
            child.children.forEach((nestedChild) => {
                if (isAccordionTab(nestedChild)) {
                    tabs.push(nestedChild);
                }
            });
        }

        return tabs;
    }, []);
});
const hasAccordionTab = computed(() => {
    return tabs.value.length;
});

function isItemActive(value) {
    return props.multiple ? $state.d_value?.includes(value) : $state.d_value === value;
}

function updateValue(newValue) {
    const active = isItemActive(newValue);

    if (props.multiple) {
        if (active) {
            $state.d_value = $state.d_value.filter((v) => v !== newValue);
        } else {
            if ($state.d_value) $state.d_value.push(newValue);
            else $state.d_value = [newValue];
        }
    } else {
        $state.d_value = active ? null : newValue;
    }

    emit('update:value', $state.d_value);

    // @deprecated since v4.
    emit('update:activeIndex', props.multiple ? $state.d_value?.map(Number) : Number($state.d_value));
    emit(active ? 'tab-close' : 'tab-open', { originalEvent: undefined, index: Number(newValue) });
}

function isAccordionTab(child) {
    return child.type.name === 'AccordionTab';
}

function getTabProp(tab, name) {
    return tab.props ? tab.props[name] : undefined;
}

function getKey(tab, index) {
    return getTabProp(tab, 'header') || index;
}

function getHeaderPT(tab, index) {
    return {
        root: mergeProps({ onClick: (event) => onTabClick(event, index) }, getTabProp(tab, 'headerProps'), getTabPT(tab, 'header', index)),
        toggleicon: mergeProps(getTabProp(tab, 'headeractionprops'), getTabPT(tab, 'headeraction', index))
    };
}

function getContentPT(tab, index) {
    return {
        root: mergeProps(getTabProp(tab, 'contentProps'), getTabPT(tab, 'toggleablecontent', index)),
        transition: getTabPT(tab, 'transition', index),
        content: getTabPT(tab, 'content', index)
    };
}

function getTabPT(tab, key, index) {
    const count = tabs.value.length;
    const tabMetaData = {
        props: tab.props || {},
        parent: {
            instance: instance,
            props: props,
            state: $state
        },
        context: {
            index,
            count,
            first: index === 0,
            last: index === count - 1,
            active: isItemActive(`${index}`)
        }
    };

    return mergeProps(ptm(`accordiontab.${key}`, tabMetaData), ptmo(getTabProp(tab, 'pt'), key, tabMetaData));
}

function onTabClick(event, index) {
    emit('tab-click', { originalEvent: event, index });
}

register({ tabs, hasAccordionTab, isItemActive, updateValue, isAccordionTab, getTabProp, getKey, getHeaderPT, getContentPT, getTabPT, onTabClick });

watch(
    () => props.value,
    (newValue) => {
        $state.d_value = newValue;
    }
);
watch(
    () => props.activeIndex,
    (newValue) => {
        if (hasAccordionTab.value) {
            $state.d_value = props.multiple ? newValue?.map(String) : newValue?.toString();
        }
    },
    { immediate: true }
);

finishSetup();
</script>
