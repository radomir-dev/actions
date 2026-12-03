<!-- generated from action.yml by script/docs.mjs, do not edit -->

# pr-slot

Replace a slot of the sticky PR comment

Writes one marked region of a sticky pull request comment and leaves the rest of the body alone.

## Inputs

| input | required | default | meaning |
| --- | --- | --- | --- |
| `slot` | yes |  | Region id, as in the slot markers of the comment. |
| `text` | no |  | Markdown that replaces everything between the slot markers. |
| `number` | no |  | Pull request number. Defaults to the pull request of the running event. |
| `marker` | no | pr-slots | HTML marker identifying the sticky comment. |
| `template` | no |  | Path to the comment template, used to open the comment when it does not exist yet. |

## Usage

```yaml
- uses: radomir-dev/actions/pr-slot@v1
```

Pass the inputs above under `with:`; outputs are read as `steps.<id>.outputs.<name>`.
