#!/usr/bin/env node
/**
 * Targeted fixes applied after the codemod, for patterns it deliberately does not automate.
 * Each fix asserts the exact text it replaces, so a changed source fails loudly instead of silently.
 */
import fs from 'fs';
import { cleanBindings } from './bindings.mjs';
import path from 'path';
import { fileURLToPath } from 'node:url';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../packages/primevue/src');

const edit = (file, pairs, imports) => {
    const p = path.join(SRC, file);

    if (!fs.existsSync(p)) return;
    let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

    if (!s.includes('<script setup>')) return; // not converted (yet)

    for (const [from, to] of pairs) {
        if (s.includes(to)) continue; // already applied
        if (!s.includes(from)) throw new Error(`${file}: expected text not found:\n${from}`);
        s = s.replace(from, to);
    }

    if (imports) {
        const m = s.match(/import \{([^}]*)\} from 'vue';/);
        const names = new Set(m[1].split(',').map((x) => x.trim()));

        imports.add?.forEach((n) => names.add(n));
        imports.remove?.forEach((n) => names.delete(n));
        s = s.replace(m[0], `import { ${[...names].sort().join(', ')} } from 'vue';`);
    }

    fs.writeFileSync(p, s);
    console.log(`fixed ${file}`);
};

// SplitButton: this.$watch('$refs.menu.visible') in mounted() → a watcher on the template ref
edit(
    'splitbutton/SplitButton.vue',
    [
        ['finishSetup } = useComponent(', 'register, finishSetup } = useComponent('],
        ['finishSetup({ $pcFluid, containerClass', 'register({ $pcFluid, containerClass'],
        [
            `onMounted(() => {
    instance.$watch('$refs.menu.visible', (newValue) => {
        $state.isExpanded = newValue;
    });
});`,
            `// was: mounted() { this.$watch('$refs.menu.visible', ...) }
watch(
    () => $refs.menu?.visible,
    (newValue) => {
        $state.isExpanded = newValue;
    }
);

finishSetup();`
        ]
    ],
    { add: ['watch'], remove: ['onMounted'] }
);

// TieredMenu: SplitButton reads `visible` through its template ref (Options-API parents could read any data field)
edit('tieredmenu/TieredMenu.vue', [['defineExpose({ toggle, show, hide });', `// \`visible\` is read by SplitButton through $refs.menu.visible\ndefineExpose({ toggle, show, hide, visible: toRef($state, 'visible') });`]], { add: ['toRef'] });

// Image: `toolbarRef(el) { this.toolbarRef = el; }` overwrote the method with the element (dead code: nothing reads it).
// The codemod turns it into a function that reassigns itself; keep the element in $fields instead.
edit('image/Image.vue', [
    [
        `function toolbarRef(el) {
    toolbarRef = el;
}`,
        `function toolbarRef(el) {
    $fields.toolbar = el;
}`
    ]
]);

// TieredMenuSub / ContextMenuSub: the root is a <transition>. In VDOM the component's attrs (class, role, aria-*,
// listeners) are merged into the <transition>'s own non-prop attrs, which it hands down to the <ul>. Vue Vapor
// (3.6 rc) also leaks fallthrough attrs from a <transition> root onto every nested component root (the submenu icons).
// Binding the same merge explicitly renders identically in VDOM and correctly in Vapor.
const transitionRoot = (file, hostName, ulFrom, ulTo, useComponentImport) =>
    edit(
        file,
        [
            [`<transition name="p-anchored-overlay" @enter="onEnter" v-bind="ptm('menu.transition')">`, `<transition name="p-anchored-overlay" @enter="onEnter" v-bind="transitionPT.props">`],
            [ulFrom, ulTo],
            ['finishSetup({\n', 'finishSetup({\n    transitionPT,\n'],
            [`defineOptions({ name: '${hostName}Sub', components: { AngleRightIcon } });`, `defineOptions({ name: '${hostName}Sub', inheritAttrs: false, components: { AngleRightIcon } });`],
            [`import { ${useComponentImport} } from '@openvue/core/usecomponent';`, `import { splitTransitionAttrs, ${useComponentImport} } from '@openvue/core/usecomponent';`],
            [
                `useComponent({ name: '${hostName}Sub', props, hostName: '${hostName}' });`,
                `useComponent({ name: '${hostName}Sub', props, hostName: '${hostName}' });\n// root <transition>: its own props stay on it, the rest is bound on the <ul> with $attrs (see splitTransitionAttrs)\nconst transitionPT = computed(() => splitTransitionAttrs(ptm('menu.transition')));`
            ]
        ],
        { add: ['computed'] }
    );

