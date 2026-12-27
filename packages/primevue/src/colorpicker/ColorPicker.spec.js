import { mount } from '@vue/test-utils';
import PrimeVue from 'openvue/config';
import ColorPicker from './ColorPicker.vue';

describe('ColorPicker.vue', () => {
    let wrapper;

    beforeEach(() => {
        wrapper = mount(ColorPicker, {
            global: {
                plugins: [PrimeVue],
                stubs: {
                    teleport: true
                }
            },
            props: {
                modelValue: null
            }
        });
    });

    it('should exist', () => {
        expect(wrapper.find('.p-colorpicker.p-component').exists()).toBe(true);
        expect(wrapper.find('input.p-colorpicker-preview').exists()).toBe(true);
    });

    it('should input click triggered', async () => {
        const input = wrapper.find('input.p-colorpicker-preview');
        const onInputClick = vi.spyOn(wrapper.vm, 'onInputClick');

        await input.trigger('click');

        expect(onInputClick).toHaveBeenCalled();
        expect(wrapper.find('.p-colorpicker-panel').exists()).toBe(true);
        expect(wrapper.find('.p-colorpicker-color-selector').exists()).toBe(true);
        expect(wrapper.find('.p-colorpicker-hue').exists()).toBe(true);
    });

    it('should mouse events triggered', async () => {
        const input = wrapper.find('input.p-colorpicker-preview');

        await input.trigger('click');

        const onColorMousedown = vi.spyOn(wrapper.vm, 'onColorMousedown');
        const onHueMousedown = vi.spyOn(wrapper.vm, 'onHueMousedown');
        const event = { pageX: 100, pageY: 120, preventDefault: () => {} };
        const event2 = { pageX: 70, pageY: 20, preventDefault: () => {} };

        wrapper.vm.onColorMousedown(event);

        expect(onColorMousedown).toHaveBeenCalled();
        expect(wrapper.find('input.p-colorpicker-preview').element.style.backgroundColor).not.toBe('rgb(255, 0, 0)');

        wrapper.vm.onHueMousedown(event2);

        expect(onHueMousedown).toHaveBeenCalled();
        expect(wrapper.find('input.p-colorpicker-preview').element.style.backgroundColor).not.toBe('rgb(255, 0, 0)');
    });

    describe('hex format', () => {
        const previewColor = () => wrapper.find('input.p-colorpicker-preview').element.style.backgroundColor;

        it.each([
            ['fff', 'rgb(255, 255, 255)'],
            ['#fff', 'rgb(255, 255, 255)'],
            ['f80', 'rgb(255, 136, 0)'],
            ['ff8800', 'rgb(255, 136, 0)'],
            ['#ff8800', 'rgb(255, 136, 0)']
        ])('should show %s as %s', async (modelValue, expected) => {
            await wrapper.setProps({ modelValue });

            expect(previewColor()).toBe(expected);
        });

        it('should support a 3-digit defaultColor', () => {
            wrapper = mount(ColorPicker, { global: { plugins: [PrimeVue] }, props: { defaultColor: '0f0' } });

            expect(previewColor()).toBe('rgb(0, 255, 0)');
        });
    });
});
