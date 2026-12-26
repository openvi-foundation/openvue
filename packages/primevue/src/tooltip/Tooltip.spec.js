import { mount } from '@vue/test-utils';
import PrimeVue from 'openvue/config';
import Tooltip from './Tooltip';

describe('directive tooltip', () => {
    let wrapper;

    const getTooltip = () => document.querySelector('[role="tooltip"]');

    const trigger = async (event) => {
        await wrapper.find('button').trigger(event);
        vi.runAllTimers();
    };

    const mountButton = (event) => {
        wrapper = mount(
            {
                props: ['event'],
                template: `<button v-tooltip:[{event}]="'Info'">Button</button>`
            },
            {
                attachTo: document.body,
                props: { event },
                global: {
                    plugins: [PrimeVue],
                    directives: { tooltip: Tooltip }
                }
            }
        );
    };

    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        wrapper.unmount();
        vi.runAllTimers();
        vi.useRealTimers();
    });

    it('should show on hover and hide on leave', async () => {
        mountButton('hover');

        await trigger('mouseenter');
        expect(getTooltip().textContent).toBe('Info');

        await trigger('mouseleave');
        expect(getTooltip()).toBe(null);
    });

    it('should only react to focus after switching from hover to focus', async () => {
        mountButton('hover');
        await wrapper.setProps({ event: 'focus' });

        await trigger('mouseenter');
        expect(getTooltip()).toBe(null);

        await trigger('focus');
        expect(getTooltip()).not.toBe(null);

        await trigger('blur');
        expect(getTooltip()).toBe(null);
    });

    it('should only react to hover after switching from focus to hover', async () => {
        mountButton('focus');
        await wrapper.setProps({ event: 'hover' });

        await trigger('focus');
        expect(getTooltip()).toBe(null);

        await trigger('mouseenter');
        expect(getTooltip()).not.toBe(null);

        await trigger('mouseleave');
        expect(getTooltip()).toBe(null);
    });
});
