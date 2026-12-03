import { renderComment, renderMarkdown } from "pr-scene";
import "pr-scene/styles.css";
import "@primer/css/dist/markdown.css";
import "./site.css";
import { renderChrome } from "./chrome";
import { sections, type Example, type Run, type Section } from "./examples";

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

const escape = (value: string): string => value.replace(/[&<>"]/g, (char) => ENTITIES[char] ?? char);

function renderRun(run: Run): string {
  const card = renderComment({ author: "github-actions", bot: true, body: run.body });
  const label = run.label ? `<p class="run-label">${escape(run.label)}</p>` : "";
  return `<div class="run"><div class="ps-root" data-theme="light"><div class="ps-page">
    ${label}<div class="ps-timeline">${card}</div>
  </div></div></div>`;
}

function renderExample(example: Example): string {
  return `<article class="example">
    <h3>${escape(example.title)}</h3>
    <div class="example-note">${renderMarkdown(example.note)}</div>
    <div class="frame">${example.runs.map(renderRun).join("")}</div>
  </article>`;
}

function renderSection(section: Section): string {
  return `<section id="${section.id}">
    <p class="eyebrow">${section.eyebrow}</p>
    <h2>${escape(section.title)}</h2>
    <div class="section-note">${renderMarkdown(section.note)}</div>
    ${section.examples.map(renderExample).join("")}
  </section>`;
}

const page = `<main>
  <h1>What the sticky comment looks like</h1>
  <p class="lead">pr-slot and pr-toggle keep one comment on a pull request up to date: statuses written by jobs, and checkboxes read back to decide what runs next.</p>
  <p class="meta">Rendered with <a href="https://github.com/radomir-dev/pr-scene">pr-scene</a> · Source: <a href="${__REPO_URL__}">radomir-dev/actions</a></p>
  ${sections.map(renderSection).join("")}
</main>`;

const chrome = renderChrome();
document.body.insertAdjacentHTML("afterbegin", chrome.header);
document.body.insertAdjacentHTML("beforeend", chrome.footer);
const root = document.querySelector("#comments");
if (root) root.innerHTML = page;
