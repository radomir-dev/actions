import assert from 'node:assert/strict';
import test from 'node:test';
import {changelog, nextVersion, parseCommits, releaseType} from '../lib/release.mjs';

const log = (...messages) => messages.join('\0');

test('the log is split into commits and the conventional header read', () => {
    const commits = parseCommits(log('feat(slots): add a footer\n\nbody', 'fix: a typo'));
    assert.deepEqual(commits, [
        {type: 'feat', scope: 'slots', subject: 'add a footer', breaking: false},
        {type: 'fix', scope: undefined, subject: 'a typo', breaking: false},
    ]);
});

test('a non-conventional commit keeps its subject and asks for no release', () => {
    const [commit] = parseCommits(log('Update the docs'));
    assert.equal(commit.subject, 'Update the docs');
    assert.equal(commit.breaking, false);
});

test('a breaking change is read from the header or from the footer', () => {
    const commits = parseCommits(log('feat!: drop v0', 'fix: value\n\nBREAKING CHANGE: the old input is gone'));
    assert.deepEqual(commits.map((commit) => commit.breaking), [true, true]);
});

test('a breaking change wins over features and fixes', () => {
    assert.equal(releaseType(parseCommits(log('fix!: drop v0', 'feat: add a slot'))), 'major');
});

test('features bump the minor, fixes and performance the patch', () => {
    assert.equal(releaseType(parseCommits(log('feat: add a slot'))), 'minor');
    assert.equal(releaseType(parseCommits(log('fix: a typo'))), 'patch');
    assert.equal(releaseType(parseCommits(log('perf: one request'))), 'patch');
});

test('commits that change no behaviour release nothing', () => {
    assert.equal(releaseType(parseCommits(log('docs: explain slots', 'test: cover toggles', 'chore: bump checkout'))), null);
});

test('the next version resets the lower parts', () => {
    assert.equal(nextVersion('1.2.3', 'major'), '2.0.0');
    assert.equal(nextVersion('1.2.3', 'minor'), '1.3.0');
    assert.equal(nextVersion('1.2.3', 'patch'), '1.2.4');
});

test('the notes list breaking changes apart from the rest', () => {
    const notes = changelog(parseCommits(log('feat!: drop v0', 'fix(toggle): a typo')));
    assert.equal(notes, ['### Breaking changes', '- drop v0', '', '### Changes', '- **toggle:** a typo'].join('\n'));
});
