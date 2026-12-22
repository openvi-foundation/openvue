import path from 'node:path';
import { auditRegistrations, registrationErrors } from '../../../../scripts/composition-codemod/registrations.mjs';

describe('Composition API registration', () => {
    it('initializes each component once and registers its methods, computed values, fields and injected parents', () => {
        expect(auditRegistrations(path.resolve(__dirname, '../../../..'))).toEqual([]);
    }, 20000);

    const check = (setup) => registrationErrors('<script setup>const {register, finishSetup} = useComponent({});' + setup + '</script>');

    it('detects omissions even with aliased entries', () => {
        expect(check("const $pcForm = inject('$pcForm'); function show() {} const valid = computed(() => true); const $fields = {}; finishSetup({open: show});")).toEqual([
            'Missing member $pcForm',
            'Missing member show',
            'Missing member valid',
            'Missing member $fields'
        ]);
    });

    it('rejects late watchers, duplicate registration and multiple finalizations', () => {
        expect(check('register({x}); finishSetup({x}); watch(x, fn, { immediate: true }); finishSetup();')).toEqual([
            'Duplicate member x',
            'Immediate watcher after finishSetup',
            'Registration after finishSetup',
            'Expected exactly one finishSetup call'
        ]);
    });

    it('rejects a field that hides state of the same name', () => {
        expect(check('Object.assign($state, { target: null }); const { size } = toRefs($state); const $fields = { target: undefined, size: undefined, timer: undefined }; finishSetup({ $fields });')).toEqual([
            'Field hides state target',
            'Field hides state size'
        ]);
    });

    it('allows a separate registration phase for immediate watchers', () => {
        expect(check('function refresh() {} register({refresh}); watch(x, refresh, { immediate: true }); finishSetup();')).toEqual([]);
    });
});
