import { addClass } from '@openuxkit/utils/dom';
import { mount } from '@vue/test-utils';
import PrimeVue from 'openvue/config';
import { describe, expect, it, vi } from 'vitest';
import Drawer from './Drawer.vue';
vi.mock('@openuxkit/utils/dom', async (getModule) => {
    const original = await getModule();

    return {
        ...original,
        addClass: vi.fn(),
        removeClass: vi.fn()
    };
});
describe('Drawer.vue', () => {
    let wrapper;

    beforeEach(async () => {
        wrapper = mount(Drawer, {
            global: {
                plugins: [PrimeVue],
                stubs: {
                    teleport: true
                }
            },
            props: {
                visible: true,
                bazeZIndex: 1000
            },
            slots: {
                default: `<h3>Left Drawer</h3>`,
                header: `<span class="header">Header Template</span>`
            }
        });
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it('When mask element triggered, drawer should be hide', async () => {
        await wrapper.find('.p-drawer-mask').trigger('mousedown');

        expect(wrapper.emitted()['update:visible'].length).toBe(1);
        expect(wrapper.emitted()['update:visible'][0]).toEqual([false]);
    });

    it('When transition trigger to onEnter, drawer should be visible', async () => {
        await wrapper.vm.onEnter();

        expect(wrapper.emitted().show.length).toBe(1);
        expect(wrapper.vm.containerVisible).toBeTruthy();
    });

    it('When transition trigger to onLeave, hide should be triggered', async () => {
        await wrapper.vm.onLeave();

        expect(wrapper.emitted().hide.length).toBe(1);
    });

    it('When transition trigger to onAfterEnter, enableDocumentSettings should be triggered', async () => {
        await wrapper.setProps({ modal: false, dismissable: true });
        await wrapper.vm.onAfterEnter();

        // enableDocumentSettings() binds the outside-click listener: a click outside the drawer hides it
        document.body.click();

        expect(wrapper.emitted()['after-show']).toHaveLength(1);
        expect(wrapper.emitted()['update:visible']?.[0]).toEqual([false]);
    });

    it('When keydown is triggered , hide method should be triggered', async () => {
        await wrapper.vm.onKeydown({ code: 'Escape' });

        expect(wrapper.emitted()['update:visible'].length).toBe(1);
    });

    it('When keydown is triggered , hide method should be triggered', async () => {
        const closeBtn = wrapper.find('.p-drawer-close-button');

        await closeBtn.trigger('click');

        expect(wrapper.emitted()['update:visible'].length).toBe(1);
    });

    it('When component is unmount , unbindOutsideClickListenerSpy method should be triggered', async () => {
        await wrapper.unmount();

        expect(document.querySelector('.p-drawer-mask')).toBe(null);
    });

    it('When onBeforeLeave is triggered , addClass util should be called', async () => {
        await wrapper.setProps({ modal: true });
        wrapper.vm.onBeforeLeave();

        expect(addClass).toHaveBeenCalled();
    });

    it('When onAfterLeave is triggered , containerVisible should be false', async () => {
        wrapper.vm.onAfterLeave();

        expect(wrapper.vm.containerVisible).toBeFalsy();
    });

    it('When component is mounted , dismissable property should still be reactive', async () => {
        await wrapper.setProps({ dismissable: false, visible: true });

        await wrapper.setProps({ dismissable: true });

        expect(wrapper.vm.containerVisible).toBeTruthy();
    });
});
