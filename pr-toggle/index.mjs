import fs from 'node:fs';
import {flippedBetween, markerLine, parseToggles, unticked} from '../lib/comment.mjs';
import {pullNumber} from '../lib/event.mjs';
import {client, stickyComment} from '../lib/github.mjs';

const input = (name) => (process.env[`INPUT_${name.toUpperCase()}`] ?? '').trim();
const [owner, repo] = process.env.GITHUB_REPOSITORY.split('/');

const event = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const number = pullNumber({explicit: input('number'), event});
const marker = markerLine(input('marker'));

const edited = event.comment?.body?.includes(marker) ? event.comment : null;
const current = edited ? null : await stickyComment(client({token: process.env.GITHUB_TOKEN}), {owner, repo, number, marker});
const body = edited?.body ?? current?.body ?? '';
const state = parseToggles(body);
const before = edited && event.changes?.body?.from ? parseToggles(event.changes.body.from) : {};

fs.appendFileSync(process.env.GITHUB_OUTPUT,
    `state=${JSON.stringify(state)}\noff=${JSON.stringify(unticked(state))}\nflipped=${JSON.stringify(flippedBetween(before, state))}\n`);
