import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Tab from '../tab/Tab.vue';
import Tabs from '../tabs/Tabs.vue';
import TabList from './TabList.vue';

describe('TabList.vue', () => {
    let wrapper;

    beforeEach(() => {
        vi.stubGlobal(
            'ResizeObserver',
            class {
                observe() {}
                unobserve() {}
                disconnect() {}
            }
        );
    });

    afterEach(() => {
        wrapper.unmount();
        vi.unstubAllGlobals();
    });

    it.each([
        { scrollLeft: 0, visible: true },
        { scrollLeft: 597, visible: true },
        { scrollLeft: 598.5, visible: false },
        { scrollLeft: 600, visible: false },
        { scrollLeft: 600.4, visible: false }
    ])('should show the next button only before the end (scrollLeft $scrollLeft)', async ({ scrollLeft, visible }) => {
        wrapper = mount(Tabs, {
            props: { value: 0, scrollable: true },
            global: { components: { Tab, TabList } },
            slots: { default: '<TabList><Tab :value="0">Tab 1</Tab><Tab :value="1">Tab 2</Tab></TabList>' }
        });

        const content = wrapper.find('.p-tablist-content');

        Object.assign(content.element.style, { padding: '0px', borderWidth: '0px' });
        Object.defineProperties(content.element, { scrollLeft: { value: scrollLeft }, scrollWidth: { value: 1000 }, offsetWidth: { value: 400 } });
        Object.defineProperty(wrapper.find('.p-tablist').element, 'offsetWidth', { value: 400 });
        await content.trigger('scroll');

        expect(wrapper.find('.p-tablist-next-button').exists()).toBe(visible);
    });
});
