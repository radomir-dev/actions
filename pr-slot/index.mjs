import fs from 'node:fs';
import {markerLine, replaceSlot} from '../lib/comment.mjs';
import {pullNumber} from '../lib/event.mjs';
import {client, stickyComment} from '../lib/github.mjs';

const input = (name) => (process.env[`INPUT_${name.toUpperCase()}`] ?? '').trim();
const [owner, repo] = process.env.GITHUB_REPOSITORY.split('/');
const slot = input('slot');
if (!slot)
    throw new Error('pr-slot: the slot input is required');

const event = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const number = pullNumber({explicit: input('number'), event});
const marker = markerLine(input('marker'));
const call = client({apiUrl: process.env.GITHUB_API_URL, token: process.env.GITHUB_TOKEN});
const where = {owner, repo, number, marker};

async function open() {
    const template = input('template');
    if (!template)
        throw new Error('pr-slot: the comment does not exist yet; pass the template input to create it');

    const body = fs.readFileSync(template, 'utf8');
    if (!body.includes(marker))
        throw new Error(`pr-slot: ${template} does not contain ${marker}`);

    return call(`/repos/${owner}/${repo}/issues/${number}/comments`, {
        method: 'POST',
        body: JSON.stringify({body}),
    });
}

const current = (await stickyComment(call, where)) ?? (await open());
const body = replaceSlot(current.body, slot, input('text'));
if (body !== current.body) {
    await call(`/repos/${owner}/${repo}/issues/comments/${current.id}`, {
        method: 'PATCH',
        body: JSON.stringify({body}),
    });
}
