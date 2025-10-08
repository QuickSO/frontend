import { axios } from "../../../../../App";
import config from "../config";

export const makeConfig = ({ navigate }) => ({
  id: `${config?.plural}-edit`,
  title: `Edit ${config?.entityNames?.singular}`,
  pageTitle: `Edit ${config?.entityNames?.singular}`,
  breadcrumbs: [
    {
      path: "/quick-projects/dashboard",
      title: "Home",
    },
    {
      path: `/quick-projects/${config?.slugs?.plural}`,
      title: config?.entityNames?.plural,
    },
    {
      path: "",
      title: `Edit ${config?.entityNames?.singular}`,
    },
  ],
  components: [
    {
      span: 24,
      component: "select",
      label: "Task",
      name: "task",
      placeholder: "Select task",
      required: true,
      rules: [
        {
          required: true,
          message: "Task is required!",
        },
      ],
    },
    {
      span: 12,
      component: "number",
      label: "Percentage of Completion",
      name: "completion_percentage",
      placeholder: "Enter percentage",
      min: 0,
      max: 100,
      required: true,
      rules: [
        {
          required: true,
          message: "Target date is required!",
        },
      ],
    },
    {
      span: 12,
      component: "select",
      label: "Completed",
      name: "completed",
      placeholder: "Select completed",
      required: true,
      rules: [
        {
          required: true,
          message: "Completed is required!",
        },
      ],
    },
    {
      span: 12,
      component: "date",
      label: "Target Date",
      name: "target_date",
      required: true,
      placeholder: "Select target date",
      rules: [
        {
          required: true,
          message: "Target date is required!",
        },
      ],
    },
    {
      span: 12,
      component: "date",
      label: "Finished Date",
      name: "finished_date",
      required: true,
      placeholder: "Select finished date",
      rules: [
        {
          required: true,
          message: "Finished date is required!",
        },
      ],
    },
    {
      span: 24,
      component: "editor",
      label: "Details",
      name: "details",
      placeholder: "Enter details",
      rows: 5,
    },
  ],
  actions: {
    onBack: () => navigate(`/quick-projects/${config?.slugs?.plural}`),
    onFinish: async (values, data) => {
      try {
        const response = await axios.put(
          `/${config?.slugs?.plural}/${data?.id}`,
          {
            data: values,
          }
        );

        if (response?.data) {
          return {
            success: true,
            message: `Edit ${config?.entityNames?.singular?.toLowerCase()} successfully!`,
          };
        }

        throw new Error();
      } catch (error) {
        return {
          success: false,
          message: error?.response?.data?.error?.message,
        };
      }
    },
  },
  ...config,
});
