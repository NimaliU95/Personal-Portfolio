import { readFileSync } from 'node:fs';
import { parse } from 'parse5';

export const html = readFileSync(new URL('../public/experience.html', import.meta.url), 'utf8');
export const document = parse(html, { sourceCodeLocationInfo: true });

export function* walk(node) {
  yield node;
  for (const child of node.childNodes ?? []) yield* walk(child);
}

export const nodes = [...walk(document)];
export const attr = (node, name) => node.attrs?.find(a => a.name === name)?.value;
export const inlineScripts = nodes.filter(node => node.tagName === 'script' && !attr(node, 'src'));
