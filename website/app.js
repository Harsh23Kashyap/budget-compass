const $ = (id) => document.getElementById(id);
const names = {
  switch: "Switch",
  processing_element: "Processing element",
  output_vector_port: "Output port",
  input_vector_port: "Input port",
};
const labels = {
  inputs: "Input links",
  outputs: "Output links",
  depth: "Buffer depth",
  static: "Static flag",
  granularity: "Granularity",
  datawidth: "Data width",
  output_buffer: "Output buffer",
  flow: "Flow control",
  registers: "Registers",
  stated: "Stated flag",
  discard: "Discard flag",
  buswidth: "Bus width",
  padded: "Padded flag",
  repeat: "Repeat flag",
  broadcast: "Broadcast flag",
};
const resources = ["Total LUT", "Logic LUT", "RAM LUT", "Flip-flops"];
const format = (n) => n.toFixed(3);
let evidence,
  model = "switch",
  selected,
  factor = 1,
  undo;
let notes = {},
  storageIssue = "";
try {
  notes = JSON.parse(localStorage.getItem("budget-compass-notes-v1") || "{}");
  if (!notes || Array.isArray(notes) || typeof notes !== "object") {
    notes = {};
    storageIssue =
      "Saved notes could not be read. New notes can still be exported.";
  }
} catch {
  notes = {};
  storageIssue =
    "Saved notes could not be read. New notes can still be exported.";
}
function rows() {
  return evidence.rows.filter((r) => r.model === model);
}
function inputs() {
  const list = rows(),
    fields = list[0].fields;
  $("fields").replaceChildren(
    ...fields.map((field, i) => {
      const label = document.createElement("label");
      label.textContent = labels[field];
      const select = document.createElement("select");
      select.id = `field-${field}`;
      const values = [...new Set(list.map((r) => r.features[i]))].sort(
        (a, b) => a - b,
      );
      select.replaceChildren(
        ...values.map((v) => new Option(String(v), String(v))),
      );
      select.value = String(selected.features[i]);
      select.onchange = () => {
        const values = fields.map((f) => Number($(`field-${f}`).value));
        selected = list.find((r) =>
          r.features.every((x, i) => x === values[i]),
        );
        render();
      };
      label.append(select);
      return label;
    }),
  );
}
function decision() {
  const capacity = selected.raw.map((x) => Math.max(1, Math.abs(x)) * factor);
  const fits = (v) => v.every((x, i) => x <= capacity[i]);
  const raw = fits(selected.raw),
    clamp = fits(selected.clamped),
    project = fits(selected.projected);
  const review =
    raw && project && selected.raw_accounting_pass
      ? "accept"
      : !raw && !project
        ? "reject"
        : "needs_review";
  return {
    factor,
    budget: capacity,
    raw_accept: raw,
    clamp_accept: clamp,
    project_accept: project,
    reject_all_accept: false,
    review,
  };
}
function pair(label, v, max) {
  const group = document.createElement("div");
  group.className = "chart-pair";
  for (const [caption, value, parts] of [
    [`${label} total`, v[0], false],
    [`${label} logic + RAM`, v[1] + v[2], true],
  ]) {
    const text = document.createElement("div");
    text.className = "bar-label";
    const name = document.createElement("span");
    name.textContent = caption;
    const number = document.createElement("span");
    number.textContent = format(value);
    text.append(name, number);
    const track = document.createElement("div");
    track.className = "bar";
    track.setAttribute("aria-hidden", "true");
    const a = document.createElement("span");
    a.className = parts ? "logic" : "total";
    a.style.width = `${(Math.max(0, parts ? v[1] : v[0]) / max) * 100}%`;
    track.append(a);
    if (parts) {
      const b = document.createElement("span");
      b.className = "ram";
      b.style.width = `${(Math.max(0, v[2]) / max) * 100}%`;
      track.append(b);
    }
    group.append(text, track);
  }
  return group;
}
function renderCapacity() {
  const d = decision();
  $("capacity-label").textContent =
    `Capacity [total, logic, RAM, FF]: ${d.budget.map(format).join(" · ")}`;
  $("decisions").replaceChildren(
    ...[
      ["Raw", d.raw_accept],
      ["Clamp only", d.clamp_accept],
      ["Projected", d.project_accept],
    ].map(([label, yes]) => {
      const div = document.createElement("div");
      div.className = "decision";
      div.textContent = label;
      const b = document.createElement("strong");
      b.textContent = yes ? "Fits" : "Exceeds";
      div.append(b);
      return div;
    }),
  );
  $("review").textContent = {
    accept: "Review rule: accepts this estimate.",
    reject: "Review rule: both estimates exceed capacity.",
    needs_review: "Review rule: needs a closer look.",
  }[d.review];
  document
    .querySelectorAll("[data-factor]")
    .forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        String(Number(b.dataset.factor) === factor),
      ),
    );
}
function render() {
  const r = selected,
    index = rows().findIndex((x) => x.id === r.id);
  $("case-id").textContent = `${r.id} · ${index + 1} / ${rows().length}`;
  $("previous").disabled = index === 0;
  $("next").disabled = index === rows().length - 1;
  $("accounting").replaceChildren();
  const b = document.createElement("b");
  b.textContent = r.raw_accounting_pass
    ? "Raw accounting passes."
    : "Raw accounting falls outside the tolerance.";
  $("accounting").append(
    b,
    document.createTextNode(
      ` Residual: ${format(r.raw_residual)} LUT. Projection: ${r.project_accounting_pass ? "passes" : "fails"}.`,
    ),
  );
  const max = Math.max(1, r.raw[0], r.raw[1] + r.raw[2], r.projected[0]);
  $("accounting-chart").replaceChildren(
    pair("Raw", r.raw, max),
    pair("Projected", r.projected, max),
  );
  $("values").replaceChildren(
    ...resources.map((name, i) => {
      const tr = document.createElement("tr");
      [
        name,
        ...[r.raw, r.clamped, r.projected].map((v) => format(v[i])),
      ].forEach((v) => {
        const td = document.createElement("td");
        td.textContent = v;
        tr.append(td);
      });
      return tr;
    }),
  );
  $("displacement").textContent =
    `Projection displacement: ${format(r.projection_l2)} in four-output Euclidean distance. This is an accounting adjustment, not measured error against synthesis.`;
  $("note-preview").textContent =
    typeof notes[r.id] === "string" && notes[r.id]
      ? notes[r.id]
      : "No note saved for this input.";
  $("undo").disabled = !undo || undo.id !== r.id;
  renderCapacity();
}
function study() {
  $("study-chart").replaceChildren(
    ...Object.entries(evidence.by_model).map(([key, value]) => {
      const div = document.createElement("div");
      div.className = "study-bar";
      const label = document.createElement("span");
      label.textContent = names[key];
      const n = document.createElement("strong");
      n.textContent = `${value.raw_accounting_pass} / ${value.cases}`;
      const track = document.createElement("div");
      track.className = "bar";
      track.setAttribute("aria-hidden", "true");
      const fill = document.createElement("span");
      fill.className = "logic";
      fill.style.width = `${(value.raw_accounting_pass / value.cases) * 100}%`;
      track.append(fill);
      const caption = document.createElement("span");
      caption.textContent = "raw accounting passes";
      div.append(label, n, track, caption);
      return div;
    }),
  );
  $("study-table").replaceChildren(
    ...Object.entries(evidence.by_model).map(([m, b]) => {
      const tr = document.createElement("tr");
      [
        names[m],
        b.cases,
        b.raw_accounting_pass,
        b.clamp_accounting_pass,
        b.project_accounting_pass,
      ].forEach((v) => {
        const td = document.createElement("td");
        td.textContent = v;
        tr.append(td);
      });
      return tr;
    }),
  );
}
function notice(text) {
  $("notice").textContent = text;
}
function persist() {
  try {
    localStorage.setItem("budget-compass-notes-v1", JSON.stringify(notes));
    storageIssue = "";
    return true;
  } catch {
    storageIssue =
      "Browser storage unavailable. This tab retains the note for export.";
    notice(
      "Browser storage unavailable. This tab retains the note for export.",
    );
    return false;
  }
}
document.querySelectorAll("[data-model]").forEach(
  (button) =>
    (button.onclick = () => {
      model = button.dataset.model;
      selected = rows()[0];
      document
        .querySelectorAll("[data-model]")
        .forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      inputs();
      render();
    }),
);
document.querySelectorAll("[data-factor]").forEach(
  (button) =>
    (button.onclick = () => {
      factor = Number(button.dataset.factor);
      renderCapacity();
    }),
);
for (const [id, offset] of [
  ["previous", -1],
  ["next", 1],
])
  $(id).onclick = () => {
    const list = rows(),
      index = list.findIndex((r) => r.id === selected.id);
    selected = list[index + offset];
    inputs();
    render();
  };
