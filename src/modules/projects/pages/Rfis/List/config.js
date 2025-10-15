// src/modules/projects/pages/Rfis/List/config.js
import config from "../config";
import moment from "moment";

/* -------------------------------------------------------------------------- */
/*           Helpers to normalize workflow and derive stage labels            */
/* -------------------------------------------------------------------------- */

const WF = {
  STAGE1: "PENDING_STAGE_1",
  STAGE2: "PENDING_STAGE_2",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
};

// trim only (keeps existing uppercase coming from API)
const norm = (s) => (typeof s === "string" ? s.trim() : s);

/**
 * Stage 1 display:
 * - If `stage1_approval` exists, show it.
 * - Else derive from `approval_workflow`:
 *   - STAGE1  -> PENDING
 *   - STAGE2/APPROVED -> APPROVED
 *   - REJECTED -> REJECTED
 *   - default -> "-"
 */
const stage1From = (row) => {
  const s1 = norm(row?.stage1_approval);
  if (s1) return s1;

  const wf = norm(row?.approval_workflow);
  if (wf === WF.STAGE1) return "PENDING";
  if (wf === WF.STAGE2 || wf === WF.APPROVED) return "APPROVED";
  if (wf === WF.REJECTED) return "REJECTED";
  return "-";
};

/**
 * Stage 2 display:
 * - If `stage2_approval` exists, show it.
 * - Else derive from `approval_workflow`:
 *   - STAGE2 -> PENDING
 *   - APPROVED -> APPROVED
 *   - REJECTED -> show provided stage2 value if present, else "-" (means rejected at stage 1)
 *   - default -> "-"
 */
const stage2From = (row) => {
  const s2 = norm(row?.stage2_approval);
  if (s2) return s2;

  const wf = norm(row?.approval_workflow);
  if (wf === WF.STAGE2) return "PENDING";
  if (wf === WF.APPROVED) return "APPROVED";
  if (wf === WF.REJECTED) return s2 || "-";
  return "-";
};

export default {
  id: `${config?.slugs?.plural}-list`,
  pageTitle: config?.entityNames?.plural,
  breadcrumbs: [
    { path: "/quick-projects/dashboard", title: "Home" },
    { path: "", title: config?.entityNames?.plural },
  ],
  columns: [
    {
      title: "RFI Number",
      dataIndex: "rfi_number",
      width: 250,
      selectable: true,
      render: (text, row) => text || row?.id || "-",
    },
    {
      title: "Project",
      dataIndex: "project",
      selectable: true,
      references: { fieldName: "name" },
    },
    {
      title: "Assigned To",
      dataIndex: "assigned_to",
      selectable: true,
      filterable: true,
      references: {
        fieldName: (record) =>
          `${record?.first_name ?? ""} ${record?.last_name ?? ""}`.trim() || "-",
      },
    },

    // NOTE: Removed the "Workflow" column. Stage statuses below now encapsulate it.

    // Stage statuses (derived from workflow when fields are null)
    {
      title: "Stage 1 Status",
      dataIndex: "stage1_approval",
      selectable: true,
      width: 160,
      render: (_val, row) => stage1From(row),
    },
    {
      title: "Stage 2 Status",
      dataIndex: "stage2_approval",
      selectable: true,
      width: 160,
      render: (_val, row) => stage2From(row),
    },

    {
      title: "Due Date",
      dataIndex: "due_date",
      selectable: true,
      sorter: (a, b) =>
        (moment(a?.due_date).isValid() ? moment(a.due_date).valueOf() : 0) -
        (moment(b?.due_date).isValid() ? moment(b.due_date).valueOf() : 0),
      render: (text) =>
        moment(text).isValid() ? <span>{moment(text).format("DD-MM-YYYY")}</span> : "-",
    },
  ],
  ...config,
};
