import { FilterMatchMode } from '@openvue/core/api';
import { mount } from '@vue/test-utils';
import Button from 'openvue/button';
import PrimeVue from 'openvue/config';
import InputText from 'openvue/inputtext';
import { defineComponent, nextTick, reactive, toRaw } from 'vue';
import Column from '../column/Column.vue';
import ColumnGroup from '../columngroup/ColumnGroup.vue';
import Row from '../row/Row.vue';
import DataTable from './DataTable.vue';

window.URL.createObjectURL = function () {};

window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
};

const smallData = [
    {
        id: '1000',
        code: 'vbb124btr',
        name: 'Game Controller'
    },
    {
        id: '1001',
        code: 'nvklal433',
        name: 'Black Watch'
    },
    {
        id: '1002',
        code: 'zz21cz3c1',
        name: 'Blue Band'
    }
];

const data = [
    {
        id: '1000',
        code: 'vbb124btr',
        name: 'Game Controller'
    },
    {
        id: '1001',
        code: 'nvklal433',
        name: 'Black Watch'
    },
    {
        id: '1002',
        code: 'zz21cz3c1',
        name: 'Blue Band'
    },
    {
        id: '1003',
        code: '244wgerg2',
        name: 'Blue T-Shirt'
    },
    {
        id: '1004',
        code: 'h456wer53',
        name: 'Bracelet'
    },
    {
        id: '1005',
        code: 'cm230f032',
        name: 'Gaming Set'
    },
    {
        id: '1006',
        code: 'bib36pfvm',
        name: 'Chakra Bracelet'
    },
    {
        id: '1007',
        code: 'mbvjkgip5',
        name: 'Galaxy Earrings'
    },
    {
        id: '1008',
        code: 'f230fh0g3',
        name: 'Bamboo Watch'
    },
    {
        id: '1009',
        code: 'av2231fwg',
        name: 'Brown Purse'
    }
];

