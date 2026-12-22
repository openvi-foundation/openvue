import { mount } from '@vue/test-utils';
import PrimeVue from 'openvue/config';
import Slider from './Slider.vue';

describe('Slider.vue', () => {
    let wrapper;

    beforeEach(() => {
        wrapper = mount(Slider, {
            props: {
                modelValue: null
            }
        });
    });

    it('should exist', () => {
        expect(wrapper.find('.p-slider.p-component').exists()).toBe(true);
        expect(wrapper.find('.p-slider').classes()).toContain('p-slider-horizontal');
    });

    it('should drag start and end', async () => {
        await wrapper.vm.onDragStart({ preventDefault: () => {}, currentTarget: { focus: () => {} } });

        expect(wrapper.find('.p-slider').classes()).toStrictEqual(['p-slider', 'p-component', 'p-slider-horizontal']);

        await wrapper.vm.onDragEnd();

        expect(wrapper.find('.p-slider').classes()).not.toContain('p-slider-sliding');
    });

    it('should set value', async () => {
        wrapper.element.setAttribute('width', '14rem');

        await wrapper.vm.updateDomData();

        await wrapper.vm.setValue({ pageX: 60 }); // TODO:

        expect(wrapper.emitted()['update:modelValue'][0][0]).toBeGreaterThan(0);
    });

    it('should set value on vertical mode', async () => {
        await wrapper.setProps({ orientation: 'vertical', modelValue: 50 });

        await wrapper.vm.updateDomData();

        await wrapper.vm.setValue({ pageY: 111 }); // TODO:

        expect(wrapper.emitted()['update:modelValue'][0][0]).toBe(0);
    });

    it('should handle values outside range by filling the slider', async () => {
        await wrapper.setProps({ min: 0, max: 200, modelValue: [-50, 250], range: true });

        expect(wrapper.vm.rangeStartPosition).toBe(0);

        expect(wrapper.vm.rangeEndPosition).toBe(100);

        await wrapper.setProps({ min: -200, max: 200, modelValue: [-250, 250], range: true });

        expect(wrapper.vm.rangeStartPosition).toBe(0);

        expect(wrapper.vm.rangeEndPosition).toBe(100);
    });

    it('should handle values within range', async () => {
        await wrapper.setProps({ min: -100, max: 100, modelValue: [0, 50], range: true });

        expect(wrapper.vm.rangeStartPosition).toBe(50);

        expect(wrapper.vm.rangeEndPosition).toBe(75);
    });

    it('should handle exact min and max values', async () => {
        await wrapper.setProps({ min: -100, max: 100, modelValue: [-100, 100], range: true });

        expect(wrapper.vm.rangeStartPosition).toBe(0);

        expect(wrapper.vm.rangeEndPosition).toBe(100);
    });

    it('should handle fully positive range', async () => {
        await wrapper.setProps({ min: -100, max: 100, modelValue: [0, 100], range: true });

        expect(wrapper.vm.rangeStartPosition).toBe(50);

        expect(wrapper.vm.rangeEndPosition).toBe(100);
    });

    it('should handle fully negative range', async () => {
        await wrapper.setProps({ min: -200, max: -100, modelValue: [-200, -150], range: true });

        expect(wrapper.vm.rangeStartPosition).toBe(0);

        expect(wrapper.vm.rangeEndPosition).toBe(50);
    });

    it('should treat 0 as a valid start value', async () => {
        await wrapper.setProps({ min: -100, max: 100, modelValue: [0, 50], range: true });

        expect(wrapper.vm.rangeStartPosition).toBe(50);

        expect(wrapper.vm.rangeEndPosition).toBe(75);
    });
});

