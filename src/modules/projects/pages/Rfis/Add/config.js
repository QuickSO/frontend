// src/modules/projects/pages/Rfis/Add/config.js
import { axios } from "../../../../../App";
import { v4 } from "uuid";
import config from "../config";

const floatOrUndefined = (v) => {
  if (v === "" || v === null || v === undefined) return undefined;
  const n = typeof v === "string" ? parseFloat(v) : Number(v);
  return Number.isFinite(n) ? n : undefined;
};

const formatDateOnly = (date) => {
  if (!date) return undefined;
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return undefined;
    return d.toISOString().split("T")[0];
  } catch {
    return undefined;
  }
};

const formatTimeOnly = (dateTime) => {
  if (!dateTime) return undefined;
  try {
    const d = new Date(dateTime);
    if (isNaN(d.getTime())) return undefined;
    return d.toISOString().split("T")[1].slice(0, 12);
  } catch {
    return undefined;
  }
};

const compact = (obj) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));

// ---- SUPER ROBUST MEDIA ID EXTRACTOR ----
const extractMediaIds = (list = []) =>
  (Array.isArray(list) ? list : [])
    .map((f) => {
      // Existing media from Strapi (Edit case)
      if (f?.id) return f.id;

      // Try all possible response spots
      const resp =
        f?.response ||
        f?.originFileObj?.response ||
        null;

      if (!resp) return null;

      // Case 1: plain array: [ { id, ... } ]
      if (Array.isArray(resp)) {
        const first = resp[0];
        if (!first) return null;
        if (first.id) return first.id;
        if (first.data?.id) return first.data.id;
        return null;
      }

      // Case 2: resp.id
      if (resp.id) return resp.id;

      // Case 3: resp.data is array: { data: [ { id } ] }
      if (Array.isArray(resp.data)) {
        const first = resp.data[0];
        if (!first) return null;
        if (first.id) return first.id;
        if (first.data?.id) return first.data.id;
        return null;
      }

      // Case 4: resp.data is object: { data: { id } }
      if (resp.data?.id) return resp.data.id;

      return null;
    })
    .filter(Boolean);

