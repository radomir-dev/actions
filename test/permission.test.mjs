import assert from 'node:assert/strict';
import test from 'node:test';
import {mayTrigger, parseAllowed} from '../lib/permission.mjs';

test('the allowed list tolerates spaces and empty entries', () => {
    assert.deepEqual(parseAllowed(' admin, maintain ,,write '), ['admin', 'maintain', 'write']);
});

test('a pull request event needs no permission check', () => {
    assert.equal(mayTrigger({eventName: 'pull_request', senderType: 'User', permission: 'none', allowed: 'write'}), true);
});

test('a bot may always edit the comment', () => {
    assert.equal(mayTrigger({eventName: 'issue_comment', senderType: 'Bot', permission: 'none', allowed: 'write'}), true);
});

test('a collaborator with a listed permission may edit the comment', () => {
    assert.equal(mayTrigger({eventName: 'issue_comment', senderType: 'User', permission: 'maintain', allowed: 'admin,maintain,write'}), true);
});

test('a read-only or unknown sender may not edit the comment', () => {
    assert.equal(mayTrigger({eventName: 'issue_comment', senderType: 'User', permission: 'read', allowed: 'admin,maintain,write'}), false);
    assert.equal(mayTrigger({eventName: 'issue_comment', senderType: 'User', permission: 'none', allowed: 'admin,maintain,write'}), false);
});

test('an empty allowed list denies everyone who is not a bot', () => {
    assert.equal(mayTrigger({eventName: 'issue_comment', senderType: 'User', permission: 'admin', allowed: ''}), false);
});
