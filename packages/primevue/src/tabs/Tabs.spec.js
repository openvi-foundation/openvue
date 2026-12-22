import PrimeVue from '@openvue/core/config';
import { mount } from '@vue/test-utils';
import Tab from 'openvue/tab';
import TabList from 'openvue/tablist';
import Tabs from 'openvue/tabs';
import { h } from 'vue';

const mountTabs = (disabled = []) =>
    mount(Tabs, {
        props: { value: 'b' },
        slots: { default: () => h(TabList, null, { default: () => ['a', 'b', 'c', 'd'].map((value) => h(Tab, { value, disabled: disabled.includes(value) }, () => value)) }) },
        global: { plugins: [PrimeVue] },
        attachTo: document.body
    });

describe('Tabs', () => {
    let wrapper;
    let observers;

    beforeEach(() => {
        observers = [];
        vi.useFakeTimers();
        vi.stubGlobal(
            'ResizeObserver',
            class {
                constructor() {
                    this.targets = new Set();
                    observers.push(this);
                }
                observe(target) {
                    this.targets.add(target);
                }
                unobserve(target) {
                    this.targets.delete(target);
                }
                disconnect() {
                    this.targets.clear();
                }
            }
        );
    });

    afterEach(() => {
        wrapper?.unmount();
        wrapper = null;
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    const press = async (from, code) => {
        const tab = wrapper.findAll('[role="tab"]').find((t) => t.text() === from);

        tab.element.focus();
        await tab.trigger('keydown', { code });

        return document.activeElement.textContent;
    };

    it.each([
        ['b', 'ArrowRight', 'c'],
        ['b', 'ArrowLeft', 'a'],
        ['d', 'ArrowRight', 'a'],
        ['a', 'ArrowLeft', 'd'],
        ['c', 'Home', 'a'],
        ['b', 'End', 'd']
    ])('moves focus from %s with %s to %s', async (from, code, to) => {
        wrapper = mountTabs();

        expect(await press(from, code)).toBe(to);
    });

    it('skips disabled tabs at both ends', async () => {
        wrapper = mountTabs(['a', 'd']);

        expect(await press('c', 'ArrowRight')).toBe('b');
        expect(await press('b', 'ArrowLeft')).toBe('c');
    });

    it.each([
        ['PageDown', 'd'],
        ['PageUp', 'a']
    ])('scrolls to the edge with %s and keeps focus', async (code, target) => {
        const scrolled = [];

        wrapper = mountTabs();
        wrapper.findAll('[role="tab"]').forEach((t) => (t.element.scrollIntoView = () => scrolled.push(t.text())));

        expect(await press('b', code)).toBe('b');
        expect(scrolled).toEqual([target]);
    });

    it('releases its timer and observers on unmount', () => {
        wrapper = mountTabs();
        expect(vi.getTimerCount()).toBeGreaterThan(0);
        wrapper.unmount();
        expect(vi.getTimerCount()).toBe(0);

        wrapper = mountTabs();
        vi.advanceTimersByTime(150);
        expect(observers.some((o) => o.targets.size)).toBe(true);
        wrapper.unmount();
        wrapper = null;
        expect(observers.every((o) => o.targets.size === 0)).toBe(true);
    });
});
