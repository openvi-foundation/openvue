<template>
    <div v-if="isAdvanced" :class="cx('root')" v-bind="ptmi('root')">
        <input :id="inputId" ref="fileInput" type="file" @change="onFileSelect" :multiple="multiple" :accept="accept" :disabled="chooseDisabled" v-bind="ptm('input')" />
        <div :class="cx('header')" v-bind="ptm('header')">
            <slot name="header" :files="files" :uploadedFiles="uploadedFiles" :chooseCallback="choose" :uploadCallback="uploader" :clearCallback="clear">
                <Button
                    :label="chooseButtonLabel"
                    :class="chooseButtonClass"
                    :style="style"
                    :disabled="disabled"
                    :unstyled="unstyled"
                    @click="choose"
                    @keydown.enter="choose"
                    @focus="onFocus"
                    @blur="onBlur"
                    v-bind="chooseButtonProps"
                    :pt="ptm('pcChooseButton')"
                >
                    <template #icon="iconProps">
                        <slot name="chooseicon">
                            <component :is="chooseIcon ? 'span' : 'PlusIcon'" :class="[iconProps.class, chooseIcon]" aria-hidden="true" v-bind="ptm('pcChooseButton')['icon']" />
                        </slot>
                    </template>
                </Button>
                <Button v-if="showUploadButton" :class="cx('pcUploadButton')" :label="uploadButtonLabel" @click="uploader" :disabled="uploadDisabled" :unstyled="unstyled" v-bind="uploadButtonProps" :pt="ptm('pcUploadButton')">
                    <template #icon="iconProps">
                        <slot name="uploadicon">
                            <component :is="uploadIcon ? 'span' : 'UploadIcon'" :class="[iconProps.class, uploadIcon]" aria-hidden="true" v-bind="ptm('pcUploadButton')['icon']" data-pc-section="uploadbuttonicon" />
                        </slot>
                    </template>
                </Button>
                <Button v-if="showCancelButton" :class="cx('pcCancelButton')" :label="cancelButtonLabel" @click="clear" :disabled="cancelDisabled" :unstyled="unstyled" v-bind="cancelButtonProps" :pt="ptm('pcCancelButton')">
                    <template #icon="iconProps">
                        <slot name="cancelicon">
                            <component :is="cancelIcon ? 'span' : 'TimesIcon'" :class="[iconProps.class, cancelIcon]" aria-hidden="true" v-bind="ptm('pcCancelButton')['icon']" data-pc-section="cancelbuttonicon" />
                        </slot>
                    </template>
                </Button>
            </slot>
        </div>
        <div ref="content" :class="cx('content')" @dragenter="onDragEnter" @dragover="onDragOver" @dragleave="onDragLeave" @drop="onDrop" v-bind="ptm('content')" :data-p-highlight="false">
            <slot name="content" :files="files" :uploadedFiles="uploadedFiles" :removeUploadedFileCallback="removeUploadedFile" :removeFileCallback="remove" :progress="progress" :messages="messages">
                <ProgressBar v-if="hasFiles" :value="progress" :showValue="false" :unstyled="unstyled" :pt="ptm('pcProgressbar')" />
                <Message v-for="msg of messages" :key="msg" severity="error" @close="onMessageClose" :unstyled="unstyled" :pt="ptm('pcMessage')">{{ msg }}</Message>
                <div v-if="hasFiles" :class="cx('fileList')">
                    <FileContent :files="files" @remove="remove" :badgeValue="pendingLabel" :previewWidth="previewWidth" :templates="$slots" :unstyled="unstyled" :pt="pt" />
                </div>
                <div v-if="hasUploadedFiles" :class="cx('fileList')">
                    <FileContent :files="uploadedFiles" @remove="removeUploadedFile" :badgeValue="completedLabel" badgeSeverity="success" :previewWidth="previewWidth" :templates="$slots" :unstyled="unstyled" :pt="pt" />
                </div>
            </slot>
            <div v-if="$slots.empty && !hasFiles && !hasUploadedFiles" v-bind="ptm('empty')">
                <slot name="empty"></slot>
            </div>
        </div>
    </div>
    <div v-else-if="isBasic" :class="cx('root')" v-bind="ptmi('root')">
        <Message v-for="msg of messages" :key="msg" severity="error" @close="onMessageClose" :unstyled="unstyled" :pt="ptm('pcMessage')">{{ msg }}</Message>
        <div :class="cx('basicContent')" v-bind="ptm('basicContent')">
            <Button
                :label="chooseButtonLabel"
                :class="chooseButtonClass"
                :style="style"
                :disabled="disabled"
                :unstyled="unstyled"
                @mouseup="onBasicUploaderClick"
                @keydown.enter="choose"
                @focus="onFocus"
                @blur="onBlur"
                v-bind="chooseButtonProps"
                :pt="ptm('pcChooseButton')"
            >
                <template #icon="iconProps">
                    <slot name="chooseicon">
                        <component :is="chooseIcon ? 'span' : 'PlusIcon'" :class="[iconProps.class, chooseIcon]" aria-hidden="true" v-bind="ptm('pcChooseButton')['icon']" />
                    </slot>
                </template>
            </Button>
            <slot v-if="!auto" name="filelabel" :class="cx('filelabel')" :files="files">
                <span :class="cx('filelabel')">
                    {{ basicFileChosenLabel }}
                </span>
            </slot>
            <input :id="inputId" ref="fileInput" type="file" :accept="accept" :disabled="disabled" :multiple="multiple" @change="onFileSelect" @focus="onFocus" @blur="onBlur" v-bind="ptm('input')" />
        </div>
    </div>