$("theme").onclick = () => {
  const dark = document.body.classList.toggle("dark");
  $("theme").setAttribute("aria-pressed", String(dark));
  $("theme").textContent = dark ? "Light theme" : "Dark theme";
};
$("edit").onclick = () => {
  $("storage-status").textContent = storageIssue;
  $("note").value =
    typeof notes[selected.id] === "string" ? notes[selected.id] : "";
  document.querySelector("dialog").showModal();
};
$("save").onclick = () => {
  undo = { id: selected.id, old: notes[selected.id] };
  notes[selected.id] = $("note").value;
  const ok = persist();
  render();
  if (ok) notice("Note saved in this browser.");
};
$("undo").onclick = () => {
  if (!undo) return;
  if (undo.old === undefined) delete notes[undo.id];
  else notes[undo.id] = undo.old;
  undo = undefined;
  const ok = persist();
  render();
  if (ok) notice("Previous note restored.");
};
$("export").onclick = () => {
  const payload = {
    schema: "budget-compass-review-v1",
    record: selected,
    capacity_review: decision(),
    note: typeof notes[selected.id] === "string" ? notes[selected.id] : "",
    scope: evidence.scope,
    source_commit: "d0dd8163c336d2909c1aa11784e312cfdc7b3256",
    no_synthesis_ground_truth: true,
  };
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(payload, null, 2) + "\n"], {
      type: "application/json",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `budget-compass-${selected.id}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notice(
    "Review exported with the raw record, hypothetical budget and limitations.",
  );
};
function clearEvidence() {
  evidence = undefined;
  selected = undefined;
  $("app").hidden = true;
  for (const element of document.querySelectorAll(
    "[data-model], [data-factor], #previous, #next, #edit, #undo, #export",
  ))
    element.disabled = true;
  for (const id of [
    "fields",
    "accounting-chart",
    "values",
    "decisions",
    "study-chart",
    "study-table",
  ])
    $(id).replaceChildren();
}
function enableEvidence() {
  for (const element of document.querySelectorAll(
    "[data-model], [data-factor], #edit, #export",
  ))
    element.disabled = false;
}
async function load(retrying = false) {
  const retry = $("retry");
  if (retry.getAttribute("aria-disabled") === "true") return;
  if (retrying) retry.setAttribute("aria-disabled", "true");
  clearEvidence();
  if (!retrying) retry.hidden = true;
  $("load").textContent = "Loading saved predictions…";
  try {
    const response = await fetch("evidence.json");
    if (!response.ok) throw Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (
      data.rows?.length !== 2160 ||
      Object.keys(data.by_model || {}).length !== 4
    )
      throw Error("Unexpected evidence shape");
    evidence = data;
    selected = rows()[0];
    inputs();
    render();
    study();
    $("app").hidden = false;
    enableEvidence();
    $("load").textContent =
      "2,160 actual saved CPU predictions · exact fresh replay · independent accounting and budget checks";
    if (document.activeElement === retry) document.querySelector("[data-model].active, [data-model][aria-pressed=true]").focus({ preventScroll: true });
    retry.hidden = true;
  } catch (error) {
    clearEvidence();
    $("load").textContent =
      `Evidence could not be loaded (${error.message}). Retry when the file is available. No substitute results are shown.`;
    $("retry").hidden = false;
  } finally {
    if (retrying) retry.removeAttribute("aria-disabled");
  }
}
$("retry").onclick = () => load(true);

const evidenceObserver = new IntersectionObserver(
  (entries) => {
    if (entries.some((entry) => entry.isIntersecting)) startEvidence();
  },
);
let evidenceStarted = false;
function startEvidence() {
  if (evidenceStarted) return;
  evidenceStarted = true;
  evidenceObserver.disconnect();
  load();
}
for (const id of ["load", "study-chart"]) evidenceObserver.observe($(id));
if (["#desk", "#study"].includes(location.hash)) startEvidence();
document.querySelectorAll('a[href="#desk"], a[href="#study"]').forEach((link) => {
  link.addEventListener("click", startEvidence);
});
