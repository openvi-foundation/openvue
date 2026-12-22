import { mount } from '@vue/test-utils';
import { nextTick, reactive } from 'vue';
import Tree from './Tree.vue';

describe('Tree.vue', () => {
    let wrapper;

    beforeEach(async () => {
        wrapper = mount(Tree, {
            props: {
                value: [
                    {
                        key: '0',
                        label: 'Documents',
                        data: 'Documents Folder',
                        icon: 'pi pi-fw pi-inbox',
                        children: []
                    }
                ]
            },
            slots: {
                default: `<input data-tree-input />`
            }
        });
    });

    it('should exists', () => {
        expect(wrapper.find('.p-tree.p-component').exists()).toBe(true);
    });

    it('triggers event', async () => {
        wrapper.trigger('keydown.space');
        expect(wrapper.emitted('keydown')).toBeTruthy();
    });

    it('stops event propagation from content', async () => {
        // If the event propagation is not stopped from content, then inputs would not work as expected
        let textInput = wrapper.find('input[data-tree-input]');

        await textInput.trigger('keydown.space');

        expect(wrapper.emitted('keydown')).toBeFalsy();
    });

    it('emits update:filterValue on filter input', async () => {
        wrapper = mount(Tree, {
            props: {
                filter: true
            }
        });

        let searchField = wrapper.find('input.p-inputtext');
        const key = 't';

        searchField.element.value = key;

        await searchField.trigger('keyup', {
            key
        });

        expect(wrapper.emitted('filter')).toBeTruthy();
        expect(wrapper.emitted('filter')[0][0].value).toEqual(key);
    });

    it('emits filteredNodes in filter event payload', async () => {
        const nodes = [
            {
                key: '0',
                label: 'Documents',
                children: [
                    { key: '0-0', label: 'Work' },
                    { key: '0-1', label: 'Home' }
                ]
            },
            {
                key: '1',
                label: 'Downloads',
                children: []
            }
        ];

        wrapper = mount(Tree, {
            props: {
                value: nodes,
                filter: true,
                filterBy: 'label',
                filterMode: 'lenient'
            }
        });

        let searchField = wrapper.find('input.p-inputtext');

        searchField.element.value = 'Work';

        await searchField.trigger('keyup', { key: 'k' });

        expect(wrapper.emitted('filter')).toBeTruthy();

        const filterEvent = wrapper.emitted('filter')[0][0];

        expect(filterEvent.filteredNodes).toBeDefined();
        expect(Array.isArray(filterEvent.filteredNodes)).toBe(true);
    });

    it('emits the node from value on expand while filtering so lazy loading can update it', async () => {
        const nodes = reactive([
            { key: '0', label: 'Node 0', leaf: false },
            { key: '1', label: 'Node 1', leaf: false }
        ]);

        wrapper = mount(Tree, {
            props: {
                value: nodes,
                filter: true,
                filterBy: 'label',
                'onNode-expand': (node) => {
                    node.children = [{ key: '0-0', label: 'Node 0 child' }];
                }
            }
        });

        await wrapper.find('input.p-inputtext').setValue('0');
        await wrapper.find('.p-tree-node-toggle-button').trigger('click');

        expect(wrapper.emitted('node-expand')[0][0]).toBe(nodes[0]);
        expect(wrapper.text()).toContain('Node 0 child');
    });

    describe('tab index', () => {
        const nodes = () => [
            { key: '0', label: 'Node 0', children: [{ key: '0-0', label: 'Node 0-0' }] },
            { key: '1', label: 'Node 1', children: [{ key: '1-0', label: 'Node 1-0' }] },
            { key: '2', label: 'Node 2' }
        ];

        const tabbableLabels = (wrapper) =>
            wrapper
                .findAll('[role="treeitem"]')
                .filter((node) => node.element.tabIndex === 0)
                .map((node) => node.attributes('aria-label'));

        let tree;

        afterEach(() => {
            tree?.unmount();
            tree = undefined;
            vi.restoreAllMocks();
        });

        it('should make only the first node tabbable', async () => {
            tree = mount(Tree, { attachTo: document.body, props: { value: nodes(), expandedKeys: { 0: true, 1: true } } });
            await nextTick();

            expect(tabbableLabels(tree)).toEqual(['Node 0']);
        });

        it('should make only the selected node tabbable', async () => {
            tree = mount(Tree, { attachTo: document.body, props: { value: nodes(), expandedKeys: { 0: true, 1: true }, selectionMode: 'single', selectionKeys: { '1-0': true } } });
            await nextTick();

            expect(tabbableLabels(tree)).toEqual(['Node 1-0']);
        });

        it('should keep one tabbable node after a node is expanded', async () => {
            tree = mount(Tree, { attachTo: document.body, props: { value: nodes() } });
            await nextTick();

            await tree.find('.p-tree-node-toggle-button').trigger('click');
            await nextTick();

            expect(tree.text()).toContain('Node 0-0');
            expect(tabbableLabels(tree)).toEqual(['Node 0']);
        });

        it('should set tab indexes once per render, not once per node', async () => {
            const queries = vi.spyOn(Element.prototype, 'querySelectorAll');
            const value = Array.from({ length: 50 }, (_, i) => ({ key: `${i}`, label: `Node ${i}` }));

            tree = mount(Tree, { attachTo: document.body, props: { value } });
            await nextTick();

            expect(queries.mock.calls.filter(([selector]) => selector === '[role="treeitem"]')).toHaveLength(1);
            expect(tabbableLabels(tree)).toEqual(['Node 0']);
        });
    });

    it('should render icon', ({ expect }) => {
        expect(wrapper.find('span.pi-inbox').exists()).toBeTruthy();
        expect(wrapper.find('span.pi-inbox').classes('p-tree-node-icon')).toBeTruthy();
    });

    it('should render icon slot', ({ expect }) => {
        let wrapper = mount(Tree, {
            slots: {
                nodeicon: `<i data-node-icon/>`
            },
            props: {
                value: [
                    {
                        key: '0',
                        label: 'Documents',
                        data: 'Documents Folder',
                        children: []
                    }
                ]
            }
        });

        const nodeIcon = wrapper.find('i[data-node-icon]');

        expect(nodeIcon.exists()).toBeTruthy();
    });
});
