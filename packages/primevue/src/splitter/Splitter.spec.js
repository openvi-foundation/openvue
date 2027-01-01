import { mount } from '@vue/test-utils';
import SplitterPanel from '../splitterpanel/SplitterPanel.vue';
import Splitter from './Splitter.vue';

describe('Splitter.vue', () => {
    let wrapper;

    beforeEach(() => {
        wrapper = mount(Splitter, {
            global: {
                components: {
                    SplitterPanel
                }
            },
            slots: {
                default: `
                    <SplitterPanel class="flex align-items-center justify-content-center">
                        Panel 1
                    </SplitterPanel>
                    <SplitterPanel class="flex align-items-center justify-content-center">
                        Panel 2
                    </SplitterPanel>
                `
            }
        });
    });

    it('should exist', () => {
        expect(wrapper.find('.p-splitter.p-component').exists()).toBe(true);
        expect(wrapper.find('.p-splitter').classes()).toContain('p-splitter-horizontal');
        expect(wrapper.findAll('.p-splitterpanel').length).toBe(2);
        expect(wrapper.find('.p-splitter-gutter-handle').exists()).toBe(true);
    });

    it('should mousedown', async () => {
        const gutter = wrapper.find('.p-splitter-gutter-handle').element;
        const siblings = wrapper.findAll('.p-splitterpanel');

        await wrapper.vm.onGutterMouseDown({ currentTarget: { gutter, previousElementSibling: siblings[0].element, nextElementSibling: siblings[1].element }, pageX: 123 }, 0);

        expect(wrapper.find('.p-splitter').classes()).toContain('p-splitter-horizontal');
    });

    it('should end a touch resize when the touch ends outside the gutter', async () => {
        const gutter = wrapper.find('.p-splitter-gutter');

        await gutter.trigger('touchstart', { pageX: 10, changedTouches: [{ pageX: 10 }] });
        expect(wrapper.emitted('resizestart')).toHaveLength(1);

        document.dispatchEvent(new Event('touchend'));

        expect(wrapper.emitted('resizeend')).toHaveLength(1);
        expect(wrapper.find('.p-splitter').attributes('data-p-resizing')).toBe('false');
    });

    describe('when panels change after mount', () => {
        const mountToggleable = (showSide) =>
            mount(
                {
                    components: { Splitter, SplitterPanel },
                    props: { showSide: Boolean, sideSize: { type: Number, default: 25 } },
                    template: `
                        <Splitter>
                            <SplitterPanel v-if="showSide" :size="sideSize">side</SplitterPanel>
                            <SplitterPanel :size="showSide ? 100 - sideSize : 100">main</SplitterPanel>
                        </Splitter>
                    `
                },
                { props: { showSide } }
            );

        const getPanels = (wrapper) => wrapper.findAll('.p-splitterpanel').map((panel) => [panel.text(), panel.element.style.flexBasis]);

        it('should render and size a panel added via v-if', async () => {
            const wrapper = mountToggleable(false);

            await wrapper.setProps({ showSide: true });

            expect(getPanels(wrapper)).toEqual([
                ['side', 'calc(25% - 4px)'],
                ['main', 'calc(75% - 4px)']
            ]);
        });

        it('should resize the remaining panel when a panel is removed', async () => {
            const wrapper = mountToggleable(true);

            await wrapper.setProps({ showSide: false });

            expect(getPanels(wrapper)).toEqual([['main', 'calc(100% - 0px)']]);
            expect(wrapper.findAll('.p-splitter-gutter').length).toBe(0);
        });

        it('should apply programmatic size changes', async () => {
            const wrapper = mountToggleable(true);

            await wrapper.setProps({ sideSize: 40 });

            expect(getPanels(wrapper)).toEqual([
                ['side', 'calc(40% - 4px)'],
                ['main', 'calc(60% - 4px)']
            ]);
            expect(wrapper.find('[role="separator"]').attributes('aria-valuenow')).toBe('40.0000');
        });
    });
});
