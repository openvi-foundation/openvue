// node extract-props.mjs <BaseX.vue> <exportName>  → prints a Base<X>.js module with the same props
import { parse as babelParse } from '@babel/parser';
import { parse as parseSFC } from '@vue/compiler-sfc';
import fs from 'fs';

const [file, exportName] = process.argv.slice(2);
const { descriptor } = parseSFC(fs.readFileSync(file, 'utf8'));
const code = descriptor.script.content;
const ast = babelParse(code, { sourceType: 'module' });
const obj = ast.program.body.find((n) => n.type === 'ExportDefaultDeclaration').declaration;
const props = obj.properties.find((p) => p.key.name === 'props').value;
const entries = props.properties.map((p) => '    ' + code.slice(p.start, p.end)).join(',\n');

process.stdout.write(`import { baseComponentProps } from '@openvue/core/usecomponent';\n\nexport const ${exportName} = {\n    ...baseComponentProps,\n${entries}\n};\n`);
