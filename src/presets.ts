import { replaceSlots } from "pr-scene";
import template from "../.github/pr-comment.md?raw";

export interface Preset {
  id: string;
  label: string;
  note: string;
  body: string;
  tick: boolean;
}

const FOOTER = "<sub>`a1b2c3d` · [run](https://github.com/acme/shop/actions/runs/7012)</sub>";
const PREVIEW = "**Ready** · [preview-482.acme.dev](https://preview-482.acme.dev)";
const VISUAL = "3 snapshots changed · [report](https://github.com/acme/shop/actions/runs/7012)";

const tick = (body: string, ...ids: string[]) =>
  ids.reduce(
    (next, id) => next.replace(`- [ ] <!-- toggle:${id} -->`, `- [x] <!-- toggle:${id} -->`),
    body,
  );

const comment = (slots: Record<string, string>, ...ids: string[]) =>
  tick(replaceSlots(template, slots), ...ids);

export const templateSource = template;

export const presets: Preset[] = [
  {
    id: "first-run",
    label: "First run",
    note: "No comment exists yet, so pr-slot copies the template and writes the footer. Both checks are off until someone ticks them.",
    body: comment({ footer: FOOTER }),
    tick: false,
  },
  {
    id: "checks-on",
    label: "Both checks run",
    note: "A tick turns a check on: its job runs and writes its slot. off is empty, so nothing is skipped.",
    body: comment({ preview: PREVIEW, visual: VISUAL, footer: FOOTER }, "preview", "visual"),
    tick: false,
  },
  {
    id: "one-off",
    label: "Preview unticked",
    note: "off reports [\"preview\"], so the preview job is skipped and its slot keeps the last result while the visual check runs.",
    body: comment({ preview: PREVIEW, visual: VISUAL, footer: FOOTER }, "visual"),
    tick: false,
  },
  {
    id: "default-tick",
    label: "Visual by default",
    note: "tick: visual switches the box on before the state is read, for a change that always needs a visual comparison.",
    body: comment({ preview: PREVIEW, visual: VISUAL, footer: FOOTER }, "preview", "visual"),
    tick: true,
  },
];

export const workflowYaml = (preset: Preset): string => `name: Preview

on:
  pull_request:
  issue_comment:
    types: [edited]

permissions:
  contents: read
  pull-requests: write

jobs:
  comment:
    uses: radomir-dev/actions/.github/workflows/pr-comment.yml@v1${preset.tick ? "\n    with:\n      tick: visual" : ""}

  preview:
    needs: comment
    if: \${{ !contains(fromJSON(needs.comment.outputs.off), 'preview') }}
    uses: ./.github/workflows/preview.yml
    with:
      number: \${{ needs.comment.outputs.number }}

  visual:
    needs: comment
    if: \${{ !contains(fromJSON(needs.comment.outputs.off), 'visual') }}
    uses: ./.github/workflows/visual.yml
    with:
      number: \${{ needs.comment.outputs.number }}
`;
