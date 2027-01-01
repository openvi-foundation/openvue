import { enableAutoUnmount, mount } from '@vue/test-utils';
import PrimeVue from 'openvue/config';
import { blockBodyScroll, unblockBodyScroll } from 'openvue/utils';
import { nextTick } from 'vue';
import BlockUI from '../blockui/BlockUI.vue';
import Dialog from '../dialog/Dialog.vue';
import Drawer from '../drawer/Drawer.vue';
import Galleria from '../galleria/Galleria.vue';
import Image from '../image/Image.vue';

// Real Teleport and Transition, so the enter and leave hooks run in the order Vue runs them in the browser.
const open = async (component, props = {}) => {
    const wrapper = mount(component, { global: { plugins: [PrimeVue], stubs: { teleport: false, transition: false } }, attachTo: document.body, props });

    await settle();

    return wrapper;
};

const settle = () => new Promise((resolve) => setTimeout(resolve, 100));
const isBlocked = () => document.body.classList.contains('p-overflow-hidden');

enableAutoUnmount(afterEach);

describe('body scroll', () => {
    it('stays blocked until the last modal Dialog is closed', async () => {
        const outer = await open(Dialog, { visible: true, modal: true });
        const inner = await open(Dialog, { visible: true, modal: true });

        await inner.setProps({ visible: false });
        await settle();
        expect(isBlocked()).toBe(true);

        // Unmounting releases a second time, which must not affect the other Dialog
        inner.unmount();
        expect(isBlocked()).toBe(true);

        await outer.setProps({ visible: false });
        await settle();
        expect(isBlocked()).toBe(false);
    });

    it('is released in any order', async () => {
        const outer = await open(Dialog, { visible: true, modal: true });
        const inner = await open(Dialog, { visible: true, modal: true });

        outer.unmount();
        expect(isBlocked()).toBe(true);

        inner.unmount();
        expect(isBlocked()).toBe(false);
    });

    it.each([
        ['Drawer', Drawer, { visible: false, blockScroll: true }],
        ['Dialog', Dialog, { visible: false, modal: true }],
        ['Galleria', Galleria, { visible: false, fullScreen: true }]
    ])('stays blocked when a %s that was never opened is unmounted', async (name, component, props) => {
        await open(Dialog, { visible: true, modal: true });
        const closed = await open(component, props);

        closed.unmount();
        expect(isBlocked()).toBe(true);
    });

    it('stays blocked by a Dialog when a full screen BlockUI ends', async () => {
        await open(Dialog, { visible: true, modal: true });
        const block = await open(BlockUI, { blocked: true, fullScreen: true });

        block.unmount();
        expect(isBlocked()).toBe(true);
    });

    it('is released when the props of an open Dialog have changed', async () => {
        const dialog = await open(Dialog, { visible: true, modal: true });

        expect(isBlocked()).toBe(true);
        await dialog.setProps({ modal: false });
        await dialog.setProps({ visible: false });
        await settle();
        expect(isBlocked()).toBe(false);
    });

    it('is released when an Image is unmounted with its preview open', async () => {
        const image = await open(Image, { preview: true, src: 'image.png' });

        await image.find('button').trigger('click');
        await settle();
        expect(isBlocked()).toBe(true);

        image.unmount();
        expect(isBlocked()).toBe(false);
    });

    it('is released when a Drawer is unmounted while it is still opening', async () => {
        const drawer = mount(Drawer, { global: { plugins: [PrimeVue], stubs: { teleport: false, transition: false } }, attachTo: document.body, props: { visible: true, blockScroll: true } });

        await nextTick();
        expect(document.querySelector('.p-drawer-enter-active')).not.toBeNull();

        // Vue still calls the after-enter hook once the animation would have ended
        drawer.unmount();
        await settle();
        expect(isBlocked()).toBe(false);
    });

    it('can be blocked without an owner', () => {
        blockBodyScroll();
        blockBodyScroll();
        expect(isBlocked()).toBe(true);

        unblockBodyScroll();
        expect(isBlocked()).toBe(false);
    });
});
