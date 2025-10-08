import { axios } from "../../../../../App";
import config from "../config";

const formatDateOnly = (d) => {
  if (!d) return null;
  if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}/.test(d)) return d.slice(0, 10);
  return new Date(d).toISOString().split("T")[0];
};

export const makeConfig = ({ navigate, auth, defaults = {}, recordId }) => ({
  id: `${config.slugs.plural}-edit`,
  title: `Edit ${config.entityNames.singular}`,
  pageTitle: `Edit ${config.entityNames.singular}`,
  breadcrumbs: [
    { path: "/quick-projects/dashboard", title: "Home" },
    { path: `/quick-projects/${config.slugs.plural}`, title: config.entityNames.plural },
    { path: "", title: `Edit ${config.entityNames.singular}` },
  ],

  components: [
    {
      span: 12, component: "input", label: "Task Code", name: "task_code",
      required: true, rules: [{ required: true, message: "Task code is required!" }],
      placeholder: "e.g., BR-66-SP2-P4-CH3500", defaultValue: defaults.task_code
    },
    {
      span: 12, component: "input", label: "Contract", name: "contract_short_name",
      required: true, rules: [{ required: true, message: "Contract is required!" }],
      placeholder: "e.g., 66 - LOT I (Bridge-Borivali to Virar)", defaultValue: defaults.contract_short_name
    },
    {
      span: 12, component: "input", label: "Structure Type", name: "structure_type_fk",
      required: true, rules: [{ required: true, message: "Structure Type is required!" }],
      placeholder: "e.g., Major bridge", defaultValue: defaults.structure_type_fk
    },
    {
      span: 12, component: "input", label: "Structure", name: "structure",
      required: true, rules: [{ required: true, message: "Structure is required!" }],
      placeholder: "e.g., slab", defaultValue: defaults.structure
    },
    {
      span: 12, component: "input", label: "Component", name: "component",
      required: true, rules: [{ required: true, message: "Component is required!" }],
      placeholder: "e.g., P4", defaultValue: defaults.component
    },
    {
      span: 12, component: "input", label: "Component ID", name: "component_id",
      required: true, rules: [{ required: true, message: "Component ID is required!" }],
      placeholder: "e.g., Pier 4", defaultValue: defaults.component_id
    },
    {
      span: 24, component: "input", label: "Activity Name", name: "activity_name",
      required: true, rules: [{ required: true, message: "Activity Name is required!" }],
      placeholder: "e.g., casting of pier", defaultValue: defaults.activity_name
    },
    {
      span: 12, component: "number", label: "Weightages", name: "weightages",
      required: true, rules: [{ required: true, message: "Weightages is required!" }],
      min: 0, placeholder: "Enter Weightages", defaultValue: defaults.weightages
    },
    {
      span: 12, component: "select", label: "Unit", name: "unit",
      required: true, rules: [{ required: true, message: "Unit is required!" }],
      placeholder: "Select Unit", defaultValue: defaults.unit
    },
    {
      span: 12, component: "number", label: "Scope (%)", name: "scope",
      required: true, rules: [{ required: true, message: "Scope is required!" }],
      min: 0, max: 100, placeholder: "Enter Scope (0 - 100)", defaultValue: defaults.scope
    },
    {
      span: 12, component: "number", label: "Completed (%)", name: "completed",
      required: true, rules: [{ required: true, message: "Completed is required!" }],
      min: 0, max: 100, placeholder: "Enter Completed (0 - 100)", defaultValue: defaults.completed
    },
    {
      span: 12, component: "date", label: "BL Project Start", name: "bl_project_start",
      required: true, rules: [{ required: true, message: "Start date is required!" }],
      placeholder: "Select Project Start", defaultValue: defaults.bl_project_start
    },
    {
      span: 12, component: "date", label: "BL Project Finish", name: "bl_project_finish",
      required: true, rules: [{ required: true, message: "Finish date is required!" }],
      placeholder: "Select Project Finish", defaultValue: defaults.bl_project_finish
    },
  ],

  actions: {
    onBack: () => navigate(`/quick-projects/${config.slugs.plural}`),

    onFinish: async (values) => {
      try {
        if (values?.bl_project_start && values?.bl_project_finish &&
            new Date(values.bl_project_finish) < new Date(values.bl_project_start)) {
          return { success: false, message: "BL Project Finish cannot be earlier than Start." };
        }

        const payload = {
          ...values,
          weightages: values?.weightages != null ? Number(values.weightages) : null,
          scope:      values?.scope      != null ? Number(values.scope)      : null,
          completed:  values?.completed  != null ? Number(values.completed)  : null,
          bl_project_start:  formatDateOnly(values?.bl_project_start),
          bl_project_finish: formatDateOnly(values?.bl_project_finish),
        };

        await axios.put(`/${config.slugs.plural}/${recordId}`, { data: payload });

        return { success: true, message: `Updated ${config.entityNames.singular} successfully!` };
      } catch {
        return { success: false, message: `Failed to update ${config.entityNames.singular}.` };
      }
    },
  },
});
