import { mount } from '@vue/test-utils';
import { defaultOptions, usePrimeVue } from '@openvue/core/config';
import PrimeVue from 'openvue/config';
import { defineComponent, h, nextTick } from 'vue';

// Each app gets its own copy of the default options (no nested object shared with defaultOptions or other apps).
describe('PrimeVue config isolation', () => {
    const Probe = defineComponent({
        setup(_, { expose }) {
            expose({ config: usePrimeVue().config });

            return () => h('div');
        }
    });
    const mountApp = () => mount(Probe, { global: { plugins: [PrimeVue] } });

    it('keeps local theme assignments in the app that made them', async () => {
        const themed = (prefix) => mount(Probe, { global: { plugins: [[PrimeVue, { theme: { options: { prefix } } }]] } });
        const first = themed('first');
        const second = themed('second');

        try {
            await nextTick();
            expect(first.vm.config.theme.options.prefix).toBe('first');
            second.vm.config.theme = { options: { prefix: 'changed' } };
            await nextTick();
            expect(first.vm.config.theme.options.prefix).toBe('first');
            first.vm.config.theme = undefined;
            await nextTick();
            expect(second.vm.config.theme.options.prefix).toBe('changed');
        } finally {
            first.unmount();
            second.unmount();
        }
    });

    it('does not share nested default objects between apps', () => {
        const first = mountApp().vm.config;
        const second = mountApp().vm.config;

        expect(first.locale).not.toBe(second.locale);
        expect(first.ptOptions).not.toBe(defaultOptions.ptOptions);
        expect(first.zIndex).not.toBe(defaultOptions.zIndex);
    });

    it('a nested change in one app does not leak into the defaults or another app', () => {
        const first = mountApp().vm.config;

        first.locale.today = 'Aujourd’hui';
        first.zIndex.modal = 5000;

        const second = mountApp().vm.config;

        expect(defaultOptions.locale.today).toBe('Today');
        expect(defaultOptions.zIndex.modal).toBe(1100);
        expect(second.locale.today).toBe('Today');
        expect(second.zIndex.modal).toBe(1100);
    });

    it('still applies user options over the defaults', () => {
        const wrapper = mount(Probe, { global: { plugins: [[PrimeVue, { ripple: true, locale: { today: 'Heute' } }]] } });

        expect(wrapper.vm.config.ripple).toBe(true);
        expect(wrapper.vm.config.locale.today).toBe('Heute');
        expect(wrapper.vm.config.locale.clear).toBe('Clear');
    });
});
