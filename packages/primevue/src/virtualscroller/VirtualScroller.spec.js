import { flushPromises, mount } from '@vue/test-utils';
import PrimeVue from 'openvue/config';
import { defineComponent, h, nextTick, reactive } from 'vue';
import VirtualScroller from './VirtualScroller.vue';

window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
};

// jsdom reports '' for computed paddings (parseFloat('') -> NaN); report 0px like a browser does for unstyled content.
const originalGetComputedStyle = window.getComputedStyle;

window.getComputedStyle = (el, pseudo) =>
    new Proxy(originalGetComputedStyle(el, pseudo), {
        get(style, key) {
            const value = Reflect.get(style, key, style);

            if (typeof key === 'string' && /^(padding(Left|Right|Top|Bottom)|left|right|top|bottom)$/.test(key) && value === '') return '0px';

            return typeof value === 'function' ? value.bind(style) : value;
        }
    });

const buildItems = (count) => Array.from({ length: count }, (_, i) => ({ id: i }));

const mountScroller = (props = {}) => {
    const wrapper = mount(VirtualScroller, {
        global: { plugins: [PrimeVue] },
        props: {
            items: buildItems(20),
            itemSize: 30,
            style: { height: '120px', width: '200px' },
            ...props
        }
    });

    // jsdom does not report element visibility, so viewInit() skips init().
    wrapper.vm.init();

    return wrapper;
};

