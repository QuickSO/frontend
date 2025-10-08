import { axios } from "../../../../../App";
import { v4 } from "uuid";
import config from "../config";

export const makeConfig = ({ navigate, auth }) => ({
  id: `${config?.slugs?.plural}-add`,
  title: `Add New ${config?.entityNames?.singular}`,
  pageTitle: `Add New ${config?.entityNames?.singular}`,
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
      title: `Add New ${config?.entityNames?.singular}`,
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
    onFinish: async (values) => {
      try {
        const response = await axios.post(`/${config?.slugs?.plural}`, {
          data: {
            ...values,
            uid: v4(),
            // creator: auth?.user?.id,
          },
        });

        if (response?.data) {
          return {
            success: true,
            message: `Add new ${config?.entityNames?.singular?.toLowerCase()} successfully!`,
          };
        }

        throw new Error();
      } catch (error) {
        return {
          success: false,
          message: `Add new ${config?.entityNames?.singular?.toLowerCase()} failed!`,
        };
      }
    },
  },
});
