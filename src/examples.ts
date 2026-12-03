import { replaceSlots } from "pr-scene";
import template from "../.github/pr-comment.md?raw";

export interface Run {
  label?: string;
  body: string;
}

export interface Example {
  title: string;
  note: string;
  runs: Run[];
}

export interface Section {
  id: string;
  eyebrow: string;
  title: string;
  note: string;
  examples: Example[];
}

const FOOTER = "<sub>`a1b2c3d` · [run](https://github.com/acme/shop/actions/runs/7012)</sub>";
const LATER_FOOTER = "<sub>`9f8e7d6` · [run](https://github.com/acme/shop/actions/runs/7019)</sub>";
const PREVIEW = "**Ready** · [preview-482.acme.dev](https://preview-482.acme.dev)";
const VISUAL = "3 snapshots changed · [report](https://github.com/acme/shop/actions/runs/7012)";

const tick = (body: string, ...ids: string[]) =>
  ids.reduce(
    (next, id) => next.replace(`- [ ] <!-- toggle:${id} -->`, `- [x] <!-- toggle:${id} -->`),
    body,
  );

const comment = (slots: Record<string, string>, ...ids: string[]) =>
  tick(replaceSlots(template, slots), ...ids);

export const sections: Section[] = [
  {
    id: "pr-slot",
    eyebrow: "pr-slot",
    title: "One slot per job",
    note: "pr-slot opens the comment from a template on the first run, then replaces one named slot per job. The markers stay in the source and are invisible in GitHub.",
    examples: [
      {
        title: "The first run opens the comment",
        note: "There is no comment to write into yet, so the action copies `.github/pr-comment.md` and writes its own footer. Every toggle and slot exists before anything is filled in.",
        runs: [{ body: comment({ footer: FOOTER }) }],
      },
      {
        title: "A job writes its slot",
        note: "An enabled job replaces the text between the two `slot:preview` markers. Nothing outside the slot moves.",
        runs: [{ body: comment({ preview: PREVIEW, visual: VISUAL, footer: FOOTER }, "preview", "visual") }],
      },
      {
        title: "A rerun rewrites the slot in place",
        note: "The same comment, before and after a rerun. The slot is replaced, never appended, so the timeline keeps a single entry.",
        runs: [
          {
            label: "Run 1",
            body: comment({ preview: "Building the preview…", footer: FOOTER }, "preview"),
          },
          {
            label: "Run 2",
            body: comment(
              { preview: PREVIEW, visual: VISUAL, footer: LATER_FOOTER },
              "preview",
              "visual",
            ),
          },
        ],
      },
    ],
  },
  {
    id: "pr-toggle",
    eyebrow: "pr-toggle",
    title: "A checkbox per check",
    note: "pr-toggle reads every toggle box and reports `state`, `off` and `flipped`, so the workflow knows which jobs to skip and which to rerun.",
    examples: [
      {
        title: "Nothing ticked",
        note: "`off` is `[\"preview\",\"visual\"]`, so both jobs skip and the slots stay empty. The footer still says which commit the comment belongs to.",
        runs: [{ body: comment({ footer: FOOTER }) }],
      },
      {
        title: "A user ticks preview",
        note: "The edit run reports `flipped: [\"preview\"]`, so only that job re-runs. `off` shrinks to `[\"visual\"]`.",
        runs: [{ body: comment({ preview: PREVIEW, footer: FOOTER }, "preview") }],
      },
      {
        title: "A default ticked by the workflow",
        note: "The `tick` input switches a box on before the state is read, for changes that always need a check. The box is written into the comment, so the user can untick it and the default will not come back on an edit.",
        runs: [
          {
            body: comment(
              { preview: PREVIEW, visual: "Renderer changed · 3 snapshots changed", footer: FOOTER },
              "preview",
              "visual",
            ),
          },
        ],
      },
    ],
  },
];
