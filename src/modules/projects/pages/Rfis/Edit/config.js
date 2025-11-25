// src/modules/projects/pages/Rfis/Edit/config.js
import { axios } from "../../../../../App";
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

// ---- same robust helper here ----
const extractMediaIds = (list = []) =>
  (Array.isArray(list) ? list : [])
    .map((f) => {
      if (f?.id) return f.id;
      const resp = f?.response || f?.originFileObj?.response || null;

      if (!resp) return null;

      if (Array.isArray(resp)) {
        const first = resp[0];
        if (!first) return null;
        if (first.id) return first.id;
        if (first.data?.id) return first.data.id;
        return null;
      }

      if (resp.id) return resp.id;

      if (Array.isArray(resp.data)) {
        const first = resp.data[0];
        if (!first) return null;
        if (first.id) return first.id;
        if (first.data?.id) return first.data.id;
        return null;
      }

      if (resp.data?.id) return resp.data.id;

      return null;
    })
    .filter(Boolean);

export const makeConfig = ({ navigate /*, auth*/ }) => ({
  id: `${config?.slugs?.plural}-edit`,
  title: `Edit ${config?.entityNames?.singular}`,
  pageTitle: `Edit ${config?.entityNames?.singular}`,
  breadcrumbs: [
    { path: "/quick-projects/dashboard", title: "Home" },
    {
      path: `/quick-projects/${config?.slugs?.plural}`,
      title: config?.entityNames?.plural,
    },
    { path: "", title: `Edit ${config?.entityNames?.singular}` },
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

    {
      span: 12,
      component: "select",
      label: "Assigned to (current approver)",
      name: "assigned_to",
      placeholder: "Assigned To",
      disabled: true,
    },

    {
      span: 18,
      component: "editor",
      label: "Approver 1 Remark",
      name: "approver1_comment",
      placeholder: "Approver 1 remark",
      rows: 6,
    },
    {
      span: 18,
      component: "editor",
      label: "Approver 2 Remark",
      name: "approver2_comment",
      placeholder: "Approver 2 remark",
      rows: 6,
    },
  ],

  actions: {
    onBack: () => navigate(`/quick-projects/${config?.slugs?.plural}`),
    onFinish: async (values, current) => {
      try {
        const id = current?.id;
        if (!id) throw new Error("Missing record id");

        console.log("EDIT RFI - raw drawing_rfi:", values?.drawing_rfi);
        const mediaIds = extractMediaIds(values?.drawing_rfi);
        console.log("EDIT RFI - extracted media IDs:", mediaIds);

        const payload = compact({
          project: values?.project,
          task_description: values?.task_description,
          rfi_number: values?.rfi_number || undefined,
          work_desc: values?.work_desc || undefined,
          structure_id: values?.structure_id || undefined,
          company_name: "J Kumar Infraprojects Pvt Ltd",
          type: "BVI/NSP",
          side: values?.side || undefined,
          remarks: values?.remarks || undefined,

          approver1_comment: values?.approver1_comment || undefined,
          approver2_comment: values?.approver2_comment || undefined,

          chainage_from: floatOrUndefined(values?.chainage_from),
          chainage_to: floatOrUndefined(values?.chainage_to),
          length: floatOrUndefined(values?.length),
          inspection_date: formatDateOnly(values?.inspection_date),
          submission_date: formatDateOnly(values?.submission_date),
          inspection_time: formatTimeOnly(values?.inspection_time),

          drawing_rfi: mediaIds && mediaIds.length ? mediaIds : undefined,
        });

        console.log("EDIT RFI - payload sent to Strapi:", payload);

        await axios.put(`/${config?.slugs?.plural}/${id}`, { data: payload });
        return {
          success: true,
          message: `Update ${config?.entityNames?.singular?.toLowerCase()} successfully!`,
        };
      } catch (error) {
        const msg =
          error?.response?.data?.error?.message ||
          error?.response?.data?.message ||
          error?.message ||
          `Update ${config?.entityNames?.singular?.toLowerCase()} failed!`;
        return { success: false, message: msg };
      }
    },
  },
});
