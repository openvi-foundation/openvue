<template>
    <JTPSelect
        :modelValue="page"
        :options="pageOptions"
        optionLabel="label"
        optionValue="value"
        @update:modelValue="onChange($event)"
        :class="cx('pcJumpToPageDropdown')"
        :disabled="disabled"
        :unstyled="unstyled"
        :pt="ptm('pcJumpToPageDropdown')"
        data-pc-group-section="pagedropdown"
    >
        <template v-if="templates['jumptopagedropdownicon']" #dropdownicon="slotProps">
            <component :is="templates['jumptopagedropdownicon']" :class="slotProps.class" />
        </template>
    </JTPSelect>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import Select from 'openvue/select';
import { computed } from 'vue';
import { jumpToPageDropdownProps, jumpToPageDropdownEmits } from './BaseJumpToPageDropdown.js';

defineOptions({ name: 'JumpToPageDropdown', components: { JTPSelect: Select } });

const props = defineProps(jumpToPageDropdownProps);
const emit = defineEmits(jumpToPageDropdownEmits);
const { cx, ptm, finishSetup } = useComponent({ name: 'JumpToPageDropdown', props, hostName: 'Paginator' });

const pageOptions = computed(() => {
    let opts = [];

    for (let i = 0; i < props.pageCount; i++) {
        opts.push({ label: String(i + 1), value: i });
    }

    return opts;
});

function onChange(value) {
    emit('page-change', value);
}

finishSetup({ pageOptions, onChange });
</script>
