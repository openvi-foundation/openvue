<template>
    <div :class="cx('root')" @click="onClick" v-bind="ptmi('root')">
        <div v-if="welcomeMessage" :class="cx('welcomeMessage')" v-bind="ptm('welcomeMessage')">{{ welcomeMessage }}</div>
        <div :class="cx('commandList')" v-bind="ptm('content')">
            <div v-for="(command, i) of commands" :key="command.text + i.toString()" :class="cx('command')" v-bind="ptm('commands')">
                <span :class="cx('promptLabel')" v-bind="ptm('prompt')">{{ prompt }}</span>
                <span :class="cx('commandValue')" v-bind="ptm('command')">{{ command.text }}</span>
                <div :class="cx('commandResponse')" aria-live="polite" v-bind="ptm('response')">{{ command.response }}</div>
            </div>
        </div>
        <div :class="cx('prompt')" v-bind="ptm('container')">
            <span :class="cx('promptLabel')" v-bind="ptm('prompt')">{{ prompt }}</span>
            <input ref="input" v-model="commandText" :class="cx('promptValue')" type="text" autocomplete="off" @keydown="onKeydown" v-bind="ptm('commandText')" />
        </div>
    </div>
</template>

<script setup>
import { useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import TerminalStyle from 'openvue/terminal/style';
import TerminalService from 'openvue/terminalservice';
import { onBeforeUnmount, onMounted, onUpdated, reactive, toRefs } from 'vue';
import { terminalProps } from './BaseTerminal.js';

defineOptions({ name: 'Terminal', inheritAttrs: false });

const props = defineProps(terminalProps);
const $state = reactive({});
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'Terminal', props, state: $state, style: TerminalStyle, provides: ['$pcTerminal'] });
Object.assign($state, {
    commandText: null,
    commands: []
});
const { commandText, commands } = toRefs($state);
const $refs = useTemplateRefs(['input']);
const $el = useRootElement();

function onClick() {
    $refs.input.focus();
}

function onKeydown(event) {
    if (event.key === 'Enter' && $state.commandText) {
        $state.commands.push({ text: $state.commandText });
        TerminalService.emit('command', $state.commandText);
        $state.commandText = '';
    }
}

function responseListener(response) {
    $state.commands[$state.commands.length - 1].response = response;
}

finishSetup({ onClick, onKeydown, responseListener });

onMounted(() => {
    TerminalService.on('response', responseListener);
    $refs.input.focus();
});
onUpdated(() => {
    $el.value.scrollTop = $el.value.scrollHeight;
});
onBeforeUnmount(() => {
    TerminalService.off('response', responseListener);
});
</script>