describe('VirtualScroller.vue', () => {
    it('should exist', () => {
        const wrapper = mountScroller();

        expect(wrapper.find('.p-virtualscroller').exists()).toBe(true);
    });

    describe('uniform-size path (getItemSize not provided)', () => {
        it('should not build cumulative sizes', () => {
            const wrapper = mountScroller();

            expect(wrapper.vm.cumulativeSizes).toBe(null);
        });

        it('should compute spacer height from items.length * itemSize', () => {
            const wrapper = mountScroller();

            expect(wrapper.vm.spacerStyle.height).toBe('600px');
        });

        it('should compute index from scrollTop via floor division', () => {
            const wrapper = mountScroller();

            expect(wrapper.vm.getIndexAtOffset(0)).toBe(0);
            expect(wrapper.vm.getIndexAtOffset(90)).toBe(3);
            expect(wrapper.vm.getIndexAtOffset(599)).toBe(19);
        });
    });

    describe('items watcher (getItemSize not provided)', () => {
        it('should update when items is replaced by a longer array', async () => {
            const wrapper = mountScroller();

            await wrapper.setProps({ items: buildItems(30) });

            expect(wrapper.vm.spacerStyle.height).toBe('900px');
        });

        it('should not init when items is replaced by an array of the same length', async () => {
            const wrapper = mountScroller();
            const spacer = wrapper.vm.spacerStyle;

            await wrapper.setProps({ items: buildItems(20) });

            expect(wrapper.vm.spacerStyle).toBe(spacer);
        });

        it('should not init when an item changes in place', async () => {
            const items = reactive(buildItems(20));
            const wrapper = mountScroller({ items });
            const spacer = wrapper.vm.spacerStyle;

            items[0].id = 100;
            items[1] = { id: 101 };
            await nextTick();

            expect(wrapper.vm.spacerStyle).toBe(spacer);
        });

        it('should not emit another lazy-load when items is pushed to in place', async () => {
            const items = reactive(buildItems(20));
            const wrapper = mountScroller({ items, lazy: true });

            await flushPromises();
            const lazyLoads = wrapper.emitted('lazy-load').length;

            items.push({ id: 20 });
            await nextTick();
            await flushPromises();

            expect(wrapper.emitted('lazy-load').length).toBe(lazyLoads);
        });

        it('should not read every item when mounted', () => {
            let reads = 0;
            const items = new Proxy(buildItems(1000), {
                get(target, key, receiver) {
                    if (typeof key === 'string' && /^\d+$/.test(key)) reads++;

                    return Reflect.get(target, key, receiver);
                }
            });

            // Mounted through a host so test-utils does not walk the items prop itself.
            mount(defineComponent({ render: () => h(VirtualScroller, { items, itemSize: 30 }) }), { global: { plugins: [PrimeVue] } });

            expect(reads).toBeLessThan(100);
        });
    });

    describe('variable-size path (getItemSize provided)', () => {
        it('stops tracking item contents when switching back to fixed sizes', async () => {
            const items = reactive([{ size: 20 }, { size: 50 }]);
            const wrapper = mountScroller({ items });

            await wrapper.setProps({ getItemSize: (i) => items[i].size });
            items[0].size = 40;
            await nextTick();
            expect(wrapper.vm.spacerStyle.height).toBe('90px');

            await wrapper.setProps({ getItemSize: undefined });
            const spacer = wrapper.vm.spacerStyle;

            expect(spacer.height).toBe('60px');
            items[0].size = 30;
            await nextTick();
            expect(wrapper.vm.spacerStyle).toBe(spacer);
            wrapper.unmount();
        });

        // header on every fifth row: sizes 80, 30, 30, 30, 30, 80, 30, ...
        const stepSize = (index) => (index % 5 === 0 ? 80 : 30);

        it('should build cumulative sizes from getItemSize', () => {
            const wrapper = mountScroller({ getItemSize: stepSize });

            const sizes = wrapper.vm.cumulativeSizes;

            expect(sizes.length).toBe(21);
            expect(sizes[0]).toBe(0);
            expect(sizes[1]).toBe(80);
            expect(sizes[5]).toBe(80 + 30 * 4);
            expect(sizes[20]).toBe(80 * 4 + 30 * 16);
        });

        it('should compute spacer height from cumulative total', () => {
            const wrapper = mountScroller({ getItemSize: stepSize });

            expect(wrapper.vm.spacerStyle.height).toBe(`${80 * 4 + 30 * 16}px`);
        });

        it('getItemOffset should return the y-coordinate of items[index]', () => {
            const wrapper = mountScroller({ getItemSize: stepSize });

            expect(wrapper.vm.getItemOffset(0)).toBe(0);
            expect(wrapper.vm.getItemOffset(1)).toBe(80);
            expect(wrapper.vm.getItemOffset(5)).toBe(80 + 30 * 4);
        });

        it('getIndexAtOffset should binary-search the cumulative array', () => {
            const wrapper = mountScroller({ getItemSize: stepSize });

            expect(wrapper.vm.getIndexAtOffset(0)).toBe(0);
            expect(wrapper.vm.getIndexAtOffset(79)).toBe(0);
            expect(wrapper.vm.getIndexAtOffset(80)).toBe(1);
            expect(wrapper.vm.getIndexAtOffset(199)).toBe(4);
            expect(wrapper.vm.getIndexAtOffset(200)).toBe(5);
            expect(wrapper.vm.getIndexAtOffset(-50)).toBe(0);
            expect(wrapper.vm.getIndexAtOffset(99999)).toBe(19);
        });

        it('should rebuild cumulative sizes when getItemSize reference changes', async () => {
            const wrapper = mountScroller({ getItemSize: stepSize });

            expect(wrapper.vm.spacerStyle.height).toBe(`${80 * 4 + 30 * 16}px`);

            await wrapper.setProps({ getItemSize: () => 40 });

            expect(wrapper.vm.spacerStyle.height).toBe('800px');
        });

        it('should fall back to uniform math when getItemSize is removed', async () => {
            const wrapper = mountScroller({ getItemSize: stepSize });

            expect(wrapper.vm.cumulativeSizes).not.toBe(null);

            await wrapper.setProps({ getItemSize: null });

            expect(wrapper.vm.cumulativeSizes).toBe(null);
            expect(wrapper.vm.spacerStyle.height).toBe('600px');
        });

        it('should rebuild cumulative sizes when same-length items change', async () => {
            let size = 30;
            const wrapper = mountScroller({ getItemSize: () => size });

            size = 50;
            await wrapper.setProps({ items: buildItems(20).map((item) => ({ ...item })) });

            expect(wrapper.vm.spacerStyle.height).toBe('1000px');
        });

        it('should cap the rendered range when all remaining items have zero height', () => {
            const wrapper = mountScroller({ items: buildItems(1000), getItemSize: () => 0 });

            expect(wrapper.vm.getLastByCumulative(0, 2, 4)).toBe(8);
        });

        it('should rebuild cumulative sizes when an item changes in place', async () => {
            const items = reactive(buildItems(20).map((item) => ({ ...item, size: 30 })));
            const wrapper = mountScroller({ items, getItemSize: (index) => items[index].size });

            expect(wrapper.vm.spacerStyle.height).toBe('600px');

            items[3].size = 130;
            await nextTick();

            expect(wrapper.vm.spacerStyle.height).toBe('700px');
        });

        it('should omit zero-height items while preserving their absolute indexes', () => {
            const wrapper = mountScroller({ items: buildItems(10), getItemSize: (index) => (index % 2 === 0 ? 30 : 0) });

            wrapper.vm.first = 0;
            wrapper.vm.last = 10;

            expect(wrapper.vm.loadedItems.map((item) => item.id)).toEqual([0, 2, 4, 6, 8]);
            expect(wrapper.vm.getOptions(1).index).toBe(2);
        });
    });
});
