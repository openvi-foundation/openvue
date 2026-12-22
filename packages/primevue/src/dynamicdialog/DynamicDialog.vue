<template>
    <template v-for="(instance, key) in instanceMap" :key="key">
        <DDialog v-model:visible="instance.visible" :_instance="instance" v-bind="instance.options.props" @hide="onDialogHide(instance)" @after-hide="onDialogAfterHide(instance)">
            <template v-if="instance.options.templates && instance.options.templates.header" #header>
                <component v-for="(header, index) in getTemplateItems(instance.options.templates.header)" :is="header" :key="index + '_header'" v-bind="instance.options.emits"></component>
            </template>
            <component :is="instance.content" v-bind="instance.options.emits"></component>
            <template v-if="instance.options.templates && instance.options.templates.footer" #footer>
                <component v-for="(footer, index) in getTemplateItems(instance.options.templates.footer)" :is="footer" :key="index + '_footer'" v-bind="instance.options.emits"></component>
            </template>
        </DDialog>
    </template>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import { uuid } from '@openvue/core/utils';
import Dialog from 'openvue/dialog';
import DynamicDialogStyle from 'openvue/dynamicdialog/style';
import DynamicDialogEventBus from 'openvue/dynamicdialogeventbus';
import { onBeforeUnmount, onMounted, reactive, toRefs } from 'vue';
import { dynamicDialogProps } from './BaseDynamicDialog.js';

defineOptions({ name: 'DynamicDialog', inheritAttrs: false, components: { DDialog: Dialog } });

const props = defineProps(dynamicDialogProps);
const $state = reactive({});
const { finishSetup } = useComponent({ name: 'DynamicDialog', props, state: $state, style: DynamicDialogStyle, provides: ['$pcDynamicDialog'] });
Object.assign($state, {
    instanceMap: {}
});
const { instanceMap } = toRefs($state);
const $fields = {
    openListener: undefined,
    closeListener: undefined,
    currentInstance: undefined
};

function onDialogHide(instance) {
    !$fields.currentInstance && instance.options.onClose && instance.options.onClose({ type: 'dialog-close' });
}

function onDialogAfterHide(instance) {
    $fields.currentInstance && delete $fields.currentInstance;
    $fields.currentInstance = null;
    delete $state.instanceMap[instance.key];
}

function getTemplateItems(template) {
    return Array.isArray(template) ? template : [template];
}

finishSetup({ onDialogHide, onDialogAfterHide, getTemplateItems, $fields });

onMounted(() => {
    $fields.openListener = ({ instance }) => {
        const key = uuid() + '_dynamic_dialog';

        instance.visible = true;
        instance.key = key;
        $state.instanceMap[key] = instance;
    };

    $fields.closeListener = ({ instance, params }) => {
        const key = instance.key;
        const currentInstance = $state.instanceMap[key];

        if (currentInstance) {
            currentInstance.visible = false;
            currentInstance.options.onClose && currentInstance.options.onClose({ data: params, type: 'config-close' });

            $fields.currentInstance = currentInstance;
        }
    };

    DynamicDialogEventBus.on('open', $fields.openListener);
    DynamicDialogEventBus.on('close', $fields.closeListener);
});
onBeforeUnmount(() => {
    DynamicDialogEventBus.off('open', $fields.openListener);
    DynamicDialogEventBus.off('close', $fields.closeListener);
});
</script>
