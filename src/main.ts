import { flipTask, renderComment } from "pr-scene";
import "pr-scene/styles.css";
import "@primer/css/dist/markdown.css";
import "./site.css";
import "./playground.css";
import { renderChrome } from "./chrome";
import { presets, templateSource, workflowYaml } from "./presets";
import { flippedBetween, parseToggles, unticked } from "../lib/comment.mjs";

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };

const escapeHtml = (value: string): string =>
  value.replace(/[&<>]/g, (char) => ENTITIES[char] ?? char);

const highlightYaml = (source: string): string =>
  escapeHtml(source)
    .replace(/^(#.*)$/gm, '<span class="tok-comment">$1</span>')
    .replace(/^(\s*)([\w.-]+):/gm, '$1<span class="tok-key">$2</span>:');

const highlightMarkdown = (source: string): string =>
  escapeHtml(source).replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="tok-comment">$1</span>');

const presetsEl = document.querySelector<HTMLElement>("#presets")!;
const noteEl = document.querySelector<HTMLElement>("#preset-note")!;
const codeEl = document.querySelector<HTMLElement>("#code")!;
const previewEl = document.querySelector<HTMLElement>("#preview")!;
const readoutEl = document.querySelector<HTMLElement>("#readout")!;

let preset = presets[0];
let body = preset.body;
let flipped: string[] = [];
let edited = false;
let pane: "workflow" | "template" = "workflow";
const scheme = window.matchMedia("(prefers-color-scheme: dark)");
let theme = scheme.matches ? "dark" : "light";

function paintPresets(): void {
  presetsEl.innerHTML = presets
    .map(
      (candidate) =>
        `<button type="button" role="tab" class="preset${candidate === preset ? " is-active" : ""}" data-preset="${candidate.id}" aria-selected="${candidate === preset}">${escapeHtml(candidate.label)}</button>`,
    )
    .join("");
  noteEl.textContent = preset.note;
}

function paintCode(): void {
  codeEl.innerHTML =
    pane === "workflow" ? highlightYaml(workflowYaml(preset)) : highlightMarkdown(templateSource);
  for (const tab of document.querySelectorAll<HTMLElement>(".tab"))
    tab.setAttribute("aria-selected", String(tab.dataset.pane === pane));
}

function paintPreview(): void {
  const card = renderComment({ author: "github-actions", bot: true, edited, body });
  previewEl.innerHTML = `<div class="ps-root" data-theme="${theme}"><div class="ps-page"><div class="ps-timeline">${card}</div></div></div>`;
}

function paintReadout(): void {
  const state = parseToggles(body);
  const rows: Array<[string, string]> = [
    ["state", JSON.stringify(state)],
    ["off", JSON.stringify(unticked(state))],
    ["flipped", JSON.stringify(flipped)],
  ];
  readoutEl.innerHTML = rows
    .map(([key, value]) => `<div><dt>${key}</dt><dd>${escapeHtml(value)}</dd></div>`)
    .join("");
}

function paint(): void {
  paintPresets();
  paintCode();
  paintPreview();
  paintReadout();
}

presetsEl.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLElement>("[data-preset]");
  const next = presets.find((candidate) => candidate.id === button?.dataset.preset);
  if (!next) return;
  preset = next;
  body = next.body;
  flipped = [];
  edited = false;
  paint();
});

for (const tab of document.querySelectorAll<HTMLElement>(".tab"))
  tab.addEventListener("click", () => {
    pane = tab.dataset.pane === "template" ? "template" : "workflow";
    paintCode();
  });

previewEl.addEventListener("change", (event) => {
  const boxes = [...previewEl.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
  const index = boxes.indexOf(event.target as HTMLInputElement);
  if (index < 0) return;
  const before = parseToggles(body);
  body = flipTask(body, index);
  flipped = flippedBetween(before, parseToggles(body));
  edited = true;
  paintPreview();
  paintReadout();
});

scheme.addEventListener("change", (event) => {
  theme = event.matches ? "dark" : "light";
  paintPreview();
});

const chrome = renderChrome();
document.body.insertAdjacentHTML("afterbegin", chrome.header);
document.body.insertAdjacentHTML("beforeend", chrome.footer);
paint();
