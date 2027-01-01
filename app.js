import { WAITLIST_CONFIG } from "./config.js";

const STATUS_COLOR_MAP = {
  working_orange: "#FDAB3D",
  done_green: "#00C875",
  stuck_red: "#DF2F4A",
  bright_blue: "#579BFC",
  purple: "#A25DDC",
  dark_orange: "#FF6D3B",
  blackish: "#333333",
};

function createInitialMaster() {
  return {
    id: "5111112375",
    name: "Master Template · Agency Client Ops",
    columns: [
      {
        id: "client_approval",
        title: "Client Approval",
        type: "status",
        labels: [
          { index: 0, label: "Pending", color: "dark_orange", is_done: false },
          { index: 1, label: "Approved", color: "done_green", is_done: true },
          { index: 2, label: "Blocked", color: "stuck_red", is_done: false },
        ],
        isAdded: false,
      },
      {
        id: "department",
        title: "Department",
        type: "dropdown",
        labels: [
          { label: "Design" },
          { label: "Engineering" },
          { label: "Legal" },
        ],
        isAdded: false,
      },
      {
        id: "billable_hours",
        title: "Billable Hours",
        type: "numbers",
        labels: [],
        isAdded: false,
      },
      {
        id: "target_launch",
        title: "Target Launch",
        type: "date",
        labels: [],
        isAdded: false,
      },
    ],
    groups: [
      { id: "onboarding", title: "Onboarding", color: "#579BFC", isAdded: false },
      { id: "execution", title: "Active Execution", color: "#A25DDC", isAdded: false },
      { id: "qa_handoff", title: "QA & Handoff", color: "#00C875", isAdded: false },
    ],
  };
}

function createInitialFleet() {
  return [
    {
      id: "5111112558",
      name: "Acme Corp — Q1 Delivery",
      checked: true,
      columns: [
        {
          id: "client_approval",
          title: "Client Approval",
          type: "status",
          labels: [
            { index: 0, label: "Waiting", color: "working_orange", is_done: false },
            { index: 1, label: "Approved", color: "done_green", is_done: true },
          ],
        },
        { id: "target_launch", title: "Target Launch", type: "date", labels: [] },
      ],
      groups: [{ id: "onboarding", title: "Onboarding", color: "#579BFC" }],
    },
    {
      id: "5111112602",
      name: "Northstar Health — Onboarding",
      checked: true,
      columns: [
        {
          id: "department",
          title: "Department",
          type: "dropdown",
          labels: [{ label: "Design" }, { label: "Engineering" }, { label: "Legal" }],
        },
        { id: "billable_hours", title: "Billable Hours", type: "numbers", labels: [] },
      ],
      groups: [
        { id: "onboarding", title: "Onboarding", color: "#579BFC" },
        { id: "execution", title: "Active Execution", color: "#A25DDC" },
      ],
    },
    {
      id: "5111112649",
      name: "Kestrel Labs — Brand Sprint",
      checked: true,
      columns: [
        {
          id: "client_approval",
          title: "Client Approval",
          type: "status",
          labels: [
            { index: 0, label: "Pending", color: "dark_orange", is_done: false },
            { index: 1, label: "Approved", color: "done_green", is_done: true },
            { index: 2, label: "Blocked", color: "stuck_red", is_done: false },
          ],
        },
        {
          id: "department",
          title: "Department",
          type: "dropdown",
          labels: [{ label: "Design" }, { label: "Engineering" }, { label: "Legal" }],
        },
        { id: "billable_hours", title: "Billable Hours", type: "numbers", labels: [] },
        { id: "target_launch", title: "Target Launch", type: "date", labels: [] },
      ],
      groups: [
        { id: "onboarding", title: "Onboarding", color: "#579BFC" },
        { id: "execution", title: "Active Execution", color: "#A25DDC" },
        { id: "qa_handoff", title: "QA & Handoff", color: "#00C875" },
      ],
    },
    {
      id: "5111112711",
      name: "Vanguard Retail — Retainer",
      checked: false,
      columns: [{ id: "billable_hours", title: "Billable Hours", type: "numbers", labels: [] }],
      groups: [{ id: "execution", title: "Active Execution", color: "#A25DDC" }],
    },
    {
      id: "5111112784",
      name: "Solstice Energy — Portal",
      checked: false,
      columns: [
        {
          id: "client_approval",
          title: "Client Approval",
          type: "status",
          labels: [
            { index: 0, label: "Pending", color: "dark_orange", is_done: false },
            { index: 1, label: "Approved", color: "done_green", is_done: true },
            { index: 2, label: "Blocked", color: "stuck_red", is_done: false },
          ],
        },
        {
          id: "department",
          title: "Department",
          type: "dropdown",
          labels: [{ label: "Design" }, { label: "Compliance" }],
        },
        { id: "target_launch", title: "Target Launch", type: "date", labels: [] },
      ],
      groups: [
        { id: "onboarding", title: "Onboarding", color: "#579BFC" },
        { id: "execution", title: "Active Execution", color: "#A25DDC" },
      ],
    },
  ];
}

