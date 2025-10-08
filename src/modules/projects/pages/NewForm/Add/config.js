import { axios } from "../../../../../App";
import { v4 } from "uuid";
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
      component: "input",
      label: "Task Code",
      name: "task_code",
      placeholder: "Enter Task Code",
      required: true,
      rules: [{ required: true, message: "Task code is required!" }],
    },
    {
      span: 12,
      component: "input",
      label: "Contract Short Name",
      name: "contract_short_name",
      placeholder: "Enter Contract Short Name",
      required: true,
      rules: [{ required: true, message: "Contract short name is required!" }],
    },
    {
      span: 12,
      component: "input",
      label: "Structure Type",
      name: "structure_type_fk",
      placeholder: "Enter Structure Type (e.g., Major bridge)",
    },
    {
      span: 12,
      component: "input",
      label: "Structure",
      name: "structure",
      placeholder: "Enter Structure (e.g., Slab)",
    },
    {
      span: 12,
      component: "input",
      label: "Component",
      name: "component",
      placeholder: "Enter Component (e.g., P4)",
    },
    {
      span: 12,
      component: "input",
      label: "Component ID",
      name: "component_id",
      placeholder: "Enter Component ID (e.g., Pier 4)",
    },
    {
      span: 12,
      component: "input",
      label: "Activity Name",
      name: "activity_name",
      placeholder: "Enter Activity Name (e.g., Casting of Pier)",
      required: true,
      rules: [{ required: true, message: "Activity name is required!" }],
    },
    {
      span: 12,
      component: "input",
      label: "Weightages",
      name: "weightages",
      placeholder: "Enter Weightages",
      required: true,
      rules: [{ required: true, message: "Weightages is required!" }],
    },
    { span: 12, component: "select", label: "Unit", name: "unit", required: true },
    {
      span: 12,
      component: "input",
      label: "Scope (%)",
      name: "scope",
      placeholder: "Enter Scope (0 - 100)",
      required: true,
      addonAfter: "%",
      rules: [{ required: true, message: "Scope is required!" }],
    },
    {
      span: 12,
      component: "input",
      label: "Completed (%)",
      name: "completed",
      placeholder: "Enter Completed (0 - 100)",
      required: true,
      addonAfter: "%",
      rules: [{ required: true, message: "Completed value is required!" }],
    },
    {
      span: 12,
      component: "date",
      label: "BL Project Start",
      name: "bl_project_start",
      placeholder: "Select Project Start Date",
      required: true,
      rules: [{ required: true, message: "Start date is required!" }],
    },
    {
      span: 12,
      component: "date",
      label: "BL Project Finish",
      name: "bl_project_finish",
      placeholder: "Select Project Finish Date",
      required: true,
      rules: [{ required: true, message: "Finish date is required!" }],
    },
  ],

  actions: {
    onBack: () => navigate(`/quick-projects/${config?.slugs?.plural}`),
    onFinish: async (values) => {
      try {
        const payload = {
          ...values,
          uid: v4(),
          scope: Number(values.scope) || 0,
          completed: Number(values.completed) || 0,
          weightages: Number(values.weightages) || 0,
          bl_project_start: formatDateOnly(values.bl_project_start),
          bl_project_finish: formatDateOnly(values.bl_project_finish),
        };

        const response = await axios.post(`/${config?.slugs?.plural}`, {
          data: payload,
        });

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

const formatDateOnly = (date) => {
  if (!date) return null;
  return new Date(date).toISOString().split("T")[0];
};
