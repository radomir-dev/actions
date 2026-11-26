import assert from 'node:assert/strict';
import test from 'node:test';
import {flippedBetween, markerLine, parseToggles, replaceSlot, unticked} from '../lib/comment.mjs';

const body = [
    markerLine(),
    '',
    '<!-- slot:preview -->',
    '',
    'building…',
    '',
    '<!-- /slot:preview -->',
    '',
    '<!-- slot:visual -->',
    '',
    '<!-- /slot:visual -->',
].join('\n');

test('replaces the named slot and leaves the rest alone', () => {
    const updated = replaceSlot(body, 'preview', 'ready');
    assert.match(updated, /<!-- slot:preview -->\n\nready\n\n<!-- \/slot:preview -->/);
    assert.match(updated, /<!-- slot:visual -->\n\n<!-- \/slot:visual -->/);
    assert.ok(updated.startsWith(markerLine()));
});

test('replacing with the text already in the slot changes nothing', () => {
    assert.equal(replaceSlot(body, 'preview', 'building…'), body);
});

test('an absent slot is an error rather than a silent no-op', () => {
    assert.throws(() => replaceSlot(body, 'deploy', 'ready'), /no slot:deploy/);
});

test('a slot name with regex characters matches literally', () => {
    const odd = '<!-- slot:a.b+c -->\n\nold\n\n<!-- /slot:a.b+c -->';
    assert.match(replaceSlot(odd, 'a.b+c', 'new'), /a\.b\+c -->\n\nnew\n\n/);
});

test('dollar sequences in the text survive verbatim', () => {
    assert.match(replaceSlot(body, 'preview', '$& $1 $$'), /\$& \$1 \$\$/);
});

test('toggles read every box regardless of case and id shape', () => {
    const state = parseToggles([
        '- [x] <!-- toggle:preview -->',
        '- [ ] <!-- toggle:visual -->',
        '- [X] <!-- toggle:self.care-2 -->',
        '- [x] no marker',
    ].join('\n'));
    assert.deepEqual(state, {preview: true, visual: false, 'self.care-2': true});
});

test('unticked lists the boxes that are off', () => {
    assert.deepEqual(unticked({preview: true, visual: false}), ['visual']);
});

test('flipped reports only toggles that changed from on to off or back', () => {
    assert.deepEqual(flippedBetween({preview: false, visual: true}, {preview: true, visual: true}), ['preview']);
});

test('a toggle that only appears now did not flip', () => {
    assert.deepEqual(flippedBetween({}, {preview: true}), []);
});
