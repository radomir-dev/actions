import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseAction, renderReadme} from '../lib/docs.mjs';

const source = `name: Demo action
description: Does a thing.

inputs:
  slot:
    description: Region id.
    required: true
  text:
    description: Markdown.
    required: false
    default: ''

outputs:
  state:
    description: JSON object of toggle states.
    value: \${{ steps.run.outputs.state }}

runs:
  using: composite
  steps:
    - shell: bash
      run: node index.mjs
`;

test('reads the action metadata and ignores the runs section', () => {
    const action = parseAction(source);

    assert.equal(action.name, 'Demo action');
    assert.deepEqual(Object.keys(action.inputs), ['slot', 'text']);
    assert.equal(action.inputs.slot.required, 'true');
    assert.equal(action.inputs.text.default, '');
    assert.equal(action.outputs.run, undefined);
    assert.equal(action.outputs.state.value, '${{ steps.run.outputs.state }}');
});

test('documents every input and output of the action', () => {
    const readme = renderReadme('demo', parseAction(source));

    for (const name of ['slot', 'text', 'state'])
        assert.ok(readme.includes(`\`${name}\``), `${name} is not documented`);
    assert.ok(readme.includes('uses: radomir-dev/actions/demo@v1'));
});
