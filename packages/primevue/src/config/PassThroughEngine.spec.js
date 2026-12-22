import BaseComponent from '@openvue/core/basecomponent';
import PrimeVue from '@openvue/core/config';
import { baseComponentProps, useComponent } from '@openvue/core/usecomponent';
import { mount } from '@vue/test-utils';
import { usePassThrough } from '../passthrough/index.js';
import { h, mergeProps } from 'vue';

const legacy = {
    name: 'Probe',
    inheritAttrs: false,
    extends: BaseComponent,
    render() {
        return h('div', this.ptmi('root'));
    }
};
const composition = {
    name: 'Probe',
    inheritAttrs: false,
    props: baseComponentProps,
    setup(props) {
        const { finishSetup, ptmi } = useComponent({ name: 'Probe', props });

        finishSetup();

        return () => h('div', ptmi('root'));
    }
};

for (const [label, probe] of Object.entries({ legacy, composition })) {
    describe(label + ' pass-through', () => {
        const create = (props, root, attrs) => {
            const config = { pt: { probe: { root } } };

            return mount(probe, {
                props,
                attrs,
                global: { mocks: { $primevue: { config } }, plugins: [[PrimeVue, config]] }
            });
        };

        it('merges global, local and inherited attributes including nested PT attributes', () => {
            const merge = vi.fn(mergeProps);
            const pt = { root: ({ global }) => ({ class: 'local', title: global.title + ' title' }) };
            const wrapper = create({ pt, ptOptions: { mergeProps: merge } }, { class: 'global', title: 'from config' }, { id: 'demo', 'pt:root:aria-label': 'nested' });

            expect(merge).toHaveBeenCalled();
            expect(wrapper.classes()).toEqual(['global', 'local']);
            expect(wrapper.attributes()).toMatchObject({ id: 'demo', title: 'from config title', 'aria-label': 'nested', 'data-pc-name': 'probe', 'data-pc-section': 'root' });
            expect(wrapper.attributes('pt:root:aria-label')).toBeUndefined();
            wrapper.unmount();
        });

        it('re-evaluates initially empty attrs on an update', async () => {
            const wrapper = create({});

            await wrapper.setProps({ title: 'late', 'pt:root:aria-label': 'changed' });
            expect(wrapper.attributes()).toMatchObject({ title: 'late', 'aria-label': 'changed' });
            wrapper.unmount();
        });

        it('honors usePassThrough merge and replacement policies', async () => {
            const wrapper = create({ pt: usePassThrough({ root: { class: 'original' } }, { root: { class: 'custom' } }, { mergeProps: false }) });

            expect(wrapper.classes()).toEqual(['custom']);
            const pt = usePassThrough({ root: { class: 'original' } }, { root: { class: 'custom' } }, { mergeProps: true });

            await wrapper.setProps({ pt });
            expect(wrapper.classes()).toEqual(['original', 'custom']);
            wrapper.unmount();
        });

        it('executes hooks once even when their return value is a number', () => {
            const events = [];
            const hooks = { onCreated: () => events.push('created'), onUnmounted: () => events.push('unmounted') };
            const wrapper = create({ pt: { hooks } });

            wrapper.unmount();
            expect(events).toEqual(['created', 'unmounted']);
        });
    });
}

it('guards against duplicate setup completion', () => {
    let finish;
    const wrapper = mount({
        setup() {
            finish = useComponent({ name: 'Probe', props: {} }).finishSetup;
            finish();

            return () => h('div');
        }
    });

    expect(() => finish()).toThrow(/already finished setup/);
    wrapper.unmount();
});
