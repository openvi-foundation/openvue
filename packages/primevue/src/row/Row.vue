<script>
import { baseComponentProps, useComponent } from '@openvue/core/usecomponent';
import { getCurrentInstance, inject, onMounted, onUnmounted } from 'vue';

// Renders nothing: registers itself with the parent ColumnGroup, which reads its children.
export default {
    name: 'Row',
    props: baseComponentProps,
    setup(props) {
        useComponent({ name: 'Row', props }).finishSetup();

        const registry = inject('$rows', undefined);
        const instance = getCurrentInstance();

        onMounted(() => registry?.add(instance));
        onUnmounted(() => registry?.delete(instance));

        return () => null;
    }
};
</script>
