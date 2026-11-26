import assert from 'node:assert/strict';
import test from 'node:test';
import {pullNumber} from '../lib/event.mjs';

test('a pull request event carries the number', () => {
    assert.equal(pullNumber({explicit: '', event: {pull_request: {number: 12}}}), '12');
});

test('a comment event carries the number under issue', () => {
    assert.equal(pullNumber({explicit: '', event: {issue: {number: 34}}}), '34');
});

test('an explicit number wins over the event', () => {
    assert.equal(pullNumber({explicit: 7, event: {pull_request: {number: 12}}}), '7');
});

test('an event without a pull request is an error', () => {
    assert.throws(() => pullNumber({explicit: '', event: {}}), /cannot tell which pull request/);
});
