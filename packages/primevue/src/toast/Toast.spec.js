import { DOMWrapper, mount } from '@vue/test-utils';
import PrimeVue from 'openvue/config';
import ToastStyle from 'openvue/toast/style';
import Toast from './Toast.vue';

describe('Toast.vue', () => {
    let wrapper;

    beforeEach(() => {
        wrapper = mount(Toast, {
            global: {
                plugins: [PrimeVue],
                stubs: {
                    teleport: true,
                    transition: true
                }
            },
            data() {
                return {
                    messages: [{ severity: 'success', summary: 'Success Message', detail: 'Message Content', life: 3000 }]
                };
            }
        });
    });

    it('should exist', () => {
        expect(wrapper.find('.p-toast.p-component').exists()).toBe(true);
        expect(wrapper.find('.p-toast-message').classes()).toContain('p-toast-message-success');
        expect(wrapper.find('.p-toast-summary').text()).toBe('Success Message');
        expect(wrapper.find('.p-toast-detail').text()).toBe('Message Content');
    });

    it('should show grouped toast', async () => {
        await wrapper.setProps({ group: 'br' });

        expect(wrapper.find('.p-toast.p-component').exists()).toBe(true);
    });

    it('should close toast', async () => {
        await wrapper.vm.remove({ message: { severity: 'success', summary: 'Success Message', detail: 'Message Content', life: 3000 }, type: 'close' });

        expect(wrapper.emitted()['close'][0][0].message).not.toBe({});
        expect(wrapper.find('.p-toast-message').exists()).toBe(false);
    });

    it('should show multiple toast', async () => {
        await wrapper.setData({
            messages: [
                { severity: 'info', summary: 'Message 1', detail: 'Message 1 Content', life: 3000 },
                { severity: 'info', summary: 'Message 2', detail: 'Message 2 Content', life: 3000 },
                { severity: 'info', summary: 'Message 3', detail: 'Message 3 Content', life: 3000 }
            ]
        });

        expect(wrapper.findAll('.p-toast-message').length).toBe(3);
    });

    it('should close multiple toast', async () => {
        await wrapper.setData({
            messages: [
                { severity: 'info', summary: 'Message 1', detail: 'Message 1 Content', life: 3000 },
                { severity: 'info', summary: 'Message 2', detail: 'Message 2 Content', life: 3000 },
                { severity: 'info', summary: 'Message 3', detail: 'Message 3 Content', life: 3000 }
            ]
        });

        await wrapper.vm.onRemoveAllGroups();

        expect(wrapper.findAll('.p-toast-message').length).toBe(0);
    });

    it('should close grouped toast', async () => {
        await wrapper.setProps({ group: 'br' });

        await wrapper.vm.onRemoveGroup('br');

        expect(wrapper.findAll('.p-toast-message').length).toBe(0);
    });

    describe('custom icons', () => {
        it('should have custom close icon', async () => {
            await wrapper.setProps({ closeIcon: 'pi pi-discord' });
            await wrapper.setData({
                messages: [{ severity: 'info', summary: 'Message 1', detail: 'Message 1 Content', life: 3000 }]
            });

            const icon = wrapper.find('.p-toast-close-icon');

            expect(icon.classes()).toContain('pi-discord');
        });

        it('should have custom info severity icon', async () => {
            await wrapper.setProps({ infoIcon: 'pi pi-discord' });
            await wrapper.setData({
                messages: [{ severity: 'info', summary: 'Message', detail: 'Message Content', life: 3000 }]
            });

            const icon = wrapper.find('.p-toast-message-icon');

            expect(icon.classes()).toContain('pi-discord');
        });

        it('should have custom warn severity icon', async () => {
            await wrapper.setProps({ warnIcon: 'pi pi-discord' });
            await wrapper.setData({
                messages: [{ severity: 'warn', summary: 'Message', detail: 'Message Content', life: 3000 }]
            });

            const icon = wrapper.find('.p-toast-message-icon');

            expect(icon.classes()).toContain('pi-discord');
        });

        it('should have custom error severity icon', async () => {
            await wrapper.setProps({ errorIcon: 'pi pi-discord' });
            await wrapper.setData({
                messages: [{ severity: 'error', summary: 'Message', detail: 'Message Content', life: 3000 }]
            });

            const icon = wrapper.find('.p-toast-message-icon');

            expect(icon.classes()).toContain('pi-discord');
        });

        it('should have custom success severity icon', async () => {
            await wrapper.setProps({ successIcon: 'pi pi-discord' });
            await wrapper.setData({
                messages: [{ severity: 'success', summary: 'Message', detail: 'Message Content', life: 3000 }]
            });

            const icon = wrapper.find('.p-toast-message-icon');

            expect(icon.classes()).toContain('pi-discord');
        });
    });

    describe('z-index', () => {
        const container = () => document.body.querySelector('.p-toast');
        const zIndex = () => container().style.zIndex;
        const leaving = () => container().querySelectorAll('.p-toast-message').length > wrapper.vm.messages.length;

        const add = async () => {
            wrapper.vm.add({ severity: 'info', summary: 'Message' });
            await wrapper.vm.$nextTick();
        };

        const removeAll = async () => {
            wrapper.vm.onRemoveAllGroups();
            await wrapper.vm.$nextTick();
        };

        const waitForLeave = async () => {
            while (leaving()) {
                await new Promise((resolve) => setTimeout(resolve, 10));
            }
        };

        beforeEach(async () => {
            wrapper.unmount();
            wrapper = mount(Toast, {
                attachTo: document.body,
                // The hooks that manage the z-index are not called by the stubs.
                global: { plugins: [PrimeVue], stubs: { transition: false, 'transition-group': false } }
            });
            await wrapper.vm.$nextTick();
        });

        afterEach(() => {
            wrapper.unmount();
        });

        it('should be kept until the last message has left', async () => {
            await add();
            const value = zIndex();

            expect(Number(value)).toBeGreaterThan(0);

            await removeAll();
            expect(leaving()).toBe(true);
            expect(zIndex()).toBe(value);

            await waitForLeave();
            expect(zIndex()).toBe('');
        });

        it('should be kept when a message is added while the last one is leaving', async () => {
            await add();
            await removeAll();
            expect(leaving()).toBe(true);
            await add();

            await waitForLeave();
            // The cleanup used to run 200ms after the last message was removed.
            await new Promise((resolve) => setTimeout(resolve, 250));
            expect(Number(zIndex())).toBeGreaterThan(0);
        });
    });

    describe('stacked', () => {
        const messages = (life) => [1, 2, 3, 4].map((id) => ({ id, severity: 'info', summary: `Message ${id}`, life }));
        const find = (selector) => new DOMWrapper(document.body).find(selector);
        const findAll = (selector) => new DOMWrapper(document.body).findAll(selector);
        const summaries = () => findAll('.p-toast-summary').map((el) => el.text());
        const styles = () => findAll('.p-toast-message').map((el) => el.element.style);

        const mountStacked = async (props, life, slots, stubs) => {
            wrapper.unmount();
            wrapper = mount(Toast, {
                attachTo: document.body,
                // The teleport stub remounts its content on every update, which would restart the timers.
                global: { plugins: [PrimeVue], stubs: { transition: true, ...stubs } },
                props: { stacked: true, ...props },
                slots,
                data: () => ({ messages: messages(life) })
            });

            // Portal renders its content after it is mounted.
            await wrapper.vm.$nextTick();
        };

        afterEach(() => {
            wrapper.unmount();
            vi.useRealTimers();
        });

        it('should not change the default layout', () => {
            expect(wrapper.find('.p-toast').classes()).not.toContain('p-toast-stacked');
            expect(wrapper.find('.p-toast-message').attributes('style')).toBeUndefined();
        });

        it('should keep the list layout when the position is center', async () => {
            await mountStacked({ position: 'center' });

            expect(find('.p-toast').classes()).not.toContain('p-toast-stacked');
            expect(summaries()).toEqual(['Message 1', 'Message 2', 'Message 3', 'Message 4']);
        });

        it('should display messages when the position is null', async () => {
            await mountStacked({ stacked: false, position: null });
            expect(summaries()).toEqual(['Message 1', 'Message 2', 'Message 3', 'Message 4']);

            await wrapper.setProps({ stacked: true });
            expect(summaries()).toEqual(['Message 4', 'Message 3', 'Message 2', 'Message 1']);
        });

        it('should put the newest message in front', async () => {
            await mountStacked();

            expect(summaries()).toEqual(['Message 4', 'Message 3', 'Message 2', 'Message 1']);
            expect(styles().map(({ zIndex }) => zIndex)).toEqual(['4', '3', '2', '1']);
            expect(findAll('.p-toast-message-front').length).toBe(1);
            expect(findAll('.p-toast-message-behind').length).toBe(3);
        });

        it('should anchor the messages to the side of the position', async () => {
            await mountStacked({ position: 'bottom-right' });
            expect(styles()[0].bottom).toBe('0px');

            await wrapper.setProps({ position: 'top-left' });
            expect(styles()[0].top).toBe('0px');
            expect(styles()[0].bottom).toBe('');
        });

        it('should hide messages over the limit and bring them back', async () => {
            await mountStacked();
            expect(styles().map(({ visibility }) => visibility)).toEqual(['', '', '', 'hidden']);

            await find('.p-toast-close-button').trigger('click');
            expect(summaries()).toEqual(['Message 3', 'Message 2', 'Message 1']);
            expect(styles().map(({ visibility }) => visibility)).toEqual(['', '', '']);

            await wrapper.setProps({ visibleMessages: 1 });
            expect(styles().map(({ visibility }) => visibility)).toEqual(['', 'hidden', 'hidden']);
        });

        it('should only transition the visibility of messages that are being hidden', async () => {
            await mountStacked();
            const hidden = () => findAll('.p-toast-message-hidden').map((el) => el.find('.p-toast-summary').text());

            // A message that comes back must be visible right away, otherwise it does not accept the focus.
            expect(ToastStyle.style).toMatch(/\.p-toast-stacked \.p-toast-message \{\s*transition-property: translate, scale, height, opacity;/);
            expect(hidden()).toEqual(['Message 1']);
            expect(findAll('.p-toast-message')[3].attributes('data-p')).toContain('hidden');

            await find('.p-toast-close-button').trigger('click');
            expect(hidden()).toEqual([]);
        });

        it('should keep messages over the limit hidden when expanded', async () => {
            await mountStacked();
            await find('.p-toast').trigger('pointerenter');

            expect(styles().map(({ visibility }) => visibility)).toEqual(['', '', '', 'hidden']);
        });

        it('should expand on hover and collapse on leave', async () => {
            await mountStacked();
            const root = find('.p-toast');

            await root.trigger('pointerenter');
            expect(root.classes()).toContain('p-toast-expanded');
            expect(root.attributes('data-p')).toContain('expanded');
            expect(find('.p-toast-message-behind').exists()).toBe(false);

            await root.trigger('pointerleave');
            expect(root.classes()).not.toContain('p-toast-expanded');
        });

        it('should collapse when tapping outside', async () => {
            await mountStacked();
            await find('.p-toast').trigger('pointerenter');

            document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
            await wrapper.vm.$nextTick();

            expect(wrapper.vm.expanded).toBe(false);
        });

        describe('touch', () => {
            const touch = { pointerType: 'touch' };

            // The events a browser fires for a tap, including the emulated mouse events.
            const tap = async (target) => {
                const root = find('.p-toast');

                await root.trigger('pointerenter', touch);
                await target.trigger('pointerdown', touch);
                await root.trigger('pointerleave', touch);
                await root.trigger('mouseenter');
                await target.trigger('mousemove');
                await target.trigger('click');
            };

            it('should expand when a message is tapped', async () => {
                await mountStacked();
                await tap(find('.p-toast-summary'));

                expect(wrapper.vm.expanded).toBe(true);
            });

            it('should stay collapsed and keep the timers running when a message is closed', async () => {
                vi.useFakeTimers();
                await mountStacked({}, 3000);
                await tap(find('.p-toast-close-button'));

                expect(wrapper.vm.messages.length).toBe(3);
                expect(wrapper.vm.expanded).toBe(false);

                vi.advanceTimersByTime(3000);
                expect(wrapper.vm.messages.length).toBe(0);
            });

            it('should stay collapsed when a container slot closes the message', async () => {
                await mountStacked({}, undefined, { container: '<template #container="{ closeCallback }"><button class="custom-close" @click="closeCallback">Close</button></template>' });
                await tap(find('.custom-close'));

                expect(wrapper.vm.messages.length).toBe(3);
                expect(wrapper.vm.expanded).toBe(false);
            });

            it('should stay expanded when a message is closed after expanding', async () => {
                await mountStacked();
                await tap(find('.p-toast-summary'));
                await tap(find('.p-toast-close-button'));

                expect(wrapper.vm.messages.length).toBe(3);
                expect(wrapper.vm.expanded).toBe(true);
            });
        });

        it('should expand on keyboard focus only', async () => {
            await mountStacked();
            const button = find('.p-toast-close-button');
            const matches = vi.spyOn(button.element, 'matches').mockReturnValue(false);

            await button.trigger('focusin');
            expect(wrapper.vm.expanded).toBe(false);

            matches.mockReturnValue(true);
            await button.trigger('focusin');
            expect(wrapper.vm.expanded).toBe(true);

            await button.trigger('focusout');
            expect(wrapper.vm.expanded).toBe(false);
        });

        describe('keyboard focus', () => {
            let outside;

            const focusedSummary = () => document.activeElement.closest('.p-toast-message')?.querySelector('.p-toast-summary').textContent;
            const closeButton = (id) =>
                findAll('.p-toast-message')
                    .find((el) => el.find('.p-toast-summary').text() === `Message ${id}`)
                    .find('.p-toast-close-button').element;
            const visible = () =>
                findAll('.p-toast-message')
                    .filter((el) => el.element.style.visibility !== 'hidden')
                    .map((el) => el.find('.p-toast-summary').text());

            const tick = async () => {
                await wrapper.vm.$nextTick();
                await wrapper.vm.$nextTick();
            };

            // Focus is moved by the leave hook, which the transition-group stub does not call.
            const mountFocused = async (id, props) => {
                await mountStacked(props, undefined, undefined, { 'transition-group': false });
                outside.focus();
                closeButton(id).focus();
                await tick();
            };

            beforeEach(() => {
                outside = document.createElement('button');
                document.body.appendChild(outside);

                const matches = Element.prototype.matches;

                vi.spyOn(Element.prototype, 'matches').mockImplementation(function (selector) {
                    return selector === ':focus-visible' ? this === document.activeElement : matches.call(this, selector);
                });
            });

            afterEach(() => {
                vi.restoreAllMocks();
                outside.remove();
            });

            it('should move to the next older message when the focused one is closed', async () => {
                await mountFocused(4);
                closeButton(4).click();
                await tick();

                expect(focusedSummary()).toBe('Message 3');
                expect(wrapper.vm.expanded).toBe(true);
            });

            it('should move to the newer message when there is no older one', async () => {
                await mountFocused(1, { visibleMessages: 4 });
                closeButton(1).click();
                await tick();

                expect(focusedSummary()).toBe('Message 2');
            });

            it('should move to a message that was over the limit', async () => {
                await mountFocused(2);
                expect(visible()).not.toContain('Message 1');

                closeButton(2).click();
                await tick();

                expect(visible()).toContain('Message 1');
                expect(focusedSummary()).toBe('Message 1');
            });

            it('should move when the focused message is removed programmatically', async () => {
                await mountFocused(3);
                wrapper.vm.onRemove({ id: 3 });
                await tick();

                expect(focusedSummary()).toBe('Message 2');
            });

            it('should skip messages without a focusable element', async () => {
                await mountFocused(4);
                await wrapper.setData({ messages: messages().map((message) => ({ ...message, closable: message.id !== 3 })) });
                closeButton(4).click();
                await tick();

                expect(focusedSummary()).toBe('Message 2');
            });

            it('should return to the previous element after the last message is closed', async () => {
                await mountFocused(4);
                await wrapper.vm.onRemoveAllGroups();
                await tick();

                expect(document.activeElement).toBe(outside);
                expect(wrapper.vm.expanded).toBe(false);
            });

            it('should not move when another message is closed', async () => {
                await mountFocused(4);
                wrapper.vm.onRemove({ id: 3 });
                await tick();

                expect(focusedSummary()).toBe('Message 4');
            });

            it('should keep the focused message visible when new ones arrive', async () => {
                await mountFocused(2);
                expect(visible()).toEqual(['Message 4', 'Message 3', 'Message 2']);

                wrapper.vm.add({ id: 5, severity: 'info', summary: 'Message 5' });
                wrapper.vm.add({ id: 6, severity: 'info', summary: 'Message 6' });
                await tick();

                expect(focusedSummary()).toBe('Message 2');
                expect(visible()).toEqual(['Message 6', 'Message 5', 'Message 4', 'Message 2']);
                expect(wrapper.vm.lastVisibleItem.level).toBe(3);

                outside.focus();
                await tick();

                expect(visible()).toEqual(['Message 6', 'Message 5', 'Message 4']);
                expect(wrapper.vm.expanded).toBe(false);
            });
        });

        it('should start collapsed again after all messages are removed', async () => {
            await mountStacked();
            await find('.p-toast').trigger('pointerenter');
            await wrapper.vm.onRemoveAllGroups();
            await wrapper.vm.$nextTick();
            wrapper.vm.add({ severity: 'info', summary: 'New' });
            await wrapper.vm.$nextTick();

            expect(wrapper.vm.expanded).toBe(false);
        });

        it('should pause all timers while expanded and resume with the remaining time', async () => {
            vi.useFakeTimers();
            await mountStacked({}, 3000);
            const root = find('.p-toast');

            vi.advanceTimersByTime(2000);
            await root.trigger('pointerenter');
            wrapper.vm.add({ id: 5, severity: 'info', summary: 'Message 5', life: 3000 });
            await wrapper.vm.$nextTick();
            vi.advanceTimersByTime(10000);
            expect(wrapper.vm.messages.length).toBe(5);

            await root.trigger('pointerleave');
            vi.advanceTimersByTime(999);
            expect(wrapper.vm.messages.length).toBe(5);
            vi.advanceTimersByTime(1);
            expect(wrapper.vm.messages.map(({ id }) => id)).toEqual([5]);
            vi.advanceTimersByTime(2000);
            expect(wrapper.vm.messages.length).toBe(0);
        });

        it('should call the hover callbacks without pausing a second time', async () => {
            vi.useFakeTimers();
            const onMouseEnter = vi.fn();
            const onMouseLeave = vi.fn();

            await mountStacked({ onMouseEnter, onMouseLeave }, 3000);
            const root = find('.p-toast');
            const message = find('.p-toast-message');

            await root.trigger('pointerenter');
            await message.trigger('mouseenter');
            await message.trigger('mouseleave');
            vi.advanceTimersByTime(10000);

            expect(onMouseEnter).toHaveBeenCalledOnce();
            expect(onMouseLeave).toHaveBeenCalledOnce();
            expect(wrapper.vm.messages.length).toBe(4);
        });

        it('should render a container slot in a single element to measure', async () => {
            await mountStacked({}, undefined, { container: ({ message }) => message.summary });
            const message = find('.p-toast-message').element;

            expect(message.children.length).toBe(1);
            expect(message.firstElementChild.textContent).toBe('Message 4');
        });

        it('should not wrap a container slot when not stacked', async () => {
            await mountStacked({ stacked: false }, undefined, { container: ({ message }) => message.summary });

            expect(find('.p-toast-message').element.children.length).toBe(0);
        });

        it('should line up the content with the edge that peeks out', async () => {
            await mountStacked({ position: 'top-right' });
            expect(styles()[1].alignContent ?? styles()[1]['align-content']).toBe('end');

            await wrapper.setProps({ position: 'bottom-right' });
            expect(styles()[1].alignContent ?? styles()[1]['align-content']).toBe('start');
        });

        it('should use the front height when collapsed and the natural heights when expanded', async () => {
            const heights = { 'Message 4': 40, 'Message 3': 100, 'Message 2': 20, 'Message 1': 60 };
            const offsetHeight = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function () {
                return heights[this.textContent] ?? 0;
            });

            await mountStacked({}, undefined, { container: ({ message }) => message.summary });
            await wrapper.vm.$nextTick();
            expect(styles().map(({ height }) => height)).toEqual(['40px', '40px', '40px', '40px']);

            await find('.p-toast').trigger('pointerenter');
            expect(styles().map(({ height }) => height)).toEqual(['40px', '100px', '20px', '60px']);

            offsetHeight.mockRestore();
        });

        it('should not scale messages below the minimum', async () => {
            await mountStacked({ visibleMessages: 50 });

            expect(styles()[3].scale).toMatch(/^max\(0\.5, 1 - 3 \* /);
        });

        it('should let a custom style class override the stacked background', () => {
            expect(ToastStyle.style).toContain(':where(.p-toast-stacked) .p-toast-message-info {');
            expect(ToastStyle.style).not.toMatch(/^\s*\.p-toast-stacked \.p-toast-message-info/m);
        });

        it('should apply the layout in unstyled mode', async () => {
            await mountStacked({ unstyled: true });
            const root = find('[data-pc-name="toast"]');

            expect(root.attributes('data-p')).toContain('stacked');
            expect(find('[data-pc-section="message"]').element.style.position).toBe('absolute');
        });
    });
});
