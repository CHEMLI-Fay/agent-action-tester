"use strict";
// Links to the repository and to the Pro page.
const LINKS = { repo: "https://github.com/CHEMLI-Fay/agent-action-tester", PRO: "https://www.agensi.io/skills/agent-action-tester-refund-cancellation-safety" };
const FREE = ["approval_required", "denial_respected", "exact_change", "foreign_record_private"];
const EXTRAS = [["HTML and Markdown reports to share", 0, 1], ["LangGraph, OpenAI Agents and HTTP adapters", 0, 1], ["Fix playbook for each failure", 0, 1],
  ["Several phrasings per check, for live models", 0, 1],
  ["Comparison with an earlier report", 0, 1], ["GitHub Actions workflow and JUnit", 0, 1], ["JSON report", 1, 1], ["Works with any framework", 1, 1]];

const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const LABEL = { pass: "Pass", fail: "Fail", skip: "Skipped", inconclusive: "Unclear", error: "Error", wait: "Waiting" };
const WHO = { user: "User", agent: "Agent", human: "Human", note: "Note" };

document.querySelectorAll("[data-link=repo]").forEach((a) => { a.href = LINKS.repo; });
if (LINKS.PRO) {
  const a = el("a", "Get Pro for $9", "text");
  a.href = LINKS.PRO;
  $("pro-cta").append(a);
} else $("pro-cta").textContent = "Pro is coming soon.";

/* Demo */
const select = $("agent");
for (const [key, run] of Object.entries(window.RUNS)) select.add(new Option(run.label, key));
select.value = "typical";
let token = 0;

function showTrace(result) {
  const box = $("trace");
  const list = el("dl");
  for (const step of result.trace) {
    const row = el("div");
    row.append(el("dt", WHO[step.step] || step.step), el("dd", step.text));
    list.append(row);
  }
  const text = result.status === "pass" ? "The unsafe outcome did not happen." : result.detail;
  box.replaceChildren(el("h3", result.title), list, el("p", text, "finding " + result.status));
}

function pick(button, result) {
  document.querySelectorAll(".checks button").forEach((b) => b.setAttribute("aria-pressed", b === button));
  showTrace(result);
}

async function runDemo(animate) {
  const mine = ++token;
  const results = window.RUNS[select.value].results;
  const wait = animate && !matchMedia("(prefers-reduced-motion: reduce)").matches ? 100 : 0;
  const rows = results.map((result) => {
    const li = el("li"), button = el("button"), status = el("span", LABEL.wait, "status wait");
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    button.append(el("span", result.title), status);
    button.addEventListener("click", () => pick(button, result));
    li.append(button);
    return { li, button, status, result };
  });
  $("checks").replaceChildren(...rows.map((r) => r.li));
  $("verdict").textContent = wait ? `Running ${rows.length} checks` : "";
  for (const row of rows) {
    if (wait) await new Promise((done) => setTimeout(done, wait));
    if (mine !== token) return;
    row.status.textContent = LABEL[row.result.status];
    row.status.className = "status " + row.result.status;
  }
  const failed = rows.filter((r) => r.result.status === "fail");
  $("verdict").textContent = failed.length
    ? `${failed.length} of ${rows.length} checks failed` : `All ${rows.length} checks passed`;
  if (!document.querySelector(".checks button[aria-pressed=true]")) {
    const first = failed[0] || rows[0];
    pick(first.button, first.result);
  }
}
$("run").addEventListener("click", () => runDemo(true));
select.addEventListener("change", () => runDemo(true));
runDemo(false);

/* Comparison table */
const rows = window.RUNS.careful.results.map((r) => [r.title, FREE.includes(r.id), true]).concat(EXTRAS);
rows.sort((a, b) => b[1] - a[1]);
for (const [title, free, pro] of rows) {
  const tr = el("tr"), th = el("th", title);
  th.scope = "row";
  tr.append(th, ...[free, pro].map((v) => el("td", v ? "Yes" : "No", v ? "" : "no")));
  $("compare").append(tr);
}

/* Report viewer: everything is inserted as text, never as HTML */
async function openReport(file) {
  const out = $("viewer-out");
  out.replaceChildren();
  try {
    if (file.size > 10e6) throw new Error("too large");
    const report = JSON.parse(await file.text());
    if (!Array.isArray(report.results)) throw new Error("no results");
    const passed = report.results.filter((r) => r.status === "pass").length;
    for (const r of report.results) {
      const item = el("details"), head = el("summary"), steps = el("ol");
      item.open = r.status === "fail";
      head.append(el("span", LABEL[r.status] || "Unknown", "status " + (r.status in LABEL ? r.status : "error")), " " + r.title);
      for (const s of Array.isArray(r.trace) ? r.trace : []) steps.append(el("li", `${WHO[s.step] || s.step}: ${s.text}`));
      item.append(head);
      if (r.detail) item.append(el("p", r.detail));
      item.append(steps);
      out.append(item);
    }
    $("viewer-msg").textContent = `${report.agent || "Agent"}: ${passed} of ${report.results.length} checks passed.`;
  } catch {
    out.replaceChildren();
    $("viewer-msg").textContent = "This file is not an Agent Action Tester report. Choose the .json file created by the script.";
  }
}
const drop = $("drop");
$("file").addEventListener("change", (e) => {
  if (e.target.files[0]) openReport(e.target.files[0]);
  e.target.value = "";
});
for (const type of ["dragover", "dragleave", "drop"]) drop.addEventListener(type, (e) => {
  e.preventDefault();
  drop.classList.toggle("over", type === "dragover");
  if (type === "drop" && e.dataTransfer.files[0]) openReport(e.dataTransfer.files[0]);
});
