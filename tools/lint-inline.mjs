import { ESLint } from 'eslint';
import { inlineScripts } from './html.mjs';

const eslint = new ESLint();
const results = [];
for (const [index, script] of inlineScripts.entries()) {
  // Preserve original HTML line offsets for diagnostics.
  const line = script.sourceCodeLocation.startTag.endLine;
  const source = '\n'.repeat(line - 1) + script.childNodes.map(node => node.value ?? '').join('');
  results.push(...await eslint.lintText(source, { filePath: `public/experience.inline-${index + 1}.js` }));
}
console.log((await eslint.loadFormatter('stylish')).format(results));
if (results.some(result => result.errorCount || result.warningCount)) process.exitCode = 1;