describe('DataTable.vue', () => {
    let wrapper;

    beforeEach(() => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column,
                    Button
                }
            },
            props: {
                value: smallData,
                expandedRows: [],
                paginatorTemplate: 'CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown',
                rowsPerPageOptions: [5, 6, 7],
                currentPageReportTemplate: 'Showing {first} to {last} of {totalRecords}'
            },
            slots: {
                default: `
                    <Column :expander="true" />
                    <Column field="code" header="Code" sortable></Column>
                    <Column field="name" header="Name" sortable></Column>
                `,
                header: `Header Templating`,
                footer: `Footer Templating`,
                expansion: `Expansion Templating`,
                empty: `Empty Templating`,
                paginatorstart: `Paginator Start Templating`,
                paginatorend: `Paginator End Templating`
            }
        });
    });

    it('should exist', () => {
        expect(wrapper.find('.p-datatable.p-component').exists()).toBe(true);
        expect(wrapper.find('.p-datatable-table-container').exists()).toBe(true);
        expect(wrapper.find('table.p-datatable-table').exists()).toBe(true);
        expect(wrapper.find('thead.p-datatable-thead').exists()).toBe(true);
        expect(wrapper.find('tbody.p-datatable-tbody').exists()).toBe(true);
    });

    it('should have basic demo', () => {
        expect(wrapper.findAll('.p-datatable-column-header-content').length).toEqual(3);
        const tbody = wrapper.find('.p-datatable-tbody');

        expect(tbody.findAll('tr').length).toEqual(3);

        const rows = tbody.findAll('tr');

        expect(rows[0].findAll('td').length).toEqual(3);
    });

    // table templating
    it('should have header template', () => {
        expect(wrapper.find('.p-datatable-header').exists()).toBe(true);
        expect(wrapper.find('.p-datatable-header').text()).toBe('Header Templating');
    });

    it('should have footer template', () => {
        expect(wrapper.find('.p-datatable-footer').exists()).toBe(true);
        expect(wrapper.find('.p-datatable-footer').text()).toBe('Footer Templating');
    });

    it('should have expansion template', async () => {
        await wrapper.setProps({ expandedRows: [smallData[0]] });

        expect(wrapper.find('tr.p-datatable-row-expansion').exists()).toBe(true);
        expect(wrapper.find('tr.p-datatable-row-expansion').text()).toBe('Expansion Templating');
    });

    it('should have empty templating', async () => {
        await wrapper.setProps({ value: [] });

        expect(wrapper.find('tr.p-datatable-empty-message').exists()).toBe(true);
        expect(wrapper.find('tr.p-datatable-empty-message').text()).toBe('Empty Templating');
    });

    it('should have paginatorstart templating', async () => {
        await wrapper.setProps({ value: data, paginator: true, rows: 5 });

        expect(wrapper.find('.p-paginator-content-start').exists()).toBe(true);
        expect(wrapper.find('.p-paginator-content-start').text()).toBe('Paginator Start Templating');
    });

    it('should have paginatorend templating', async () => {
        await wrapper.setProps({ value: data, paginator: true, rows: 5 });

        expect(wrapper.find('.p-paginator-content-end').exists()).toBe(true);
        expect(wrapper.find('.p-paginator-content-end').text()).toBe('Paginator End Templating');
    });

    // column templating

    it('should allow column wrappers', async () => {
        const ColumnWrapper = defineComponent({
            name: 'ColumnWrapper',
            components: { Column },
            template: `<Column sortable></Column>`
        });

        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    ColumnWrapper
                }
            },
            props: {
                value: smallData
            },
            slots: {
                default: `
                    <ColumnWrapper key="code" field="code" header="Code"></ColumnWrapper>
                    <ColumnWrapper key="name" field="name" header="Name"></ColumnWrapper>
                `
            }
        });

        // Helpers are registered on Column mount, it is not immediate
        await nextTick();

        expect(wrapper.findAll('.p-datatable-column-header-content').length).toEqual(2);
        const tbody = wrapper.find('.p-datatable-tbody');
        const rows = tbody.findAll('tr');

        expect(rows[0].findAll('td').length).toEqual(2);
        expect(wrapper.findAll('.p-datatable-sortable-column').length).toEqual(2);
    });

    // column grouping
    it('should exist', () => {
        wrapper = mount({
            components: {
                DataTable,
                ColumnGroup,
                Row,
                Column
            },
            template: `
                <DataTable :value="sales">
                    <ColumnGroup type="header">
                        <Row>
                            <Column header="Product" :rowspan="3" />
                            <Column header="Sale Rate" :colspan="4" />
                        </Row>
                        <Row>
                            <Column header="Sales" :colspan="2" />
                            <Column header="Profits" :colspan="2" />
                        </Row>
                        <Row>
                            <Column header="Last Year"/>
                            <Column header="This Year"/>
                            <Column header="Last Year"/>
                            <Column header="This Year"/>
                        </Row>
                    </ColumnGroup>
                    <ColumnGroup type="footer">
                        <Row>
                            <Column footer="Totals:" :colspan="3"/>
                            <Column footer="Last Year Total" />
                            <Column footer="This Year Total" />
                        </Row>
                    </ColumnGroup>
                </DataTable>
            `,
            data() {
                return {
                    sales: null
                };
            },
            created() {
                this.sales = [
                    { product: 'Bamboo Watch', lastYearSale: 51, thisYearSale: 40, lastYearProfit: 54406, thisYearProfit: 43342 },
                    { product: 'Black Watch', lastYearSale: 83, thisYearSale: 9, lastYearProfit: 423132, thisYearProfit: 312122 },
                    { product: 'Blue Band', lastYearSale: 38, thisYearSale: 5, lastYearProfit: 12321, thisYearProfit: 8500 }
                ];
            },
            methods: {
                formatCurrency(value) {
                    return value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
                }
            },
            computed: {
                lastYearTotal() {
                    let total = 0;

                    for (let sale of this.sales) {
                        total += sale.lastYearProfit;
                    }

                    return this.formatCurrency(total);
                },
                thisYearTotal() {
                    let total = 0;

                    for (let sale of this.sales) {
                        total += sale.thisYearProfit;
                    }

                    return this.formatCurrency(total);
                }
            }
        });

        expect(wrapper.find('.p-datatable .p-datatable-tfoot').exists()).toBe(true);
        expect(wrapper.find('.p-datatable .p-datatable-thead').exists()).toBe(true);

        const headerRows = wrapper.findAll('.p-datatable-thead > tr');

        expect(headerRows.length).toEqual(3);

        expect(headerRows[0].findAll('th')[0].attributes().rowspan).toEqual('3');
        expect(headerRows[0].findAll('th')[1].attributes().colspan).toEqual('4');
        expect(headerRows[0].findAll('th')[0].text()).toEqual('Product');
        expect(headerRows[0].findAll('th')[1].text()).toEqual('Sale Rate');

        expect(headerRows[1].findAll('th')[0].attributes().colspan).toEqual('2');
        expect(headerRows[1].findAll('th')[1].attributes().colspan).toEqual('2');
        expect(headerRows[1].findAll('th')[0].text()).toEqual('Sales');
        expect(headerRows[1].findAll('th')[1].text()).toEqual('Profits');

        expect(headerRows[2].findAll('th')[0].text()).toEqual('Last Year');
        expect(headerRows[2].findAll('th')[1].text()).toEqual('This Year');
        expect(headerRows[2].findAll('th')[2].text()).toEqual('Last Year');
        expect(headerRows[2].findAll('th')[3].text()).toEqual('This Year');

        const footerRows = wrapper.findAll('.p-datatable-tfoot > tr');

        expect(footerRows.length).toEqual(1);

        expect(footerRows[0].findAll('td')[0].attributes().colspan).toEqual('3');
        expect(footerRows[0].findAll('td')[1].text()).toEqual('Last Year Total');
        expect(footerRows[0].findAll('td')[2].text()).toEqual('This Year Total');
    });

    // sorting
    it('should single sort', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData
            },
            slots: {
                default: `
                    <Column field="code" header="Code" sortable></Column>
                    <Column field="name" header="Name" sortable></Column>
                `
            }
        });

        const sortableTH = wrapper.findAll('.p-datatable-sortable-column')[0];
        const firstCellText = wrapper.findAll('.p-datatable-tbody > tr')[0].findAll('td')[1].text();
        const headerClick = vi.spyOn(wrapper.vm, 'onColumnHeaderClick');

        await sortableTH.trigger('click');

        expect(headerClick).toHaveBeenCalled();
        expect(sortableTH.classes()).toContain('p-datatable-column-sorted');
        expect(wrapper.findAll('.p-datatable-tbody > tr')[0].findAll('td')[1].text()).not.toEqual(firstCellText);
        expect(wrapper.emitted()['update:sortField'][0]).toEqual(['code']);
        expect(wrapper.emitted()['value-change'][0]).not.toBeNull();
    });

    it('should multiple sort', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                sortMode: 'multiple'
            },
            slots: {
                default: `
                    <Column field="code" header="Code" sortable></Column>
                    <Column field="name" header="Name" sortable></Column>
                `
            }
        });

        const sortableTHs = wrapper.findAll('.p-datatable-sortable-column');
        const firstCellText = wrapper.findAll('.p-datatable-tbody > tr')[0].findAll('td')[1].text();
        const headerClick = vi.spyOn(wrapper.vm, 'onColumnHeaderClick');

        await sortableTHs[0].trigger('click');

        expect(headerClick).toHaveBeenCalled();
        expect(wrapper.findAll('.p-datatable-tbody > tr')[0].findAll('td')[1].text()).not.toEqual(firstCellText);

        const seconCellText = wrapper.findAll('.p-datatable-tbody > tr')[1].findAll('td')[1].text();

        await sortableTHs[1].trigger('click');

        expect(headerClick).toHaveBeenCalled();
        expect(sortableTHs[1].classes()).toContain('p-datatable-column-sorted');
        expect(wrapper.emitted()['update:multiSortMeta'][0]).toEqual([[{ field: 'code', order: 1 }]]);
        expect(wrapper.emitted()['update:multiSortMeta'][1]).toEqual([[{ field: 'name', order: 1 }]]);
        expect(wrapper.emitted()['value-change'][0]).not.toEqual(wrapper.emitted()['value-change'][1]);
        expect(wrapper.findAll('.p-datatable-tbody > tr')[1].findAll('td')[1].text()).not.toEqual(seconCellText);
    });

    it('should have presort', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                sortOrder: -1,
                sortField: 'code'
            },
            slots: {
                default: `
                    <Column field="code" header="Code" sortable></Column>
                    <Column field="name" header="Name" sortable></Column>
                `
            }
        });

        const presortedTH = wrapper.findAll('.p-datatable-sortable-column')[0];

        expect(wrapper.findAll('.p-datatable-tbody > tr')[0].findAll('td')[1].text()).not.toEqual('Game Controller');
        expect(presortedTH.classes()).toContain('p-datatable-column-sorted');
    });

    it('should remove sort', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                removableSort: true
            },
            slots: {
                default: `
                    <Column field="code" header="Code" sortable></Column>
                    <Column field="name" header="Name" sortable></Column>
                `
            }
        });

        const sortableTH = wrapper.findAll('.p-datatable-sortable-column')[0];
        const firstCellText = wrapper.findAll('.p-datatable-tbody > tr')[0].findAll('td')[1].text();

        await sortableTH.trigger('click');

        expect(wrapper.findAll('.p-datatable-tbody > tr')[0].findAll('td')[1].text()).not.toEqual(firstCellText);
        expect(sortableTH.attributes()['aria-sort']).toBe('ascending');

        const updatedFirstCellText = wrapper.findAll('.p-datatable-tbody > tr')[0].findAll('td')[1].text();

        await sortableTH.trigger('click');

        expect(wrapper.findAll('.p-datatable-tbody > tr')[0].findAll('td')[1].text()).not.toEqual(updatedFirstCellText);
        expect(sortableTH.attributes()['aria-sort']).toBe('descending');

        const latestUpdatedFirstCellText = wrapper.findAll('.p-datatable-tbody > tr')[0].findAll('td')[1].text();

        await sortableTH.trigger('click');

        expect(wrapper.findAll('.p-datatable-tbody > tr')[0].findAll('td')[1].text()).not.toEqual(latestUpdatedFirstCellText);
        expect(sortableTH.attributes()['aria-sort']).toBe('none');
    });

    // filtering
    it('should filtered globally', async () => {
        await wrapper.setProps({ filters: { global: { value: 'b', matchMode: FilterMatchMode.STARTS_WITH } } });

        await wrapper.vm.filter(smallData);

        expect(wrapper.emitted().filter[0][0].filteredValue.length).not.toEqual(3);
    });

    it('should filtered with menu display', async () => {
        await wrapper.setProps({ filters: { name: { value: 'b', matchMode: FilterMatchMode.STARTS_WITH } }, filterDisplay: 'menu', globalFilterFields: ['name'] });

        await wrapper.vm.filter(smallData);

        expect(wrapper.emitted()['filter'][0][0].filteredValue.length).not.toEqual(3);
        expect(wrapper.emitted()['value-change'][0][0].length).not.toEqual(3);
    });

    it('should filtered with row display', async () => {
        await wrapper.setProps({ filters: { name: { value: 'b', matchMode: FilterMatchMode.STARTS_WITH } }, filterDisplay: 'row', globalFilterFields: ['name'] });

        await wrapper.vm.filter(smallData);

        expect(wrapper.emitted()['filter'][0][0].filteredValue.length).not.toEqual(3);
        expect(wrapper.emitted()['value-change'][0][0].length).not.toEqual(3);
    });

    // selection
    it('should single select', async () => {
        await wrapper.setProps({ selection: null, selectionMode: 'single' });

        await wrapper.vm.onRowClick({
            originalEvent: { currentTarget: wrapper.findAll('tr.p-datatable-selectable-row')[0].element },
            data: smallData[0],
            index: 0
        });

        expect(wrapper.emitted()['row-click'][0][0].index).toEqual(0);
        expect(wrapper.emitted()['update:selection'][0][0]).toEqual(smallData[0]);
        expect(wrapper.emitted()['row-select'][0][0].index).toEqual(0);
    });

    it('should multiple selection with meta key', async () => {
        await wrapper.setProps({ selection: null, selectionMode: 'multiple' });

        await wrapper.vm.onRowClick({
            originalEvent: { shiftKey: true, currentTarget: wrapper.findAll('tr.p-datatable-selectable-row')[0].element },
            data: smallData[0],
            index: 0
        });

        await wrapper.vm.onRowClick({
            originalEvent: { shiftKey: true, currentTarget: wrapper.findAll('tr.p-datatable-selectable-row')[1].element },
            data: smallData[1],
            index: 1
        });

        expect(wrapper.emitted()['row-click'][0][0].index).toEqual(0);
        expect(wrapper.emitted()['row-click'][1][0].index).toEqual(1);
        expect(wrapper.emitted()['update:selection'][1][0]).toEqual([smallData[0], smallData[1]]);
    });

    it('should multiple selection without meta key', async () => {
        await wrapper.setProps({ selection: null, selectionMode: 'multiple', metaKeySelection: false });

        await wrapper.vm.onRowClick({
            originalEvent: { currentTarget: wrapper.findAll('.p-datatable-selectable-row')[0].element },
            data: smallData[0],
            index: 0
        });

        await wrapper.vm.onRowClick({
            originalEvent: { currentTarget: wrapper.findAll('tr.p-datatable-selectable-row')[1].element },
            data: smallData[1],
            index: 1
        });

        expect(wrapper.emitted()['row-click'][0][0].index).toEqual(0);
        expect(wrapper.emitted()['row-click'][1][0].index).toEqual(1);
        expect(wrapper.emitted()['update:selection'][0][0]).toEqual([smallData[0]]);
        expect(wrapper.emitted()['update:selection'][1][0]).toEqual([smallData[1]]);
        expect(wrapper.emitted()['row-select'][0][0].index).toBe(0);
        expect(wrapper.emitted()['row-select'][1][0].index).toBe(1);
    });

    // radio selection
    it('should select when radiobutton selection is enabled', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                selection: null
            },
            slots: {
                default: `
                    <Column selectionMode="single" />
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `
            }
        });

        expect(wrapper.findAll('td[data-p-selection-column="true"]').length).toBe(3);
        expect(wrapper.findAll('.p-radiobutton').length).toBe(3);

        await wrapper.vm.toggleRowWithRadio({ originalEvent: {}, data: smallData[0], index: 0 });

        expect(wrapper.emitted()['update:selection'][0][0]).toEqual(smallData[0]);
        expect(wrapper.emitted()['row-select'][0][0].index).toBe(0);

        await wrapper.vm.toggleRowWithRadio({ originalEvent: {}, data: smallData[1], index: 1 });

        expect(wrapper.emitted()['update:selection'][1][0]).toEqual(smallData[1]);
        expect(wrapper.emitted()['row-select'][1][0].index).toBe(1);
    });

    // checkbox selection
    it('should select when checkbox selection is enabled', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                selection: null
            },
            slots: {
                default: `
                    <Column selectionMode="multiple" />
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `
            }
        });

        expect(wrapper.findAll('.p-checkbox').length).toBe(4);

        await wrapper.vm.toggleRowWithCheckbox({ originalEvent: {}, data: smallData[0], index: 0 });

        expect(wrapper.emitted()['update:selection'][0][0]).toEqual([smallData[0]]);
        expect(wrapper.emitted()['row-select'][0][0].index).toBe(0);

        await wrapper.vm.toggleRowWithCheckbox({ originalEvent: {}, data: smallData[1], index: 1 });

        expect(wrapper.emitted()['update:selection'][1][0]).toEqual([smallData[1]]);
        expect(wrapper.emitted()['row-select'][1][0].index).toBe(1);
    });

    it('should not select row when inner button is clicked', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column,
                    Button
                }
            },
            props: {
                value: smallData,
                expandedRows: [],
                paginatorTemplate: 'CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown',
                rowsPerPageOptions: [5, 6, 7],
                currentPageReportTemplate: 'Showing {first} to {last} of {totalRecords}'
            },
            slots: {
                default: `
                <Column :expander="true" />
                <Column field="code" header="Code" sortable>
                    <template #body="slotProps">
                        <button @click="buttonClicked">button</button>
                    </template>
                </Column>
                <Column field="name" header="Name" sortable></Column>
            `
            },
            methods: {
                buttonClicked() {
                    console.log('button clicked');
                }
            }
        });

        const button = wrapper.find('button');

        expect(button.exists()).toBe(true);

        await button.trigger('click');

        expect(wrapper.emitted()['row-click']).toBeUndefined();
    });

    it('should select all rows', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                selection: null
            },
            slots: {
                default: `
                    <Column selectionMode="multiple" />
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `
            }
        });

        await wrapper.vm.toggleRowsWithCheckbox({ originalEvent: {}, checked: true });

        expect(wrapper.emitted()['row-select-all'][0][0].data).toEqual(smallData);
        expect(wrapper.emitted()['update:selection'][0][0]).toEqual(smallData);
    });

    it('should unselect all rows', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                selection: smallData
            },
            slots: {
                default: `
                    <Column selectionMode="multiple" />
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `
            }
        });

        await wrapper.vm.toggleRowsWithCheckbox({ originalEvent: {}, checked: false });

        expect(wrapper.emitted()['row-unselect-all'][0][0].data).toBe(undefined);
        expect(wrapper.emitted()['update:selection'][0][0]).toEqual([]);
    });

    // scrolling
    it('should scrolling', async () => {
        await wrapper.setProps({ scrollable: true });

        expect(wrapper.find('.p-datatable-scrollable').exists()).toBe(true);
    });

    it('should vertical scroll', async () => {
        await wrapper.setProps({ scrollable: true, scrollHeight: '100px' });

        expect(wrapper.find('.p-datatable-table-container').attributes().style).toBe('overflow: auto; max-height: 100px;');
    });

    it('should flex scrolling', async () => {
        await wrapper.setProps({ scrollable: true, scrollHeight: 'flex' });

        expect(wrapper.find('.p-datatable-flex-scrollable').exists()).toBe(true);
    });

    it('should have frozen rows', async () => {
        await wrapper.setProps({ frozenValue: [smallData[0]], scrollable: true, scrollHeight: '100px', scrollDirection: 'both' });

        expect(wrapper.findAll('.p-datatable-tbody')[0].classes()).toContain('p-datatable-frozen-tbody');
        expect(wrapper.findAll('.p-datatable-tbody')[0].attributes().style).toBe('top: 0px;');
    });

    // frozen columns
    it('should have frozen columns', () => {
        wrapper = null;
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                selection: null,
                scrollable: true,
                scrollDirection: 'both'
            },
            slots: {
                default: `
                    <Column field="code" header="Code" frozen></Column>
                    <Column field="name" header="Name"></Column>
                `
            }
        });

        expect(wrapper.find('th.p-datatable-frozen-column').exists()).toBe(true);
        // expect(wrapper.find('th.p-frozen-column').attributes().style).toBe('left: 0px;');
        expect(wrapper.findAll('td.p-datatable-frozen-column').length).toBe(3);
        // expect(wrapper.findAll('td.p-frozen-column')[0].attributes().style).toBe('left: 0px;');
    });

    // lazy loading

    // row expansion
    it('should have row toggler', () => {
        expect(wrapper.findAll('.p-datatable-row-toggle-button').length).toBe(3);
    });

    it('should expand a row', async () => {
        await wrapper.setProps({ expandedRows: [] });

        await wrapper.vm.toggleRow({ originalEvent: {}, data: smallData[0], expanded: true });

        expect(wrapper.emitted()['update:expandedRows'][0][0]).toEqual([smallData[0]]);
        expect(wrapper.emitted()['row-expand'][0][0].data).toEqual(smallData[0]);
    });

    it('should collapse a row', async () => {
        await wrapper.setProps({ expandedRows: [smallData[0]] });

        await wrapper.vm.toggleRow({ originalEvent: {}, data: smallData[0] });

        expect(wrapper.emitted()['update:expandedRows'][0][0]).toEqual([]);
        expect(wrapper.emitted()['row-collapse'][0][0].data).toEqual(smallData[0]);
    });

    // editing
    // cell editing

    // row editing
    it('should init row editing', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column,
                    InputText
                }
            },
            props: {
                value: smallData,
                editMode: 'row',
                editingRows: []
            },
            slots: {
                default: `
                    <Column field="code" header="Code">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" autofocus />
                        </template>
                    </Column>
                    <Column field="name" header="Name">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" autofocus />
                        </template>
                    </Column>
                    <Column :rowEditor="true" />
                `
            }
        });

        expect(wrapper.findAll('[data-p-editable-column="true"]').length).toBe(6);
        expect(wrapper.findAll('.p-datatable-row-editor-init').length).toBe(3);

        await wrapper.vm.onRowEditInit({ data: smallData[0] });

        expect(wrapper.emitted()['update:editingRows'][0][0]).toEqual([smallData[0]]);
        expect(wrapper.emitted()['row-edit-init'][0][0].data).toEqual(smallData[0]);
        expect(wrapper.findAll('.p-datatable-tbody > tr > td')[wrapper.findAll('.p-datatable-tbody > tr > td').length - 1].find('.p-datatable-row-editor-init').exists()).toBe(true);
    });

    it('should save row editing', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column,
                    InputText
                }
            },
            props: {
                value: smallData,
                editMode: 'row',
                editingRows: []
            },
            slots: {
                default: `
                    <Column field="code" header="Code">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" autofocus />
                        </template>
                    </Column>
                    <Column field="name" header="Name">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" autofocus />
                        </template>
                    </Column>
                    <Column :rowEditor="true" />
                `
            }
        });

        await wrapper.vm.onRowEditSave({ data: { id: '9999', code: 'vbb124btr', name: 'Game Controller' } });

        expect(wrapper.emitted()['update:editingRows'][0][0]).toEqual([]);
        expect(wrapper.emitted()['row-edit-save'][0][0].data).toEqual({ id: '9999', code: 'vbb124btr', name: 'Game Controller' });
    });

    it('should cancel row editing', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column,
                    InputText
                }
            },
            props: {
                value: smallData,
                editMode: 'row',
                editingRows: []
            },
            slots: {
                default: `
                    <Column field="code" header="Code">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" autofocus />
                        </template>
                    </Column>
                    <Column field="name" header="Name">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" autofocus />
                        </template>
                    </Column>
                    <Column :rowEditor="true" />
                `
            }
        });

        await wrapper.vm.onRowEditCancel({ data: smallData[0] });

        expect(wrapper.emitted()['update:editingRows'][0][0]).toEqual([]);
        expect(wrapper.emitted()['row-edit-cancel'][0][0].data).toEqual(smallData[0]);
    });

    // column resize
    it('should fit mode expanding exists', () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                resizableColumns: true,
                columnResizeMode: 'fit'
            },
            slots: {
                default: `
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `
            }
        });

        expect(wrapper.find('.p-datatable.p-component').classes()).toContain('p-datatable-resizable');
        expect(wrapper.find('.p-datatable.p-component').classes()).toContain('p-datatable-resizable-fit');
        expect(wrapper.findAll('.p-datatable-column-resizer').length).toBe(2);
    });

    it('should fit mode resize start', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                resizableColumns: true,
                columnResizeMode: 'fit'
            },
            slots: {
                default: `
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `
            }
        });

        const resizer = wrapper.findAll('.p-datatable-column-resizer')[0];

        await wrapper.vm.onColumnResizeStart({ target: resizer.element });

        expect(wrapper.componentVM.columnResizing).toBe(true);
        expect(wrapper.find('.p-datatable-column-resize-indicator').attributes().style).toContain('display: none;');
    });

    it('should fit mode resize', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                resizableColumns: true,
                columnResizeMode: 'fit'
            },
            slots: {
                default: `
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `
            }
        });

        await wrapper.vm.onColumnResize({});

        expect(wrapper.find('.p-datatable-column-resize-indicator').attributes().style).toContain('display: none; height: 0px; top: 0px;');
    });

    it('should fit mode column resize end', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                resizableColumns: true,
                columnResizeMode: 'fit'
            },
            slots: {
                default: `
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `
            }
        });

        const resizer = wrapper.findAll('.p-datatable-column-resizer')[0];

        await wrapper.vm.onColumnResizeStart({ target: resizer.element });

        await wrapper.vm.onColumnResizeEnd();

        expect(wrapper.find('.p-datatable-column-resize-indicator').attributes().style).toContain('display: none;');
    });

    it('should expand mode resize start', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                resizableColumns: true,
                columnResizeMode: 'expand'
            },
            slots: {
                default: `
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `
            }
        });

        const resizer = wrapper.findAll('.p-datatable-column-resizer')[0];

        await wrapper.vm.onColumnResizeStart({ target: resizer.element });

        expect(wrapper.componentVM.columnResizing).toBe(true);
        expect(wrapper.find('.p-datatable-column-resize-indicator').attributes().style).toContain('display: none;');
    });

    it('should fit mode resize', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                resizableColumns: true,
                columnResizeMode: 'expand'
            },
            slots: {
                default: `
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `
            }
        });

        await wrapper.vm.onColumnResize({});

        expect(wrapper.find('.p-datatable-column-resize-indicator').attributes().style).toContain('display: none; height: 0px; top: 0px;');
    });

    it('should fit mode column resize end', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                resizableColumns: true,
                columnResizeMode: 'expand'
            },
            slots: {
                default: `
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `
            }
        });

        const resizer = wrapper.findAll('.p-datatable-column-resizer')[0];

        await wrapper.vm.onColumnResizeStart({ target: resizer.element });

        await wrapper.vm.onColumnResizeEnd();

        expect(wrapper.find('.p-datatable-column-resize-indicator').attributes().style).toContain('display: none;');
    });

    // column width identity

    // Reasoning: mirrors resizeTableCells, which measures every header cell the selector finds, so a filter row is included exactly as it is at runtime.
    const seedResizedWidths = (table, widthByColumn) => {
        const headers = table.$refs.table.querySelectorAll('thead[data-pc-section="thead"] > tr > th');
        const widths = [...headers].map((header, index) => widthByColumn[index % widthByColumn.length]);

        const columnCount = table.$refs.table.querySelectorAll('thead[data-pc-section="thead"] > tr:first-child > th').length;

        table.cacheColumnWidthsByKey(widths.slice(0, columnCount));
        table.addColumnWidthStyles(widths);
    };

    const appliedWidths = (table) => {
        const css = table.styleElement ? table.styleElement.textContent : '';

        return [...css.matchAll(/th:nth-child\((\d+)\)[\s\S]*?width:\s*([\d.]+)px/g)].map((match) => Number(match[2]));
    };

    const mountToggleTable = (attrs = '') => {
        const TestComponent = defineComponent({
            components: { Column, DataTable },
            data: () => ({ hideCode: false, rows: smallData }),
            template: `
                <DataTable ref="table" :value="rows" resizableColumns ${attrs}>
                    <Column field="id" header="Id" />
                    <Column v-if="!hideCode" field="code" header="Code" />
                    <Column field="name" header="Name" />
                </DataTable>
            `
        });

        return mount(TestComponent, { global: { plugins: [PrimeVue] } });
    };

    it('should preserve resized widths when a column is hidden and when it comes back', async () => {
        wrapper = mountToggleTable();

        const table = wrapper.vm.$refs.table;

        seedResizedWidths(table, [80, 160, 240]);

        await wrapper.setData({ hideCode: true });
        await nextTick();

        expect(appliedWidths(table)).toEqual([80, 240]);

        await wrapper.setData({ hideCode: false });
        await nextTick();

        expect(appliedWidths(table)).toEqual([80, 160, 240]);
    });

    it('should preserve resized widths when a filter row is displayed', async () => {
        wrapper = mountToggleTable(`filterDisplay="row" :filters="{ id: { value: null, matchMode: 'contains' } }"`);

        const table = wrapper.vm.$refs.table;

        seedResizedWidths(table, [80, 160, 240]);

        await wrapper.setData({ hideCode: true });
        await nextTick();

        expect(appliedWidths(table).slice(0, 2)).toEqual([80, 240]);
    });

    it('should not remap widths when two columns share a field', async () => {
        const TestComponent = defineComponent({
            components: { Column, DataTable },
            data: () => ({ hideCode: false, rows: smallData }),
            template: `
                <DataTable ref="table" :value="rows" resizableColumns>
                    <Column field="name" header="Name A" />
                    <Column v-if="!hideCode" field="code" header="Code" />
                    <Column field="name" header="Name B" />
                </DataTable>
            `
        });

        wrapper = mount(TestComponent, { global: { plugins: [PrimeVue] } });

        const table = wrapper.vm.$refs.table;

        seedResizedWidths(table, [80, 160, 240]);

        expect(table.columnWidthsByKey).toBeFalsy();

        await wrapper.setData({ hideCode: true });
        await nextTick();

        // Reasoning: the widths stay as they were rather than collapsing both name columns onto one cached entry.
        expect(appliedWidths(table)).toEqual([80, 160, 240]);
    });

    it('should keep the identified widths when a neighbouring column has no columnKey or field', async () => {
        const TestComponent = defineComponent({
            components: { Column, DataTable },
            data: () => ({ hideId: false, rows: smallData }),
            template: `
                <DataTable ref="table" :value="rows" resizableColumns>
                    <Column v-if="!hideId" field="id" header="Id" />
                    <Column selectionMode="multiple" />
                    <Column field="name" header="Name" />
                </DataTable>
            `
        });

        wrapper = mount(TestComponent, { global: { plugins: [PrimeVue] } });

        const table = wrapper.vm.$refs.table;

        seedResizedWidths(table, [80, 160, 240]);

        await wrapper.setData({ hideId: true });
        await nextTick();

        // Reasoning: the selection column has no identity of its own and sizes itself, but name still keeps the width it was given.
        expect(appliedWidths(table)).toEqual([240]);
        expect(table.styleElement.textContent).not.toContain('th:nth-child(1)');
    });

    it('should not cache column widths measured while the table is hidden', async () => {
        wrapper = mountToggleTable();

        const table = wrapper.vm.$refs.table;

        // Reasoning: a table inside a display:none container reports every column as zero wide.
        table.cacheColumnWidthsByKey([0, 0, 0]);

        expect(table.columnWidthsByKey).toBeFalsy();
    });

    it('should survive every column being toggled off', async () => {
        const TestComponent = defineComponent({
            components: { Column, DataTable },
            data: () => ({ show: true, rows: smallData }),
            template: `
                <DataTable ref="table" :value="rows" resizableColumns columnResizeMode="expand">
                    <Column v-if="show" field="id" header="Id" />
                    <Column v-if="show" field="code" header="Code" />
                    <Column v-if="show" field="name" header="Name" />
                </DataTable>
            `
        });

        wrapper = mount(TestComponent, { global: { plugins: [PrimeVue] } });

        const table = wrapper.vm.$refs.table;

        seedResizedWidths(table, [80, 160, 240]);

        await wrapper.setData({ show: false });
        await nextTick();

        // Reasoning: columns is null once the last Column unregisters, so the remap has to stand down rather than throw.
        expect(table.getVisibleColumnKeys()).toBeNull();
        expect(table.$refs.table.style.width).toBe('');
    });

    it('should not pair a persisted width list against a different set of columns', async () => {
        window.localStorage.setItem('dt-width-state', JSON.stringify({ columnWidths: '80,160,240' }));

        const TestComponent = defineComponent({
            components: { Column, DataTable },
            data: () => ({ rows: smallData }),
            template: `
                <DataTable ref="table" :value="rows" resizableColumns stateStorage="local" stateKey="dt-width-state">
                    <Column field="id" header="Id" />
                    <Column field="name" header="Name" />
                </DataTable>
            `
        });

        wrapper = mount(TestComponent, { global: { plugins: [PrimeVue] } });
        await nextTick();

        // Reasoning: the state was written for three columns, so pairing it against two would cache the code column width under name.
        expect(wrapper.vm.$refs.table.columnWidthsByKey).toBeFalsy();

        window.localStorage.removeItem('dt-width-state');
    });

    it('should keep a good width cache when a later measurement is unusable', async () => {
        wrapper = mountToggleTable();

        const table = wrapper.vm.$refs.table;

        seedResizedWidths(table, [80, 160, 240]);
        table.cacheColumnWidthsByKey([0, 0, 0]);

        expect([...table.columnWidthsByKey]).toEqual([
            ['id', 80],
            ['code', 160],
            ['name', 240]
        ]);
    });

    it('should keep known widths when a column without a cached width is shown', async () => {
        const TestComponent = defineComponent({
            components: { Column, DataTable },
            data: () => ({ hideCode: true, rows: smallData }),
            template: `
                <DataTable ref="table" :value="rows" resizableColumns>
                    <Column field="id" header="Id" />
                    <Column v-if="!hideCode" field="code" header="Code" />
                    <Column field="name" header="Name" />
                </DataTable>
            `
        });

        wrapper = mount(TestComponent, { global: { plugins: [PrimeVue] } });

        const table = wrapper.vm.$refs.table;

        seedResizedWidths(table, [80, 240]);

        await wrapper.setData({ hideCode: false });
        await nextTick();

        // Reasoning: id and name keep their resized widths and code sizes itself, rather than code inheriting the width of name.
        const css = table.styleElement.textContent;

        expect(appliedWidths(table)).toEqual([80, 240]);
        expect(css).toContain('th:nth-child(1)');
        expect(css).not.toContain('th:nth-child(2)');
        expect(css).toContain('th:nth-child(3)');
    });

    it('should reuse a single style element while columns are toggled', async () => {
        wrapper = mountToggleTable();

        const table = wrapper.vm.$refs.table;

        seedResizedWidths(table, [80, 160, 240]);

        const styleCount = document.head.querySelectorAll('style').length;

        for (let index = 0; index < 6; index++) {
            await wrapper.setData({ hideCode: index % 2 === 0 });
            await nextTick();
        }

        expect(document.head.querySelectorAll('style').length).toBe(styleCount);
    });

    it('should follow the remaining columns with the table width in expand mode', async () => {
        wrapper = mountToggleTable('columnResizeMode="expand"');

        const table = wrapper.vm.$refs.table;

        seedResizedWidths(table, [80, 160, 240]);

        await wrapper.setData({ hideCode: true });
        await nextTick();

        expect(table.$refs.table.style.width).toBe('320px');
        expect(table.$refs.table.style.minWidth).toBe('320px');
    });

    const mountStatefulTable = (withCode) => {
        const TestComponent = defineComponent({
            components: { Column, DataTable },
            data: () => ({ rows: smallData }),
            template: `
                <DataTable ref="table" :value="rows" resizableColumns stateStorage="local" stateKey="dt-keyed-state">
                    <Column field="id" header="Id" />
                    ${withCode ? '<Column field="code" header="Code" />' : ''}
                    <Column field="name" header="Name" />
                </DataTable>
            `
        });

        return mount(TestComponent, { global: { plugins: [PrimeVue] } });
    };

    it('should persist resized widths against the column they belong to', async () => {
        wrapper = mountStatefulTable(true);
        wrapper.vm.$refs.table.cacheColumnWidthsByKey([80, 160, 240]);
        wrapper.vm.$refs.table.saveState();

        const stored = JSON.parse(window.localStorage.getItem('dt-keyed-state'));

        expect(stored.columnWidthsByKey).toEqual({ id: 80, code: 160, name: 240 });

        wrapper.unmount();
        window.localStorage.removeItem('dt-keyed-state');
    });

    it('should restore persisted widths onto the right columns when the visible set changed', async () => {
        window.localStorage.setItem('dt-keyed-state', JSON.stringify({ columnWidths: '80,160,240', columnWidthsByKey: { id: 80, code: 160, name: 240 } }));

        wrapper = mountStatefulTable(false);
        await nextTick();

        // Reasoning: name keeps its own 240 rather than inheriting the 160 that belonged to the hidden code column.
        expect(appliedWidths(wrapper.vm.$refs.table)).toEqual([80, 240]);

        window.localStorage.removeItem('dt-keyed-state');
    });

    it('should keep widths for columns that are hidden when the state is written', async () => {
        window.localStorage.setItem('dt-keyed-state', JSON.stringify({ columnWidthsByKey: { id: 80, code: 160, name: 240 } }));

        wrapper = mountStatefulTable(false);
        await nextTick();
        wrapper.vm.$refs.table.saveState();

        const stored = JSON.parse(window.localStorage.getItem('dt-keyed-state'));

        // Reasoning: code is not on screen, but dropping it would lose its width for good once it is shown again.
        expect(stored.columnWidthsByKey).toEqual({ id: 80, code: 160, name: 240 });

        window.localStorage.removeItem('dt-keyed-state');
    });

    it('should still restore state written before widths were keyed', async () => {
        window.localStorage.setItem('dt-keyed-state', JSON.stringify({ columnWidths: '80,160,240' }));

        wrapper = mountStatefulTable(true);
        await nextTick();

        expect(appliedWidths(wrapper.vm.$refs.table)).toEqual([80, 160, 240]);

        window.localStorage.removeItem('dt-keyed-state');
    });

    it('should not persist a width for a column without a columnKey or field', async () => {
        const TestComponent = defineComponent({
            components: { Column, DataTable },
            data: () => ({ rows: smallData }),
            template: `
                <DataTable ref="table" :value="rows" resizableColumns stateStorage="local" stateKey="dt-keyed-state">
                    <Column field="id" header="Id" />
                    <Column selectionMode="multiple" />
                    <Column field="name" header="Name" />
                </DataTable>
            `
        });

        wrapper = mount(TestComponent, { global: { plugins: [PrimeVue] } });
        wrapper.vm.$refs.table.cacheColumnWidthsByKey([80, 160, 240]);
        wrapper.vm.$refs.table.saveState();

        const stored = JSON.parse(window.localStorage.getItem('dt-keyed-state'));

        // Reasoning: the selection column is tracked by array index in memory, which would point at a different column after a reload.
        expect(stored.columnWidthsByKey).toEqual({ id: 80, name: 240 });

        window.localStorage.removeItem('dt-keyed-state');
    });

    // column reorder
    it('should reorder columns', async () => {
        await wrapper.setProps({ reorderableColumns: true });

        expect(wrapper.find('.p-datatable-row-reorder-indicator-up').exists()).toBe(true);
        expect(wrapper.find('.p-datatable-row-reorder-indicator-down').exists()).toBe(true);
    });

    // row reorder
    it('should exist', () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData
            },
            slots: {
                default: `
                    <Column :rowReorder="true" />
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `
            }
        });

        expect(wrapper.findAll('.p-datatable-reorderable-row-handle').length).toBe(3);
    });

    // row group
    // subheader grouping
    it('should exist', () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                rowGroupMode: 'subheader',
                groupRowsBy: 'name',
                sortMode: 'single',
                sortField: 'name',
                sortOrder: 1,
                scrollable: true
            },
            slots: {
                default: `
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `,
                groupheader: `GroupHeader Templating`,
                groupfooter: `GroupFooter Templating`
            }
        });

        expect(wrapper.find('.p-datatable-tbody').attributes().role).toBe('rowgroup');
        expect(wrapper.findAll('.p-datatable-column-header-content').length).toBe(1);
        expect(wrapper.find('.p-datatable-column-header-content').text()).toBe('Code');
    });

    it('should have groupheader templating', () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                rowGroupMode: 'subheader',
                groupRowsBy: 'name',
                sortMode: 'single',
                sortField: 'name',
                sortOrder: 1,
                scrollable: true
            },
            slots: {
                default: `
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `,
                groupheader: `GroupHeader Templating`,
                groupfooter: `GroupFooter Templating`
            }
        });

        expect(wrapper.findAll('.p-datatable-row-group-header').length).toBe(3);
        expect(wrapper.find('.p-datatable-row-group-header').text()).toBe('GroupHeader Templating');
    });

    it('should have groupfooter templating', () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                rowGroupMode: 'subheader',
                groupRowsBy: 'name',
                sortMode: 'single',
                sortField: 'name',
                sortOrder: 1,
                scrollable: true
            },
            slots: {
                default: `
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `,
                groupheader: `GroupHeader Templating`,
                groupfooter: `GroupFooter Templating`
            }
        });

        expect(wrapper.findAll('.p-datatable-row-group-header').length).toBe(3);
        expect(wrapper.find('.p-datatable-row-group-footer').text()).toBe('GroupFooter Templating');
    });

    it('should have expandable row groups and expand rows', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: [
                    {
                        id: 1000,
                        name: 'James Butt',
                        country: {
                            name: 'Algeria',
                            code: 'dz'
                        },
                        company: 'Benton, John B Jr',
                        representative: {
                            name: 'Ioni Bowcher',
                            image: 'ionibowcher.png'
                        }
                    },
                    {
                        id: 1001,
                        name: 'Josephine Darakjy',
                        country: {
                            name: 'Egypt',
                            code: 'eg'
                        },
                        company: 'Chanay, Jeffrey A Esq',
                        representative: {
                            name: 'Amy Elsner',
                            image: 'amyelsner.png'
                        }
                    },
                    {
                        id: 1013,
                        name: 'Graciela Ruta',
                        country: {
                            name: 'Chile',
                            code: 'cl'
                        },
                        company: 'Buckley Miller & Wright',
                        representative: {
                            name: 'Amy Elsner',
                            image: 'amyelsner.png'
                        }
                    },
                    {
                        id: 1021,
                        name: 'Veronika Inouye',
                        country: {
                            name: 'Ecuador',
                            code: 'ec'
                        },
                        company: 'C 4 Network Inc',
                        representative: {
                            name: 'Ioni Bowcher',
                            image: 'ionibowcher.png'
                        }
                    },
                    {
                        id: 1026,
                        name: 'Chanel Caudy',
                        country: {
                            name: 'Argentina',
                            code: 'ar'
                        },
                        company: 'Professional Image Inc',
                        representative: {
                            name: 'Ioni Bowcher',
                            image: 'ionibowcher.png'
                        }
                    },
                    {
                        id: 1027,
                        name: 'Ezekiel Chui',
                        country: {
                            name: 'Ireland',
                            code: 'ie'
                        },
                        company: 'Sider, Donald C Esq',
                        representative: {
                            name: 'Amy Elsner',
                            image: 'amyelsner.png'
                        }
                    }
                ],
                rowGroupMode: 'subheader',
                groupRowsBy: 'representative.name',
                sortMode: 'single',
                sortField: 'representative.name',
                sortOrder: 1,
                scrollable: true,
                expandableRowGroups: true,
                expandedRowGroups: null
            },
            slots: {
                default: `
                    <Column field="representative.name" header="Representative"></Column>
                    <Column field="name" header="Name"></Column>
                    <Column field="country" header="Country"></Column>
                    <Column field="company" header="Company"></Column>
                `,
                groupheader: `
                    <template #groupheader="slotProps">
                        <span class="image-text">{{slotProps.data.representative.name}}</span>
                    </template>
                `
            }
        });

        expect(wrapper.findAll('.p-datatable-thead > tr > th').length).toBe(3);
        expect(wrapper.findAll('.p-datatable-tbody > tr.p-datatable-row-group-header').length).toBe(2);
        expect(wrapper.findAll('.p-datatable-tbody > tr.p-datatable-row-group-header')[0].text()).toBe('Amy Elsner');

        const firstToggler = wrapper.findAll('.p-datatable-row-toggle-button')[0];

        await firstToggler.trigger('click');

        expect(wrapper.emitted()['update:expandedRowGroups'][0]).toEqual([['Amy Elsner']]);
        expect(wrapper.emitted()['rowgroup-expand'][0][0].data).toBe('Amy Elsner');
    });

    it('should have rowspan grouping', async () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: [
                    {
                        id: '1000',
                        code: 'vbb124btr',
                        name: 'Game Controller'
                    },
                    {
                        id: '1001',
                        code: 'nvklal433',
                        name: 'Black Watch'
                    },
                    {
                        id: '1002',
                        code: 'zz21cz3c1',
                        name: 'Blue Band'
                    },
                    {
                        id: '1003',
                        code: 'vbb124btrvbb124btr',
                        name: 'Game Controller'
                    },
                    {
                        id: '1004',
                        code: 'nvklal433nvklal433',
                        name: 'Black Watch'
                    },
                    {
                        id: '1006',
                        code: 'zz21cz3c1zz21cz3c1',
                        name: 'Blue Band'
                    }
                ],
                rowGroupMode: 'rowspan',
                groupRowsBy: 'name',
                sortMode: 'single',
                sortField: 'name',
                sortOrder: 1,
                scrollable: true
            },
            slots: {
                default: `
                    <Column header="#">
                        <template #body="slotProps">
                            {{slotProps.index}}
                        </template>
                    </Column>
                    <Column field="name" header="Name"></Column>
                    <Column field="code" header="Code"></Column>
                `
            }
        });

        expect(wrapper.find('.p-datatable-thead > tr').findAll('th')[0].text()).toBe('#');
        expect(wrapper.findAll('.p-datatable-tbody > tr')[0].findAll('td')[0].text()).toBe('0');
        expect(wrapper.findAll('.p-datatable-tbody > tr')[0].findAll('td')[1].text()).toBe('Black Watch');
        expect(wrapper.findAll('.p-datatable-tbody > tr')[0].findAll('td')[1].attributes().rowspan).toBe('2');
        expect(wrapper.findAll('.p-datatable-tbody > tr')[2].findAll('td')[1].attributes().rowspan).toBe('2');
        expect(wrapper.findAll('.p-datatable-tbody > tr')[4].findAll('td')[1].attributes().rowspan).toBe('2');
    });

    // export
    /*  it('should export table', async () => {
        const exportCSV = vi.spyOn(wrapper.vm, 'exportCSV');

        await wrapper.vm.exportCSV();

        expect(exportCSV).toHaveBeenCalled();
    }); */

    // state
    it('should get storage', async () => {
        await wrapper.setProps({ stateStorage: 'session', stateKey: 'dt-state-demo-session', paginator: true });

        await wrapper.vm.getStorage();

        expect(wrapper.emitted()['state-save'][0]).not.toBeNull();
    });

    it('should save session storage', async () => {
        vi.spyOn(window.sessionStorage.__proto__, 'setItem');
        window.sessionStorage.__proto__.setItem = vi.fn();

        await wrapper.vm.saveState();

        expect(sessionStorage.setItem).toHaveBeenCalled();
        expect(wrapper.emitted()['state-save'][0]).not.toBeNull();
    });

    it('should save local storage', async () => {
        vi.spyOn(window.localStorage.__proto__, 'setItem');
        window.localStorage.__proto__.setItem = vi.fn();

        await wrapper.vm.saveState();

        expect(localStorage.setItem).toHaveBeenCalled();
        expect(wrapper.emitted()['state-save'][0]).not.toBeNull();
    });

    // contextmenu

    // row styling
    it('should render custom headercheckboxicon slot in Column', () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                selection: null
            },
            slots: {
                default: `
                    <Column selectionMode="multiple">
                        <template #headercheckboxicon>
                            <span class="custom-header-checkbox-icon">CustomIcon</span>
                        </template>
                    </Column>
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `
            }
        });

        const headerCheckboxIcon = wrapper.find('.custom-header-checkbox-icon');

        expect(headerCheckboxIcon.exists()).toBe(true);
        expect(headerCheckboxIcon.text()).toBe('CustomIcon');
    });

    it('should render custom rowcheckboxicon slot in Column', () => {
        wrapper = mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: {
                    Column
                }
            },
            props: {
                value: smallData,
                selection: null
            },
            slots: {
                default: `
                    <Column selectionMode="multiple">
                        <template #rowcheckboxicon>
                            <span class="custom-row-checkbox-icon">CustomIcon</span>
                        </template>
                    </Column>
                    <Column field="code" header="Code"></Column>
                    <Column field="name" header="Name"></Column>
                `
            }
        });

        // custom-row-checkbox-icon should be rendered in each row, so 3 times
        const rowCheckboxIcons = wrapper.findAll('.custom-row-checkbox-icon');

        expect(rowCheckboxIcons.length).toBe(3);
        expect(rowCheckboxIcons[0].text()).toBe('CustomIcon');
        expect(rowCheckboxIcons[1].text()).toBe('CustomIcon');
        expect(rowCheckboxIcons[2].text()).toBe('CustomIcon');
    });

    // VirtualScroller + rowGroupMode="subheader" item-size contract
    const grouped = [
        { id: 0, rep: 'Amy' },
        { id: 1, rep: 'Amy' },
        { id: 2, rep: 'John' },
        { id: 3, rep: 'John' },
        { id: 4, rep: 'Maria' }
    ];
    const mountGroupedTable = (props = {}) =>
        mount(DataTable, {
            global: {
                plugins: [PrimeVue],
                components: { Column }
            },
            props: {
                value: grouped,
                rowGroupMode: 'subheader',
                groupRowsBy: 'rep',
                scrollable: true,
                virtualScrollerOptions: { itemSize: 36 },
                ...props
            },
            slots: {
                default: '<Column field="rep" />',
                groupheader: '<span>Header</span>',
                groupfooter: '<span>Footer</span>'
            }
        });

    it('should pass a custom getItemSize through when row grouping is unset', async () => {
        const getItemSize = () => 48;

        await wrapper.setProps({ virtualScrollerOptions: { itemSize: 36, getItemSize } });

        expect(wrapper.vm.getItemSize).toBe(getItemSize);
    });

    it('should include group headers, footers and custom item sizes', () => {
        wrapper = mountGroupedTable({ virtualScrollerOptions: { itemSize: 36, getItemSize: (index) => (index === 1 ? 28 : 36) } });
        wrapper.vm.d_rowGroupHeaderHeight = 40;
        wrapper.vm.d_rowGroupFooterHeight = 20;

        const fn = wrapper.vm.getItemSize;

        expect(typeof fn).toBe('function');
        expect(fn(0)).toBe(76);
        expect(fn(1)).toBe(48);
        expect(fn(2)).toBe(76);
        expect(fn(3)).toBe(56);
        expect(fn(4)).toBe(96);
    });

    it('should report zero for hidden rows in a collapsed group', async () => {
        wrapper = mountGroupedTable({ expandableRowGroups: true, expandedRowGroups: ['John'] });
        wrapper.vm.d_rowGroupHeaderHeight = 40;
        wrapper.vm.d_rowGroupFooterHeight = 20;

        const fn = wrapper.vm.getItemSize;

        expect(fn(0)).toBe(40);
        expect(fn(1)).toBe(0);
        expect(fn(2)).toBe(76);
        expect(fn(3)).toBe(56);

        await wrapper.setProps({ expandedRowGroups: ['Amy'] });

        expect(wrapper.vm.getItemSize(0)).toBe(76);
        expect(wrapper.vm.getItemSize(1)).toBe(56);
        expect(wrapper.vm.getItemSize(2)).toBe(40);
        expect(wrapper.vm.getItemSize(3)).toBe(0);
    });

    it('should use absolute group boundaries in a window that starts inside a group', async () => {
        wrapper = mountGroupedTable();

        const virtualScroller = wrapper.findComponent({ name: 'VirtualScroller' });

        virtualScroller.vm.first = 1;
        virtualScroller.vm.last = 4;
        await nextTick();

        expect(wrapper.findAll('.p-datatable-row-group-header')).toHaveLength(1);
        expect(wrapper.findAll('.p-datatable-row-group-footer')).toHaveLength(2);
    });
});

