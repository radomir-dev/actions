# actions

Two composite actions and a reusable workflow that keep a sticky comment on a pull request: status slots written by the workflow, checkboxes read back to gate jobs. A release workflow turns conventional commits into tagged releases.

Nothing here knows about a particular repository. Everything a project needs to say arrives as an input.

What the comments look like: <https://radomir.dev/actions/>, rendered with [pr-scene](https://github.com/radomir-dev/pr-scene).

## Contract

A sticky comment is any comment whose body contains the marker `<!-- pr-slots -->`, on its own line, near the top. Inside it:

1. A slot is `<!-- slot:name -->` … `<!-- /slot:name -->`. `pr-slot` replaces everything between the two, including the newlines it wrote last time.
2. A toggle is a task list item that ends with a toggle marker, `- [ ] <!-- toggle:name -->`. `pr-toggle` reports the state of every one of them.

Copy `.github/pr-comment.md` from this repository as a starting point. Every slot and toggle the workflow uses must exist in the template: `pr-slot` fails loudly rather than appending markup it cannot know the shape of.

## pr-slot

Writes one slot. Opens the comment from `template` when the pull request has none yet.

| input      | required | default   | meaning                                                    |
| ---------- | -------- | --------- | ---------------------------------------------------------- |
| `slot`     | yes      |           | slot name                                                  |
| `text`     | no       | empty     | markdown for the slot                                      |
| `number`   | no       | from event| pull request number                                        |
| `marker`   | no       | `pr-slots`| sticky comment marker                                      |
| `template` | no       | empty     | path to the comment template, needed to open the comment   |

## pr-toggle

Reads the toggles. Exposes `state` (object), `off` (array of ids that are unticked) and `flipped` (array of ids that changed in the edit that triggered the run).

Takes `number`, `marker` and `tick`, all optional, as above. `tick` is a comma-separated list of toggle ids to switch on before reading: the boxes are written into the comment, so a user can untick them afterwards. An edit of the comment never ticks anything, or the default would fight the user.

## pr-guard

Decides whether the sender may trigger a run by editing the comment. Bots always may; a pull request event needs no check at all. Exposes `allowed` as `"true"` or `"false"`.

Takes `event-name`, `sender-type`, `sender-login` and `allowed-permissions`.

## pr-comment.yml

A reusable workflow that does the boilerplate every project repeats: resolve the pull request, refuse edits from people who cannot be trusted with them, write the footer slot, read the toggles.

```yaml
jobs:
  comment:
    uses: radomir-dev/actions/.github/workflows/pr-comment.yml@v1
```

Inputs: `marker`, `template`, `number`, `tick`, `allowed-permissions` (default `admin,maintain,write`, checked only for comment edits; bots always pass). Outputs: `number`, `short`, `sha`, `base-sha`, `state`, `off`, `flipped`.

Every consumer keeps its own rules: which labels restart what, which slots exist, what happens when a toggle is off.

## Tests

`node --test "test/*.test.mjs"` covers the pure logic in `lib/`: slot replacement, toggle parsing, flip detection, the permission decision and pull request number resolution. No network, no token.

Each action's `README.md` is generated from its `action.yml` by `node script/docs.mjs`; `node script/docs.mjs --check` fails CI when one is stale.

`.github/workflows/self-test.yml` covers the wiring on a real pull request: it opens the comment from the template, writes a slot, reads the toggles back, then fetches the comment and asserts it holds what was written.

## Releasing

Every push to `main` runs the tests and reads the [conventional commits](https://www.conventionalcommits.org/en/v1.0.0/) since the last release: a `feat` bumps the minor version, a `fix` or `perf` the patch, and a `!` or `BREAKING CHANGE` the major. Nothing else cuts a release.

A release is tagged `vX.Y.Z` with its notes, and the major tag `vX` moves to it, so consumers keep pinning `@v1` and a breaking change to inputs, outputs or the comment contract is what moves them to `@v2`.
