<template>
    <RPPSelect
        :modelValue="rows"
        :options="rowsOptions"
        optionLabel="label"
        optionValue="value"
        @update:modelValue="onChange($event)"
        :class="cx('pcRowPerPageDropdown')"
        :disabled="disabled"
        :unstyled="unstyled"
        :pt="ptm('pcRowPerPageDropdown')"
        data-pc-group-section="pagedropdown"
    >
        <template v-if="templates['rowsperpagedropdownicon']" #dropdownicon="slotProps">
            <component :is="templates['rowsperpagedropdownicon']" :class="slotProps.class" />
        </template>
    </RPPSelect>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import Select from 'openvue/select';
import { computed } from 'vue';
import { rowsPerPageDropdownProps, rowsPerPageDropdownEmits } from './BaseRowsPerPageDropdown.js';

defineOptions({ name: 'RowsPerPageDropdown', components: { RPPSelect: Select } });

const props = defineProps(rowsPerPageDropdownProps);
const emit = defineEmits(rowsPerPageDropdownEmits);
const { cx, ptm, finishSetup } = useComponent({ name: 'RowsPerPageDropdown', props, hostName: 'Paginator' });

const rowsOptions = computed(() => {
    let opts = [];

    if (props.options) {
        for (let i = 0; i < props.options.length; i++) {
            opts.push({ label: String(props.options[i]), value: props.options[i] });
        }
    }

    return opts;
});

function onChange(value) {
    emit('rows-change', value);
}

finishSetup({ rowsOptions, onChange });
</script>
