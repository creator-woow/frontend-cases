import { cpSync, readdirSync, rmSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

const OUTPUT = resolve('out');
const SITE = resolve('../creator-woow.github.io');
const KEPT_ENTRIES = ['.git', '.gitignore', 'README.md', 'LICENSE'];

const flattenSegments = () =>
  readdirSync(OUTPUT, { recursive: true, withFileTypes: true })
    .filter(
      ({ name, parentPath }) =>
        name === '__PAGE__.txt' && basename(parentPath).startsWith('__next.'),
    )
    .forEach(({ name, parentPath }) => {
      const flatName = `${basename(parentPath)}.${name}`;

      cpSync(join(parentPath, name), join(dirname(parentPath), flatName));
    });

const clearSite = () =>
  readdirSync(SITE)
    .filter((entry) => !KEPT_ENTRIES.includes(entry))
    .forEach((entry) => rmSync(join(SITE, entry), { recursive: true }));

flattenSegments();
clearSite();
cpSync(OUTPUT, SITE, { recursive: true });
