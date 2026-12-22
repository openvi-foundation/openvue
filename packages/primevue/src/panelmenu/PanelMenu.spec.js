import { mount } from '@vue/test-utils';
import PanelMenu from './PanelMenu.vue';

describe('PanelMenu', () => {
    let wrapper;

    beforeEach(() => {
        wrapper = mount(PanelMenu, {
            global: {
                stubs: {
                    'router-link': true
                }
            },
            props: {
                model: [
                    {
                        key: '2',
                        label: 'Users',
                        icon: 'pi pi-fw pi-user',
                        items: [
                            {
                                key: '2_0',
                                label: 'New',
                                icon: 'pi pi-fw pi-user-plus'
                            },
                            {
                                key: '2_1',
                                label: 'Delete',
                                icon: 'pi pi-fw pi-user-minus'
                            },
                            {
                                key: '2_2',
                                label: 'Search',
                                icon: 'pi pi-fw pi-users',
                                items: [
                                    {
                                        key: '2_2_0',
                                        label: 'Filter',
                                        icon: 'pi pi-fw pi-filter',
                                        items: [
                                            {
                                                key: '2_2_0_0',
                                                label: 'Print',
                                                icon: 'pi pi-fw pi-print'
                                            }
                                        ]
                                    },
                                    {
                                        key: '2_2_1',
                                        icon: 'pi pi-fw pi-bars',
                                        label: 'List'
                                    }
                                ]
                            }
                        ]
                    }
                ]
            }
        });
    });

    it('should exist', () => {
        expect(wrapper.find('.p-panelmenu.p-component').exists()).toBe(true);
        expect(wrapper.findAll('.p-panelmenu-item').length).toBe(6);
        expect(wrapper.findAll('.p-panelmenu-item-content').length).toBe(6);
        expect(wrapper.findAll('.p-panelmenu-submenu').length).toBe(3);
    });

    it('should update expandedKeys', async () => {
        await wrapper.setProps({ expandedKeys: { 2: true } });

        await wrapper.vm.onHeaderClick({}, wrapper.vm.model[0].items[2]);

        expect(wrapper.emitted()['update:expandedKeys'][0]).toEqual([{ 2: true, '2_2': true }]);
    });

    describe('focus highlight', () => {
        const focusedItems = () => wrapper.findAll('.p-panelmenu-item.p-focus');

        beforeEach(async () => {
            await wrapper.find('.p-panelmenu-header').trigger('click');
        });

        it('should not highlight the clicked item or follow the pointer after a mouse click', async () => {
            const rootList = wrapper.find('.p-panelmenu-root-list');
            const contents = wrapper.findAll('.p-panelmenu-item-content');

            await rootList.trigger('mousedown');
            await rootList.trigger('focus');
            await contents[0].trigger('click');

            expect(focusedItems().length).toBe(0);

            await contents[1].trigger('mousemove');

            expect(focusedItems().length).toBe(0);
        });

        it('should highlight the focused item when focus comes from the keyboard', async () => {
            const rootList = wrapper.find('.p-panelmenu-root-list');

            await rootList.trigger('focus');

            expect(focusedItems().length).toBe(1);
            expect(focusedItems()[0].attributes('aria-label')).toBe('Search');

            await rootList.trigger('keydown', { code: 'ArrowUp' });

            expect(focusedItems()[0].attributes('aria-label')).toBe('Delete');
        });

        it('should resume the keyboard highlight from the hovered item', async () => {
            const rootList = wrapper.find('.p-panelmenu-root-list');
            const contents = wrapper.findAll('.p-panelmenu-item-content');

            await rootList.trigger('mousedown');
            await rootList.trigger('focus');
            await contents[1].trigger('mousemove');
            await rootList.trigger('keydown', { code: 'ArrowDown' });

            expect(focusedItems().length).toBe(1);
            expect(focusedItems()[0].attributes('aria-label')).toBe('Search');
        });
    });
});