transitionRoot(
    'tieredmenu/TieredMenuSub.vue',
    'TieredMenu',
    `<ul v-if="level === 0 ? true : visible" :ref="containerRef" :tabindex="tabindex">`,
    `<ul v-if="level === 0 ? true : visible" :ref="containerRef" :tabindex="tabindex" v-bind="mergeProps(transitionPT.attrs, $attrs)">`,
    'useComponent'
);
transitionRoot(
    'contextmenu/ContextMenuSub.vue',
    'ContextMenu',
    `<ul v-if="root ? true : visible" ref="container" :tabindex="tabindex" v-bind="ptm('rootList')">`,
    `<ul v-if="root ? true : visible" ref="container" :tabindex="tabindex" v-bind="mergeProps(ptm('rootList'), transitionPT.attrs, $attrs)">`,
    'useComponent, useTemplateRefs'
);

// The exposed formatter must update after a locale or formatting change.
edit(
    'inputnumber/InputNumber.vue',
    [
        ['// former custom component options: plain per-instance fields', '// Keep the exposed formatter current when the parser is rebuilt.'],
        ['const $fields = {', 'const $fields = shallowReactive({'],
        ['\n};\n\nconst upButtonListeners', '\n});\n\nconst upButtonListeners']
    ],
    { add: ['shallowReactive'] }
);

edit('cascadeselect/CascadeSelect.vue', [['findSingle(instance.list,', 'findSingle($fields.overlay,']]);

edit('badge/Badge.vue', [
    ['ptmi, $slots, finishSetup', 'ptmi, slots, finishSetup'],
    ['!$slots.default', '!slots.default'],
    ['const dataP = computed(() => {\n    return cn({', 'const dataP = computed(() =>\n    cn({'],
    ['    });\n});\n\nfinishSetup({ dataP });', '    })\n);\n\nfinishSetup({ dataP });']
]);

