import { parse } from '@babel/parser';
import { parse as parseSFC } from '@vue/compiler-sfc';
import fs from 'node:fs';
import path from 'node:path';

function callName(expr) {
    return expr?.callee?.name || expr?.callee?.property?.name;
}

export function registrationErrors(source) {
    if (!source.includes('useComponent(')) return [];

    const { scriptSetup, script } = parseSFC(source).descriptor;
    const { body } = parse((scriptSetup || script).content, { sourceType: 'module' }).program;
    const setup = body.find((n) => n.type === 'ExportDefaultDeclaration')?.declaration.properties?.find((p) => p.key?.name === 'setup');
    const statements = scriptSetup ? body : setup?.body?.body || [];
    const required = new Set();
    const registered = new Set();
    const bindings = new Map();
    const state = new Set();
    const errors = [];
    let finished = 0;

    for (const node of statements) {
        if (node.type === 'FunctionDeclaration') required.add(node.id.name);

        for (const { id, init } of node.declarations || []) {
            if (callName(init) === 'toRefs') id.properties?.forEach((p) => state.add(p.key.name));
            if (id.type !== 'Identifier') continue;
            bindings.set(id.name, init);
            if (id.name === '$fields' || callName(init) === 'computed' || (callName(init) === 'inject' && id.name.startsWith('$pc'))) required.add(id.name);
        }

        const expr = node.expression;
        const name = callName(expr);

        if (name === 'assign' && expr.arguments[0].name === '$state') expr.arguments[1].properties?.forEach((p) => state.add(p.key?.name));
        if (name === 'watch' && finished && expr.arguments[2]?.properties?.some((p) => p.key?.name === 'immediate' && p.value.value === true)) errors.push('Immediate watcher after finishSetup');
        if (!['register', 'finishSetup'].includes(name) || (name === 'register' && expr.callee.type !== 'Identifier')) continue;
        if (finished) errors.push('Registration after finishSetup');
        if (name === 'finishSetup') finished++;
        const arg = expr.arguments[0];
        const entries = arg?.type === 'Identifier' ? bindings.get(arg.name) : arg;

        for (const item of entries?.properties || []) {
            if (item.type === 'SpreadElement') continue;
            const key = item.key.name ?? item.key.value;

            if (registered.has(key)) errors.push('Duplicate member ' + key);
            registered.add(key);
        }
    }

    for (const { key } of bindings.get('$fields')?.properties || []) if (state.has(key.name)) errors.push('Field hides state ' + key.name);
    if (finished !== 1) errors.push('Expected exactly one finishSetup call');
    for (const key of required) if (!registered.has(key)) errors.push('Missing member ' + key);

    return errors;
}

export function auditRegistrations(root) {
    const failures = [];

    for (const pkg of ['primevue', 'forms']) {
        const dir = path.join(root, 'packages', pkg, 'src');

        for (const file of fs.readdirSync(dir, { recursive: true }).filter((name) => name.endsWith('.vue'))) {
            const source = fs.readFileSync(path.join(dir, file), 'utf8');

            for (const problem of registrationErrors(source)) failures.push(pkg + '/' + file + ' ' + problem);
        }
    }

    return failures;
}