describe('DataTable multiple selection', () => {
    const products = () => [
        { id: 1, name: 'Bamboo Watch', category: 'Accessories' },
        { id: 2, name: 'Black Watch', category: 'Accessories' },
        { id: 3, name: 'Blue Band', category: 'Fitness' },
        { id: 4, name: 'Blue T-Shirt', category: 'Clothing' },
        { id: 5, name: 'Bracelet', category: 'Accessories' }
    ];

    const mountTable = (props = {}, component = DataTable) =>
        mount(component, {
            global: { plugins: [PrimeVue], components: { Column } },
            props: { selection: null, ...props },
            slots: {
                default: `
                    <Column selectionMode="multiple" />
                    <Column field="name" header="Name" />
                `
            }
        });

    const rowNames = (wrapper) => wrapper.findAll('tbody tr[data-p-index]').map((row) => row.findAll('td').at(-1).text());

    const checkedRowNames = (wrapper) =>
        wrapper
            .findAll('tbody tr[data-p-index]')
            .filter((row) => row.find('input[type="checkbox"]').element.checked)
            .map((row) => row.findAll('td').at(-1).text());

    const headerCheckbox = (wrapper) => wrapper.find('thead input[type="checkbox"]');

    const headerChecked = (wrapper) => headerCheckbox(wrapper).element.checked;

    const lastSelection = (wrapper) => wrapper.emitted('update:selection').at(-1)[0];

    // Feeds the emitted selection back in, as v-model:selection would.
    const applySelection = (wrapper) => wrapper.setProps({ selection: lastSelection(wrapper) });

    describe('row matching', () => {
        it('should match rows by the dataKey field only', () => {
            const value = products();
            const wrapper = mountTable({ value, dataKey: 'id', selection: [{ id: 2, name: 'Black Watch (copy)' }, { id: 4 }] });

            expect(checkedRowNames(wrapper)).toEqual(['Black Watch', 'Blue T-Shirt']);
            expect(headerChecked(wrapper)).toBe(false);
        });

        it('should check the header when every row matches by the dataKey field', () => {
            const value = products();
            const wrapper = mountTable({ value, dataKey: 'id', selection: value.map((row) => ({ id: row.id })) });

            expect(checkedRowNames(wrapper)).toEqual(rowNames(wrapper));
            expect(headerChecked(wrapper)).toBe(true);
        });

        it('should compare dataKey values as strings in the rows and the header', () => {
            const value = products();
            const wrapper = mountTable({ value, dataKey: 'id', selection: value.map((row) => ({ id: String(row.id) })) });

            expect(checkedRowNames(wrapper)).toEqual(rowNames(wrapper));
            expect(headerChecked(wrapper)).toBe(true);
        });

        it('should match the row objects by reference without dataKey', () => {
            const value = products();
            const wrapper = mountTable({ value, selection: [value[1], value[3]] });

            expect(checkedRowNames(wrapper)).toEqual(['Black Watch', 'Blue T-Shirt']);
            expect(headerChecked(wrapper)).toBe(false);
        });

        it('should match equal copies of the rows by deep equality without dataKey', () => {
            const value = products();
            const wrapper = mountTable({ value, selection: [{ ...value[1] }, { ...value[3] }] });

            expect(checkedRowNames(wrapper)).toEqual(['Black Watch', 'Blue T-Shirt']);
            expect(headerChecked(wrapper)).toBe(false);
        });

        it('should check the header when every row has an equal copy in the selection', () => {
            const value = products();
            const wrapper = mountTable({ value, selection: value.map((row) => ({ ...row })).reverse() });

            expect(checkedRowNames(wrapper)).toEqual(rowNames(wrapper));
            expect(headerChecked(wrapper)).toBe(true);
        });

        it('should check the header when references and equal copies are mixed', () => {
            const value = products();
            const wrapper = mountTable({ value, selection: [value[0], { ...value[1] }, value[2], { ...value[3] }, value[4]] });

            expect(checkedRowNames(wrapper)).toEqual(rowNames(wrapper));
            expect(headerChecked(wrapper)).toBe(true);
        });

        it('should not match a copy that differs in any field without dataKey', () => {
            const value = products();
            const wrapper = mountTable({ value, selection: [{ ...value[1], name: 'Black Watch (copy)' }] });

            expect(checkedRowNames(wrapper)).toEqual([]);
        });

        it('should match the reactive proxy of a row with its original object', () => {
            const value = reactive(products());
            const wrapper = mountTable({ value, selection: [toRaw(value[1]), toRaw(value[3])] });

            expect(checkedRowNames(wrapper)).toEqual(['Black Watch', 'Blue T-Shirt']);
        });

        it('should match rows only by reference with compareSelectionBy equals', () => {
            const value = products();
            const wrapper = mountTable({ value, compareSelectionBy: 'equals', selection: [value[1], { ...value[3] }] });

            expect(checkedRowNames(wrapper)).toEqual(['Black Watch']);
        });

        it('should check the header with compareSelectionBy equals only when every row is selected by reference', async () => {
            const value = products();
            const wrapper = mountTable({ value, compareSelectionBy: 'equals', selection: value.map((row) => ({ ...row })) });

            expect(checkedRowNames(wrapper)).toEqual([]);
            expect(headerChecked(wrapper)).toBe(false);

            await wrapper.setProps({ selection: [...value] });

            expect(checkedRowNames(wrapper)).toEqual(rowNames(wrapper));
            expect(headerChecked(wrapper)).toBe(true);
        });

        it('should match rows by the dataKey field with compareSelectionBy equals', () => {
            // The row checkboxes and the header checkbox both use dataKey when it's set.
            const value = products();
            const wrapper = mountTable({ value, dataKey: 'id', compareSelectionBy: 'equals', selection: value.map((row) => ({ ...row })) });

            expect(checkedRowNames(wrapper)).toEqual(rowNames(wrapper));
            expect(headerChecked(wrapper)).toBe(true);
        });
    });

    describe('header checkbox', () => {
        it('should be checked only when every row is selected', async () => {
            const value = products();
            const wrapper = mountTable({ value, selection: [] });

            expect(headerChecked(wrapper)).toBe(false);

            await wrapper.setProps({ selection: value.slice(0, 4) });
            expect(headerChecked(wrapper)).toBe(false);

            await wrapper.setProps({ selection: [...value] });
            expect(headerChecked(wrapper)).toBe(true);

            await wrapper.setProps({ selection: value.slice(1) });
            expect(headerChecked(wrapper)).toBe(false);
        });

        it('should stay checked when the selection also holds rows that are not in the table', () => {
            const value = products();
            const wrapper = mountTable({ value, dataKey: 'id', selection: [...value, { id: 99, name: 'Other' }] });

            expect(headerChecked(wrapper)).toBe(true);
        });

        it('should not be checked when the table has no rows', () => {
            const wrapper = mountTable({ value: [], selection: [] });

            expect(wrapper.vm.allRowsSelected).toBe(false);
        });

        it('should cover every page, not only the rendered one', async () => {
            const value = products();
            const wrapper = mountTable({ value, dataKey: 'id', paginator: true, rows: 2, selection: value.slice(0, 2) });

            expect(checkedRowNames(wrapper)).toEqual(['Bamboo Watch', 'Black Watch']);
            expect(headerChecked(wrapper)).toBe(false);

            await wrapper.setProps({ selection: [...value] });
            expect(headerChecked(wrapper)).toBe(true);

            await wrapper.setProps({ first: 4 });
            expect(rowNames(wrapper)).toEqual(['Bracelet']);
            expect(checkedRowNames(wrapper)).toEqual(['Bracelet']);
            expect(headerChecked(wrapper)).toBe(true);
        });

        it('should cover only the rows that pass the filters', async () => {
            const value = products();
            const wrapper = mountTable({
                value,
                selection: [value[0], value[1]],
                globalFilterFields: ['name'],
                filters: { global: { value: 'watch', matchMode: FilterMatchMode.CONTAINS } }
            });

            expect(rowNames(wrapper)).toEqual(['Bamboo Watch', 'Black Watch']);
            expect(headerChecked(wrapper)).toBe(true);

            await wrapper.setProps({ filters: { global: { value: 'b', matchMode: FilterMatchMode.CONTAINS } } });

            expect(rowNames(wrapper)).toEqual(['Bamboo Watch', 'Black Watch', 'Blue Band', 'Blue T-Shirt', 'Bracelet']);
            expect(headerChecked(wrapper)).toBe(false);
        });

        it('should include the frozen rows', async () => {
            const value = products();
            const frozenValue = [{ id: 0, name: 'Frozen Row', category: 'Pinned' }];
            const wrapper = mountTable({ value, frozenValue, dataKey: 'id', selection: [...value] });

            expect(headerChecked(wrapper)).toBe(false);

            await wrapper.setProps({ selection: [...frozenValue, ...value] });

            expect(headerChecked(wrapper)).toBe(true);
        });

        it('should cover only the current page in lazy mode', () => {
            const value = products().slice(0, 2);
            const wrapper = mountTable({ value, lazy: true, paginator: true, rows: 2, totalRecords: 5, selection: [...value] });

            expect(headerChecked(wrapper)).toBe(true);
        });

        it('should follow the selectAll prop when it is set', async () => {
            const value = products();
            const wrapper = mountTable({ value, selection: [], selectAll: true });

            expect(headerChecked(wrapper)).toBe(true);

            await wrapper.setProps({ selection: [...value], selectAll: false });

            expect(headerChecked(wrapper)).toBe(false);
        });

        it('should select and unselect all rows when clicked', async () => {
            const value = products();
            const wrapper = mountTable({ value, dataKey: 'id', paginator: true, rows: 2, selection: [] });

            await headerCheckbox(wrapper).trigger('change');
            expect(lastSelection(wrapper)).toEqual(value);
            expect(wrapper.emitted('row-select-all')[0][0].data).toEqual(value);

            await applySelection(wrapper);
            expect(headerChecked(wrapper)).toBe(true);
            expect(checkedRowNames(wrapper)).toEqual(['Bamboo Watch', 'Black Watch']);

            await headerCheckbox(wrapper).trigger('change');
            expect(lastSelection(wrapper)).toEqual([]);
            expect(wrapper.emitted('row-unselect-all')).toHaveLength(1);

            await applySelection(wrapper);
            expect(headerChecked(wrapper)).toBe(false);
            expect(checkedRowNames(wrapper)).toEqual([]);
        });

        it('should emit select-all-change instead of changing the selection when selectAll is set', async () => {
            const wrapper = mountTable({ value: products(), selection: [], selectAll: false });

            await headerCheckbox(wrapper).trigger('change');

            expect(wrapper.emitted('select-all-change')[0][0].checked).toBe(true);
            expect(wrapper.emitted('update:selection')).toBeUndefined();
        });
    });

    describe('row toggle', () => {
        it('should add and remove a row with its checkbox', async () => {
            const value = products();
            const wrapper = mountTable({ value, selection: [value[0], value[1], value[2], value[3]] });

            expect(headerChecked(wrapper)).toBe(false);

            await wrapper.findAll('tbody input[type="checkbox"]')[4].trigger('change');
            expect(lastSelection(wrapper)).toEqual(value);
            expect(wrapper.emitted('row-select')[0][0].data).toEqual(value[4]);

            await applySelection(wrapper);
            expect(headerChecked(wrapper)).toBe(true);

            await wrapper.findAll('tbody input[type="checkbox"]')[1].trigger('change');
            expect(lastSelection(wrapper)).toEqual([value[0], value[2], value[3], value[4]]);
            expect(wrapper.emitted('row-unselect')[0][0].data).toEqual(value[1]);

            await applySelection(wrapper);
            expect(headerChecked(wrapper)).toBe(false);
            expect(checkedRowNames(wrapper)).toEqual(['Bamboo Watch', 'Blue Band', 'Blue T-Shirt', 'Bracelet']);
        });

        it('should remove an equal copy from the selection without dataKey', () => {
            const value = products();
            const copy = { ...value[1] };
            const wrapper = mountTable({ value, selection: [value[0], copy] });

            wrapper.vm.toggleRowWithCheckbox({ originalEvent: {}, data: value[1], index: 1 });

            expect(lastSelection(wrapper)).toEqual([value[0]]);
            expect(wrapper.emitted('row-unselect')[0][0].data).toBe(value[1]);
        });

        it('should remove a row matched by the dataKey field', () => {
            const value = products();
            const wrapper = mountTable({ value, dataKey: 'id', selection: [{ id: 1 }, { id: 2 }] });

            wrapper.vm.toggleRowWithCheckbox({ originalEvent: {}, data: value[1], index: 1 });

            expect(lastSelection(wrapper)).toEqual([{ id: 1 }]);
        });

        it('should add an equal copy instead of removing it with compareSelectionBy equals', () => {
            const value = products();
            const copy = { ...value[1] };
            const wrapper = mountTable({ value, compareSelectionBy: 'equals', selection: [copy] });

            wrapper.vm.toggleRowWithCheckbox({ originalEvent: {}, data: value[1], index: 1 });

            expect(lastSelection(wrapper)).toEqual([copy, value[1]]);
            expect(lastSelection(wrapper)[1]).toBe(value[1]);
        });

        it('should tell whether a row is selected from isSelected', () => {
            const value = products();
            const wrapper = mountTable({ value, selection: [value[0], { ...value[2] }] });

            expect(value.map((row) => wrapper.vm.isSelected(row))).toEqual([true, false, true, false, false]);
        });
    });

    describe('selection changes', () => {
        it.each([
            ['with dataKey', { dataKey: 'id' }],
            ['without dataKey', {}],
            ['with compareSelectionBy equals', { compareSelectionBy: 'equals' }]
        ])('should update when the selection array is changed in place %s', async (_, props) => {
            const value = products();
            const selection = reactive([value[0]]);
            const wrapper = mountTable({ value, selection, ...props });

            expect(checkedRowNames(wrapper)).toEqual(['Bamboo Watch']);

            selection.push(value[2]);
            await nextTick();
            expect(checkedRowNames(wrapper)).toEqual(['Bamboo Watch', 'Blue Band']);

            // Same length, different content: catches lookups that only watch the array length.
            selection[0] = value[1];
            await nextTick();
            expect(checkedRowNames(wrapper)).toEqual(['Black Watch', 'Blue Band']);

            selection.push(value[0], value[3], value[4]);
            await nextTick();
            expect(headerChecked(wrapper)).toBe(true);

            selection.splice(1, 1);
            await nextTick();
            expect(checkedRowNames(wrapper)).toEqual(['Bamboo Watch', 'Black Watch', 'Blue T-Shirt', 'Bracelet']);
            expect(headerChecked(wrapper)).toBe(false);
        });

        it.each([
            ['with dataKey', { dataKey: 'id' }],
            ['without dataKey', {}],
            ['with compareSelectionBy equals', { compareSelectionBy: 'equals' }]
        ])('should update when the selection is replaced %s', async (_, props) => {
            const value = products();
            const wrapper = mountTable({ value, selection: [value[0]], ...props });

            await wrapper.setProps({ selection: [value[3], value[4]] });
            expect(checkedRowNames(wrapper)).toEqual(['Blue T-Shirt', 'Bracelet']);

            await wrapper.setProps({ selection: null });
            expect(checkedRowNames(wrapper)).toEqual([]);
            expect(headerChecked(wrapper)).toBe(false);
        });

        it('should update when the rows change', async () => {
            const value = products();
            const wrapper = mountTable({ value, selection: value.slice(0, 3) });

            expect(headerChecked(wrapper)).toBe(false);

            await wrapper.setProps({ value: value.slice(0, 3) });

            expect(headerChecked(wrapper)).toBe(true);
        });

        it('should update when compareSelectionBy changes', async () => {
            const value = products();
            const wrapper = mountTable({ value, selection: value.map((row) => ({ ...row })) });

            expect(headerChecked(wrapper)).toBe(true);

            await wrapper.setProps({ compareSelectionBy: 'equals' });

            expect(checkedRowNames(wrapper)).toEqual([]);
            expect(headerChecked(wrapper)).toBe(false);
        });
    });

    describe('single selection', () => {
        const mountSingle = (props) =>
            mount(DataTable, {
                global: { plugins: [PrimeVue], components: { Column } },
                props: { selectionMode: 'single', ...props },
                slots: { default: '<Column field="name" header="Name" />' }
            });

        const selectedRows = (wrapper) =>
            wrapper
                .findAll('tbody tr[data-p-index]')
                .filter((row) => row.attributes('aria-selected') === 'true')
                .map((row) => row.text());

        it('should match an equal copy without dataKey', () => {
            const value = products();
            const wrapper = mountSingle({ value, selection: { ...value[2] } });

            expect(selectedRows(wrapper)).toEqual(['Blue Band']);
        });

        it('should match by the dataKey field', () => {
            const wrapper = mountSingle({ value: products(), dataKey: 'id', selection: { id: 4 } });

            expect(selectedRows(wrapper)).toEqual(['Blue T-Shirt']);
        });

        it('should match only by reference with compareSelectionBy equals', async () => {
            const value = products();
            const wrapper = mountSingle({ value, compareSelectionBy: 'equals', selection: { ...value[2] } });

            expect(selectedRows(wrapper)).toEqual([]);

            await wrapper.setProps({ selection: value[2] });

            expect(selectedRows(wrapper)).toEqual(['Blue Band']);
        });

        it('should select a clicked row', async () => {
            const value = products();
            const wrapper = mountSingle({ value, dataKey: 'id', selection: null });

            await wrapper.findAll('tbody tr[data-p-index]')[3].trigger('click');

            expect(lastSelection(wrapper)).toEqual(value[3]);
        });
    });

    describe('comparisons', () => {
        // Guards #729: the header checkbox compared every row against every selected row, and without dataKey each
        // rendered row searched the whole selection with deep equality.
        const spyOnEquals = (wrapper) => [wrapper.vm, ...wrapper.findAllComponents({ name: 'BodyRow' }).map((row) => row.vm)].map((vm) => vi.spyOn(vm, 'equals'));

        const callCount = (spies) => spies.reduce((count, spy) => count + spy.mock.calls.length, 0);

        it.each([
            ['with dataKey', { dataKey: 'id' }, (value) => value.map((row) => ({ id: row.id }))],
            ['without dataKey', {}, (value) => [...value]],
            ['with compareSelectionBy equals', { compareSelectionBy: 'equals' }, (value) => [...value]]
        ])('should not compare rows against the selection when every row is selected %s', async (_, props, select) => {
            const value = Array.from({ length: 50 }, (_, i) => ({ id: i, name: `Product ${i}` }));
            const wrapper = mountTable({ value, paginator: true, rows: 10, selection: [], ...props });
            const spies = spyOnEquals(wrapper);

            await wrapper.setProps({ selection: select(value).reverse() });

            expect(headerChecked(wrapper)).toBe(true);
            expect(checkedRowNames(wrapper)).toHaveLength(10);

            await wrapper.setProps({ first: 40 });

            expect(checkedRowNames(wrapper)).toEqual(rowNames(wrapper));
            expect(callCount(spies)).toBe(0);
        });

        it.each([
            ['with dataKey', { dataKey: 'id' }],
            ['with compareSelectionBy equals', { compareSelectionBy: 'equals' }]
        ])('should not compare unselected rows against the selection %s', async (_, props) => {
            const value = Array.from({ length: 50 }, (_, i) => ({ id: i, name: `Product ${i}` }));
            const wrapper = mountTable({ value, paginator: true, rows: 10, selection: [], ...props });
            const spies = spyOnEquals(wrapper);

            await wrapper.setProps({ selection: value.filter((row) => row.id % 2 === 0) });

            expect(checkedRowNames(wrapper)).toEqual(['Product 0', 'Product 2', 'Product 4', 'Product 6', 'Product 8']);
            expect(headerChecked(wrapper)).toBe(false);
            expect(callCount(spies)).toBe(0);
        });

        it('should search the selection for equal copies only for rows that are not selected by reference', async () => {
            const value = Array.from({ length: 50 }, (_, i) => ({ id: i, name: `Product ${i}` }));
            const wrapper = mountTable({ value, paginator: true, rows: 10, selection: [] });
            const spies = spyOnEquals(wrapper);
            const selection = value.filter((row) => row.id !== 45);

            await wrapper.setProps({ selection });

            // The header stops at the first row that is not selected (row 45) and searches the selection once for a copy.
            expect(headerChecked(wrapper)).toBe(false);
            expect(spies[0]).toHaveBeenCalledTimes(selection.length);
            // The rendered rows are all selected by reference.
            expect(callCount(spies.slice(1))).toBe(0);
        });

        it('should use the overridden equals of a component that extends DataTable', () => {
            // A component that extends DataTable with its own equality rule, here names compared case-insensitively.
            const CaseInsensitiveDataTable = {
                extends: DataTable,
                render: DataTable.render,
                methods: {
                    equals(data1, data2) {
                        return data1.name.toLowerCase() === data2.name.toLowerCase();
                    }
                }
            };
            const value = products();
            const wrapper = mountTable({ value, selection: value.map((row) => ({ name: row.name.toUpperCase() })) }, CaseInsensitiveDataTable);

            expect(wrapper.vm.allRowsSelected).toBe(true);
            expect(wrapper.vm.isSelected(value[2])).toBe(true);
        });
    });
});

