import { parse } from '@babel/parser';
import _traverse from '@babel/traverse';
import { parse as parseSFC } from '@vue/compiler-sfc';
import MagicString from 'magic-string';

const traverse = _traverse.default || _traverse;

function renameLocal(binding, replacement, code) {
    const { identifier, referencePaths, constantViolations } = binding;

    const declaration = binding.path.node;
    const simple = declaration === identifier || declaration.id === identifier || declaration.left === identifier;

    if (!simple) throw new Error('Review shadowed binding of ' + identifier.name);
    code.overwrite(identifier.start, identifier.end, replacement);

    for (const ref of referencePaths) {
        const shorthand = ref.parentPath.isObjectProperty({ shorthand: true });

        code.overwrite(ref.node.start, ref.node.end, shorthand ? identifier.name + ': ' + replacement : replacement);
    }

    for (const assignment of constantViolations) {
        const left = assignment.node.left;

        if (left?.type !== 'Identifier' || left.name !== identifier.name) throw new Error('Review shadowed assignment to ' + identifier.name);
        code.overwrite(left.start, left.end, replacement);
    }
}

// Rename the local, keeping the component member and its pass-through name unchanged.
function directBindings(script) {
    const code = new MagicString(script);
    const renamed = new Set();

    traverse(parse(script, { sourceType: 'module' }), {
        MemberExpression(path) {
            const { object, property, computed } = path.node;

            if (object.name !== 'instance' || computed || !path.scope.getBinding('instance')?.scope.path.isProgram()) return;
            const name = property.name;
            const member = path.scope.getProgramParent().getOwnBinding(name);
            const local = path.scope.getBinding(name);

            if (!member || !local || local === member) return;
            const isComputed = member.path.node.init?.callee?.name === 'computed';

            if (!isComputed && !member.path.isFunctionDeclaration()) return;

            if (!renamed.has(local)) {
                const replacement = 'local' + name[0].toUpperCase() + name.slice(1);

                if (local.scope.hasBinding(replacement)) throw new Error('Name collision with ' + replacement);
                renameLocal(local, replacement, code);
                renamed.add(local);
            }

            code.overwrite(path.node.start, path.node.end, isComputed ? name + '.value' : name);
        }
    });

    return code.toString();
}

export function cleanBindings(source) {
    const { scriptSetup, template } = parseSFC(source).descriptor;

    if (!scriptSetup || !scriptSetup.content.includes('useComponent(')) return source;

    const script = directBindings(scriptSetup.content);
    const code = new MagicString(script);
    const templateNames = new Set(template?.content.match(/[$\w]+/g));

    traverse(parse(script, { sourceType: 'module' }), {
        VariableDeclarator(path) {
            const { id, init } = path.node;

            if (!path.scope.path.isProgram() || id.type !== 'ObjectPattern') return;
            if (init?.name !== '$base' && !['useInput', 'useEditableHolder', 'useComponent'].includes(init?.callee?.name)) return;
            const used = id.properties.filter((prop) => {
                const name = prop.value?.name;

                return !name || templateNames.has(name) || path.scope.getBinding(name)?.referenced;
            });

            if (used.length === id.properties.length) return;

            if (!used.length) {
                if (init.name === '$base') code.remove(path.parent.start, path.parent.end);
                else code.remove(path.parent.start, init.start);
            } else {
                code.overwrite(id.start, id.end, '{ ' + used.map((p) => script.slice(p.start, p.end)).join(', ') + ' }');
            }
        }
    });

    return source.replace(scriptSetup.content, () => code.toString());
}
