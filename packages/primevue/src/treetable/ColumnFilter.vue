<script>
import { defineComponentAlias } from '@openvue/core/usecomponent';
import ColumnFilter from '../datatable/ColumnFilter.vue';

// Same filter UI as DataTable, resolved against the TreeTable host so cx()/ptm() use the treetable style and pass-through keys.
export default defineComponentAlias(ColumnFilter, 'ColumnFilter', undefined, { hostName: 'TreeTable' });
</script>