</template>

<script setup>
import { addClass, removeClass } from '@openuxkit/utils/dom';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import PlusIcon from '@openvue/icons/plus';
import TimesIcon from '@openvue/icons/times';
import UploadIcon from '@openvue/icons/upload';
import Button from 'openvue/button';
import FileUploadStyle from 'openvue/fileupload/style';
import Message from 'openvue/message';
import ProgressBar from 'openvue/progressbar';
import Ripple from 'openvue/ripple';
import { computed, reactive, toRefs } from 'vue';
import { fileUploadProps, fileUploadEmits } from './BaseFileUpload.js';
import FileContent from './FileContent.vue';

defineOptions({ name: 'FileUpload', inheritAttrs: false, components: { Button, ProgressBar, Message, FileContent, PlusIcon, UploadIcon, TimesIcon } });

const props = defineProps(fileUploadProps);
const $state = reactive({});
const emit = defineEmits(fileUploadEmits);
const { cx, ptm, ptmi, isUnstyled, getPrimeVue, finishSetup } = useComponent({ name: 'FileUpload', props, state: $state, style: FileUploadStyle, provides: ['$pcFileUpload'] });
Object.assign($state, {
    uploadedFileCount: 0,
    files: [],
    messages: [],
    focused: false,
    progress: null,
    uploadedFiles: []
});
const { uploadedFileCount, files, messages, focused, progress, uploadedFiles } = toRefs($state);
const $refs = useTemplateRefs(['fileInput', 'content']);
const $fields = {
    duplicateIEEvent: undefined
};
const vRipple = toPlatformDirective(Ripple);

const isAdvanced = computed(() => {
    return props.mode === 'advanced';
});
const isBasic = computed(() => {
    return props.mode === 'basic';
});
const chooseButtonClass = computed(() => {
    return [cx('pcChooseButton'), props.class];
});
const basicFileChosenLabel = computed(() => {
    if (props.auto) return chooseButtonLabel.value;
    else if (hasFiles.value) {
        if ($state.files && $state.files.length === 1) return $state.files[0].name;

        return getPrimeVue().config.locale?.fileChosenMessage?.replace('{0}', $state.files.length);
    }

    return getPrimeVue().config.locale?.noFileChosenMessage || '';
});
const hasFiles = computed(() => {
    return $state.files && $state.files.length > 0;
});
const hasUploadedFiles = computed(() => {
    return $state.uploadedFiles && $state.uploadedFiles.length > 0;
});
const chooseDisabled = computed(() => {
    return props.disabled || (props.fileLimit && props.fileLimit <= $state.files.length + $state.uploadedFileCount);
});
const uploadDisabled = computed(() => {
    return props.disabled || !hasFiles.value || (props.fileLimit && props.fileLimit < $state.files.length);
});
const cancelDisabled = computed(() => {
    return props.disabled || !hasFiles.value;
});
const chooseButtonLabel = computed(() => {
    return props.chooseLabel || getPrimeVue().config.locale.choose;
});
const uploadButtonLabel = computed(() => {
    return props.uploadLabel || getPrimeVue().config.locale.upload;
});
const cancelButtonLabel = computed(() => {
    return props.cancelLabel || getPrimeVue().config.locale.cancel;
});
const completedLabel = computed(() => {
    return getPrimeVue().config.locale.completed;
});
const pendingLabel = computed(() => {
    return getPrimeVue().config.locale.pending;
});

