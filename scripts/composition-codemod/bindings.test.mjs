import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanBindings } from './bindings.mjs';

function convert(script) {
    return cleanBindings('<template><div :class="cx(\'root\')" /></template><script setup>\nconst { instance, finishSetup, cx, ptmo } = useComponent({});\n' + script + '\n</script>');
}

test('keeps template bindings and drops unused helper names', () => {
    const output = convert('finishSetup();');

    assert.match(output, /const \{ finishSetup, cx \}/);
    assert.equal(cleanBindings(output), output);
});

test('preserves the public name and object keys when a local variable shadows a method', () => {
    const output = convert('function valid() { return true; } function run() { const valid = instance.valid(); return { valid }; } finishSetup({ valid, run });');

    assert.ok(output.includes('const localValid = valid(); return { valid: localValid };'));
    assert.ok(output.includes('finishSetup({ valid, run });'));
    assert.ok(!output.includes('instance'));
});

test('rewrites computed values and reassignments to shadowing parameters', () => {
    const output = convert('const items = computed(() => []); function read(items) { items = items || instance.items; return items; } finishSetup({ items, read });');

    assert.ok(output.includes('function read(localItems) { localItems = localItems || items.value; return localItems; }'));
});

test('leaves an unrelated instance parameter intact', () => {
    const output = convert('const items = computed(() => []); function read(instance, items) { return instance.items || items; } finishSetup({ items, read });');

    assert.ok(output.includes('return instance.items || items;'));
});

test('reports ambiguous generated names', () => {
    assert.throws(() => convert('function valid() {} function run(valid, localValid) { return instance.valid(valid); } finishSetup({ valid, run });'), /Name collision/);
});

test('rejects a destructured shadow instead of changing the incoming property name', () => {
    assert.throws(() => convert('function valid() {} function run({valid}) { return instance.valid(valid); } finishSetup({ valid, run });'), /Review shadowed binding/);
});
