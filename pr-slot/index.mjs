import fs from 'node:fs';

const env = process.env;
const input = (name) => (env[`INPUT_${name.toUpperCase()}`] ?? '').trim();
const apiUrl = env.GITHUB_API_URL ?? 'https://api.github.com';
const token = env.GITHUB_TOKEN;
const [owner, repo] = env.GITHUB_REPOSITORY.split('/');

const marker = `<!-- ${input('marker') || 'pr-slots'} -->`;
const slot = input('slot');
const text = input('text');
const template = input('template');

if (!slot)
    throw new Error('pr-slot: the slot input is required');

function pullNumber() {
    if (input('number'))
        return input('number');

    const event = JSON.parse(fs.readFileSync(env.GITHUB_EVENT_PATH, 'utf8'));
    const number = event.pull_request?.number ?? event.issue?.number;
    if (!number)
        throw new Error('pr-slot: cannot tell which pull request this run belongs to; pass the number input');
    return String(number);
}

const number = pullNumber();
const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function api(path, init = {}) {
    const response = await fetch(`${apiUrl}${path}`, {
        ...init,
        headers: {
            accept: 'application/vnd.github+json',
            authorization: `Bearer ${token}`,
            'content-type': 'application/json',
            ...init.headers,
        },
    });
    if (!response.ok)
        throw new Error(`${init.method ?? 'GET'} ${path} returned ${response.status}: ${await response.text()}`);
    return response.status === 204 ? null : response.json();
}

async function sticky() {
    for (let page = 1; ; page += 1) {
        const batch = await api(`/repos/${owner}/${repo}/issues/${number}/comments?per_page=100&page=${page}`);
        const found = batch.find((comment) => comment.body.includes(marker));
        if (found)
            return found;
        if (batch.length < 100)
            return null;
    }
}

async function open() {
    if (!template)
        throw new Error('pr-slot: the comment does not exist yet; pass the template input to create it');

    const body = fs.readFileSync(template, 'utf8');
    if (!body.includes(marker))
        throw new Error(`pr-slot: ${template} does not contain the ${marker} marker`);

    return api(`/repos/${owner}/${repo}/issues/${number}/comments`, {
        method: 'POST',
        body: JSON.stringify({body}),
    });
}

function replaceSlot(body) {
    const pattern = new RegExp(`(<!-- slot:${escape(slot)} -->)[\\s\\S]*?(<!-- /slot:${escape(slot)} -->)`);
    if (!pattern.test(body))
        throw new Error(`pr-slot: the comment has no slot:${slot}`);
    return body.replace(pattern, (_, begin, end) => `${begin}\n\n${text}\n\n${end}`);
}

const current = (await sticky()) ?? (await open());
const body = replaceSlot(current.body);
if (body !== current.body) {
    await api(`/repos/${owner}/${repo}/issues/comments/${current.id}`, {
        method: 'PATCH',
        body: JSON.stringify({body}),
    });
}
