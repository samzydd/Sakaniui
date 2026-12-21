import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { rewriteDeclarationSpecifiers } from './rewrite-specifiers.mjs';

const write = (root, file, content) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
};

test('rewrites relative declaration specifiers for node16/nodenext resolution', () => {
  const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'sakaniui-dts-'));
  try {
    write(dist, 'index.d.ts', [
      "export * from './components/Accordion';",
      "export type { Theme } from './types';",
      "import './side-effect';",
      "export type Themed = import('./types').Theme;",
      "export * from './already.js';",
      "export * from './styles.css';",
      "// from './not-a-module';",
      "export const example = \"from './also-not-a-module'\";",
      '',
    ].join('\n'));
    write(dist, 'components/Accordion/index.d.ts', [
      "export { Accordion } from './Accordion';",
      '',
    ].join('\n'));
    write(dist, 'components/Accordion/Accordion.d.ts', 'export declare const Accordion: () => null;\n');
    write(dist, 'components/Accordion/parts/part.d.ts', "export type { AccordionProps } from '..';\n");
    write(dist, 'types.d.ts', 'export interface Theme { dark: boolean }\n');
    write(dist, 'side-effect.d.ts', 'export {};\n');
    write(dist, 'already.d.ts', 'export {};\n');
    write(dist, 'styles.css', '');

    assert.deepEqual(rewriteDeclarationSpecifiers(dist), { files: 7, rewritten: 6 });

    const index = fs.readFileSync(path.join(dist, 'index.d.ts'), 'utf8');
    assert.match(index, /export \* from '\.\/components\/Accordion\/index\.js';/);
    assert.match(index, /export type \{ Theme \} from '\.\/types\.js';/);
    assert.match(index, /import '\.\/side-effect\.js';/);
    assert.match(index, /import\('\.\/types\.js'\)\.Theme/);
    assert.match(index, /export \* from '\.\/already\.js';/);
    assert.match(index, /export \* from '\.\/styles\.css';/);
    assert.match(index, /\/\/ from '\.\/not-a-module';/);
    assert.match(index, /"from '\.\/also-not-a-module'"/);

    const accordion = fs.readFileSync(path.join(dist, 'components/Accordion/index.d.ts'), 'utf8');
    assert.equal(accordion, "export { Accordion } from './Accordion.js';\n");

    const part = fs.readFileSync(path.join(dist, 'components/Accordion/parts/part.d.ts'), 'utf8');
    assert.equal(part, "export type { AccordionProps } from '../index.js';\n");

    assert.deepEqual(rewriteDeclarationSpecifiers(dist), { files: 7, rewritten: 0 });
  } finally {
    fs.rmSync(dist, { recursive: true, force: true });
  }
});