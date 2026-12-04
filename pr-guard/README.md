<!-- generated from action.yml by script/docs.mjs, do not edit -->

# pr-guard

Check who may trigger a run

Decides whether the sender of the event is allowed to make the workflow run, by repository permission.

## Inputs

| input | required | default | meaning |
| --- | --- | --- | --- |
| `event-name` | yes |  | Name of the running event, as in github.event_name. |
| `sender-type` | yes |  | Type of the sender, as in github.event.sender.type. |
| `sender-login` | yes |  | Login of the sender, as in github.event.sender.login. |
| `allowed-permissions` | no | admin,maintain,write | Comma-separated repository permissions that may trigger a run by editing the comment. |

## Outputs

| output | meaning |
| --- | --- |
| `allowed` | "true" when the run may continue. |

## Usage

```yaml
- uses: radomir-dev/actions/pr-guard@v1
```

Pass the inputs above under `with:`; outputs are read as `steps.<id>.outputs.<name>`.