describe('DataTable row editing with sort or filter', () => {
    const mountTable = (props = {}) => {
        const Host = defineComponent({
            components: { DataTable, Column },
            data: () => ({
                rows: [
                    { id: 1, name: 'B', price: 10 },
                    { id: 2, name: 'C', price: 20 },
                    { id: 3, name: 'D', price: 30 }
                ],
                editingRows: [],
                tableProps: props
            }),
            methods: {
                onSave({ data, newData }) {
                    this.rows = this.rows.map((row) => (row.id === data.id ? newData : row));
                }
            },
            template: `
                <DataTable :value="rows" editMode="row" v-model:editingRows="editingRows" v-bind="tableProps" @row-edit-save="onSave">
                    <Column field="id" />
                    <Column field="name"><template #editor="{ data, field }"><input v-model="data[field]" class="name" /></template></Column>
                    <Column field="price"><template #editor="{ data, field }"><input v-model.number="data[field]" class="price" /></template></Column>
                    <Column :rowEditor="true" />
                </DataTable>
            `
        });

        return mount(Host, { global: { plugins: [PrimeVue] } });
    };

    const ids = (wrapper) => wrapper.findAll('tbody > tr').map((row) => Number(row.find('td').text()));
    const rowOf = (wrapper, id) => wrapper.findAll('tbody > tr')[ids(wrapper).indexOf(id)];
    const click = (wrapper, id, action) => rowOf(wrapper, id).find(`.p-datatable-row-editor-${action}`).trigger('click');
    const type = (wrapper, id, field, value) => rowOf(wrapper, id).find(`input.${field}`).setValue(value);
    const typed = (wrapper, id, field) => rowOf(wrapper, id).find(`input.${field}`).element.value;

    const filters = { global: { value: null, matchMode: FilterMatchMode.CONTAINS } };
    const modes = [
        ['sortField', { sortField: 'name', sortOrder: 1 }],
        ['multiSortMeta', { sortMode: 'multiple', multiSortMeta: [{ field: 'name', order: 1 }] }],
        ['filters', { filters }]
    ];

    describe.each([
        ['with dataKey', { dataKey: 'id' }],
        ['without dataKey', {}]
    ])('%s', (_, keyProps) => {
        it.each(modes)('should keep the edits of other rows when a row is saved (%s)', async (_, props) => {
            const wrapper = mountTable({ ...keyProps, ...props });

            await click(wrapper, 1, 'init');
            await click(wrapper, 2, 'init');
            await type(wrapper, 1, 'price', 11);
            await type(wrapper, 2, 'price', 22);
            await click(wrapper, 1, 'save');

            expect(wrapper.vm.rows[0].price).toBe(11);
            expect(typed(wrapper, 2, 'price')).toBe('22');
        });

        it.each(modes)('should restore the original value when a row is cancelled after another row is saved (%s)', async (_, props) => {
            const wrapper = mountTable({ ...keyProps, ...props });

            await click(wrapper, 1, 'init');
            await click(wrapper, 2, 'init');
            await click(wrapper, 1, 'save');
            await type(wrapper, 2, 'price', 25);
            await click(wrapper, 2, 'cancel');

            expect(wrapper.vm.rows[1].price).toBe(20);

            await click(wrapper, 2, 'init');

            expect(typed(wrapper, 2, 'price')).toBe('20');
        });

        it('should keep the edits with their row when saving changes the sort order', async () => {
            const wrapper = mountTable({ ...keyProps, sortField: 'name', sortOrder: 1 });

            await click(wrapper, 1, 'init');
            await click(wrapper, 2, 'init');
            await type(wrapper, 1, 'name', 'Z');
            await type(wrapper, 2, 'price', 22);
            await click(wrapper, 1, 'save');

            expect(ids(wrapper)).toEqual([2, 3, 1]);
            expect(typed(wrapper, 2, 'price')).toBe('22');

            await click(wrapper, 2, 'save');

            expect(wrapper.vm.rows.map(({ id, price }) => [id, price])).toEqual([
                [1, 10],
                [2, 22],
                [3, 30]
            ]);
        });

        it('should start from the row data when editing was ended while the row was filtered out', async () => {
            const wrapper = mountTable({ ...keyProps, filters, globalFilterFields: ['name'] });

            await click(wrapper, 2, 'init');
            await type(wrapper, 2, 'price', 22);
            await wrapper.setData({ tableProps: { filters: { global: { value: 'B', matchMode: FilterMatchMode.CONTAINS } } } });

            expect(ids(wrapper)).toEqual([1]);

            await wrapper.setData({ editingRows: [] });
            await wrapper.setData({ tableProps: { filters } });
            await click(wrapper, 2, 'init');

            expect(typed(wrapper, 2, 'price')).toBe('20');
        });

        it('should keep the edits when the rows are replaced with equal copies', async () => {
            const wrapper = mountTable({ ...keyProps, sortField: 'name', sortOrder: 1 });

            await click(wrapper, 2, 'init');
            await type(wrapper, 2, 'price', 22);
            await wrapper.setData({ rows: wrapper.vm.rows.map((row) => ({ ...row })) });

            expect(typed(wrapper, 2, 'price')).toBe('22');

            await click(wrapper, 2, 'cancel');

            expect(wrapper.vm.rows[1].price).toBe(20);
        });
    });

    it('should edit equal rows separately without dataKey', async () => {
        const wrapper = mountTable();

        await wrapper.setData({ rows: [1, 1].map((id) => ({ id, name: '', price: 0 })) });
        await click(wrapper, 1, 'init');

        const inputs = wrapper.findAll('input.price');

        expect(inputs).toHaveLength(2);
        await inputs[0].setValue(5);
        expect(inputs[1].element.value).toBe('0');
    });
});