let state = {
  master: createInitialMaster(),
  fleet: createInitialFleet(),
  filter: "all", // "all" | "out"
  inspectedBoardId: "5111112558",
  diffTab: "visual", // "visual" | "graphql"
  isPropagating: false,
};

function normalizeKey(value) {
  return value.trim().toLowerCase();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Mirrors src/monday/graphql.ts computeSchemaDiff — compares sorted label sets
 * so index reordering never produces false drift warnings.
 */
function computeSchemaDiff(master, target) {
  const targetColMap = new Map();
  for (const col of target.columns) {
    targetColMap.set(`${col.type}:${normalizeKey(col.title)}`, col);
  }

  const missingColumns = [];
  const labelDrift = [];

  for (const mCol of master.columns) {
    const key = `${mCol.type}:${normalizeKey(mCol.title)}`;
    const existing = targetColMap.get(key);
    if (!existing) {
      missingColumns.push(mCol);
    } else if (mCol.type === "status" || mCol.type === "dropdown") {
      const mLabels = (mCol.labels || []).map((l) => l.label).sort();
      const tLabels = (existing.labels || []).map((l) => l.label).sort();
      if (JSON.stringify(mLabels) !== JSON.stringify(tLabels)) {
        labelDrift.push({
          columnTitle: mCol.title,
          columnType: mCol.type,
          masterLabels: mLabels,
          targetLabels: tLabels,
        });
      }
    }
  }

  const targetGroupSet = new Set(target.groups.map((g) => normalizeKey(g.title)));
  const missingGroups = master.groups.filter((g) => !targetGroupSet.has(normalizeKey(g.title)));

  return {
    masterBoardId: master.id,
    targetBoardId: target.id,
    missingColumns,
    missingGroups,
    labelDrift,
  };
}

function generateGraphQLPreview(diff) {
  const blocks = [];

  for (const col of diff.missingColumns) {
    if (col.type === "status") {
      const labelsJson = JSON.stringify(
        (col.labels || []).map((l, idx) => ({
          label: l.label,
          color: l.color || "bright_blue",
          index: l.index ?? idx,
          is_done: Boolean(l.is_done),
        })),
        null,
        2
      );
      blocks.push(
`mutation CreateStatusCol {
  create_status_column(
    board_id: "${diff.targetBoardId}"
    title: ${JSON.stringify(col.title)}
    defaults: { labels: ${labelsJson.replace(/\n/g, "\n    ")} }
  ) { id title type }
}`
      );
    } else if (col.type === "dropdown") {
      const labelsJson = JSON.stringify(
        (col.labels || []).map((l) => ({ label: l.label }))
      );
      blocks.push(
`mutation CreateDropdownCol {
  create_dropdown_column(
    board_id: "${diff.targetBoardId}"
    title: ${JSON.stringify(col.title)}
    defaults: { labels: ${labelsJson}, limit_select: false }
  ) { id title type }
}`
      );
    } else {
      blocks.push(
`mutation CreateGenericCol {
  create_column(
    board_id: "${diff.targetBoardId}"
    title: ${JSON.stringify(col.title)}
    column_type: ${col.type}
  ) { id title type }
}`
      );
    }
  }

  for (const grp of diff.missingGroups) {
    blocks.push(
`mutation CreateGroup {
  create_group(
    board_id: "${diff.targetBoardId}"
    group_name: ${JSON.stringify(grp.title)}
    group_color: ${JSON.stringify(grp.color)}
  ) { id title }
}`
    );
  }

  if (blocks.length === 0) {
    if (diff.labelDrift.length > 0) {
      return `# No additive mutations required.\n# ${diff.labelDrift.length} existing column(s) flagged read-only for label drift.\n# change_column_metadata cannot overwrite existing Status labels.`;
    }
    return `# Board ${diff.targetBoardId} is converged with Master ${diff.masterBoardId}.\n# 0 mutations required.`;
  }

  return blocks.join("\n\n");
}

function renderMaster() {
  const colsList = document.getElementById("master-columns-list");
  const groupsList = document.getElementById("master-groups-list");
  const countPill = document.getElementById("master-count");

  countPill.textContent = `${state.master.columns.length} cols · ${state.master.groups.length} groups`;

  colsList.innerHTML = state.master.columns
    .map((col) => {
      const chips =
        col.type === "status"
          ? `<div class="label-chips">${(col.labels || [])
              .map(
                (l) =>
                  `<span class="mndy-chip" style="background:${STATUS_COLOR_MAP[l.color] || "#579BFC"}">${escapeHtml(
                    l.label
                  )}</span>`
              )
              .join("")}</div>`
          : col.type === "dropdown"
          ? `<div class="label-chips">${(col.labels || [])
              .map((l) => `<span class="mndy-chip mndy-chip-neutral">${escapeHtml(l.label)}</span>`)
              .join("")}</div>`
          : "";

      return `
        <li class="schema-row ${col.isAdded ? "schema-row-new" : ""}">
          <div class="schema-row-top">
            <span class="schema-title">${col.isAdded ? "+ " : ""}${escapeHtml(col.title)}</span>
            <span class="type-tag">${escapeHtml(col.type)}</span>
          </div>
          ${chips}
        </li>`;
    })
    .join("");

  groupsList.innerHTML = state.master.groups
    .map(
      (grp) => `
      <li class="schema-row ${grp.isAdded ? "schema-row-new" : ""}">
        <div class="schema-row-top">
          <span class="schema-title">
            <span class="group-swatch" style="background:${escapeHtml(grp.color)}"></span>
            ${grp.isAdded ? "+ " : ""}${escapeHtml(grp.title)}
          </span>
          <span class="type-tag">group</span>
        </div>
      </li>`
    )
    .join("");

  // Sync quick-add disabled states
  const hasSla = state.master.columns.some((c) => normalizeKey(c.title) === "sla tier");
  const hasInvoice = state.master.columns.some((c) => normalizeKey(c.title) === "invoice ready");
  const hasReviewGroup = state.master.groups.some(
    (g) => normalizeKey(g.title) === "retainer review"
  );

  const slaBtn = document.getElementById("quick-add-sla");
  const invBtn = document.getElementById("quick-add-invoice");
  const grpBtn = document.getElementById("quick-add-group");

  slaBtn.disabled = hasSla;
  slaBtn.textContent = hasSla ? "✓ Added “SLA Tier” (Status)" : "+ Add “SLA Tier” (Status)";
  invBtn.disabled = hasInvoice;
  invBtn.textContent = hasInvoice
    ? "✓ Added “Invoice Ready” (Checkbox)"
    : "+ Add “Invoice Ready” (Checkbox)";
  grpBtn.disabled = hasReviewGroup;
  grpBtn.textContent = hasReviewGroup
    ? "✓ Added “Retainer Review” (Group)"
    : "+ Add “Retainer Review” (Group)";
}

