import fs from 'node:fs';
import {flippedBetween, markerLine, parseToggles, tickToggles, unticked} from '../lib/comment.mjs';
import {pullNumber} from '../lib/event.mjs';
import {client, stickyComment} from '../lib/github.mjs';

const input = (name) => (process.env[`INPUT_${name.toUpperCase()}`] ?? '').trim();
const [owner, repo] = process.env.GITHUB_REPOSITORY.split('/');

const event = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const number = pullNumber({explicit: input('number'), event});
const marker = markerLine(input('marker'));

const tick = input('tick').split(',').map((id) => id.trim()).filter(Boolean);
const call = client({token: process.env.GITHUB_TOKEN});
const edited = event.comment?.body?.includes(marker) ? event.comment : null;
const current = edited ? null : await stickyComment(call, {owner, repo, number, marker});
let body = edited?.body ?? current?.body ?? '';
const ticked = tickToggles(body, tick);
if (current && ticked !== body) {
    await call(`/repos/${owner}/${repo}/issues/comments/${current.id}`, {method: 'PATCH', body: JSON.stringify({body: ticked})});
    body = ticked;
}
const state = parseToggles(body);
const before = edited && event.changes?.body?.from ? parseToggles(event.changes.body.from) : {};

fs.appendFileSync(process.env.GITHUB_OUTPUT,
    `state=${JSON.stringify(state)}\noff=${JSON.stringify(unticked(state))}\nflipped=${JSON.stringify(flippedBetween(before, state))}\n`);
