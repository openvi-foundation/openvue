#!/usr/bin/env node
/**
 * Options API → <script setup> codemod for OpenVue components.
 *
 * usage: node scripts/composition-codemod/codemod.mjs <folder|folder/File.vue> [...] [--dry]
 *
 * For a component file (default: the folder's package.json main) whose `extends` chain ends at BaseComponent,
 * BaseEditableHolder or BaseInput:
 *   - local Base*.vue classes in the chain are folded into Base<Name>.js (props / emits) and the component becomes
 *     <script setup> using useComponent() (+ useEditableHolder()/useInput()).
 *   - `this.x` is rewritten by what x is: prop → props.x, data → state.x, computed → x.value, method → x(),
 *     inject → x, custom option field → $fields.x, BaseComponent/BaseEditableHolder/BaseInput API → composable
 *     bindings; anything else → instance.x (the facade), reported for review.
 *   - Templates are untouched: data fields are exposed with toRefs(state); computeds, methods and the base API
 *     are top-level bindings.
 * It refuses what it cannot convert safely (dynamic :ref, mixins, render functions, extends of another component,
 * template refs that collide with other names) and reports why.
 */
import { cleanBindings } from './bindings.mjs';
import { parse as babelParse } from '@babel/parser';
import _traverse from '@babel/traverse';
import { parse as parseSFC } from '@vue/compiler-sfc';
import fs from 'fs';
import { createRequire } from 'node:module';
import MagicString from 'magic-string';
import path from 'path';
import { fileURLToPath } from 'node:url';

const traverse = _traverse.default || _traverse;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = path.join(ROOT, 'packages/primevue/src');
const DRY = process.argv.includes('--dry');

// Widely used template-ref methods retained alongside the typed public surface.
const COMPAT_METHODS = {
    AutoComplete: ['show', 'hide'],
    CascadeSelect: ['show', 'hide'],
    DataTable: ['getVirtualScrollerRef'],
    Drawer: ['hide'],
    Fieldset: ['toggle'],
    FileUpload: ['choose', 'clear'],
    MegaMenu: ['toggle', 'show', 'hide'],
    Menubar: ['toggle', 'show', 'hide'],
    Panel: ['toggle'],
    SpeedDial: ['show', 'hide']
};

const BASES = {
    BaseComponent: { props: 'baseComponentProps', propsFrom: '@openvue/core/usecomponent', composable: null, emits: null, propNames: ['pt', 'ptOptions', 'unstyled', 'dt'] },
    BaseEditableHolder: {
        props: 'editableHolderProps',
        propsFrom: '@openvue/core/useeditableholder',
        composable: 'useEditableHolder',
        emits: 'editableHolderEmits',
        propNames: ['pt', 'ptOptions', 'unstyled', 'dt', 'modelValue', 'defaultValue', 'name', 'invalid', 'disabled', 'formControl']
    },
    BaseInput: {
        props: 'inputProps',
        propsFrom: '@openvue/core/useinput',
        composable: 'useInput',
        emits: 'inputEmits',
        propNames: ['pt', 'ptOptions', 'unstyled', 'dt', 'modelValue', 'defaultValue', 'name', 'invalid', 'disabled', 'formControl', 'size', 'fluid', 'variant']
    }
};
const BASE_IMPORTS = { '@openvue/core/basecomponent': 'BaseComponent', '@openvue/core/baseeditableholder': 'BaseEditableHolder', '@openvue/core/baseinput': 'BaseInput' };

// `this.<key>` for the useComponent() API → replacement text, binding it needs
const COMPONENT_API = {
    cx: ['cx', 'cx'],
    ptm: ['ptm', 'ptm'],
    ptmi: ['ptmi', 'ptmi'],
    ptmo: ['ptmo', 'ptmo'],
    sx: ['sx', 'sx'],
    isUnstyled: ['isUnstyled.value', 'isUnstyled'],
    $id: ['$id.value', '$id'],
    $attrSelector: ['$attrSelector', '$attrSelector'],
    $parentInstance: ['$parentInstance', '$parentInstance'],
    $primevue: ['getPrimeVue()', 'getPrimeVue'],
    $primevueConfig: ['getConfig()', 'getConfig'],
    $slots: ['$slots', '$slots'],
    $attrs: ['$attrs', '$attrs'],
    $props: ['props', null],
    $data: ['$state', 'state'],
    $emit: ['emit', null],
    $nextTick: ['nextTick', null],
    $refs: ['$refs', null],
    $el: ['$el.value', null]
};
// useEditableHolder()/useInput() bindings: name → isRef
const HOLDER_API = { $pcForm: 0, $pcFormField: 0, formField: 1, $formControl: 1, $formNovalidate: 1, $formName: 1, $formDefaultValue: 1, $formValue: 1, $filled: 1, $invalid: 1, controlled: 1, writeValue: 0, findNonEmpty: 0, filled: 1 };
const INPUT_API = { ...HOLDER_API, $pcFluid: 0, $variant: 1, $fluid: 1, hasFluid: 1 };
const LIFECYCLE = { beforeMount: 'onBeforeMount', mounted: 'onMounted', beforeUpdate: 'onBeforeUpdate', updated: 'onUpdated', beforeUnmount: 'onBeforeUnmount', unmounted: 'onUnmounted', activated: 'onActivated', deactivated: 'onDeactivated' };
const KNOWN_OPTIONS = new Set(['name', 'extends', 'inheritAttrs', 'props', 'emits', 'inject', 'provide', 'data', 'computed', 'methods', 'watch', 'components', 'directives', 'style', 'hostName', 'beforeCreate', 'created', ...Object.keys(LIFECYCLE)]);