function upload() {
    if (hasFiles.value) uploader();
}

function onBasicUploaderClick(event) {
    if (event.button === 0) $refs.fileInput.click();
}

function onFileSelect(event) {
    if (event.type !== 'drop' && isIE11() && $fields.duplicateIEEvent) {
        $fields.duplicateIEEvent = false;

        return;
    }

    if (isBasic.value && hasFiles.value) {
        $state.files = [];
    }

    $state.messages = [];
    $state.files = $state.files || [];
    let files = event.dataTransfer ? event.dataTransfer.files : event.target.files;

    for (let file of files) {
        if (!isFileSelected(file) && !isFileLimitExceeded()) {
            if (validate(file)) {
                if (isImage(file)) {
                    file.objectURL = window.URL.createObjectURL(file);
                }

                $state.files.push(file);
            }
        }
    }

    emit('select', { originalEvent: event, files: $state.files });

    if (props.fileLimit) {
        checkFileLimit();
    }

    if (props.auto && hasFiles.value && !isFileLimitExceeded()) {
        uploader();
    }

    if (event.type !== 'drop' && isIE11()) {
        clearIEInput();
    } else {
        clearInputElement();
    }
}

function choose() {
    $refs.fileInput.click();
}

function uploader() {
    if (props.customUpload) {
        if (props.fileLimit) {
            $state.uploadedFileCount += $state.files.length;
        }

        emit('uploader', { files: $state.files });
    } else {
        let xhr = new XMLHttpRequest();
        let formData = new FormData();

        emit('before-upload', {
            xhr: xhr,
            formData: formData
        });

        for (let file of $state.files) {
            formData.append(props.name, file, file.name);
        }

        xhr.upload.addEventListener('progress', (event) => {
            if (event.lengthComputable) {
                $state.progress = Math.round((event.loaded * 100) / event.total);
            }

            emit('progress', {
                originalEvent: event,
                progress: $state.progress
            });
        });

        xhr.onreadystatechange = () => {
            if (xhr.readyState === 4) {
                $state.progress = 0;

                if (xhr.status >= 200 && xhr.status < 300) {
                    if (props.fileLimit) {
                        $state.uploadedFileCount += $state.files.length;
                    }

                    emit('upload', {
                        xhr: xhr,
                        files: $state.files
                    });
                    $state.uploadedFiles.push(...$state.files);
                } else {
                    emit('error', {
                        xhr: xhr,
                        files: $state.files
                    });
                }

                clear();
            }
        };

        if (props.url) {
            xhr.open('POST', props.url, true);

            emit('before-send', {
                xhr: xhr,
                formData: formData
            });

            xhr.withCredentials = props.withCredentials;

            xhr.send(formData);
        }
    }
}

function clear() {
    $state.files = [];
    $state.messages = null;
    emit('clear');

    if (isAdvanced.value) {
        clearInputElement();
    }
}

function onFocus() {
    $state.focused = true;
}

function onBlur() {
    $state.focused = false;
}

function isFileSelected(file) {
    if ($state.files && $state.files.length) {
        for (let sFile of $state.files) {
            if (sFile.name + sFile.type + sFile.size === file.name + file.type + file.size) return true;
        }
    }

    return false;
}

function isIE11() {
    return !!window['MSInputMethodContext'] && !!document['documentMode'];
}

function validate(file) {
    if (props.accept && !isFileTypeValid(file)) {
        $state.messages.push(props.invalidFileTypeMessage.replace('{0}', file.name).replace('{1}', props.accept));

        return false;
    }

    if (props.maxFileSize && file.size > props.maxFileSize) {
        $state.messages.push(props.invalidFileSizeMessage.replace('{0}', file.name).replace('{1}', formatSize(props.maxFileSize)));

        return false;
    }

    return true;
}

function isFileTypeValid(file) {
    let acceptableTypes = props.accept.split(',').map((type) => type.trim());

    for (let type of acceptableTypes) {
        let acceptable = isWildcard(type) ? getTypeClass(file.type) === getTypeClass(type) : file.type == type || getFileExtension(file).toLowerCase() === type.toLowerCase();

        if (acceptable) {
            return true;
        }
    }

    return false;
}

