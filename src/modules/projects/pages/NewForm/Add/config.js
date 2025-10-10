import { axios } from "../../../../../App";
import { v4 } from "uuid";
import dayjs from "dayjs";
import config from "../config";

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
    {
      span: 12,
      component: "select",
      label: "Project",
      name: "project",
      placeholder: "Select project",
      required: false,
    },

    // I keep the Task relation as the activity selector
    {
      span: 12,
      component: "select",
      label: "Activity Name",
      name: "task", // relation id
      placeholder: "Select task",
      required: false,
    },

    // I add a hidden field to carry the task name because your API expects activity_name
    {
      span: 0,
      component: "input",
      name: "activity_name",
      hidden: true,
      required: false,
    },

    // I show the task id as "Task Code" (UI helper). API still expects task_code, so I will send it.
    {
      span: 12,
      component: "input",
      label: "Task Code",
      name: "task_code",
      placeholder: "Auto-filled from selected task",
      disabled: true,
      required: false,
    },

    {
      span: 12,
      component: "input",
      label: "Contract Short Name",
      name: "contract_short_name",
      placeholder: "Enter Contract Short Name",
      required: false,
    },
    {
      span: 12,
      component: "input",
      label: "Structure Type",
      name: "structure_type_fk",
      placeholder: "Enter Structure Type (e.g., Major bridge)",
      required: false,
    },
    {
      span: 12,
      component: "input",
      label: "Structure",
      name: "structure",
      placeholder: "Enter Structure (e.g., Slab)",
      required: false,
    },
    {
      span: 12,
      component: "input",
      label: "Component",
      name: "component",
      placeholder: "Enter Component (e.g., P4)",
      required: false,
    },
    {
      span: 12,
      component: "input",
      label: "Component ID",
      name: "component_id",
      placeholder: "Enter Component ID (e.g., Pier 4)",
      required: false,
    },
    {
      span: 12,
      component: "input",
      label: "Weightages",
      name: "weightages",
      placeholder: "Enter Weightages",
      required: false,
    },
    { span: 12, component: "select", label: "Unit", name: "unit", required: false },
    {
      span: 12,
      component: "input",
      label: "Scope (%)",
      name: "scope",
      placeholder: "Enter Scope (0 - 100)",
      addonAfter: "%",
      required: false,
    },
    {
      span: 12,
      component: "input",
      label: "Completed (%)",
      name: "completed",
      placeholder: "Enter Completed (0 - 100)",
      addonAfter: "%",
      required: false,
    },
    {
      span: 12,
      component: "date",
      label: "BL Project Start",
      name: "bl_project_start",
      placeholder: "Auto-filled from task start date",
      required: false,
    },
    {
      span: 12,
      component: "date",
      label: "BL Project Finish",
      name: "bl_project_finish",
      placeholder: "Auto-filled from task end date",
      required: false,
    },
  ],

  actions: {
    onBack: () => navigate(`/quick-projects/${config?.slugs?.plural}`),
    onFinish: async (values) => {
      try {
        // I never let NaN leak into the payload
        const numOrUndefined = (v) => {
          if (v === "" || v === null || v === undefined) return undefined;
          const n = Number(v);
          return Number.isFinite(n) ? n : undefined;
        };

        // I make sure fields your API expects are always defined (avoid "must be defined")
        const task_code = values?.task_code != null ? String(values.task_code) : "";
        const activity_name = values?.activity_name != null ? String(values.activity_name) : "";

        const payload = {
          // primitives
          contract_short_name: values?.contract_short_name ?? undefined,
          structure_type_fk: values?.structure_type_fk ?? undefined,
          structure: values?.structure ?? undefined,
          component: values?.component ?? undefined,
          component_id: values?.component_id ?? undefined,
          unit: values?.unit ?? undefined,

          // numbers (omit if empty)
          weightages: numOrUndefined(values?.weightages),
          scope: numOrUndefined(values?.scope),
          completed: numOrUndefined(values?.completed),

          // dates (string YYYY-MM-DD or omit)
          bl_project_start: formatDateOnly(values?.bl_project_start),
          bl_project_finish: formatDateOnly(values?.bl_project_finish),

          // relations (ids or omit)
          project: values?.project ?? undefined,
          task: values?.task ?? undefined,

          // backend-required mirrors
          task_code,
          activity_name,

          // uid
          uid: v4(),
        };

        // I drop undefined keys so Strapi doesn't validate them as NaN/invalid
        Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

        const response = await axios.post(`/${config?.slugs?.plural}`, { data: payload });

        if (response?.data) {
          return {
            success: true,
            message: `Added new ${config?.entityNames?.singular?.toLowerCase()} successfully!`,
          };
        }

        throw new Error();
      } catch (error) {
        return {
          success: false,
          message: `Failed to add ${config?.entityNames?.singular?.toLowerCase()}.`,
        };
      }
    },
  },
});

const formatDateOnly = (val) => {
  // I return 'YYYY-MM-DD' or undefined to avoid invalid values
  if (!val) return undefined;
  const d = dayjs(val);
  return d.isValid() ? d.format("YYYY-MM-DD") : undefined;
};
