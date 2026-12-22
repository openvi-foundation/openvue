import { ThemeService } from '@openuxkit/styled';
import Base from '@openvue/core/base';
import BaseComponent from '@openvue/core/basecomponent';
import BaseComponentStyle from '@openvue/core/basecomponent/style';
import { mount } from '@vue/test-utils';
import Badge from 'openvue/badge';
import PrimeVue from 'openvue/config';
import { createSSRApp, h, nextTick } from 'vue';
import { renderToString } from 'vue/server-renderer';

describe('style loading', () => {
    beforeEach(() => {
        Base.clearLoadedStyleNames();
        vi.restoreAllMocks();
    });

    it('loads the shared component CSS once, not once per instance', async () => {
        const loadCSS = vi.spyOn(BaseComponentStyle, 'loadCSS');

        const wrapper = mount({ render: () => Array.from({ length: 20 }, (_, i) => h(Badge, { value: i })) }, { global: { plugins: [PrimeVue] } });

        await nextTick();

        expect(loadCSS.mock.calls.length).toBeLessThanOrEqual(1);
        expect(Base.isStyleNameLoaded('badge')).toBe(true);
        wrapper.unmount();
    });

    const legacy = { name: 'LegacyBadge', extends: BaseComponent, render: () => h('span') };

    for (const component of [Badge, legacy])
        it(component.name + ' releases theme listeners after SSR', async () => {
            const app = createSSRApp({ render: () => h(component, { value: 'SSR', dt: {} }) });

            app.use(PrimeVue);
            const subscribe = vi.spyOn(ThemeService, 'on');
            const unsubscribe = vi.spyOn(ThemeService, 'off');

            try {
                await renderToString(app);
                if (component === Badge) expect(Base.isStyleNameLoaded('badge')).toBe(true);
                const remaining = subscribe.mock.calls.filter(
                    ([event, fn], i) => event === 'theme:change' && !unsubscribe.mock.calls.some(([key, value], j) => key === event && fn === value && unsubscribe.mock.invocationCallOrder[j] > subscribe.mock.invocationCallOrder[i])
                );

                expect(remaining).toHaveLength(0);
            } finally {
                subscribe.mockRestore();
                unsubscribe.mockRestore();
            }
        });

    it('reloads styles after a theme change', async () => {
        const wrapper = mount(Badge, { props: { value: 1 }, global: { plugins: [PrimeVue] } });

        await nextTick();
        const loadCSS = vi.spyOn(BaseComponentStyle, 'loadCSS');

        ThemeService.emit('theme:change', wrapper.vm.$primevue?.config?.theme);
        await nextTick();

        expect(loadCSS).toHaveBeenCalled();
        expect(Base.isStyleNameLoaded('badge')).toBe(true);
        wrapper.unmount();
    });
});
