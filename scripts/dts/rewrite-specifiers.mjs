/**
 * Rewrites relative import and export specifiers in the generated declarations to explicit
 * `.js` / `/index.js` paths.
 *
 * `package.json` declares `"type": "module"`, so TypeScript resolves `.d.ts` files as ES modules
 * under `moduleResolution: node16` / `nodenext`. Bare relative specifiers such as
 * `export * from './components/Accordion'` fail there (TS2834). vite-plugin-dts preserves the
 * source specifiers because the source project uses bundler resolution, so fix them after the build.
 *
 * Runs at the end of `npm run build:lib`, after declarations are emitted and before manifest
 * generation.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const ASSET_RE = /\.(?:css|svg|png|jpe?g|webp|avif|gif|woff2?|ttf)(?:[?#].*)?$/;
const EXPLICIT_EXT_RE = /\.(?:js|mjs|cjs|json|d\.ts)(?:[?#].*)?$/;

/** Return the extensioned specifier, or null when it should stay untouched. */
function rewriteSpecifier(file, specifier) {
  if (ASSET_RE.test(specifier) || EXPLICIT_EXT_RE.test(specifier) || /[?#]/.test(specifier)) return null;
  const base = path.resolve(path.dirname(file), specifier);
  if (fs.existsSync(base) && fs.statSync(base).isDirectory() && fs.existsSync(path.join(base, 'index.d.ts'))) {
    return `${specifier.endsWith('/') ? specifier : `${specifier}/`}index.js`;
  }
  if (!specifier.endsWith('/') && specifier !== '.' && specifier !== '..' && fs.existsSync(`${base}.d.ts`)) return `${specifier}.js`;
  return null;
}

const isRelative = (specifier) => specifier === '.' || specifier === '..' || specifier.startsWith('./') || specifier.startsWith('../');

function rewriteFile(file) {
  const source = fs.readFileSync(file, 'utf8');
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, /* skipTrivia */ true, ts.LanguageVariant.Standard, source);
  const replacements = [];
  let previous = ts.SyntaxKind.Unknown;
  let beforePrevious = ts.SyntaxKind.Unknown;
  let kind;
  while ((kind = scanner.scan()) !== ts.SyntaxKind.EndOfFileToken) {
    if (kind === ts.SyntaxKind.StringLiteral) {
      const isModuleSpecifier = previous === ts.SyntaxKind.FromKeyword
        || previous === ts.SyntaxKind.ImportKeyword
        || (previous === ts.SyntaxKind.OpenParenToken && beforePrevious === ts.SyntaxKind.ImportKeyword);
      const specifier = scanner.getTokenValue();
      if (isModuleSpecifier && isRelative(specifier)) {
        const next = rewriteSpecifier(file, specifier);
        if (next && next !== specifier) {
          const start = scanner.getTokenStart();
          const end = scanner.getTokenEnd();
          replacements.push({ start: start + 1, end: end - 1, value: next });
        }
      }
    }
    beforePrevious = previous;
    previous = kind;
  }
  if (!replacements.length) return 0;
  let output = source;
  for (const { start, end, value } of replacements.sort((a, b) => b.start - a.start)) {
    output = output.slice(0, start) + value + output.slice(end);
  }
  fs.writeFileSync(file, output);
  return replacements.length;
}

export function rewriteDeclarationSpecifiers(distDir) {
  let files = 0;
  let rewritten = 0;
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (entry.name.endsWith('.d.ts')) {
        files++;
        rewritten += rewriteFile(file);
      }
    }
  };
  walk(distDir);
  return { files, rewritten };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const { files, rewritten } = rewriteDeclarationSpecifiers(path.join(root, 'dist'));
  console.log(`Declaration specifiers: rewrote ${rewritten} in ${files} files`);
}