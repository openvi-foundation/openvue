import { ThemeService } from '@openuxkit/styled';
import Base from '@openvue/core/base';
import { getVNodeProp } from '@openvue/core/utils';
import Badge from 'openvue/badge';
import BadgeStyle from 'openvue/badge/style';
import Button from 'openvue/button';
import Column from 'openvue/column';
import PrimeVue from 'openvue/config';
import DataTable from 'openvue/datatable';
import InputNumber from 'openvue/inputnumber';
import InputText from 'openvue/inputtext';
import Ripple from 'openvue/ripple';
import { createApp, h, mergeProps, nextTick, ref, withDirectives } from 'vue';

const apps = new Set();

function render(view, config = {}) {
    const el = document.createElement('div');
    const app = createApp({ render: view });

    app.use(PrimeVue, config);
    app.mount(el);
    apps.add(app);

    return {
        el,
        config: app.config.globalProperties.$primevue.config,
        dispose: () => {
            apps.delete(app);
            app.unmount();
        }
    };
}

afterEach(() => {
    for (const app of apps) app.unmount();
    apps.clear();
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe('pass-through without initial customizations', () => {
    it('tracks global, local and pt: attributes added and removed after mount', async () => {
        const props = ref({});
        const { el, config } = render(() => h(InputText, props.value));
        const input = el.firstChild;

        config.pt = { inputtext: { root: { title: 'global' } } };
        await nextTick();
        expect(input.title).toBe('global');
        props.value = { pt: { root: { title: 'local' } }, 'pt:root:aria-label': 'label' };
        await nextTick();
        expect(input.title).toBe('local');
        expect(input.getAttribute('aria-label')).toBe('label');
        props.value = {};
        config.pt = undefined;
        await nextTick();
        expect(input.hasAttribute('title')).toBe(false);
        expect(input.hasAttribute('aria-label')).toBe(false);
    });

    it('honors a custom merge function with empty sections', () => {
        const combine = (...values) => ({ ...mergeProps(...values), 'data-merged': 'yes' });
        const { el } = render(() => h(InputText), { ptOptions: { mergeProps: combine } });

        expect(el.firstChild.getAttribute('data-merged')).toBe('yes');
    });

    it('retains BodyCell datasets and switches to a column callback on update', async () => {
        const pt = ref();
        const { el } = render(() => h(DataTable, { value: [{ id: 1 }] }, () => h(Column, { field: 'id', pt: pt.value })));

        await nextTick();
        const td = () => el.querySelector('tbody td');

        expect(td().dataset.pcSection).toBe('bodycell');
        expect(td().dataset.pcName).toBe('bodycell');
        pt.value = { bodyCell: ({ context }) => ({ title: 'row ' + context.index }) };
        await nextTick();
        expect(td().title).toBe('row 0');
        pt.value = undefined;
        await nextTick();
        expect(td().title).toBe('');
    });

    it('preserves boolean shorthand and priority of kebab-case props across different VNodes', () => {
        const type = { props: { showIcon: { type: Boolean } } };

        expect(getVNodeProp({ type, props: { showIcon: false, 'show-icon': '' } }, 'showIcon')).toBe(true);
        expect(getVNodeProp({ type, props: { showIcon: false } }, 'showIcon')).toBe(false);
    });
});

describe('runtime lifetimes', () => {
    it('uses one style subscription and keeps a live owner when the first badge goes away', async () => {
        const on = vi.spyOn(ThemeService, 'on');
        const count = ref(16);
        const { dispose } = render(() => Array.from({ length: count.value }, (_, i) => h(Badge, { key: 16 - i, value: i })));

        expect(on.mock.calls.filter(([event]) => event === 'theme:change').length).toBeLessThanOrEqual(2);
        count.value = 1;
        await nextTick();
        ThemeService.emit('theme:change', undefined);
        expect(Base.isStyleNameLoaded('badge')).toBe(true);
        dispose();
        Base.clearLoadedStyleNames();
        ThemeService.emit('theme:change', undefined);
        expect(Base.isStyleNameLoaded('badge')).toBe(false);
    });

    it('loads the latest scoped tokens and releases the listener on removal', async () => {
        const preset = ref();
        const load = vi.spyOn(BadgeStyle, 'getPresetTheme');

        render(() => h(Badge, { dt: preset.value }));
        preset.value = { root: { color: 'red' } };
        await nextTick();
        preset.value = { root: { color: 'blue' } };
        await nextTick();
        load.mockClear();
        ThemeService.emit('theme:change', undefined);
        expect(load).toHaveBeenCalledTimes(1);
        expect(load.mock.calls[0][0]).toEqual(preset.value);
        preset.value = undefined;
        await nextTick();
        ThemeService.emit('theme:change', undefined);
        expect(load).toHaveBeenCalledTimes(1);
    });

    it('isolates lazy ripple toggles between two apps and releases the last listener', async () => {
        const first = render(() => h(Button, { label: 'A' }));
        const second = render(() => h(Button, { label: 'B' }));
        const button = first.el.querySelector('button');
        const add = vi.spyOn(button, 'addEventListener');
        const remove = vi.spyOn(button, 'removeEventListener');

        for (let i = 0; i < 3; i++) {
            first.config.ripple = true;
            await nextTick();
            expect(first.el.querySelectorAll('[data-p-ink]')).toHaveLength(1);
            expect(second.el.querySelector('[data-p-ink]')).toBeNull();
            first.config.ripple = false;
            await nextTick();
            expect(first.el.querySelector('[data-p-ink]')).toBeNull();
        }

        first.dispose();
        const handlers = (spy) => spy.mock.calls.filter(([type]) => type === 'mousedown').map(([, fn]) => fn);

        expect(handlers(add)).toHaveLength(3);
        expect(handlers(remove)).toEqual(handlers(add));
        second.config.ripple = true;
        await nextTick();
        expect(second.el.querySelector('[data-p-ink]')).toBeTruthy();
    });

    it('clears animation timers and restores pre-existing inline styles', async () => {
        vi.useFakeTimers();
        const { el, config } = render(() => withDirectives(h('button', { style: { position: 'absolute', overflow: 'auto' } }), [[Ripple]]), { ripple: true });
        const button = el.firstChild;
        const ink = button.querySelector('[data-p-ink]');
        const remove = vi.spyOn(ink, 'removeEventListener');

        button.dispatchEvent(new MouseEvent('mousedown'));
        button.dispatchEvent(new MouseEvent('mousedown'));
        expect(vi.getTimerCount()).toBe(1);
        config.ripple = false;
        await nextTick();
        expect(vi.getTimerCount()).toBe(0);
        expect(remove).toHaveBeenCalledWith('animationend', expect.any(Function));
        expect(button.style.position).toBe('absolute');
        expect(button.style.overflow).toBe('auto');
    });

    it('runs directive hooks even when ripple starts disabled and keeps the same directive instance', async () => {
        const hook = vi.fn();
        const value = ref(1);
        const { el } = render(() => withDirectives(h('button'), [[Ripple, { value: value.value }]]), { pt: { directives: { ripple: { hooks: { onMounted: hook } } } } });
        const instance = el.firstChild.$ripple;

        expect(hook).toHaveBeenCalledOnce();
        value.value++;
        await nextTick();
        expect(el.firstChild.$ripple).toBe(instance);
        expect(instance.$binding.value.value).toBe(2);
    });
});

it('shares only immutable number data, refreshes locale, currency, fraction digits and affixes', async () => {
    const props = ref({ locale: 'en-US', modelValue: 1234.5 });
    const instances = [];
    const pt = {
        root: ({ instance }) => {
            instances.push(instance);

            return {};
        }
    };
    const { el } = render(() => h('div', [h(InputNumber, { ...props.value, pt }), h(InputNumber, { ...props.value, pt })]));
    const fields = [...new Set(instances)].map((instance) => instance.$fields);

    expect(fields).toHaveLength(2);
    expect(fields[0].numberFormat).toBe(fields[1].numberFormat);
    expect(fields[0]._numeral).not.toBe(fields[1]._numeral);
    fields[0]._group.lastIndex = 3;
    expect(fields[1]._group.lastIndex).toBe(0);
    props.value = { ...props.value, locale: 'de-DE', mode: 'currency', currency: 'EUR', minFractionDigits: 3, prefix: '[', suffix: ']' };
    await nextTick();
    const expected = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: 3 }).format(1234.5);

    expect(el.querySelector('input').value).toBe('[' + expected + ']');
    expect(fields[0].numberFormat.resolvedOptions().currency).toBe('EUR');
});