function renderFleet() {
  const tbody = document.getElementById("fleet-tbody");
  const filterAllBtn = document.getElementById("filter-all");
  const filterOutBtn = document.getElementById("filter-out");
  const driftChip = document.getElementById("fleet-drift-chip");
  const summaryChip = document.getElementById("fleet-summary-chip");
  const selectAllBox = document.getElementById("select-all-boards");

  const entries = state.fleet.map((board) => ({
    board,
    diff: computeSchemaDiff(state.master, board),
  }));

  const outOfSyncCount = entries.filter(
    (e) =>
      e.diff.missingColumns.length > 0 ||
      e.diff.missingGroups.length > 0 ||
      e.diff.labelDrift.length > 0
  ).length;

  summaryChip.textContent = `${state.fleet.length} boards connected`;
  if (outOfSyncCount === 0) {
    driftChip.textContent = "All boards converged";
    driftChip.className = "meta-chip meta-chip-ok";
  } else {
    driftChip.textContent = `${outOfSyncCount} board${outOfSyncCount > 1 ? "s" : ""} out of sync`;
    driftChip.className = "meta-chip meta-chip-warn";
  }

  filterAllBtn.textContent = `All (${state.fleet.length})`;
  filterOutBtn.textContent = `Out of sync (${outOfSyncCount})`;
  filterAllBtn.classList.toggle("is-active", state.filter === "all");
  filterOutBtn.classList.toggle("is-active", state.filter === "out");

  const visible =
    state.filter === "out"
      ? entries.filter(
          (e) =>
            e.diff.missingColumns.length > 0 ||
            e.diff.missingGroups.length > 0 ||
            e.diff.labelDrift.length > 0
        )
      : entries;

  if (visible.length > 0 && !visible.some((e) => e.board.id === state.inspectedBoardId)) {
    state.inspectedBoardId = visible[0].board.id;
  }

  const allVisibleChecked = visible.length > 0 && visible.every((e) => e.board.checked);
  selectAllBox.checked = allVisibleChecked;
  selectAllBox.indeterminate =
    !allVisibleChecked && visible.some((e) => e.board.checked);

  if (visible.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="diff-empty">Every connected board matches the Master schema.</td></tr>`;
  } else {
    tbody.innerHTML = visible
      .map(({ board, diff }) => {
        const missingTotal = diff.missingColumns.length + diff.missingGroups.length;
        const badges = [];
        if (missingTotal > 0) {
          badges.push(`<span class="diff-badge diff-badge-add">+${missingTotal} missing</span>`);
        }
        if (diff.labelDrift.length > 0) {
          badges.push(
            `<span class="diff-badge diff-badge-drift">~${diff.labelDrift.length} label drift</span>`
          );
        }
        if (badges.length === 0) {
          badges.push(`<span class="diff-badge diff-badge-ok">✓ Synced</span>`);
        }

        const isSelected = board.id === state.inspectedBoardId;
        return `
          <tr class="fleet-row ${isSelected ? "is-selected" : ""}" data-board-id="${board.id}">
            <td class="col-check">
              <input
                type="checkbox"
                class="board-checkbox"
                data-check-id="${board.id}"
                aria-label="Select ${escapeHtml(board.name)}"
                ${board.checked ? "checked" : ""}
              />
            </td>
            <td>
              <span class="board-cell-name">${escapeHtml(board.name)}</span>
              <span class="board-cell-id">ID ${board.id}</span>
            </td>
            <td>${board.columns.length} cols · ${board.groups.length} groups</td>
            <td><div class="badge-stack">${badges.join("")}</div></td>
          </tr>`;
      })
      .join("");
  }

  // Update action bar
  const selectedOut = entries.filter(
    (e) =>
      e.board.checked && (e.diff.missingColumns.length > 0 || e.diff.missingGroups.length > 0)
  );
  const totalSelected = entries.filter((e) => e.board.checked).length;
  const propagateBtn = document.getElementById("btn-propagate");
  const summaryEl = document.getElementById("action-summary");

  propagateBtn.disabled = state.isPropagating || selectedOut.length === 0;
  if (totalSelected === 0) {
    summaryEl.textContent = "Select one or more boards to propagate.";
  } else if (selectedOut.length === 0) {
    summaryEl.textContent = `${totalSelected} board${totalSelected > 1 ? "s" : ""} selected — no missing columns or groups to add.`;
  } else {
    const colSum = selectedOut.reduce((s, e) => s + e.diff.missingColumns.length, 0);
    const grpSum = selectedOut.reduce((s, e) => s + e.diff.missingGroups.length, 0);
    summaryEl.textContent = `Ready to push ${colSum} column${colSum === 1 ? "" : "s"} & ${grpSum} group${grpSum === 1 ? "" : "s"} across ${selectedOut.length} board${selectedOut.length === 1 ? "" : "s"}.`;
  }
}

function renderDiffViewer() {
  const inspected = state.fleet.find((b) => b.id === state.inspectedBoardId) || state.fleet[0];
  if (!inspected) return;

  const diff = computeSchemaDiff(state.master, inspected);
  document.getElementById("inspected-board-name").textContent = inspected.name;

  const visualPanel = document.getElementById("diff-visual-panel");
  const graphqlPanel = document.getElementById("diff-graphql-panel");
  const tabVisual = document.getElementById("tab-visual-diff");
  const tabGraphql = document.getElementById("tab-graphql-preview");

  const isVisual = state.diffTab === "visual";
  tabVisual.classList.toggle("is-active", isVisual);
  tabVisual.setAttribute("aria-selected", String(isVisual));
  tabGraphql.classList.toggle("is-active", !isVisual);
  tabGraphql.setAttribute("aria-selected", String(!isVisual));
  visualPanel.hidden = !isVisual;
  graphqlPanel.hidden = isVisual;

  const lines = [];
  for (const col of diff.missingColumns) {
    lines.push(
      `<div class="diff-line diff-line-add">
        <span>+ column "${escapeHtml(col.title)}"</span>
        <span>[${escapeHtml(col.type)}]</span>
      </div>`
    );
  }
  for (const grp of diff.missingGroups) {
    lines.push(
      `<div class="diff-line diff-line-add">
        <span>+ group "${escapeHtml(grp.title)}"</span>
        <span>[${escapeHtml(grp.color)}]</span>
      </div>`
    );
  }
  for (const drift of diff.labelDrift) {
    const masterChips = drift.masterLabels
      .map((l) => `<span class="mndy-chip mndy-chip-neutral">${escapeHtml(l)}</span>`)
      .join("");
    const targetChips = drift.targetLabels
      .map((l) => `<span class="mndy-chip mndy-chip-neutral">${escapeHtml(l)}</span>`)
      .join("");
    lines.push(
      `<div class="diff-line diff-line-drift">
        <span>~ ${escapeHtml(drift.columnType)} "${escapeHtml(drift.columnTitle)}" — label drift (read-only alert)</span>
        <div class="drift-compare">
          <div class="drift-row"><span class="drift-key">Master</span>${masterChips}</div>
          <div class="drift-row"><span class="drift-key">Target</span>${targetChips}</div>
        </div>
      </div>`
    );
  }

  visualPanel.innerHTML =
    lines.length > 0
      ? lines.join("")
      : `<div class="diff-empty">✓ Zero structural drift — ${escapeHtml(inspected.name)} matches the Master schema.</div>`;

  document.getElementById("graphql-code").textContent = generateGraphQLPreview(diff);
}

function renderAll() {
  renderMaster();
  renderFleet();
  renderDiffViewer();
}

function addColumnToMaster(col) {
  const exists = state.master.columns.some(
    (c) => c.type === col.type && normalizeKey(c.title) === normalizeKey(col.title)
  );
  if (exists) return false;
  state.master.columns.push({ ...col, isAdded: true });
  renderAll();
  return true;
}

function addGroupToMaster(grp) {
  const exists = state.master.groups.some(
    (g) => normalizeKey(g.title) === normalizeKey(grp.title)
  );
  if (exists) return false;
  state.master.groups.push({ ...grp, isAdded: true });
  renderAll();
  return true;
}

async function runPropagationSimulation() {
  const targets = state.fleet
    .filter((b) => b.checked)
    .map((b) => ({ board: b, diff: computeSchemaDiff(state.master, b) }))
    .filter((e) => e.diff.missingColumns.length > 0 || e.diff.missingGroups.length > 0);

  if (targets.length === 0 || state.isPropagating) return;

  state.isPropagating = true;
  renderFleet();

  const drawer = document.getElementById("propagation-log");
  const list = document.getElementById("log-entries");
  const statusEl = document.getElementById("log-status");
  const ctaEl = document.getElementById("log-cta");

  drawer.hidden = false;
  ctaEl.hidden = true;
  statusEl.textContent = "Running…";
  statusEl.classList.remove("is-done");
  list.innerHTML = "";

  const pushLog = (text) => {
    const li = document.createElement("li");
    li.textContent = text;
    list.appendChild(li);
  };

  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const estComplexity = targets.length * 4200;
  pushLog(`Scanning ${targets.length} selected board(s) via FleetSchemaScan (~${estComplexity.toLocaleString()} complexity pts)…`);
  await pause(260);

  pushLog(`Enqueued async job batch-${Date.now().toString().slice(-5)} on monday code Pub/Sub Queue (/mndy-queue).`);
  await pause(260);

  let totalCols = 0;
  let totalGroups = 0;
  let totalDrift = 0;

  for (const { board, diff } of targets) {
    const addedCols = diff.missingColumns.length;
    const addedGroups = diff.missingGroups.length;
    totalCols += addedCols;
    totalGroups += addedGroups;
    totalDrift += diff.labelDrift.length;

    for (const col of diff.missingColumns) {
      board.columns.push({
        id: col.id,
        title: col.title,
        type: col.type,
        labels: col.labels ? col.labels.map((l) => ({ ...l })) : [],
      });
    }
    for (const grp of diff.missingGroups) {
      board.groups.push({ id: grp.id, title: grp.title, color: grp.color });
    }

    pushLog(
      `[${board.id}] ${board.name}: created ${addedCols} column(s), ${addedGroups} group(s)` +
        (diff.labelDrift.length > 0 ? ` (${diff.labelDrift.length} drift alert kept read-only)` : "") +
        "."
    );
    await pause(200);
  }

  pushLog(
    `Verified converged: ${totalCols} column(s) & ${totalGroups} group(s) synced.` +
      (totalDrift > 0 ? ` ${totalDrift} label drift warning(s) flagged safely.` : "")
  );

  statusEl.textContent = "Completed";
  statusEl.classList.add("is-done");
  ctaEl.hidden = false;

  state.isPropagating = false;
  renderAll();
}

function bindDemoEvents() {
  document.getElementById("quick-add-sla").addEventListener("click", () => {
    addColumnToMaster({
      id: "sla_tier",
      title: "SLA Tier",
      type: "status",
      labels: [
        { index: 0, label: "Standard", color: "bright_blue", is_done: false },
        { index: 1, label: "Priority", color: "working_orange", is_done: false },
        { index: 2, label: "Critical", color: "stuck_red", is_done: false },
      ],
    });
  });

  document.getElementById("quick-add-invoice").addEventListener("click", () => {
    addColumnToMaster({
      id: "invoice_ready",
      title: "Invoice Ready",
      type: "checkbox",
      labels: [],
    });
  });

  document.getElementById("quick-add-group").addEventListener("click", () => {
    addGroupToMaster({
      id: "retainer_review",
      title: "Retainer Review",
      color: "#FF6D3B",
    });
  });

  document.getElementById("custom-col-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const nameInput = document.getElementById("custom-col-name");
    const typeSelect = document.getElementById("custom-col-type");
    const hint = document.getElementById("custom-col-hint");
    const title = nameInput.value.trim();

    if (!title) {
      hint.textContent = "Enter a column name first.";
      nameInput.focus();
      return;
    }

    const type = typeSelect.value;
    const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "_") || `col_${Date.now()}`;
    const defaultLabels =
      type === "status"
        ? [
            { index: 0, label: "To Do", color: "bright_blue", is_done: false },
            { index: 1, label: "In Review", color: "working_orange", is_done: false },
            { index: 2, label: "Done", color: "done_green", is_done: true },
          ]
        : type === "dropdown"
        ? [{ label: "Option A" }, { label: "Option B" }]
        : [];

    const added = addColumnToMaster({ id, title, type, labels: defaultLabels });
    if (!added) {
      hint.textContent = `A ${type} column named “${title}” already exists in Master.`;
      return;
    }

    hint.textContent = "";
    nameInput.value = "";
  });

  document.getElementById("filter-all").addEventListener("click", () => {
    state.filter = "all";
    renderFleet();
    renderDiffViewer();
  });

  document.getElementById("filter-out").addEventListener("click", () => {
    state.filter = "out";
    renderFleet();
    renderDiffViewer();
  });

  document.getElementById("select-all-boards").addEventListener("change", (event) => {
    const checked = event.target.checked;
    for (const board of state.fleet) {
      if (state.filter === "out") {
        const diff = computeSchemaDiff(state.master, board);
        const isOut =
          diff.missingColumns.length > 0 ||
          diff.missingGroups.length > 0 ||
          diff.labelDrift.length > 0;
        if (isOut) board.checked = checked;
      } else {
        board.checked = checked;
      }
    }
    renderFleet();
  });

  document.getElementById("fleet-tbody").addEventListener("click", (event) => {
    const checkbox = event.target.closest(".board-checkbox");
    if (checkbox) {
      const targetBoard = state.fleet.find((b) => b.id === checkbox.dataset.checkId);
      if (targetBoard) {
        targetBoard.checked = checkbox.checked;
        renderFleet();
      }
      return;
    }

    const row = event.target.closest(".fleet-row");
    if (row) {
      state.inspectedBoardId = row.dataset.boardId;
      renderFleet();
      renderDiffViewer();
    }
  });

  document.getElementById("tab-visual-diff").addEventListener("click", () => {
    state.diffTab = "visual";
    renderDiffViewer();
  });

  document.getElementById("tab-graphql-preview").addEventListener("click", () => {
    state.diffTab = "graphql";
    renderDiffViewer();
  });

  document.getElementById("btn-propagate").addEventListener("click", () => {
    void runPropagationSimulation();
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    state.master = createInitialMaster();
    state.fleet = createInitialFleet();
    state.filter = "all";
    state.inspectedBoardId = "5111112558";
    state.diffTab = "visual";
    state.isPropagating = false;
    document.getElementById("custom-col-hint").textContent = "";
    document.getElementById("propagation-log").hidden = true;
    renderAll();
  });
}

function updateRoi() {
  const boards = Number(document.getElementById("calc-boards").value);
  const changes = Number(document.getElementById("calc-changes").value);
  const seats = Number(document.getElementById("calc-seats").value);

  document.getElementById("calc-boards-out").textContent = `${boards} boards`;
  document.getElementById("calc-changes-out").textContent = `${changes} change${changes === 1 ? "" : "s"}/mo`;
  document.getElementById("calc-seats-out").textContent = `${seats} seats`;

  const editsPerMonth = boards * changes;
  const hoursSaved = (editsPerMonth * 2) / 60;

  let tierName = "Starter";
  let tierPrice = 29;
  if (boards > 75) {
    tierName = "Scale";
    tierPrice = 149;
  } else if (boards > 15) {
    tierName = "Growth";
    tierPrice = 69;
  }

  const entLowAnnual = Math.max(0, Math.round((seats * 16 - tierPrice) * 12));
  const entHighAnnual = Math.max(0, Math.round((seats * 24 - tierPrice) * 12));

  document.getElementById("out-hours").textContent = `${hoursSaved.toFixed(1)} hrs/mo`;
  document.getElementById("out-ops").textContent = `${editsPerMonth.toLocaleString()} manual board edits avoided monthly`;
  document.getElementById("out-savings").textContent = `$${entLowAnnual.toLocaleString()}–$${entHighAnnual.toLocaleString()} / yr`;
  document.getElementById("out-tier").textContent = `Compared to planned ${tierName} tier ($${tierPrice}/mo flat)`;
}

function bindRoiEvents() {
  for (const id of ["calc-boards", "calc-changes", "calc-seats"]) {
    document.getElementById(id).addEventListener("input", updateRoi);
  }
  updateRoi();
}

function showWaitlistStatus(message, variant) {
  const statusEl = document.getElementById("waitlist-status");
  statusEl.hidden = false;
  statusEl.setAttribute("role", variant === "error" || variant === "warn" ? "alert" : "status");
  statusEl.className = `form-status form-status-${variant}`;
  statusEl.textContent = message;
}

function bindWaitlistForm() {
  const form = document.getElementById("waitlist-form");
  const submitBtn = document.getElementById("waitlist-submit");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("waitlist-email").value.trim();
    const planEl = form.querySelector('input[name="plan"]:checked');
    const boardsEl = form.querySelector('input[name="boards"]:checked');
    const pain = document.getElementById("waitlist-pain").value.trim();
    const consent = document.getElementById("waitlist-consent").checked;

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailValid) {
      showWaitlistStatus("Please enter a valid work email address.", "error");
      document.getElementById("waitlist-email").focus();
      return;
    }
    if (!planEl) {
      showWaitlistStatus("Please select your current monday.com plan.", "error");
      return;
    }
    if (!boardsEl) {
      showWaitlistStatus("Please select how many live boards you manage.", "error");
      return;
    }
    if (!consent) {
      showWaitlistStatus("Please confirm the beta invite opt-in checkbox to continue.", "error");
      document.getElementById("waitlist-consent").focus();
      return;
    }

    const provider = WAITLIST_CONFIG.provider;
    const formspreeUrl = (WAITLIST_CONFIG.formspreeEndpoint || "").trim();
    const web3formsKey = (WAITLIST_CONFIG.web3formsAccessKey || "").trim();
    const hasEndpoint =
      (provider === "formspree" && formspreeUrl.length > 0) ||
      (provider === "web3forms" && web3formsKey.length > 0);

    if (!hasEndpoint) {
      showWaitlistStatus(
        "Your details passed validation, but this preview isn't connected to a live form endpoint yet. Add your Formspree URL or Web3Forms access key in config.js to start collecting real Free Beta sign-ups.",
        "warn"
      );
      return;
    }

    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Submitting…";

    try {
      let response;
      if (provider === "web3forms") {
        response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: web3formsKey,
            subject: `SchemaSync Free Beta Request (${planEl.value} · ${boardsEl.value})`,
            email,
            plan: planEl.value,
            live_boards: boardsEl.value,
            pain_point: pain || "(none provided)",
            gdpr_consent: "yes",
          }),
        });
      } else {
        response = await fetch(formspreeUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            email,
            plan: planEl.value,
            live_boards: boardsEl.value,
            pain_point: pain || "(none provided)",
            gdpr_consent: "yes",
          }),
        });
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      form.reset();
      showWaitlistStatus(
        "Thanks — your Free Beta request is recorded. You'll receive one email when early access opens for your workspace tier.",
        "ok"
      );
    } catch (err) {
      showWaitlistStatus(
        `Could not submit right now (${err instanceof Error ? err.message : "network error"}). Please try again in a moment.`,
        "error"
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });
}

renderAll();
bindDemoEvents();
bindRoiEvents();
bindWaitlistForm();