function getTypeClass(fileType) {
    return fileType.substring(0, fileType.indexOf('/'));
}

function isWildcard(fileType) {
    return fileType.indexOf('*') !== -1;
}

function getFileExtension(file) {
    return '.' + file.name.split('.').pop();
}

function isImage(file) {
    return /^image\//.test(file.type);
}

function onDragEnter(event) {
    if (!props.disabled && (!hasFiles.value || props.multiple)) {
        event.stopPropagation();
        event.preventDefault();
    }
}

function onDragOver(event) {
    if (!props.disabled && (!hasFiles.value || props.multiple)) {
        !isUnstyled.value && addClass($refs.content, 'p-fileupload-highlight');
        $refs.content && $refs.content.setAttribute('data-p-highlight', true);
        event.stopPropagation();
        event.preventDefault();
    }
}

function onDragLeave() {
    if (!props.disabled) {
        !isUnstyled.value && removeClass($refs.content, 'p-fileupload-highlight');
        $refs.content && $refs.content.setAttribute('data-p-highlight', false);
    }
}

function onDrop(event) {
    if (!props.disabled) {
        !isUnstyled.value && removeClass($refs.content, 'p-fileupload-highlight');
        $refs.content && $refs.content.setAttribute('data-p-highlight', false);
        event.stopPropagation();
        event.preventDefault();

        const files = event.dataTransfer ? event.dataTransfer.files : event.target.files;
        const allowDrop = props.multiple || (files && files.length === 1);

        if (allowDrop) {
            onFileSelect(event);
        }
    }
}

function remove(index) {
    clearInputElement();
    let removedFile = $state.files.splice(index, 1)[0];

    $state.files = [...$state.files];
    emit('remove', {
        file: removedFile,
        files: $state.files
    });
}

function removeUploadedFile(index) {
    let removedFile = $state.uploadedFiles.splice(index, 1)[0];

    $state.uploadedFiles = [...$state.uploadedFiles];
    emit('remove-uploaded-file', {
        file: removedFile,
        files: $state.uploadedFiles
    });
}

function clearInputElement() {
    // An in-flight upload can finish after the input has been unmounted.
    if ($refs.fileInput) $refs.fileInput.value = '';
}

function clearIEInput() {
    if ($refs.fileInput) {
        $fields.duplicateIEEvent = true; //IE11 fix to prevent onFileChange trigger again
        $refs.fileInput.value = '';
    }
}

function formatSize(bytes) {
    const k = 1024;
    const dm = 3;
    const sizes = getPrimeVue().config.locale?.fileSizeTypes || ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

    if (bytes === 0) {
        return `0 ${sizes[0]}`;
    }

    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const formattedSize = parseFloat((bytes / Math.pow(k, i)).toFixed(dm));

    return `${formattedSize} ${sizes[i]}`;
}

function isFileLimitExceeded() {
    if (props.fileLimit && props.fileLimit <= $state.files.length + $state.uploadedFileCount && $state.focused) {
        $state.focused = false;
    }

    return props.fileLimit && props.fileLimit < $state.files.length + $state.uploadedFileCount;
}

function checkFileLimit() {
    if (isFileLimitExceeded()) {
        $state.messages.push(props.invalidFileLimitMessage.replace('{0}', props.fileLimit.toString()));
    }
}

function onMessageClose() {
    $state.messages = null;
}

finishSetup({
    isAdvanced,
    isBasic,
    chooseButtonClass,
    basicFileChosenLabel,
    hasFiles,
    hasUploadedFiles,
    chooseDisabled,
    uploadDisabled,
    cancelDisabled,
    chooseButtonLabel,
    uploadButtonLabel,
    cancelButtonLabel,
    completedLabel,
    pendingLabel,
    upload,
    onBasicUploaderClick,
    onFileSelect,
    choose,
    uploader,
    clear,
    onFocus,
    onBlur,
    isFileSelected,
    isIE11,
    validate,
    isFileTypeValid,
    getTypeClass,
    isWildcard,
    getFileExtension,
    isImage,
    onDragEnter,
    onDragOver,
    onDragLeave,
    onDrop,
    remove,
    removeUploadedFile,
    clearInputElement,
    clearIEInput,
    formatSize,
    isFileLimitExceeded,
    checkFileLimit,
    onMessageClose,
    $fields
});

defineExpose({ upload, choose, clear });
</script>
