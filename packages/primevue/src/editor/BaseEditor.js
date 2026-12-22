import { editableHolderProps, editableHolderEmits } from '@openvue/core/useeditableholder';

export const editorProps = {
    ...editableHolderProps,
    placeholder: String,
    readonly: Boolean,
    formats: Array,
    editorStyle: null,
    modules: null
};

export const editorEmits = [...editableHolderEmits, 'text-change', 'selection-change', 'load'];