const keyName = (p) => (p.key.type === 'Identifier' ? p.key.name : p.key.value);
const fnOf = (prop) => (prop.type === 'ObjectMethod' ? prop : prop.value);

function readSFC(file) {
    const code = fs.readFileSync(file, 'utf8');
    const { descriptor, errors } = parseSFC(code, { filename: file });

    if (errors.length) throw new Error(`${path.basename(file)}: ${errors[0].message}`);
    if (!descriptor.script) throw new Error(`${path.basename(file)}: no <script>`);
    const scriptCode = descriptor.script.content;
    const ast = babelParse(scriptCode, { sourceType: 'module' });
    const exp = ast.program.body.find((n) => n.type === 'ExportDefaultDeclaration');

    if (!exp || exp.declaration.type !== 'ObjectExpression') throw new Error(`${path.basename(file)}: export default is not an object literal`);
    const moduleCode = ast.program.body.filter((n) => !['ImportDeclaration', 'ExportDefaultDeclaration'].includes(n.type));
    const options = Object.fromEntries(exp.declaration.properties.map((p) => [keyName(p), p]));
    const imports = ast.program.body.filter((n) => n.type === 'ImportDeclaration');

    return { file, code, descriptor, scriptCode, ast, options, imports, moduleCode };
}

export function convert(target) {
    const [folder, fileArg] = target.split('/');
    const dir = path.join(SRC, folder);
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    const mainFile = path.join(dir, fileArg || pkg.main.replace('./', ''));

    if (fileArg && /^Base[A-Z]/.test(fileArg) && fs.existsSync(path.join(dir, pkg.main.replace('./', '')))) throw new Error('base class: converted together with its component');
    const main = readSFC(mainFile);
    const warnings = [];

    const refuse = (msg) => {
        throw new Error(msg);
    };

    const S = (sfc, node) => sfc.scriptCode.slice(node.start, node.end);

    // ---- extends chain
    const chain = [main];
    let baseKind;

    for (let cur = main; ;) {
        const ext = cur.options.extends;

        if (!ext) refuse('no extends');
        const id = ext.value.name;
        const imp = cur.imports.find((i) => i.specifiers.some((s) => s.local.name === id));
        const from = imp?.source.value;

        if (BASE_IMPORTS[from]) {
            baseKind = BASE_IMPORTS[from];
            break;
        }

        if (!from?.startsWith('./Base')) refuse(`extends ${id} from '${from}' (convert that one first, or alias)`);
        const next = readSFC(path.join(dir, from.endsWith('.vue') ? from : `${from}.vue`));

        chain.push(next);
        cur = next;
    }

    for (const sfc of chain) for (const k of Object.keys(sfc.options)) if (['mixins', 'render', 'setup', 'expose'].includes(k)) refuse(`${path.basename(sfc.file)} uses ${k}`);
    for (const sfc of chain.slice(1)) if (sfc.moduleCode.length) refuse(`${path.basename(sfc.file)}: module-level code in a base class`);
    // a Base*.vue we are about to fold away must not be used by any other file
    const removing = chain.slice(1).map((s) => path.basename(s.file, '.vue'));

    for (const f of fs.readdirSync(dir)) {
        const full = path.join(dir, f);

        if (!/\.(vue|js)$/.test(f) || chain.some((s) => s.file === full) || f.endsWith('.spec.js')) continue;
        const text = fs.readFileSync(full, 'utf8');

        for (const b of removing) if (new RegExp(`from '\\./${b}(\\.vue)?'`).test(text)) refuse(`${f} also uses ${b}.vue (multi-file component: convert together)`);
    }

    const base = BASES[baseKind];
    const API = baseKind === 'BaseInput' ? INPUT_API : baseKind === 'BaseEditableHolder' ? HOLDER_API : {};

    // ---- merge options (base-most first, main last)
    const M = { dataPrelude: [], props: [], emits: [], inject: [], data: [], computed: [], methods: [], watch: [], components: [], directives: [], provide: [], lifecycle: {}, fields: [] };
    let style = null;
    let hostName = null;
    let inheritAttrs = null;
    const name = main.options.name?.value?.value || refuse('no name');

    for (const sfc of [...chain].reverse()) {
        const o = sfc.options;

        if (o.inheritAttrs) inheritAttrs = S(sfc, o.inheritAttrs.value);
        if (o.style) style = { id: o.style.value.name, sfc };
        if (o.hostName) hostName = o.hostName.value.value;

        if (o.props) {
            if (o.props.value.type !== 'ObjectExpression') refuse('props is not an object');
            M.props.push({ sfc, node: o.props.value });
        }

        if (o.emits) M.emits.push(...o.emits.value.elements.map((e) => e.value));

        if (o.inject) {
            if (o.inject.value.type === 'ArrayExpression') M.inject.push(...o.inject.value.elements.map((e) => ({ key: e.value, from: e.value })));
            else
                for (const p of o.inject.value.properties) {
                    const key = keyName(p);
                    let from = key;
                    let def;

                    if (p.value.type === 'ObjectExpression')
                        for (const q of p.value.properties) {
                            if (keyName(q) === 'default') def = S(sfc, q.value);
                            if (keyName(q) === 'from') from = q.value.value;
                        }
                    else if (p.value.type === 'StringLiteral') from = p.value.value;
                    M.inject = M.inject.filter((i) => i.key !== key);
                    M.inject.push({ key, from, def });
                }
        }

        if (o.data) {
            const fn = fnOf(o.data);
            const stmts = fn.body.body || [];
            const ret = stmts[stmts.length - 1];

            if (!ret || ret.type !== 'ReturnStatement' || ret.argument?.type !== 'ObjectExpression' || stmts.slice(0, -1).some((x) => x.type === 'ReturnStatement'))
                refuse(`${path.basename(sfc.file)}: data() does not end with a return of an object literal`);
            M.dataPrelude.push(...stmts.slice(0, -1).map((node) => ({ sfc, node, owner: fn })));
            for (const p of ret.argument.properties) M.data.push({ sfc, key: keyName(p), node: p.value, owner: fn });
        }

        for (const kind of ['computed', 'methods', 'watch'])
            if (o[kind])
                for (const p of o[kind].value.properties) {
                    M[kind] = M[kind].filter((x) => x.key !== keyName(p));
                    M[kind].push({ sfc, key: keyName(p), node: p });
                }

        if (o.components) for (const p of o.components.value.properties) M.components.push({ key: keyName(p), value: p.value.name });
        if (o.directives) for (const p of o.directives.value.properties) M.directives.push({ key: keyName(p), value: p.value.name });

        if (o.provide) {
            const fn = fnOf(o.provide);
            const ret = fn.body.body?.find((s) => s.type === 'ReturnStatement');

            if (!ret || ret.argument.type !== 'ObjectExpression' || fn.body.body.length !== 1) refuse('provide() is not a single return');

            for (const p of ret.argument.properties) {
                const key = keyName(p);

                if (p.value.type === 'ThisExpression') key !== '$parentInstance' && M.provide.push({ key, self: true });
                else M.provide.push({ key, sfc, node: p.value, owner: fn });
            }
        }

        for (const hook of ['beforeCreate', 'created', ...Object.keys(LIFECYCLE)]) if (o[hook]) (M.lifecycle[hook] ||= []).push({ sfc, node: o[hook] });
        for (const [k, p] of Object.entries(o)) if (!KNOWN_OPTIONS.has(k)) M.fields.push({ sfc, key: k, node: p.value });
    }

    // ---- name tables
    const propNames = new Set([...base.propNames, ...M.props.flatMap(({ node }) => node.properties.map(keyName))]);
    const dataNames = new Set(M.data.map((d) => d.key));
    const holderData = new Set(base.composable ? ['d_value'] : []);
    const computedNames = new Set(M.computed.map((c) => c.key));
    const methodNames = new Set(M.methods.map((m) => m.key));
    const injectNames = new Set(M.inject.filter((i) => i.key !== '$parentInstance').map((i) => i.key));
    const fieldNames = new Set(M.fields.map((f) => f.key));
    // ad-hoc instance properties (`this.x = ...` on an undeclared name) are runtime fields too
    const declared = new Set([...propNames, ...dataNames, ...computedNames, ...methodNames, ...injectNames, ...fieldNames, ...Object.keys(API), ...Object.keys(COMPONENT_API), 'd_value']);

    for (const sfc of chain)
        traverse(sfc.ast, {
            AssignmentExpression(p) {
                const l = p.node.left;

                if (l.type === 'MemberExpression' && l.object.type === 'ThisExpression' && !l.computed && !declared.has(l.property.name)) {
                    if (!fieldNames.has(l.property.name)) M.fields.push({ sfc, key: l.property.name, node: { type: 'Identifier', name: 'undefined', start: 0, end: 0 }, adhoc: true });
                    fieldNames.add(l.property.name);
                }
            }
        });
    const need = new Set(); // bindings to destructure from useComponent / holder
    const flags = { emit: false, nextTick: false, refs: false, el: false };

    const template = main.descriptor.template?.content ?? '';

    for (const m of template.matchAll(/\s(?::ref|v-bind:ref)="([^"]+)"/g)) {
        const expr = m[1].trim();
        const ok = methodNames.has(expr) || (/^\(?[\w$, ]*\)?\s*=>/.test(expr) && [...methodNames].some((n) => new RegExp(`\\b${n}\\(`).test(expr)));

        if (!ok) refuse(`dynamic :ref="${expr}"`);
    }

    const templateRefs = [...new Set([...template.matchAll(/\sref="([A-Za-z_$][\w$]*)"/g)].map((m) => m[1]))];
    const allNames = new Set([...propNames, ...dataNames, ...computedNames, ...methodNames, ...injectNames]);
    const refKeys = new Map(); // $refs.<name> → template ref key
    let templateOut = null;

    for (const r of templateRefs) {
        const clash = [...dataNames, ...computedNames, ...methodNames, ...injectNames].includes(r);

        refKeys.set(r, clash ? `${r}Ref` : r);

        if (clash) {
            if (allNames.has(`${r}Ref`)) refuse(`template ref "${r}" collides and "${r}Ref" is taken`);
            templateOut = (templateOut ?? template).replace(new RegExp(`(\\s)ref="${r}"`, 'g'), `$1ref="${r}Ref"`);
            warnings.push(`template ref "${r}" renamed to "${r}Ref" (name clash)`);
        }
    }

    // `$primevue` in a template is an app globalProperty, which Vapor components cannot read: go through getPrimeVue()
    const TEMPLATE_PRIMEVUE = /(?<![\w$.])\$primevue(?![\w$])/g;

    if (TEMPLATE_PRIMEVUE.test(template)) templateOut = (templateOut ?? template).replace(TEMPLATE_PRIMEVUE, 'getPrimeVue()');

    // ---- names that would collide in one <script setup> scope: rename the colliding imports (`x` → `_x`)
    const RESERVED = [
        'props',
        '$state',
        'emit',
        'instance',
        'register',
        'finishSetup',
        'cx',
        'ptm',
        'ptmi',
        'ptmo',
        'sx',
        '$refs',
        '$el',
        '$base',
        '$attrs',
        '$slots',
        'getPrimeVue',
        'getConfig',
        'isUnstyled',
        '$id',
        '$attrSelector',
        '$parentInstance',
        '$fields'
    ];
    const memberNames = new Set([...dataNames, ...holderData, ...computedNames, ...methodNames, ...injectNames, ...RESERVED, ...Object.keys(API)]);
    const importRenames = new Map(); // `${file}:${local}` → new local

    for (const sfc of chain) for (const imp of sfc.imports) for (const sp of imp.specifiers) if (memberNames.has(sp.local.name)) importRenames.set(`${sfc.file}:${sp.local.name}`, `_${sp.local.name}`);

    // ---- `this` rewriting inside `node`, owned by function `owner` (null for option values outside functions)
    let dataOwner = false;

    function rewrite(sfc, node, owner) {
        const ms = new MagicString(sfc.scriptCode);

        traverse(sfc.ast, {
            Identifier(p) {
                if (p.node.start < node.start || p.node.end > node.end) return;
                const renamed = importRenames.get(`${sfc.file}:${p.node.name}`);

                if (!renamed || !p.isReferencedIdentifier()) return;
                if (p.scope.getBinding(p.node.name)?.kind !== 'module') return;
                if (p.parentPath.isObjectProperty({ shorthand: true, value: p.node })) ms.overwrite(p.parent.start, p.parent.end, `${p.node.name}: ${renamed}`);
                else ms.overwrite(p.node.start, p.node.end, renamed);
            },
            ThisExpression(p) {
                if (p.node.start < node.start || p.node.end > node.end) return;
                let f = p.getFunctionParent();

                while (f && f.node.type === 'ArrowFunctionExpression') f = f.getFunctionParent();
                if ((f?.node ?? null) !== (owner ?? null) && !(owner && f && f.node.start === owner.start && f.node.end === owner.end)) return;
                const parent = p.parentPath;

                if (parent.isMemberExpression() && parent.node.object === p.node && !parent.node.computed) {
                    const key = parent.node.property.name;
                    const gp = parent.parentPath;

                    if (key === '$slots' && gp.isMemberExpression({ object: parent.node }) && gp.node.property.name === 'default' && gp.parentPath.isCallExpression({ callee: gp.node }) && gp.parent.arguments.length === 0) {
                        need.add('$slots');
                        ms.overwrite(gp.parent.start, gp.parent.end, '($slots.default?.() ?? [])');
                        warnings.push('$slots.default() guarded');

                        return;
                    }

                    let out;

                    if (propNames.has(key)) out = `props.${key}`;
                    else if (dataNames.has(key)) out = `$state.${key}`;
                    else if (holderData.has(key)) {
                        need.add('state');
                        out = `$state.${key}`;
                    } else if (computedNames.has(key)) out = `${key}.value`;
                    else if (methodNames.has(key) || injectNames.has(key)) out = key;
                    else if (fieldNames.has(key)) out = `$fields.${key}`;
                    else if (key in API) {
                        need.add(`holder:${key}`);
                        out = API[key] ? `${key}.value` : key;
                    } else if (key in COMPONENT_API) {
                        const [text, binding] = COMPONENT_API[key];

                        out = text;
                        binding && need.add(binding);
                        if (key === '$emit') flags.emit = true;
                        if (key === '$nextTick') flags.nextTick = true;
                        if (key === '$refs') flags.refs = true;
                        if (key === '$el') flags.el = true;
                    } else {
                        need.add('instance');
                        out = `instance.${key}`;
                        warnings.push(`this.${key}→instance.${key}`);
                    }

                    // a local variable/parameter with the same root name would capture the rewritten reference
                    const root = out.match(/^[\w$]+/)[0];
                    const local = p.scope.getBinding(root);

                    if (local && local.kind !== 'module') {
                        if (['props', '$state', 'emit', '$fields', '$refs', '$el', '$slots', '$attrs'].includes(root)) refuse(`local variable "${root}" shadows a generated binding (${path.basename(sfc.file)})`);
                        need.add('instance');
                        out = `instance.${key}`;
                        warnings.push(`shadowed ${key}→instance.${key}`);
                    }

                    if (dataOwner && dataNames.has(key)) out = 'undefined'; // data() reading its own fields: undefined at that time
                    ms.overwrite(parent.node.start, parent.node.end, out);
                } else {
                    need.add('instance');
                    ms.overwrite(p.node.start, p.node.end, 'instance');
                    warnings.push('bare this→instance');
                }
            }
        });

        return ms.slice(node.start, node.end);
    }

    const fnParts = (sfc, prop) => {
        const fn = fnOf(prop);
        const params = fn.params.map((pa) => rewrite(sfc, pa, fn)).join(', ');
        const body = rewrite(sfc, fn.body, fn);

        return { params, body, async: fn.async, expr: fn.body.type !== 'BlockStatement' };
    };

    // ---- body
    const vue = new Set();
    const core = new Map();
    const addCore = (mod, n) => (core.get(mod) || core.set(mod, new Set()).get(mod)).add(n);
    const lower = name.charAt(0).toLowerCase() + name.slice(1);
    const propsId = `${lower}Props`;
    const emitsId = M.emits.length ? `${lower}Emits` : null;
    const body = [];

    const componentsOpt = M.components.length ? `, components: { ${M.components.map((c) => (c.key === c.value ? c.key : `${c.key}: ${c.value}`)).join(', ')} }` : '';

    body.push(`defineOptions({ name: '${name}'${inheritAttrs !== null ? `, inheritAttrs: ${inheritAttrs}` : ''}${componentsOpt} });`, '');
    body.push(`const props = defineProps(${propsId});`);
    const emitsArg = emitsId || base.emits;

    if (!emitsId && base.emits) addCore(base.propsFrom, base.emits);
    let dataAssign = null;

    if (M.data.length) {
        vue.add('reactive');
        dataOwner = true;
        const prelude = M.dataPrelude.map((d) => rewrite(d.sfc, d.node, d.owner)).join('\n');
        const inits = M.data.map((d) => `    ${d.key}: ${rewrite(d.sfc, d.node, d.owner)}`).join(',\n');

        dataOwner = false;

        if (prelude) {
            body.push('const $state = reactive({});');
            dataAssign = `// data()\nObject.assign(\n    $state,\n    (() => {\n${prelude}\n\n        return {\n${inits}\n        };\n    })()\n);`;
        }

        // Options-API order: BaseComponent/holder state first, then the component's data() (which may read them)
        if (!prelude) {
            body.push('const $state = reactive({});');
            dataAssign = `Object.assign($state, {\n${inits}\n});`;
        }
    }

    const head = body.length;
    const tail = [];

    for (const inj of M.inject) {
        if (inj.key === '$parentInstance') continue;
        vue.add('inject');
        tail.push(`const ${inj.key} = inject('${inj.from}', ${inj.def ?? 'undefined'});`);
    }

    if (M.fields.length) {
        // custom options are not instance properties: `this.x` reads undefined until assigned
        const fieldLine = (f) => {
            if (f.adhoc) return `    ${f.key}: undefined, // assigned at runtime (was an ad-hoc this.${f.key})`;
            const declared = S(f.sfc, f.node).replace(/\s+/g, ' ');

            return `    ${f.key}: undefined,${/^(null|undefined)$/.test(declared) ? '' : ` // option value: ${declared.slice(0, 60)}`}`;
        };

        tail.push(`// former custom component options: plain per-instance fields\nconst $fields = {\n${M.fields.map(fieldLine).join('\n')}\n};`);
    }

    for (const d of M.directives) {
        addCore('@openvue/core/platform', 'toPlatformDirective');
        tail.push(`const v${d.key.charAt(0).toUpperCase()}${d.key.slice(1)} = toPlatformDirective(${d.value});`);
    }

    tail.push('');

    for (const c of M.computed) {
        vue.add('computed');
        const p = c.node;

        if (p.value?.type === 'ObjectExpression') {
            const parts = p.value.properties.map((q) => {
                const b = fnParts(c.sfc, q);

                return `    ${keyName(q)}(${b.params}) ${b.body}`;
            });

            tail.push(`const ${c.key} = computed({\n${parts.join(',\n')}\n});`);
        } else {
            const b = fnParts(c.sfc, p);

            if (b.params) refuse(`computed ${c.key} takes parameters`);
            tail.push(`const ${c.key} = computed(() => ${b.body});`);
        }
    }

    M.computed.length && tail.push('');

    const boundModuleFns = new Map(); // module-level helper name → renamed module function

    for (const m of M.methods) {
        const value = fnOf(m.node);

        // `methods: { isEquals }` / `{ equals: selectionEquals }`: a reference to a function defined elsewhere
        // (an imported helper). Vue would bind it to `this`; it becomes an alias, or nothing when the name is the same.
        if (value.type === 'Identifier' || value.type === 'MemberExpression') {
            const ref = value.type === 'Identifier' ? (importRenames.get(`${m.sfc.file}:${value.name}`) ?? value.name) : rewrite(m.sfc, value);
            // a module-level helper that reads `this` (Vue called it with the component as `this`): the module function
            // becomes `_name` and setup binds it to the facade under its own name, so every call and identity check
            // (`$options.methods?.key !== name`) in setup sees one bound function
            const decl = value.type === 'Identifier' && m.sfc === main && main.moduleCode.find((n) => n.type === 'FunctionDeclaration' && n.id?.name === value.name);

            if (decl && /\bthis\b/.test(S(main, decl))) {
                boundModuleFns.set(value.name, `_${value.name}`);
                need.add('instance');
                tail.push(`const ${value.name} = _${value.name}.bind(instance); // module helper that reads \`this\``);
            }

            if (ref !== m.key) tail.push(`const ${m.key} = ${ref};`, '');
            warnings.push(`method ${m.key} is a reference to ${ref}`);
            continue;
        }

        if (!/Function|ObjectMethod/.test(value.type)) refuse(`method ${m.key} is a ${value.type}`);
        const b = fnParts(m.sfc, m.node);

        tail.push(`${b.async ? 'async ' : ''}function ${m.key}(${b.params}) ${b.expr ? `{\n    return ${b.body};\n}` : b.body}`, '');
    }

    const defineNames = [...[...injectNames].filter((key) => key.startsWith('$pc')), ...computedNames, ...methodNames];

    const entries = [...defineNames, ...(M.fields.length ? ['$fields'] : [])];
    const members = entries.length ? '{ ' + entries.join(', ') + ' }' : '';

    need.add('finishSetup');

    if (M.watch.length && members) {
        need.add('register');
        tail.push('register(' + members + ');', '');
    }

    if (!M.watch.length) tail.push('finishSetup(' + members + ');', '');

    for (const p of M.provide.filter((x) => !x.self)) {
        vue.add('provide');
        tail.push(`provide('${p.key}', ${rewrite(p.sfc, p.node, p.owner)});`);
    }

    for (const w of M.watch) {
        vue.add('watch');
        const [root, ...rest] = w.key.split('.');
        let s;

        if (propNames.has(root)) s = `props.${root}`;
        else if (dataNames.has(root)) s = `$state.${root}`;
        else if (holderData.has(root)) {
            need.add('state');
            s = `$state.${root}`;
        } else if (computedNames.has(root)) s = `${root}.value`;
        else if (root in API) {
            need.add(`holder:${root}`);
            s = API[root] ? `${root}.value` : root;
        } else if (injectNames.has(root)) s = root;
        else if (root in COMPONENT_API) {
            s = COMPONENT_API[root][0];
            COMPONENT_API[root][1] && need.add(COMPONENT_API[root][1]);
        } else {
            need.add('instance');
            s = `instance.${root}`;
            warnings.push(`watch '${w.key}'→instance`);
        }

        const getter = `() => ${s}${rest.map((r) => `?.${r}`).join('')}`;
        const p = w.node;
        let handler;
        const opts = [];
        const isFn = (n) => n.type === 'ObjectMethod' || ['FunctionExpression', 'ArrowFunctionExpression'].includes(n.value?.type);

        if (isFn(p)) {
            const b = fnParts(w.sfc, p);

            handler = `${b.async ? 'async ' : ''}(${b.params}) => ${b.body}`;
        } else if (p.value?.type === 'ObjectExpression') {
            for (const q of p.value.properties) {
                const k = keyName(q);

                if (k === 'handler') {
                    if (q.value?.type === 'StringLiteral') handler = q.value.value;
                    else {
                        const b = fnParts(w.sfc, q);

                        handler = `${b.async ? 'async ' : ''}(${b.params}) => ${b.body}`;
                    }
                } else opts.push(`${k}: ${S(w.sfc, q.value)}`);
            }
        } else if (p.value?.type === 'StringLiteral') handler = p.value.value;
        else refuse(`watch '${w.key}' has an unsupported form`);
        tail.push(`watch(${getter}, ${handler}${opts.length ? `, { ${opts.join(', ')} }` : ''});`);
    }

    if (M.watch.length) tail.push('', 'finishSetup();', '');

    for (const hook of ['beforeCreate', 'created'])
        for (const h of M.lifecycle[hook] || []) {
            const b = fnParts(h.sfc, h.node);

            addCore('@openvue/core/platform', 'runSetupHook');
            tail.push(`// ${hook}\nrunSetupHook(${b.async ? 'async ' : ''}() => ${b.body}, '${hook === 'created' ? 'c' : 'bc'}');`);
        }

    for (const [hook, fn] of Object.entries(LIFECYCLE))
        for (const h of M.lifecycle[hook] || []) {
            vue.add(fn);
            const b = fnParts(h.sfc, h.node);

            tail.push(`${fn}(${b.async ? 'async ' : ''}() => ${b.body});`);
        }

    // documented public methods (Methods interface in the .d.ts) → defineExpose
    let exposed = [];
    const dts = path.join(dir, `${name}.d.ts`);

    if (fs.existsSync(dts)) {
        const block = fs.readFileSync(dts, 'utf8').match(new RegExp(`export interface ${name}Methods \\{([\\s\\S]*?)\\n\\}`));

        if (block) exposed = [...block[1].matchAll(/^\s+(?:readonly\s+)?([a-zA-Z_$][\w$]*)\??\s*[:(]/gm)].map((m) => m[1]).filter((n) => methodNames.has(n) || computedNames.has(n));
    }

    for (const method of COMPAT_METHODS[name] || []) {
        if (!methodNames.has(method)) refuse(name + ' no longer defines ' + method);
        if (!exposed.includes(method)) exposed.push(method);
    }

    if (exposed.length && tail.at(-1)) tail.push('');
    if (exposed.length) tail.push(`defineExpose({ ${exposed.join(', ')} });`);

    // template usage → bindings
    const tplUses = (n) => new RegExp(`(?:^|(?<=\\.\\.\\.)|(?<![\\w$.]))${n.replace(/\$/g, '\\$')}(?![\\w$])`).test(template);
    // template-native globals ($slots, $attrs, $props, $emit, $el, $refs) need no binding ($primevue is rewritten above)
    const TEMPLATE_NATIVE = new Set(['$slots', '$attrs', '$props', '$data', '$emit', '$el', '$refs', '$nextTick']);

    for (const [key, [, binding]] of Object.entries(COMPONENT_API)) if (binding && !TEMPLATE_NATIVE.has(key) && binding !== 'state' && tplUses(key)) need.add(binding);
    // facade-only members read by the template get a computed binding
    const FACADE_ONLY = ['$primevueConfig', '$style', '$params', '$name', '$theme', '$inProps', 'uid', '$styleOptions'];
    const facadeBindings = FACADE_ONLY.filter(tplUses);

    if (facadeBindings.length) {
        need.add('instance');
        vue.add('computed');
        warnings.push(`template reads ${facadeBindings.join('/')} (computed from the facade)`);
    }

    for (const key of Object.keys(API)) if (tplUses(key)) need.add(`holder:${key}`);
    if (M.directives.length || /\bcx\(|\bptmi?\(|\bsx\(/.test(template)) ['cx', 'ptm', 'ptmi', 'sx'].forEach((k) => tplUses(k) && need.add(k));

    if (flags.emit && !emitsArg) {
        warnings.push('$emit without declared emits → getCurrentInstance().emit');
    }

    // ---- assemble
    addCore('@openvue/core/usecomponent', 'useComponent');
    for (const n of holderData) if (tplUses(n) && !M.data.length) need.add('state');
    const baseNames = ['cx', 'ptm', 'ptmi', 'ptmo', 'sx', 'isUnstyled', '$id', '$attrSelector', '$parentInstance', 'instance', '$attrs', '$slots', 'getPrimeVue', 'getConfig', 'register', 'finishSetup'].filter((n) => need.has(n));

    if (!M.data.length && need.has('state')) baseNames.push('state: $state');
    const setupLines = [];

    if (emitsArg) setupLines.push(`const emit = defineEmits(${emitsArg});`);
    else if (flags.emit) {
        vue.add('getCurrentInstance');
        setupLines.push(`const { emit } = getCurrentInstance();`);
    }

    const provides = M.provide.filter((p) => p.self).map((p) => `'${p.key}'`);
    const ucArgs = [`name: '${name}'`, 'props', M.data.length && 'state: $state', style && `style: ${style.id}`, hostName && `hostName: '${hostName}'`, provides.length && `provides: [${provides.join(', ')}]`].filter(Boolean).join(', ');
    const holderNames = Object.keys(API).filter((k) => need.has('holder:' + k) && ![dataNames, computedNames, methodNames, injectNames].some((set) => set.has(k)));

    if (base.composable) {
        setupLines.push(`const $base = useComponent({ ${ucArgs} });`);
        if (baseNames.length) setupLines.push(`const { ${baseNames.join(', ')} } = $base;`);
        setupLines.push(`${holderNames.length ? `const { ${holderNames.join(', ')} } = ` : ''}${base.composable}($base, props, emit);`);
        if (dataAssign) setupLines.push(dataAssign);
        addCore(base.propsFrom, base.composable);
    } else {
        setupLines.push(`${baseNames.length ? `const { ${baseNames.join(', ')} } = ` : ''}useComponent({ ${ucArgs} });`);
        if (dataAssign) setupLines.push(dataAssign);
    }

    if (M.data.length) {
        vue.add('toRefs');
        setupLines.push(`const { ${[...dataNames].join(', ')} } = toRefs($state);`);
    }

    for (const n of facadeBindings) setupLines.push(`const ${n} = computed(() => instance.${n});`);

    for (const n of holderData)
        if (tplUses(n)) {
            vue.add('toRef');
            setupLines.push(`const ${n} = toRef($state, '${n}');`);
        }

    if (templateRefs.length || flags.refs) {
        addCore('@openvue/core/usecomponent', 'useTemplateRefs');
        const renamed = [...refKeys].some(([k, v]) => k !== v);

        setupLines.push(renamed ? `const $refs = useTemplateRefs({ ${[...refKeys].map(([k, v]) => (k === v ? `${k}: '${k}'` : `${k}: '${v}'`)).join(', ')} });` : `const $refs = useTemplateRefs([${templateRefs.map((r) => `'${r}'`).join(', ')}]);`);
    }

    if (flags.el) {
        addCore('@openvue/core/platform', 'useRootElement');
        setupLines.push(`const $el = useRootElement();`);
    }

    if (flags.nextTick) vue.add('nextTick');
    body.splice(head, 0, ...setupLines);
    body.push(...tail);

    // imports
    const imports = [];

    for (const sfc of chain)
        for (const imp of sfc.imports) {
            const from = imp.source.value;

            if (BASE_IMPORTS[from] || from.startsWith('./Base')) continue;

            if (from === 'vue') {
                imp.specifiers.forEach((s) => vue.add(s.imported.name));
                continue;
            }

            let text = S(sfc, imp);

            for (const sp of imp.specifiers) {
                const renamed = importRenames.get(`${sfc.file}:${sp.local.name}`);

                if (!renamed) continue;
                if (sp.type === 'ImportDefaultSpecifier') text = text.replace(new RegExp(`import\\s+${sp.local.name}\\b`), `import ${renamed}`);
                else if (sp.imported.name === sp.local.name) text = text.replace(new RegExp(`\\b${sp.local.name}\\b(?=\\s*[,}])`), `${sp.local.name} as ${renamed}`);
                else text = text.replace(new RegExp(`as\\s+${sp.local.name}\\b`), `as ${renamed}`);
            }

            !imports.includes(text) && imports.push(text);
        }

    if (style && !imports.some((l) => new RegExp(`import ${style.id}\\b`).test(l)))
        imports.push(
            S(
                style.sfc,
                style.sfc.imports.find((i) => i.specifiers.some((s) => s.local.name === style.id))
            )
        );
    for (const [mod, names] of core) imports.push(`import { ${[...names].sort().join(', ')} } from '${mod}';`);
    if (vue.size) imports.push(`import { ${[...vue].sort().join(', ')} } from 'vue';`);
    imports.push(`import { ${propsId}${emitsId ? `, ${emitsId}` : ''} } from './Base${name}.js';`);
    const fromOf = (l) => l.match(/from '([^']+)'/)[1];

    imports.sort((a, b) => {
        const [fa, fb] = [fromOf(a), fromOf(b)];
        const [ra, rb] = [fa.startsWith('.'), fb.startsWith('.')];

        return ra !== rb ? (ra ? 1 : -1) : fa.localeCompare(fb);
    });

    // drop unused imports from merged chain (e.g. imports only used by the removed base)
    const bodyText = body.join('\n') + '\n' + main.moduleCode.map((n) => S(main, n)).join('\n');
    const usedIdent = (id) => new RegExp(`(^|[^\\w$])${id.replace(/\$/g, '\\$')}(?![\\w$])`).test(bodyText) || new RegExp(`<${id}\\b|<${id.replace(/[A-Z]/g, (c, i) => (i ? '-' : '') + c.toLowerCase())}\\b`).test(template) || tplUses(id);
    const finalImports = imports.filter((l) => {
        if (/from '\.\/Base/.test(l) || /from '(vue|@openvue\/core\/(usecomponent|useinput|useeditableholder|platform))'/.test(l)) return true;
        const ids = [...l.matchAll(/(?:import\s+|,\s*|\{\s*)([A-Za-z_$][\w$]*)(?=\s*(?:,|\}|\s+from))/g)].map((m) => m[1]).filter((x) => x !== 'from');

        return ids.length === 0 || ids.some(usedIdent);
    });

    // ---- Base<Name>.js
    const propImports = [];

    for (const { sfc, node } of M.props) {
        const text = S(sfc, node);

        for (const imp of sfc.imports) {
            if (BASE_IMPORTS[imp.source.value] || imp.source.value.startsWith('./Base')) continue;
            const usesId = (id) => new RegExp(`(^|[^\\w$])${id.replace(/\$/g, '\\$')}(?![\\w$])`).test(text);

            if (imp.specifiers.some((s) => usesId(s.local.name))) !propImports.includes(S(sfc, imp)) && propImports.push(S(sfc, imp));
        }
    }

    const propEntries = M.props.flatMap(({ sfc, node }) => node.properties.map((p) => `    ${S(sfc, p)}`));
    const baseJs = `import { ${[base.props, emitsId && base.emits].filter(Boolean).join(', ')} } from '${base.propsFrom}';
${propImports.join('\n')}${propImports.length ? '\n' : ''}
export const ${propsId} = {
    ...${base.props}${propEntries.length ? `,\n${propEntries.join(',\n')}` : ''}
};
${emitsId ? `\nexport const ${emitsId} = [${[...(base.emits ? [`...${base.emits}`] : []), ...[...new Set(M.emits)].map((e) => `'${e}'`)].join(', ')}];\n` : ''}`;

    if (main.descriptor.styles.length || main.descriptor.customBlocks.length) refuse('SFC has <style> or custom blocks');
    const tpl = main.descriptor.template ? `<template>${templateOut ?? main.descriptor.template.content}</template>\n\n` : '';
    // module-level code sees the same names as setup: renamed imports (`equals` → `_equals`) and bound helpers
    const moduleRenames = [...boundModuleFns, ...[...importRenames].filter(([k]) => k.startsWith(`${main.file}:`)).map(([k, to]) => [k.slice(main.file.length + 1), to])];

    const moduleText = (n) => {
        if (!moduleRenames.length) return S(main, n);
        const renames = new Map(moduleRenames);
        const ms = new MagicString(main.scriptCode);

        // only identifiers that are the module-level binding (not strings, properties or shadowing locals)
        traverse(main.ast, {
            Identifier(p) {
                if (p.node.start < n.start || p.node.end > n.end || !renames.has(p.node.name)) return;
                const binding = p.scope.getBinding(p.node.name);
                const isDecl = p.parentPath.isFunctionDeclaration() && p.key === 'id';

                if (!binding || binding.scope.block.type !== 'Program' || !(isDecl || p.isReferencedIdentifier())) return;
                ms.overwrite(p.node.start, p.node.end, renames.get(p.node.name));
            }
        });

        return ms.slice(n.start, n.end);
    };

    const moduleBlock = main.moduleCode.length ? `<script>\n// module scope (runs once per module, like the Options-API file did)\n${main.moduleCode.map(moduleText).join('\n\n')}\n</script>\n\n` : '';
    const out = `${tpl}${moduleBlock}<script setup>\n${finalImports.join('\n')}\n\n${body
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim()}\n</script>\n`;

    return { name, files: { [mainFile]: cleanBindings(out), [path.join(dir, `Base${name}.js`)]: baseJs }, removed: chain.slice(1).map((s) => s.file), warnings };
}

import { execFileSync } from 'child_process';

const require = createRequire(import.meta.url);

function runTool(name, args) {
    const pkg = require.resolve(name + '/package.json');
    const { bin } = require(pkg);
    const entry = path.resolve(path.dirname(pkg), typeof bin === 'string' ? bin : bin[name]);

    execFileSync(process.execPath, [entry, ...args], { cwd: ROOT, stdio: 'inherit' });
}

function formatFiles(files) {
    runTool('prettier', ['--write', ...files]);
    const js = files.filter((f) => f.endsWith('.js'));

    if (js.length) runTool('eslint', ['--fix', ...js]);
}

const targets = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const report = [];

for (const t of targets) {
    try {
        const r = convert(t);

        if (DRY) for (const [f, text] of Object.entries(r.files)) console.log(`----- ${path.relative(ROOT, f)}\n${text}`);
        else {
            for (const f of r.removed) fs.rmSync(f);
            for (const [f, text] of Object.entries(r.files)) fs.writeFileSync(f, text);
            formatFiles(Object.keys(r.files));
        }

        report.push(`OK   ${t}${r.warnings.length ? `  review: ${[...new Set(r.warnings)].join(', ')}` : ''}`);
    } catch (e) {
        report.push(`SKIP ${t}: ${e.message}`);
    }
}

console.log(report.join('\n'));
