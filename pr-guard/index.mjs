import fs from 'node:fs';
import {mayTrigger} from '../lib/permission.mjs';
import {client} from '../lib/github.mjs';

const input = (name) => (process.env[`INPUT_${name.toUpperCase()}`] ?? '').trim();
const [owner, repo] = process.env.GITHUB_REPOSITORY.split('/');

const eventName = input('event-name');
const senderType = input('sender-type');
const login = input('sender-login');

async function permission() {
    if (eventName !== 'issue_comment' || senderType === 'Bot')
        return '';
    try {
        const result = await client({token: process.env.GITHUB_TOKEN})(
            `/repos/${owner}/${repo}/collaborators/${login}/permission`);
        return result.permission;
    } catch {
        return 'none';
    }
}

const allowed = mayTrigger({
    eventName,
    senderType,
    permission: await permission(),
    allowed: input('allowed-permissions'),
});

fs.appendFileSync(process.env.GITHUB_OUTPUT, `allowed=${allowed}\n`);
