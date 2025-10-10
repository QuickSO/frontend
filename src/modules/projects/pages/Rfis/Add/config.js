// src/modules/projects/pages/RFIs/Add/config.js
// FPV: This is a drop-in, I only added safe parsers & compact before POST.

import { axios } from "../../../../../App";
import { v4 } from "uuid";
import config from "../config";

// FPV: helpers to keep Strapi happy
const floatOrUndefined = (v) => {
  if (v === "" || v === null || v === undefined) return undefined;
  // allow "5.2Km" typed by users -> parseFloat gives 5.2
  const n = typeof v === "string" ? parseFloat(v) : Number(v);
  return Number.isFinite(n) ? n : undefined;
};

const formatDateOnly = (date) => {
  if (!date) return undefined; // FPV: undefined instead of null/"" so we can drop it
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return undefined;
    return d.toISOString().split("T")[0]; // "YYYY-MM-DD"
  } catch {
    return undefined;
  }
};

const formatTimeOnly = (dateTime) => {
  if (!dateTime) return undefined; // FPV: same idea
  try {
    const d = new Date(dateTime);
    if (isNaN(d.getTime())) return undefined;
    // "HH:mm:ss.SSS"
    return d.toISOString().split("T")[1].slice(0, 12);
  } catch {
    return undefined;
  }
};

// FPV: remove undefined keys so Strapi won't validate them at all
const compact = (obj) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));

export const makeConfig = ({ navigate, auth }) => ({
  id: `${config?.slugs?.plural}-add`,
  title: `Add New ${config?.entityNames?.singular}`,
  pageTitle: `Add New ${config?.entityNames?.singular}`,
  breadcrumbs: [
    { path: "/quick-projects/dashboard", title: "Home" },
    { path: `/quick-projects/${config?.slugs?.plural}`, title: config?.entityNames?.plural },
    { path: "", title: `Add New ${config?.entityNames?.singular}` },
  ],
  components: [
    // FPV: your original fields preserved 1:1
    { span: 12, component: "input", label: "RFI Number", name: "rfi_number", placeholder: "RFI Mumber" },
    {
      span: 12, component: "select", label: "Project", name: "project", placeholder: "Select project",
      required: true, rules: [{ required: true, message: "Project is required!" }],
    },
    { span: 24, component: "input", label: "Description of work", name: "work_desc", placeholder: "Description of work" },
    { span: 12, component: "select", label: "Description of task", name: "task_description", placeholder: "Select the description of task" },
    {
      span: 12, component: "date", label: "Inspection Date", name: "inspection_date",
      required: true, placeholder: "Select Inspection date",
      rules: [{ required: true, message: "Inspection date is required!" }],
    },
    {
      span: 12, component: "date", label: "Submission Date", name: "submission_date",
      required: true, placeholder: "Select Submission",
      rules: [{ required: true, message: "Submission date is required!" }],
    },
    { span: 12, component: "input", label: "Structure ID", name: "structure_id", placeholder: "Structure ID" },
    {
      span: 12, component: "input", label: "Contractor name", name: "company_name",
      placeholder: "J Kumar Infraprojects Pvt Ltd", defaultValue: "J Kumar Infraprojects Pvt Ltd", disabled: true,
    },
    {
      span: 12, component: "input", label: "Type", name: "type",
      placeholder: "BVI/NSP", defaultValue: "BVI/NSP", disabled: true,
    },
    // { span: 12, component: "select", label: "Verified By", name: "verified_by", placeholder: "Verified_by" },
    { span: 12, component: "input", label: "Chainage From", name: "chainage_from", placeholder: "5.2" },
    { span: 12, component: "input", label: "Chainage To", name: "chainage_to", placeholder: "6.2" },
    { span: 12, component: "time", label: "Inspection Time", name: "inspection_time", placeholder: "13:00" },
    { span: 12, component: "input", label: "Length", name: "length", placeholder: "2" },
    { span: 12, component: "input", label: "Side", name: "side", placeholder: "Right" },
    {
      span: 12, component: "uploader", label: "Upload", name: "drawing_rfi",
      placeholder: "Upload", multiple: true,
    },
    {
      span: 24, component: "editor", label: "Remarks", name: "remarks",
      placeholder: "Enter Remarks", rows: 10,
    },
    { span: 12, component: "select", label: "Assigned to", name: "assigned_to", placeholder: "Assigned To" },
  ],

  actions: {
    onBack: () => navigate(`/quick-projects/${config?.slugs?.plural}`),
    onFinish: async (values) => {
      try {
        // FPV: build a clean payload
        const payload = compact({
          uid: v4(),

          // relations / ids (omit if empty)
          project: values?.project,
          task_description: values?.task_description,
          assigned_to: values?.assigned_to,
          // verified_by: values?.verified_by, // uncomment if used

          // strings (omit if empty)
          rfi_number: values?.rfi_number || undefined,
          work_desc: values?.work_desc || undefined,
          structure_id: values?.structure_id || undefined,
          company_name: "J Kumar Infraprojects Pvt Ltd", // FPV: your defaults preserved
          type: "BVI/NSP",
          side: values?.side || undefined,
          remarks: values?.remarks || undefined,

          // numbers (omit if empty -> no NaN)
          chainage_from: floatOrUndefined(values?.chainage_from),
          chainage_to: floatOrUndefined(values?.chainage_to),
          length: floatOrUndefined(values?.length),

          // date/time
          inspection_date: formatDateOnly(values?.inspection_date),
          submission_date: formatDateOnly(values?.submission_date),
          inspection_time: formatTimeOnly(values?.inspection_time),

          // media
          drawing_rfi: values?.drawing_rfi ? values.drawing_rfi : undefined,
        });

        const res = await axios.post(`/${config?.slugs?.plural}`, { data: payload });

        if (res?.data) {
          return {
            success: true,
            message: `Add new ${config?.entityNames?.singular?.toLowerCase()} successfully!`,
          };
        }
        throw new Error("Unexpected response");
      } catch (err) {
        // FPV: surface Strapi validation if available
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
