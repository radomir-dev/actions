<!-- generated from action.yml by script/docs.mjs, do not edit -->

# pr-toggle

Read the sticky PR comment checkboxes

Parses the toggle boxes of a sticky pull request comment and exposes their state.

## Inputs

| input | required | default | meaning |
| --- | --- | --- | --- |
| `number` | no |  | Pull request number. Defaults to the pull request of the running event. |
| `marker` | no | pr-slots | HTML marker identifying the sticky comment. |
| `tick` | no |  | Comma-separated toggle ids to switch on before reading. |

## Outputs

| output | meaning |
| --- | --- |
| `state` | JSON object of toggle id to checkbox state. |
| `off` | JSON array of toggle ids whose checkbox is unticked. |
| `flipped` | JSON array of toggle ids whose checkbox changed in the triggering edit. |

## Usage

```yaml
- uses: radomir-dev/actions/pr-toggle@v1
```

Pass the inputs above under `with:`; outputs are read as `steps.<id>.outputs.<name>`.