describe('Slider.vue value selection', () => {
    const mountSlider = (props) => {
        const wrapper = mount(Slider, {
            props: {
                ...props,
                'onUpdate:modelValue': (value) => wrapper.setProps({ modelValue: value })
            }
        });

        wrapper.element.getBoundingClientRect = () => ({ left: 0, top: 0 });
        Object.defineProperty(wrapper.element, 'offsetWidth', { value: 100 });
        Object.defineProperty(wrapper.element, 'offsetHeight', { value: 100 });

        return wrapper;
    };

    const clickAt = (wrapper, percent) => wrapper.trigger('click', { pageX: percent });

    const press = (wrapper, code, handleIndex = 0) => wrapper.findAll('[role="slider"]')[handleIndex].trigger('keydown', { code });

    const emittedValues = (wrapper) => (wrapper.emitted('update:modelValue') ?? []).map(([value]) => value);

    describe('with step', () => {
        it('should select min when clicking near the start', async () => {
            const wrapper = mountSlider({ modelValue: 60, step: 20 });

            await clickAt(wrapper, 3);

            expect(wrapper.props('modelValue')).toBe(0);
        });

        it('should select max when clicking near the end', async () => {
            const wrapper = mountSlider({ modelValue: 40, step: 20 });

            await clickAt(wrapper, 97);

            expect(wrapper.props('modelValue')).toBe(100);
        });

        it('should snap to the nearest step on either side of the click', async () => {
            const wrapper = mountSlider({ modelValue: 60, step: 20 });

            await clickAt(wrapper, 21);
            expect(wrapper.props('modelValue')).toBe(20);

            await clickAt(wrapper, 39);
            expect(wrapper.props('modelValue')).toBe(40);
        });

        it('should keep the steps aligned to min when the value is between steps', async () => {
            const wrapper = mountSlider({ modelValue: 30, step: 20 });

            await clickAt(wrapper, 3);
            expect(wrapper.props('modelValue')).toBe(0);

            await clickAt(wrapper, 58);
            expect(wrapper.props('modelValue')).toBe(60);
        });

        it('should keep the steps aligned to a non-zero min', async () => {
            const wrapper = mountSlider({ modelValue: 5, min: 5, max: 45, step: 10 });

            await clickAt(wrapper, 70);

            expect(wrapper.props('modelValue')).toBe(35);
        });

        it('should stop at the last step when the range is not a multiple of the step', async () => {
            const wrapper = mountSlider({ modelValue: 0, max: 10, step: 3 });

            await clickAt(wrapper, 100);
            expect(wrapper.props('modelValue')).toBe(9);

            await press(wrapper, 'Home');
            await press(wrapper, 'End');
            expect(wrapper.props('modelValue')).toBe(9);
        });

        it('should select max when it is closer than the last step', async () => {
            const wrapper = mountSlider({ modelValue: 0, max: 11, step: 3 });

            await clickAt(wrapper, 100);

            expect(wrapper.props('modelValue')).toBe(11);
        });

        it('should not go past a max with more decimals than the step', async () => {
            const wrapper = mountSlider({ modelValue: 0, max: 10.5, step: 1 });

            await clickAt(wrapper, 100);
            expect(wrapper.props('modelValue')).toBe(10.5);

            await press(wrapper, 'Home');
            await press(wrapper, 'End');
            expect(wrapper.props('modelValue')).toBe(10.5);
        });

        it('should keep the steps aligned after End', async () => {
            const wrapper = mountSlider({ modelValue: 0, max: 11, step: 3 });

            await press(wrapper, 'End');
            await clickAt(wrapper, 2);

            expect(wrapper.props('modelValue')).toBe(0);
        });

        it('should emit exact values for a decimal step', async () => {
            const wrapper = mountSlider({ modelValue: 0, max: 1, step: 0.1 });

            await clickAt(wrapper, 31);
            expect(wrapper.props('modelValue')).toBe(0.3);

            await press(wrapper, 'ArrowRight');
            expect(wrapper.props('modelValue')).toBe(0.4);
        });

        it('should support steps with more than two decimals', async () => {
            const wrapper = mountSlider({ modelValue: 0, max: 1, step: 0.005 });

            await clickAt(wrapper, 12.3);

            expect(wrapper.props('modelValue')).toBe(0.125);
        });

        it('should snap to the nearest step in vertical mode', async () => {
            const wrapper = mountSlider({ modelValue: 0, step: 25, orientation: 'vertical' });

            await wrapper.trigger('click', { pageY: 20 });

            expect(wrapper.props('modelValue')).toBe(75);
        });

        it('should not change a value between steps until the user interacts', () => {
            const wrapper = mountSlider({ modelValue: 30, step: 20 });

            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect(wrapper.find('[role="slider"]').attributes('aria-valuenow')).toBe('30');
        });
    });

    describe('without step', () => {
        it('should round to the nearest whole number', async () => {
            const wrapper = mountSlider({ modelValue: 1, min: 1, max: 3 });

            await clickAt(wrapper, 98);
            expect(wrapper.props('modelValue')).toBe(3);

            await clickAt(wrapper, 30);
            expect(wrapper.props('modelValue')).toBe(2);
        });

        it('should follow the pointer while dragging', async () => {
            const wrapper = mountSlider({ modelValue: 1, min: 1, max: 3 });

            await wrapper.find('[role="slider"]').trigger('mousedown');
            document.dispatchEvent(Object.assign(new MouseEvent('mousemove'), { pageX: 100 }));
            document.dispatchEvent(Object.assign(new MouseEvent('mousemove'), { pageX: 95 }));
            document.dispatchEvent(new MouseEvent('mouseup'));

            expect(emittedValues(wrapper)).toEqual([3]);
        });
    });

    describe('emitting', () => {
        it('should not emit when clicking on the current value', async () => {
            const wrapper = mountSlider({ modelValue: 40, step: 20 });

            await clickAt(wrapper, 45);

            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect(wrapper.emitted('change')).toBeUndefined();
        });

        it('should emit only when the value changes while dragging', async () => {
            const wrapper = mountSlider({ modelValue: 0, step: 20 });

            await wrapper.find('[role="slider"]').trigger('mousedown');

            for (const pageX of [5, 15, 25, 35, 45]) {
                document.dispatchEvent(Object.assign(new MouseEvent('mousemove'), { pageX }));
            }

            document.dispatchEvent(new MouseEvent('mouseup'));

            expect(emittedValues(wrapper)).toEqual([20, 40]);
            expect(wrapper.emitted('slideend')).toHaveLength(1);
        });

        it('should not emit when pressing Home at min', async () => {
            const wrapper = mountSlider({ modelValue: 0 });

            await press(wrapper, 'Home');

            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
        });

        it('should emit min when the model is empty', async () => {
            const wrapper = mountSlider({ modelValue: null, step: 20 });

            await clickAt(wrapper, 3);

            expect(emittedValues(wrapper)).toEqual([0]);
        });

        it('should not emit when the moved range handle keeps its value', async () => {
            const wrapper = mountSlider({ modelValue: [20, 80], step: 20, range: true });

            await press(wrapper, 'End', 1);
            await press(wrapper, 'Home', 0);

            expect(wrapper.emitted('update:modelValue')).toEqual([[[20, 100]], [[0, 100]]]);

            await press(wrapper, 'End', 1);
            await press(wrapper, 'Home', 0);

            expect(wrapper.emitted('update:modelValue')).toHaveLength(2);
        });
    });

    describe('keyboard', () => {
        it('should move by one step with the arrow keys', async () => {
            const wrapper = mountSlider({ modelValue: 40, step: 20 });

            await press(wrapper, 'ArrowRight');
            expect(wrapper.props('modelValue')).toBe(60);

            await press(wrapper, 'ArrowDown');
            await press(wrapper, 'ArrowLeft');
            expect(wrapper.props('modelValue')).toBe(20);
        });

        it('should move to the next step when the value is between steps', async () => {
            const wrapper = mountSlider({ modelValue: 30, step: 20 });

            await press(wrapper, 'ArrowRight');
            expect(wrapper.props('modelValue')).toBe(40);

            await wrapper.setProps({ modelValue: 30 });
            await press(wrapper, 'ArrowLeft');
            expect(wrapper.props('modelValue')).toBe(20);
        });

        it('should not emit when the value is already at the bound', async () => {
            const wrapper = mountSlider({ modelValue: 100, step: 20 });

            await press(wrapper, 'ArrowRight');
            await press(wrapper, 'PageUp');

            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
        });

        it('should move by ten steps with PageUp and PageDown', async () => {
            const wrapper = mountSlider({ modelValue: 0, max: 200, step: 5 });

            await press(wrapper, 'PageUp');
            expect(wrapper.props('modelValue')).toBe(50);

            await press(wrapper, 'PageDown');
            expect(wrapper.props('modelValue')).toBe(0);
        });

        it('should clamp PageUp to the last step', async () => {
            const wrapper = mountSlider({ modelValue: 40, step: 20 });

            await press(wrapper, 'PageUp');

            expect(wrapper.props('modelValue')).toBe(100);
        });

        it('should select min and max with Home and End', async () => {
            const wrapper = mountSlider({ modelValue: 50 });

            await press(wrapper, 'End');
            expect(wrapper.props('modelValue')).toBe(100);

            await press(wrapper, 'Home');
            expect(wrapper.props('modelValue')).toBe(0);
        });
    });

    describe('range', () => {
        it('should snap the moved handle to the nearest step', async () => {
            const wrapper = mountSlider({ modelValue: [20, 80], step: 20, range: true });

            await press(wrapper, 'ArrowRight', 0);
            expect(wrapper.props('modelValue')).toEqual([40, 80]);

            await press(wrapper, 'ArrowLeft', 1);
            expect(wrapper.props('modelValue')).toEqual([40, 60]);
        });

        it('should move by ten steps with PageUp without a step', async () => {
            const wrapper = mountSlider({ modelValue: [0, 50], range: true });

            await press(wrapper, 'PageUp', 0);
            expect(wrapper.props('modelValue')).toEqual([10, 50]);

            await press(wrapper, 'PageDown', 1);
            expect(wrapper.props('modelValue')).toEqual([10, 40]);
        });
    });

    describe('inverted', () => {
        const styleOf = (wrapper, selector) => wrapper.find(selector).element.style;

        it('should place max at the start', () => {
            const wrapper = mountSlider({ modelValue: 25, inverted: true });

            expect(styleOf(wrapper, '[role="slider"]').insetInlineStart).toBe('75%');
            expect(styleOf(wrapper, '.p-slider-range').insetInlineStart).toBe('75%');
            expect(styleOf(wrapper, '.p-slider-range').width).toBe('25%');
        });

        it('should place max at the top when vertical', () => {
            const wrapper = mountSlider({ modelValue: 25, inverted: true, orientation: 'vertical' });

            expect(styleOf(wrapper, '[role="slider"]').bottom).toBe('75%');
            expect(styleOf(wrapper, '.p-slider-range').bottom).toBe('75%');
            expect(styleOf(wrapper, '.p-slider-range').height).toBe('25%');
        });

        it('should place the range between the handles', () => {
            const wrapper = mountSlider({ modelValue: [20, 60], inverted: true, range: true });
            const [start, end] = wrapper.findAll('[role="slider"]');

            expect(start.element.style.insetInlineStart).toBe('80%');
            expect(end.element.style.insetInlineStart).toBe('40%');
            expect(styleOf(wrapper, '.p-slider-range').insetInlineStart).toBe('40%');
            expect(styleOf(wrapper, '.p-slider-range').width).toBe('40%');
        });

        it('should not set a start offset on the range when not inverted', () => {
            const wrapper = mountSlider({ modelValue: 25 });

            expect(styleOf(wrapper, '.p-slider-range').insetInlineStart).toBe('');
            expect(styleOf(wrapper, '.p-slider-range').width).toBe('25%');
        });

        it('should select the value under the pointer', async () => {
            const wrapper = mountSlider({ modelValue: 50, inverted: true });

            await clickAt(wrapper, 3);
            expect(wrapper.props('modelValue')).toBe(97);

            await clickAt(wrapper, 70);
            expect(wrapper.props('modelValue')).toBe(30);
        });

        it('should select the value under the pointer when vertical', async () => {
            const wrapper = mountSlider({ modelValue: 50, inverted: true, orientation: 'vertical' });

            await wrapper.trigger('click', { pageY: 20 });

            expect(wrapper.props('modelValue')).toBe(20);
        });
    });

    describe('arrow key direction', () => {
        const pressAll = async (wrapper, codes) => {
            for (const code of codes) await press(wrapper, code);

            return emittedValues(wrapper);
        };

        const rtl = (wrapper) => {
            wrapper.element.style.direction = 'rtl';

            return wrapper;
        };

        it('should move the handle the way the arrow points when inverted', async () => {
            const wrapper = mountSlider({ modelValue: 50, inverted: true });

            expect(await pressAll(wrapper, ['ArrowRight', 'ArrowLeft', 'ArrowLeft', 'ArrowUp', 'ArrowDown'])).toEqual([49, 50, 51, 52, 51]);
        });

        it('should flip up and down when inverted and vertical', async () => {
            const wrapper = mountSlider({ modelValue: 50, inverted: true, orientation: 'vertical' });

            expect(await pressAll(wrapper, ['ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowLeft'])).toEqual([49, 50, 51, 52, 51]);
        });

        it('should flip left and right in RTL', async () => {
            const wrapper = rtl(mountSlider({ modelValue: 50 }));

            expect(await pressAll(wrapper, ['ArrowLeft', 'ArrowRight', 'ArrowRight', 'ArrowUp', 'ArrowDown'])).toEqual([51, 50, 49, 50, 49]);
        });

        it('should not flip left and right when inverted in RTL', async () => {
            const wrapper = rtl(mountSlider({ modelValue: 50, inverted: true }));

            expect(await pressAll(wrapper, ['ArrowRight', 'ArrowLeft'])).toEqual([51, 50]);
        });

        it('should keep up and down in RTL when vertical', async () => {
            const wrapper = rtl(mountSlider({ modelValue: 50, orientation: 'vertical' }));

            expect(await pressAll(wrapper, ['ArrowUp', 'ArrowDown'])).toEqual([51, 50]);
        });
    });

    describe('disabled', () => {
        it('should remove the handle from the tab order', () => {
            const wrapper = mountSlider({ modelValue: 40, disabled: true });
            const handle = wrapper.find('[role="slider"]');

            expect(handle.attributes('tabindex')).toBe('-1');
            expect(handle.attributes('aria-disabled')).toBe('true');
        });

        it('should remove both range handles from the tab order', () => {
            const wrapper = mountSlider({ modelValue: [20, 60], range: true, disabled: true });

            wrapper.findAll('[role="slider"]').forEach((handle) => {
                expect(handle.attributes('tabindex')).toBe('-1');
                expect(handle.attributes('aria-disabled')).toBe('true');
            });
        });

        it('should keep the tabindex when enabled', () => {
            const wrapper = mountSlider({ modelValue: 40, tabindex: 2 });

            expect(wrapper.find('[role="slider"]').attributes('tabindex')).toBe('2');
        });

        it('should ignore keyboard input', async () => {
            const wrapper = mountSlider({ modelValue: 40, disabled: true });

            for (const code of ['ArrowRight', 'ArrowLeft', 'PageUp', 'PageDown', 'Home', 'End']) {
                await press(wrapper, code);
            }

            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
            expect(wrapper.props('modelValue')).toBe(40);
        });

        it('should ignore keyboard input on range handles', async () => {
            const wrapper = mountSlider({ modelValue: [20, 60], range: true, disabled: true });

            await press(wrapper, 'ArrowRight', 0);
            await press(wrapper, 'ArrowLeft', 1);

            expect(wrapper.emitted('update:modelValue')).toBeUndefined();
        });
    });

    describe('ticks', () => {
        let observers;

        class ResizeObserverStub {
            constructor(callback) {
                this.callback = callback;
                this.disconnected = false;
                observers.push(this);
            }

            observe() {}

            disconnect() {
                this.disconnected = true;
            }
        }

        // jsdom has no layout, so the slider's measured length comes from here. Like a real 3px track, the cross
        // axis is thin, and which axis is long follows the orientation class the DOM currently has.
        const size = { width: 400, height: 400 };
        const isVertical = (el) => el.classList.contains('p-slider-vertical');

        beforeEach(() => {
            observers = [];
            Object.assign(size, { width: 400, height: 400 });
            vi.stubGlobal('ResizeObserver', ResizeObserverStub);
            vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function () {
                return isVertical(this) ? 3 : size.width;
            });
            vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function () {
                return isVertical(this) ? size.height : 3;
            });
        });

        afterEach(() => {
            vi.unstubAllGlobals();
            vi.restoreAllMocks();
        });

        const mountTicks = async (props) => {
            const wrapper = mount(Slider, {
                // the plugin, not the global $primevue mock: <script setup> reads the config during setup
                global: { plugins: [PrimeVue] },
                props: {
                    ticks: true,
                    ...props,
                    'onUpdate:modelValue': (value) => wrapper.setProps({ modelValue: value })
                }
            });

            await wrapper.vm.$nextTick();

            return wrapper;
        };

        const resize = async (wrapper, width) => {
            size.width = width;
            observers.forEach((observer) => observer.callback());
            await wrapper.vm.$nextTick();
        };

        const ticksOf = (wrapper) => wrapper.findAll('.p-slider-tick');
        const activeTicks = (wrapper) => ticksOf(wrapper).map((tick) => tick.classes().includes('p-slider-tick-active'));
        const offsets = (wrapper, property = 'insetInlineStart') => ticksOf(wrapper).map((tick) => tick.element.style[property]);

        it('should not render ticks by default', async () => {
            const wrapper = await mountTicks({ modelValue: 50, step: 25, ticks: false });

            expect(wrapper.find('.p-slider-ticks').exists()).toBe(false);
        });

        it('should render a tick at every step, including min and max', async () => {
            const wrapper = await mountTicks({ modelValue: 50, step: 25 });

            expect(offsets(wrapper)).toEqual(['0%', '25%', '50%', '75%', '100%']);
        });

        it('should use a step of 1 when no step is set', async () => {
            const wrapper = await mountTicks({ modelValue: 2, min: 0, max: 10 });

            expect(ticksOf(wrapper)).toHaveLength(11);
        });

        it('should stop at the last step when the range is not a multiple of the step', async () => {
            const wrapper = await mountTicks({ modelValue: 0, min: 0, max: 10, step: 3 });

            expect(wrapper.vm.tickValues).toEqual([0, 3, 6, 9]);
        });

        it('should keep decimal steps exact', async () => {
            const wrapper = await mountTicks({ modelValue: 0, min: 0, max: 1, step: 0.1 });

            expect(wrapper.vm.tickValues).toEqual([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]);
        });

        it('should align the ticks to a non-zero min', async () => {
            const wrapper = await mountTicks({ modelValue: 5, min: 5, max: 25, step: 10 });

            expect(wrapper.vm.tickValues).toEqual([5, 15, 25]);
            expect(offsets(wrapper)).toEqual(['0%', '50%', '100%']);
        });

        it('should render no ticks when max is not greater than min', async () => {
            const wrapper = await mountTicks({ modelValue: 0, min: 10, max: 10 });

            expect(wrapper.find('.p-slider-ticks').exists()).toBe(false);
        });

        it('should render no ticks when the step is larger than the range', async () => {
            const wrapper = await mountTicks({ modelValue: 0, min: 0, max: 10, step: 20 });

            expect(wrapper.find('.p-slider-ticks').exists()).toBe(false);
        });

        describe('density', () => {
            it('should hide the ticks when the steps are closer than 8px', async () => {
                const wrapper = await mountTicks({ modelValue: 50 }); // 100 steps on 400px is 4px apart

                expect(wrapper.find('.p-slider-ticks').exists()).toBe(false);
            });

            it('should show the ticks when the steps are exactly 8px apart', async () => {
                const wrapper = await mountTicks({ modelValue: 50, step: 2 }); // 50 steps on 400px

                expect(ticksOf(wrapper)).toHaveLength(51);
            });

            it('should show and hide the ticks as the slider is resized', async () => {
                const wrapper = await mountTicks({ modelValue: 50, step: 10 });

                expect(ticksOf(wrapper)).toHaveLength(11);

                await resize(wrapper, 60);
                expect(ticksOf(wrapper)).toHaveLength(0);

                await resize(wrapper, 100);
                expect(ticksOf(wrapper)).toHaveLength(11);
            });

            it('should measure the height when vertical', async () => {
                size.width = 6;
                size.height = 400;

                const wrapper = await mountTicks({ modelValue: 50, step: 10, orientation: 'vertical' });

                expect(ticksOf(wrapper)).toHaveLength(11);
            });

            it('should measure the new length after the orientation changes', async () => {
                const wrapper = await mountTicks({ modelValue: 50, step: 10 });

                expect(ticksOf(wrapper)).toHaveLength(11);

                await wrapper.setProps({ orientation: 'vertical' });
                await wrapper.vm.$nextTick();
                expect(ticksOf(wrapper)).toHaveLength(11);

                size.width = 60;
                await wrapper.setProps({ orientation: 'horizontal' });
                await wrapper.vm.$nextTick();
                expect(ticksOf(wrapper)).toHaveLength(0);
            });

            it('should render nothing before the slider is measured', async () => {
                size.width = 0;

                const wrapper = await mountTicks({ modelValue: 50, step: 25 });

                expect(wrapper.find('.p-slider-ticks').exists()).toBe(false);
            });

            it('should only observe the size while ticks are on', async () => {
                const wrapper = await mountTicks({ modelValue: 50, step: 25, ticks: false });

                expect(observers).toHaveLength(0);

                await wrapper.setProps({ ticks: true });
                expect(observers).toHaveLength(1);
                expect(ticksOf(wrapper)).toHaveLength(5);

                await wrapper.setProps({ ticks: false });
                expect(observers[0].disconnected).toBe(true);
                expect(ticksOf(wrapper)).toHaveLength(0);
            });

            it('should stop observing when unmounted', async () => {
                const wrapper = await mountTicks({ modelValue: 50, step: 25 });

                wrapper.unmount();

                expect(observers[0].disconnected).toBe(true);
            });
        });

        it('should mark the ticks up to the value as active', async () => {
            const wrapper = await mountTicks({ modelValue: 50, step: 25 });

            expect(activeTicks(wrapper)).toEqual([true, true, true, false, false]);
            expect(ticksOf(wrapper)[2].attributes('data-p-active')).toBe('true');
            expect(ticksOf(wrapper)[3].attributes('data-p-active')).toBe('false');
        });

        it('should mark the ticks between the range handles as active', async () => {
            const wrapper = await mountTicks({ modelValue: [25, 75], range: true, step: 25 });

            expect(activeTicks(wrapper)).toEqual([false, true, true, true, false]);
        });

        it('should mark the ticks between crossed range handles as active', async () => {
            const wrapper = await mountTicks({ modelValue: [75, 25], range: true, step: 25 });

            expect(activeTicks(wrapper)).toEqual([false, true, true, true, false]);
        });

        it('should update the active ticks when the value changes', async () => {
            const wrapper = await mountTicks({ modelValue: 0, step: 25 });

            await wrapper.find('[role="slider"]').trigger('keydown', { code: 'End' });

            expect(activeTicks(wrapper)).toEqual([true, true, true, true, true]);
        });

        it('should place the ticks from the end when inverted', async () => {
            const wrapper = await mountTicks({ modelValue: 50, step: 25, inverted: true });

            expect(offsets(wrapper)).toEqual(['100%', '75%', '50%', '25%', '0%']);
        });

        it('should place the ticks from the bottom when vertical', async () => {
            const wrapper = await mountTicks({ modelValue: 50, step: 50, orientation: 'vertical' });

            expect(offsets(wrapper, 'bottom')).toEqual(['0%', '50%', '100%']);
        });

        it('should hide the ticks from assistive technology', async () => {
            const wrapper = await mountTicks({ modelValue: 50, step: 50 });

            expect(wrapper.find('.p-slider-ticks').attributes('aria-hidden')).toBe('true');
        });

        it('should position the ticks layer inline only when unstyled', async () => {
            const styled = await mountTicks({ modelValue: 50, step: 50 });
            const unstyled = await mountTicks({ modelValue: 50, step: 50, unstyled: true });

            expect(styled.find('[data-pc-section="ticks"]').element.style.position).toBe('');
            expect(unstyled.find('[data-pc-section="ticks"]').element.style.position).toBe('absolute');
            expect(unstyled.find('[data-pc-section="ticks"]').element.style.inset).toBe('0');
        });

        it('should select the step under the pointer when a tick is clicked', async () => {
            const wrapper = await mountTicks({ modelValue: 0, step: 25 });

            wrapper.element.getBoundingClientRect = () => ({ left: 0, top: 0 });
            await ticksOf(wrapper)[3].trigger('click', { pageX: 300 });

            expect(wrapper.props('modelValue')).toBe(75);
        });

        it('should pass the tick value and active state to pass-through', async () => {
            const wrapper = await mountTicks({
                modelValue: 50,
                step: 50,
                pt: {
                    ticks: { 'data-layer': 'yes' },
                    tick: ({ context }) => ({ 'data-value': context.value, 'data-active': context.active })
                }
            });

            expect(wrapper.find('.p-slider-ticks').attributes('data-layer')).toBe('yes');
            expect(ticksOf(wrapper).map((tick) => [tick.attributes('data-value'), tick.attributes('data-active')])).toEqual([
                ['0', 'true'],
                ['50', 'true'],
                ['100', 'false']
            ]);
        });
    });
});
