<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <div ref="toolbarElement" :class="cx('toolbar')" v-bind="ptm('toolbar')">
            <slot name="toolbar">
                <span class="ql-formats" v-bind="ptm('formats')">
                    <select class="ql-header" defaultValue="0" v-bind="ptm('header')">
                        <option value="1" v-bind="ptm('option')">Heading</option>
                        <option value="2" v-bind="ptm('option')">Subheading</option>
                        <option value="0" v-bind="ptm('option')">Normal</option>
                    </select>
                    <select class="ql-font" v-bind="ptm('font')">
                        <option v-bind="ptm('option')"></option>
                        <option value="serif" v-bind="ptm('option')"></option>
                        <option value="monospace" v-bind="ptm('option')"></option>
                    </select>
                </span>
                <span class="ql-formats" v-bind="ptm('formats')">
                    <button class="ql-bold" type="button" v-bind="ptm('bold')"></button>
                    <button class="ql-italic" type="button" v-bind="ptm('italic')"></button>
                    <button class="ql-underline" type="button" v-bind="ptm('underline')"></button>
                </span>
                <span class="ql-formats" v-bind="ptm('formats')">
                    <select class="ql-color" v-bind="ptm('color')"></select>
                    <select class="ql-background" v-bind="ptm('background')"></select>
                </span>
                <span class="ql-formats" v-bind="ptm('formats')">
                    <button class="ql-list" value="ordered" type="button" v-bind="ptm('list')"></button>
                    <button class="ql-list" value="bullet" type="button" v-bind="ptm('list')"></button>
                    <select class="ql-align" v-bind="ptm('select')">
                        <option defaultValue v-bind="ptm('option')"></option>
                        <option value="center" v-bind="ptm('option')"></option>
                        <option value="right" v-bind="ptm('option')"></option>
                        <option value="justify" v-bind="ptm('option')"></option>
                    </select>
                </span>
                <span class="ql-formats" v-bind="ptm('formats')">
                    <button class="ql-link" type="button" v-bind="ptm('link')"></button>
                    <button class="ql-image" type="button" v-bind="ptm('image')"></button>
                    <button class="ql-code-block" type="button" v-bind="ptm('codeBlock')"></button>
                </span>
                <span class="ql-formats" v-bind="ptm('formats')">
                    <button class="ql-clean" type="button" v-bind="ptm('clean')"></button>
                </span>
            </slot>
        </div>
        <div ref="editorElement" :class="cx('content')" :style="editorStyle" v-bind="ptm('content')"></div>
    </div>
</template>

<script>
const QuillJS = (function () {
    try {
        return window.Quill;
    } catch {
        return null;
    }
})();
</script>

<script setup>
import { isExist } from '@openuxkit/utils/dom';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { useEditableHolder } from '@openvue/core/useeditableholder';
import EditorStyle from 'openvue/editor/style';
import { onBeforeUnmount, onMounted, watch } from 'vue';
import { editorProps, editorEmits } from './BaseEditor.js';

defineOptions({ name: 'Editor', inheritAttrs: false });

const props = defineProps(editorProps);
const emit = defineEmits(editorEmits);
const $base = useComponent({ name: 'Editor', props, style: EditorStyle, provides: ['$pcEditor'] });
const { cx, ptm, ptmi, register, finishSetup, state: $state } = $base;
const { writeValue } = useEditableHolder($base, props, emit);
const $refs = useTemplateRefs(['toolbarElement', 'editorElement']);
const $fields = {
    quill: undefined
};

function renderValue(value) {
    if ($fields.quill) {
        if (value) {
            const delta = $fields.quill.clipboard.convert({ html: value });
            $fields.quill.setContents(delta);
        } else {
            $fields.quill.setText('');
        }
    }
}

function initQuill() {
    renderValue($state.d_value);

    $fields.quill.on('text-change', (delta, oldContents, source) => {
        if (source === 'user') {
            let html = $fields.quill.getSemanticHTML();
            let text = $fields.quill.getText().trim();

            if (html === '<p><br></p>') {
                html = '';
            }

            writeValue(html);
            emit('text-change', {
                htmlValue: html,
                textValue: text,
                delta: delta,
                source: source,
                instance: $fields.quill
            });
        }
    });

    $fields.quill.on('selection-change', (range, oldRange, source) => {
        let html = $fields.quill.getSemanticHTML();
        let text = $fields.quill.getText().trim();

        emit('selection-change', {
            htmlValue: html,
            textValue: text,
            range: range,
            oldRange: oldRange,
            source: source,
            instance: $fields.quill
        });
    });
}

function handleLoad() {
    if ($fields.quill && $fields.quill.getModule('toolbar')) {
        emit('load', { instance: $fields.quill });
    }
}

function handleReadOnlyChange() {
    if ($fields.quill) $fields.quill.enable(!props.readonly);
}

register({ renderValue, initQuill, handleLoad, handleReadOnlyChange, $fields });

watch(
    () => props.modelValue,
    (newValue, oldValue) => {
        if (newValue !== oldValue && $fields.quill && !$fields.quill.hasFocus()) {
            renderValue(newValue);
        }
    }
);
watch(
    () => $state.d_value,
    (newValue, oldValue) => {
        if (newValue !== oldValue && $fields.quill && !$fields.quill.hasFocus()) {
            renderValue(newValue);
        }
    }
);
watch(
    () => props.readonly,
    () => {
        handleReadOnlyChange();
    }
);

finishSetup();

onMounted(() => {
    const configuration = {
        modules: {
            toolbar: $refs.toolbarElement,
            ...props.modules
        },
        readOnly: props.readonly,
        theme: 'snow',
        formats: props.formats,
        placeholder: props.placeholder
    };
    if (QuillJS) {
        // Loaded by script only
        $fields.quill = new QuillJS($refs.editorElement, configuration);
        initQuill();
        handleLoad();
    } else {
        import('quill')
            .then((module) => {
                if (module && isExist($refs.editorElement)) {
                    if (module.default) {
                        // webpack
                        $fields.quill = new module.default($refs.editorElement, configuration);
                    } else {
                        // parceljs
                        $fields.quill = new module($refs.editorElement, configuration);
                    }

                    initQuill();
                }
            })
            .then(() => {
                handleLoad();
            });
    }
});
onBeforeUnmount(() => {
    $fields.quill = null;
});
</script>
