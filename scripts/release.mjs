import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {changelog, nextVersion, parseCommits, releaseType} from '../lib/release.mjs';

const git = (...args) => execFileSync('git', args, {encoding: 'utf8'});
const run = (command, ...args) => execFileSync(command, args, {stdio: 'inherit'});

const tags = git('tag', '--list', 'v*', '--sort=-v:refname').split('\n').filter(Boolean);
const latest = tags.find((tag) => /^v\d+\.\d+\.\d+$/.test(tag)) ?? tags.find((tag) => /^v\d+$/.test(tag));
const current = latest?.replace(/^v/, '') ?? '0.0.0';
const version = current.split('.').length === 3 ? current : `${current}.0.0`;
const commits = parseCommits(git('log', '--format=%B%x00', latest ? `${latest}..HEAD` : 'HEAD'));
const type = releaseType(commits);

if (!type) {
    console.log('release: no conventional commit warrants a release');
    process.exit(0);
}

const next = `v${nextVersion(version, type)}`;
const notes = 'release-notes.md';
fs.writeFileSync(notes, `${changelog(commits)}\n`);

run('gh', 'release', 'create', next, '--target', process.env.GITHUB_SHA, '--title', next, '--notes-file', notes);

const major = next.split('.')[0];
git('tag', '--force', major, process.env.GITHUB_SHA);
run('git', 'push', '--force', 'origin', `refs/tags/${major}`);
