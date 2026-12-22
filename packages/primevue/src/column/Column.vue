<script>
import { useComponent } from '@openvue/core/usecomponent';
import ColumnStyle from 'openvue/column/style';
import { getCurrentInstance, inject, onMounted, onUnmounted } from 'vue';
import { columnProps } from './BaseColumn.js';

// Renders nothing: registers itself with the parent table, which reads its props and slots.
export default {
    name: 'Column',
    inheritAttrs: false,
    props: columnProps,
    setup(props) {
        useComponent({ name: 'Column', props, style: ColumnStyle, provides: ['$pcColumn'] }).finishSetup();

        const registry = inject('$columns', undefined);
        const instance = getCurrentInstance();

        onMounted(() => registry?.add(instance));
        onUnmounted(() => registry?.delete(instance));

        return () => null;
    }
};
</script>
