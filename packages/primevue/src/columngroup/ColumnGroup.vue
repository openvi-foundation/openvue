<script>
import { useComponent } from '@openvue/core/usecomponent';
import ColumnGroupStyle from 'openvue/columngroup/style';
import { getCurrentInstance, inject, onMounted, onUnmounted } from 'vue';
import { columnGroupProps } from './BaseColumnGroup.js';

// Renders nothing: registers itself with the parent table, which reads its props and slots.
export default {
    name: 'ColumnGroup',
    inheritAttrs: false,
    props: columnGroupProps,
    setup(props) {
        useComponent({ name: 'ColumnGroup', props, style: ColumnGroupStyle, provides: ['$pcColumnGroup'] }).finishSetup();

        const registry = inject('$columnGroups', undefined);
        const instance = getCurrentInstance();

        onMounted(() => registry?.add(instance));
        onUnmounted(() => registry?.delete(instance));

        return () => null;
    }
};
</script>
