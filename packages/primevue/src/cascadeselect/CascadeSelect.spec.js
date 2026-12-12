import { OverlayRegistry } from '@openvue/core/utils';
import { nextTick } from 'vue';
import { mount } from '@vue/test-utils';
import PrimeVue from 'openvue/config';
import CascadeSelect from './CascadeSelect.vue';

describe('CascadeSelect.vue', () => {
    let wrapper;

    beforeEach(() => {
        wrapper = mount(CascadeSelect, {
            global: {
                plugins: [PrimeVue],
                stubs: {
                    teleport: true
                }
            },
            props: {
                modelValue: null,
                options: [
                    {
                        name: 'Australia',
                        code: 'AU',
                        states: [
                            {
                                name: 'New South Wales',
                                cities: [
                                    { cname: 'Sydney', code: 'A-SY' },
                                    { cname: 'Newcastle', code: 'A-NE' },
                                    { cname: 'Wollongong', code: 'A-WO' }
                                ]
                            },
                            {
                                name: 'Queensland',
                                cities: [
                                    { cname: 'Brisbane', code: 'A-BR' },
                                    { cname: 'Townsville', code: 'A-TO' }
                                ]
                            }
                        ]
                    },
                    {
                        name: 'Canada',
                        code: 'CA',
                        states: [
                            {
                                name: 'Quebec',
                                cities: [
                                    { cname: 'Montreal', code: 'C-MO' },
                                    { cname: 'Quebec City', code: 'C-QU' }
                                ]
                            },
                            {
                                name: 'Ontario',
                                cities: [
                                    { cname: 'Ottawa', code: 'C-OT' },
                                    { cname: 'Toronto', code: 'C-TO' }
                                ]
                            }
                        ]
                    },
                    {
                        name: 'United States',
                        code: 'US',
                        states: [
                            {
                                name: 'California',
                                cities: [
                                    { cname: 'Los Angeles', code: 'US-LA' },
                                    { cname: 'San Diego', code: 'US-SD' },
                                    { cname: 'San Francisco', code: 'US-SF' }
                                ]
                            },
                            {
                                name: 'Florida',
                                cities: [
                                    { cname: 'Jacksonville', code: 'US-JA' },
                                    { cname: 'Miami', code: 'US-MI' },
                                    { cname: 'Tampa', code: 'US-TA' },
                                    { cname: 'Orlando', code: 'US-OR' }
                                ]
                            },
                            {
                                name: 'Texas',
                                cities: [
                                    { cname: 'Austin', code: 'US-AU' },
                                    { cname: 'Dallas', code: 'US-DA' },
                                    { cname: 'Houston', code: 'US-HO' }
                                ]
                            }
                        ]
                    }
                ],
                optionLabel: 'cname',
                optionGroupLabel: 'name',
                optionGroupChildren: ['states', 'cities']
            }
        });
    });

    it('should exist', () => {
        expect(wrapper.find('.p-cascadeselect.p-component').exists()).toBe(true);
    });

    it('should show list and sublist', async () => {
        expect(wrapper.find('.p-cascadeselect.p-component').exists()).toBe(true);

        await wrapper.trigger('click');

        expect(wrapper.find('.p-cascadeselect-list').exists()).toBe(true);
        expect(wrapper.findAll('.p-cascadeselect-option').length).toBe(3);
        expect(wrapper.findAll('.p-cascadeselect-option-text')[0].text()).toBe('Australia');

        const firstGroup = wrapper.findAll('.p-cascadeselect-option-content')[0];

        await firstGroup.trigger('click');

        expect(wrapper.find('.p-cascadeselect-list .p-cascadeselect-option-list').exists()).toBe(true);

        const sublist = wrapper.find('.p-cascadeselect-list .p-cascadeselect-option-list');

        expect(sublist.findAll('.p-cascadeselect-option').length).toBe(2);
        expect(sublist.findAll('.p-cascadeselect-option-text')[0].text()).toBe('New South Wales');
    });

    it('should accept custom icons', async () => {
        wrapper.setProps({
            dropdownIcon: 'pi pi-discord',
            optionGroupIcon: 'pi pi-bell'
        });

        await nextTick();

        expect(wrapper.find('.p-cascadeselect-dropdown-icon').classes()).toContain('pi-discord');

        await wrapper.trigger('click');

        expect(wrapper.find('.p-cascadeselect-group-icon').classes()).toContain('pi-bell');
    });

    describe('nested list position', () => {
        // jsdom has no layout or offsetParent: every nested list and its parent element get these rects, in a 1024x768 viewport
        const rects = { parent: null, list: null };
        const measured = [];
        let getBoundingClientRect;
        let getComputedStyle;

        const rect = ({ left, top, width, height }) => ({ left, top, width, height, right: left + width, bottom: top + height });
        const optionLists = () => wrapper.findAll('.p-cascadeselect-option-list').map((optionList) => optionList.element);

        const openFirstGroup = async () => {
            await wrapper.trigger('click');
            await wrapper.findAll('.p-cascadeselect-option-content')[0].trigger('click');
        };

        beforeEach(() => {
            rects.parent = rect({ left: 100, top: 100, width: 200, height: 40 });
            rects.list = rect({ left: 300, top: 100, width: 200, height: 200 });
            measured.length = 0;
            getBoundingClientRect = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function () {
                if (this.getAttribute('data-pc-section') === 'optionlist') {
                    measured.push(this);

                    return rects.list;
                }

                return this.getAttribute('data-pc-section') === 'option' ? rects.parent : rect({ left: 0, top: 0, width: 0, height: 0 });
            });
        });

        afterEach(() => {
            getBoundingClientRect.mockRestore();
            getComputedStyle?.mockRestore();
        });

        it('should open a nested list after its parent list when it fits', async () => {
            await openFirstGroup();

            expect(measured).toEqual(optionLists());
            expect(optionLists()[0].style.insetInlineStart).toBe('');
            expect(optionLists()[0].style.top).toBe('');
        });

        it('should open a nested list before its parent list when it does not fit after it', async () => {
            rects.parent = rect({ left: 700, top: 100, width: 200, height: 40 });
            rects.list = rect({ left: 900, top: 100, width: 300, height: 200 });

            await openFirstGroup();

            expect(optionLists()[0].style.insetInlineStart).toBe('auto');
            expect(optionLists()[0].style.insetInlineEnd).toBe('100%');
        });

        it('should keep a nested list after its parent list when there is less space before it', async () => {
            rects.parent = rect({ left: 50, top: 100, width: 800, height: 40 });
            rects.list = rect({ left: 850, top: 100, width: 300, height: 200 });

            await openFirstGroup();

            expect(optionLists()[0].style.insetInlineEnd).toBe('');
        });

        it('should open a nested list before its parent list in RTL when it does not fit after it', async () => {
            const computedStyle = window.getComputedStyle;

            // jsdom doesn't inherit direction from a dir attribute
            getComputedStyle = vi.spyOn(window, 'getComputedStyle').mockImplementation((element) => Object.assign(computedStyle(element), { direction: 'rtl' }));
            rects.parent = rect({ left: 100, top: 100, width: 200, height: 40 });
            rects.list = rect({ left: -200, top: 100, width: 300, height: 200 });

            await openFirstGroup();

            expect(optionLists()[0].style.insetInlineEnd).toBe('100%');
        });

        it('should move a nested list up just enough to keep it inside the viewport', async () => {
            rects.list = rect({ left: 300, top: 600, width: 200, height: 300 });

            await openFirstGroup();

            expect(optionLists()[0].style.top).toBe('-132px');
        });

        it('should start a nested list taller than the viewport at the top of the viewport', async () => {
            rects.list = rect({ left: 300, top: 300, width: 200, height: 900 });

            await openFirstGroup();

            expect(optionLists()[0].style.top).toBe('-300px');
        });

        it('should align outer lists before nested ones when opening with a selected value', async () => {
            await wrapper.setProps({ modelValue: { cname: 'Sydney', code: 'A-SY' } });
            await wrapper.trigger('click');
            measured.length = 0;

            wrapper.vm.onOverlayEnter(wrapper.vm.overlay);

            expect(optionLists().length).toBe(2);
            expect(measured).toEqual(optionLists());
        });

        it('should not align nested lists in mobile mode', async () => {
            wrapper.vm.queryMatches = true;

            await openFirstGroup();

            expect(optionLists().length).toBe(1);
            expect(measured).toEqual([]);
        });
    });

    describe('nested overlays', () => {
        let overlay;
        let owner;
        let nestedOverlay;

        beforeEach(async () => {
            vi.useFakeTimers();
            await wrapper.trigger('click');

            overlay = wrapper.vm.overlay;
            wrapper.vm.onOverlayEnter(overlay);
            wrapper.vm.onOverlayAfterEnter();

            owner = document.createElement('span');
            overlay.appendChild(owner);
            nestedOverlay = document.createElement('div');
            document.body.appendChild(nestedOverlay);
        });

        afterEach(() => {
            OverlayRegistry.unregister(nestedOverlay);
            nestedOverlay.remove();
            wrapper.vm.onOverlayLeave(overlay);
            vi.useRealTimers();
        });

        const press = (target) => target.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, detail: 1 }));

        const clickOn = (target = document.body) => {
            press(target);
            target.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
            vi.runAllTimers();
        };

        it('should close on an outside click', () => {
            clickOn();

            expect(wrapper.vm.overlayVisible).toBe(false);
        });

        it('should close on the first outside click after a click inside the panel', () => {
            clickOn(overlay);

            expect(wrapper.vm.overlayVisible).toBe(true);

            clickOn();

            expect(wrapper.vm.overlayVisible).toBe(false);
        });

        it('should stay open when an overlay of a component inside the panel is clicked', () => {
            OverlayRegistry.register(nestedOverlay, owner);
            clickOn(nestedOverlay);

            expect(wrapper.vm.overlayVisible).toBe(true);
        });

        it('should stay open when an overlay of a component inside the panel closes before the click', () => {
            OverlayRegistry.register(nestedOverlay, owner);
            nestedOverlay.addEventListener('mousedown', () => OverlayRegistry.unregister(nestedOverlay), { once: true });
            clickOn(nestedOverlay);

            expect(wrapper.vm.overlayVisible).toBe(true);

            clickOn();

            expect(wrapper.vm.overlayVisible).toBe(false);
        });

        it('should close when an overlay of a component outside the panel is clicked', () => {
            OverlayRegistry.register(nestedOverlay, document.body);
            clickOn(nestedOverlay);

            expect(wrapper.vm.overlayVisible).toBe(false);
        });

        it('should close on a keyboard click on an overlay of a component inside the panel after it closed', () => {
            OverlayRegistry.register(nestedOverlay, owner);
            press(nestedOverlay);
            OverlayRegistry.unregister(nestedOverlay);
            document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
            vi.runAllTimers();

            expect(wrapper.vm.overlayVisible).toBe(false);
        });

        it('should stay open on an outside click while an overlay of a component inside the panel is open', () => {
            OverlayRegistry.register(nestedOverlay, owner);
            clickOn();

            expect(wrapper.vm.overlayVisible).toBe(true);

            OverlayRegistry.unregister(nestedOverlay);
            clickOn();

            expect(wrapper.vm.overlayVisible).toBe(false);
        });

        it('should close on an outside click after an overlay of a component inside the panel was removed without unregistering', () => {
            OverlayRegistry.register(nestedOverlay, owner);
            nestedOverlay.remove();
            clickOn();

            expect(wrapper.vm.overlayVisible).toBe(false);
        });

        it('should close on an outside click while an element inside the panel is expanded', () => {
            owner.setAttribute('aria-expanded', 'true');
            clickOn();

            expect(wrapper.vm.overlayVisible).toBe(false);
        });
    });
});