export const makeConfig = ({ navigate /*, auth*/ }) => ({
  id: `${config?.slugs?.plural}-add`,
  title: `Add New ${config?.entityNames?.singular}`,
  pageTitle: `Add New ${config?.entityNames?.singular}`,
  breadcrumbs: [
    { path: "/quick-projects/dashboard", title: "Home" },
    {
      path: `/quick-projects/${config?.slugs?.plural}`,
      title: config?.entityNames?.plural,
    },
    { path: "", title: `Add New ${config?.entityNames?.singular}` },
  ],
  components: [
    {
      span: 12,
      component: "input",
      label: "RFI Number",
      name: "rfi_number",
      placeholder: "RFI Number",
    },
    {
      span: 12,
      component: "select",
      label: "Project",
      name: "project",
      placeholder: "Select project",
      required: true,
      rules: [{ required: true, message: "Project is required!" }],
    },
    {
      span: 24,
      component: "input",
      label: "Description of work",
      name: "work_desc",
      placeholder: "Description of work",
    },
    {
      span: 12,
      component: "select",
      label: "Description of task",
      name: "task_description",
      placeholder: "Select the description of task",
    },
    {
      span: 12,
      component: "date",
      label: "Inspection Date",
      name: "inspection_date",
      required: true,
      placeholder: "Select Inspection date",
      rules: [{ required: true, message: "Inspection date is required!" }],
    },
    {
      span: 12,
      component: "date",
      label: "Submission Date",
      name: "submission_date",
      required: true,
      placeholder: "Select Submission",
      rules: [{ required: true, message: "Submission date is required!" }],
    },
    {
      span: 12,
      component: "input",
      label: "Structure ID",
      name: "structure_id",
      placeholder: "Structure ID",
    },
    {
      span: 12,
      component: "input",
      label: "Contractor name",
      name: "company_name",
      placeholder: "J Kumar Infraprojects Pvt Ltd",
      defaultValue: "J Kumar Infraprojects Pvt Ltd",
      disabled: true,
    },
    {
      span: 12,
      component: "input",
      label: "Type",
      name: "type",
      placeholder: "BVI/NSP",
      defaultValue: "BVI/NSP",
      disabled: true,
    },
    {
      span: 12,
      component: "input",
      label: "Chainage From",
      name: "chainage_from",
      placeholder: "5.2",
    },
    {
      span: 12,
      component: "input",
      label: "Chainage To",
      name: "chainage_to",
      placeholder: "6.2",
    },
    {
      span: 12,
      component: "time",
      label: "Inspection Time",
      name: "inspection_time",
      placeholder: "13:00",
    },
    {
      span: 12,
      component: "input",
      label: "Length",
      name: "length",
      placeholder: "2",
    },
    {
      span: 12,
      component: "input",
      label: "Side",
      name: "side",
      placeholder: "Right",
    },
    {
      span: 12,
      component: "uploader",
      label: "Upload",
      name: "drawing_rfi",
      placeholder: "Upload",
      multiple: true,
    },
    {
      span: 24,
      component: "editor",
      label: "Remarks",
      name: "remarks",
      placeholder: "Enter Remarks",
      rows: 10,
    },

    // FIRST approver (current assignee)
    {
      span: 12,
      component: "select",
      label: "Assigned to (Approver 1)",
      name: "assigned_to",
      placeholder: "Select the first approver",
      required: true,
      rules: [{ required: true, message: "Please select the first approver" }],
    },
  ],

  actions: {
    onBack: () => navigate(`/quick-projects/${config?.slugs?.plural}`),
    onFinish: async (values) => {
      try {
        // Debug: see what the form is giving you
        console.log("ADD RFI - raw drawing_rfi:", values?.drawing_rfi);

        const mediaIds = extractMediaIds(values?.drawing_rfi);
        console.log("ADD RFI - extracted media IDs:", mediaIds);

        const payload = compact({
          uid: v4(),
          project: values?.project,
          task_description: values?.task_description,
          assigned_to: values?.assigned_to, // first approver
          rfi_number: values?.rfi_number || undefined,
          work_desc: values?.work_desc || undefined,
          structure_id: values?.structure_id || undefined,
          company_name: "J Kumar Infraprojects Pvt Ltd",
          type: "BVI/NSP",
          side: values?.side || undefined,
          remarks: values?.remarks || undefined,
          chainage_from: floatOrUndefined(values?.chainage_from),
          chainage_to: floatOrUndefined(values?.chainage_to),
          length: floatOrUndefined(values?.length),
          inspection_date: formatDateOnly(values?.inspection_date),
          submission_date: formatDateOnly(values?.submission_date),
          inspection_time: formatTimeOnly(values?.inspection_time),

          // IMPORTANT: send only IDs
          drawing_rfi: mediaIds && mediaIds.length ? mediaIds : undefined,

          // approvals bootstrap
          stage1_approval: "PENDING",
          stage2_approval: "PENDING",
          approval_workflow: "PENDING_STAGE_1",
        });

        console.log("ADD RFI - payload sent to Strapi:", payload);

        const res = await axios.post(`/${config?.slugs?.plural}`, {
          data: payload,
        });
        if (res?.data) {
          return {
            success: true,
            message: `Add new ${config?.entityNames?.singular?.toLowerCase()} successfully!`,
          };
        }
        throw new Error("Unexpected response");
      } catch (err) {
        const msg =
          err?.response?.data?.error?.message ||
          err?.response?.data?.message ||
          err?.message ||
          `Add new ${config?.entityNames?.singular?.toLowerCase()} failed!`;
        return { success: false, message: msg };
      }
    },
  },
});
