import { mount } from '@vue/test-utils';
import { ZIndex } from '@openuxkit/utils/zindex';
import PrimeVue from 'openvue/config';
import Image from './Image.vue';

describe('Image.vue', () => {
    it('should exist', () => {
        const wrapper = mount(Image, {
            global: {
                plugins: [PrimeVue],
                stubs: {
                    teleport: true
                }
            },
            props: {
                src: 'images/galleria/galleria1.jpg'
            }
        });

        expect(wrapper.find('.p-image.p-component').exists()).toBe(true);
        expect(wrapper.find('.p-image.p-component img').attributes().src).toBe('images/galleria/galleria1.jpg');
    });

    it('should preview', async () => {
        const wrapper = mount(Image, {
            global: {
                plugins: [PrimeVue],
                stubs: {
                    teleport: true
                }
            },
            props: {
                src: 'images/galleria/galleria1.jpg',
                preview: true
            }
        });

        expect(wrapper.find('.p-image-preview').exists()).toBe(true);
        expect(wrapper.find('.p-image-toolbar').exists()).toBe(false);
        expect(wrapper.find('.p-image-preview-mask').exists()).toBe(true);

        await wrapper.setData({ maskVisible: true });

        expect(wrapper.find('.p-image-mask').exists()).toBe(true);
        expect(wrapper.find('.p-image-toolbar').exists()).toBe(true);
    });

    describe('preview overlay lifecycle', () => {
        const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
        const mountPreview = () =>
            mount(Image, {
                global: { plugins: [PrimeVue], stubs: { teleport: true, transition: false } },
                props: { src: 'images/galleria/galleria1.jpg', preview: true }
            });

        const open = async (wrapper) => {
            await wrapper.find('.p-image-preview-mask').trigger('click');
            await wait(40); // the original image is shown 25ms after the mask
        };

        const close = async (wrapper) => {
            await wrapper.find('.p-image-close-button').trigger('click');
            await wait(40); // leave transition (no CSS durations in jsdom) runs on the next frames
        };

        it('should release the mask z-index when the preview closes', async () => {
            const wrapper = mountPreview();
            const before = ZIndex.getCurrent();

            await open(wrapper);
            const first = ZIndex.get(wrapper.find('.p-image-mask').element);

            expect(first).toBeGreaterThan(0);
            await close(wrapper);

            expect(wrapper.find('.p-image-mask').exists()).toBe(false);
            expect(ZIndex.getCurrent()).toBe(before);

            await open(wrapper);
            expect(ZIndex.get(wrapper.find('.p-image-mask').element)).toBe(first);
            wrapper.unmount();
        });

        it('should release the mask z-index and body scroll when unmounted while the preview is open', async () => {
            const wrapper = mountPreview();
            const before = ZIndex.getCurrent();

            await open(wrapper);
            expect(ZIndex.getCurrent()).toBeGreaterThan(before);
            expect(document.body.classList.contains('p-overflow-hidden')).toBe(true);

            wrapper.unmount();

            expect(ZIndex.getCurrent()).toBe(before);
            expect(document.body.classList.contains('p-overflow-hidden')).toBe(false);
        });
    });
});
