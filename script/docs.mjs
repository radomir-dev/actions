import {existsSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseAction, renderReadme} from '../lib/docs.mjs';

const root = join(import.meta.dirname, '..');
const check = process.argv.includes('--check');

const actions = readdirSync(root, {withFileTypes: true})
    .filter((entry) => entry.isDirectory() && existsSync(join(root, entry.name, 'action.yml')))
    .map((entry) => entry.name)
    .sort();

const stale = actions.filter((dir) => {
    const readme = join(root, dir, 'README.md');
    const expected = renderReadme(dir, parseAction(readFileSync(join(root, dir, 'action.yml'), 'utf8')));
    if (check)
        return !existsSync(readme) || readFileSync(readme, 'utf8') !== expected;

    writeFileSync(readme, expected);
    return false;
});

if (actions.length === 0)
    throw new Error('no actions found');

if (stale.length) {
    console.error(`${stale.join(', ')}: README out of date, run node script/docs.mjs`);
    process.exitCode = 1;
}