// These options were never declared on the components. Keep their default behaviour.
for (const file of fs.readdirSync(SRC, { recursive: true }).filter((name) => name.endsWith('.vue'))) {
    const filename = path.join(SRC, file);
    const original = fs.readFileSync(filename, 'utf8');

    if (!original.includes('<script setup>') || !original.includes('useComponent(')) continue;
    let s = original.replace(/\r\n/g, '\n');

    if (s.includes(' = useInput(') && s.includes("const $pcFluid = inject('$pcFluid', null);")) {
        s = s.replace("const $pcFluid = inject('$pcFluid', null);\n", '').replace('    $pcFluid,\n', '');
        s = s.replace('useInput($base, props, emit);', 'useInput($base, props, emit, null);');
        if (s.includes('!!$pcFluid')) s = s.replace(' } = useInput(', ', $pcFluid } = useInput(');
        if (!s.includes('inject(')) s = s.replace('inject, ', '');
    }

    if (/^(ColorPicker|Dialog|Galleria|Popover|Slider|VirtualScroller)\.vue$/.test(path.basename(file))) s = s.replace(/(onDrag|onDragEnd|onResize|onKeyDown)\.bind\(instance\)/g, '$1');
    if (file.endsWith('Popover.vue')) s = s.replace("import Ripple from 'openvue/ripple';\n", '').replace('const vRipple = toPlatformDirective(Ripple);\n', '');

    if (path.basename(file) === 'BodyCell.vue' && file.includes('datatable') && !s.includes('canSkipPT')) {
        s = s
            .replace('cx, ptm, ptmo,', 'cx, ptm, ptmo, canSkipPT,')
            .replace(
                'function getColumnPT(key) {',
                "function getColumnPT(key) {\n    if (!getColumnProp() && canSkipPT()) {\n        // The column section precedes the root dataset in serialized HTML.\n        return key === 'root' ? { 'data-pc-section': key, ...ptm(key) } : ptm(key);\n    }\n"
            );
    }

    if (file.endsWith('InputNumber.vue') && !s.includes('NumberParserCache')) {
        s = s
            .replace('import { addDecimal', "import { getParserKey, rememberParser, restoreParser } from './NumberParserCache';\nimport { addDecimal")
            .replace(
                '    $fields.numberFormat = new Intl.NumberFormat(props.locale, getOptions());',
                '    const options = getOptions();\n    const key = getParserKey(props.locale, options, props.prefix, props.suffix);\n\n    if (restoreParser(key, $fields)) return;\n    $fields.numberFormat = new Intl.NumberFormat(props.locale, options);'
            )
            .replace(/ {4}const index = new Map\(numerals.*\n/, '')
            .replace('$fields._index = (d) => index.get(d);', 'rememberParser(key, $fields, numerals);')
            .replace('let formatter = new Intl.NumberFormat(props.locale, getOptions());', 'const formatter = $fields.numberFormat || new Intl.NumberFormat(props.locale, getOptions());')
            .replace(/watch\(\n {4}\(\) => props.locale,[\s\S]*?\nfinishSetup\(\);/, 'watch(() => [props.locale, getOptions(), props.suffix, props.prefix], updateConstructParser);\n\nfinishSetup();');
    }

    if (file.endsWith('TabList.vue')) s = s.replace("$pcTabs.orientation || 'horizontal'", "$pcTabs.isVertical() ? 'vertical' : 'horizontal'");

    if (file.endsWith('Tabs.vue')) s = s.replace(/return (?:'orientation' in instance && )?instance\.orientation === 'vertical';/, 'return false;');

    if (file.endsWith('ContextMenu.vue')) {
        s = s
            .replace('!instance.popup && ($state.focusedItemInfo.index = findFirstFocusedItemIndex());', '$state.focusedItemInfo.index = findFirstFocusedItemIndex();')
            .replace(/^ *.*instance\.popup.*hide\(\);\n/m, '')
            .replace(/if \(.*instance\.popup\) \$state\.focusedItemInfo\.index/, '$state.focusedItemInfo.index');
    }

    if (file.endsWith('MegaMenu.vue') || file.endsWith('Menubar.vue')) {
        s = s.replace(/ {12}const (?:target|isOutsideTarget) = .*instance\.target[^\n]*\n(?: {12}const isOutsideTarget = [^\n]*\n)?/, '').replace('if (isOutsideContainer && isOutsideTarget)', 'if (isOutsideContainer)');
    }

    if (file.endsWith('InlineMessage.vue') && s.includes('instance.sticky')) {
        s = s
            .replace(/onMounted\(\(\) => \{[\s\S]*?\n\}\);/, 'onMounted(() => {\n    $fields.timeout = setTimeout(() => {\n        $state.visible = false;\n    }, 0);\n});\nonBeforeUnmount(() => clearTimeout($fields.timeout));')
            .replace('computed, onMounted, reactive', 'computed, onBeforeUnmount, onMounted, reactive');
    }

    if (file.endsWith('PanelMenuList.vue')) s = s.replaceAll('toLocaleLowerCase(instance.searchLocale)', 'toLocaleLowerCase()');

    if (s.includes('instance.$parent.selected')) {
        s = s
            .replace('toPlatformDirective, useRootElement', 'toPlatformDirective, useRenderParent, useRootElement')
            .replace('function getColumnPT(key)', 'const renderParent = useRenderParent();\n\nfunction getColumnPT(key)')
            .replace('instance.$parent.selected', 'renderParent()?.selected');
    }

    s = cleanBindings(s).replace(/^\/\/ former custom component options: plain per-instance fields\n/gm, '');
    if (original.replace(/\r\n/g, '\n') !== s) fs.writeFileSync(filename, s);
}
