import fs from 'node:fs';

const env = process.env;
const input = (name) => (env[`INPUT_${name.toUpperCase()}`] ?? '').trim();
const apiUrl = env.GITHUB_API_URL ?? 'https://api.github.com';
const token = env.GITHUB_TOKEN;
const [owner, repo] = env.GITHUB_REPOSITORY.split('/');

const marker = `<!-- ${input('marker') || 'pr-slots'} -->`;
const itemPattern = /^- \[([xX ])\] <!-- toggle:([\w.-]+) -->/gm;

function pullNumber() {
    if (input('number'))
        return input('number');

    const event = JSON.parse(fs.readFileSync(env.GITHUB_EVENT_PATH, 'utf8'));
    const number = event.pull_request?.number ?? event.issue?.number;
    if (!number)
        throw new Error('pr-toggle: cannot tell which pull request this run belongs to; pass the number input');
    return String(number);
}

const number = pullNumber();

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

function parse(body) {
    const state = {};
    for (const [, box, id] of body.matchAll(itemPattern))
        state[id] = box !== ' ';
    return state;
}

const event = JSON.parse(fs.readFileSync(env.GITHUB_EVENT_PATH, 'utf8'));
const edited = event.comment?.body?.includes(marker) ? event.comment : null;
const stickyComment = edited ? null : await sticky();
const body = edited?.body ?? stickyComment?.body ?? '';
const state = parse(body);
const before = edited && event.changes?.body?.from ? parse(event.changes.body.from) : {};
const off = Object.keys(state).filter((id) => !state[id]);
const flipped = Object.keys(state).filter((id) => id in before && before[id] !== state[id]);

fs.appendFileSync(env.GITHUB_OUTPUT,
    `state=${JSON.stringify(state)}\noff=${JSON.stringify(off)}\nflipped=${JSON.stringify(flipped)}\n`);
