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
      span: 21,
      component: "select",
      label: "Project",
      name: "project",
      placeholder: "Select project",
      required: true,
      rules: [
        {
          required: true,
          message: "Project is required!",
        },
      ],
    },
    {
      span: 3,
      component: "input",
      label: "Color",
      name: "color",
      required: true,
      placeholder: "Enter color",
      type: "color",
      rules: [
        {
          required: true,
          message: "Color is required!",
        },
      ],
    },
    {
      span: 12,
      component: "select",
      label: "Resource Type",
      name: "resource_type",
      placeholder: "Select resource type",
      required: true,
      rules: [
        {
          required: true,
          message: "Resource type is required!",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "Email",
      name: "email",
      required: true,
      placeholder: "Enter email",
      rules: [
        {
          required: true,
          message: "Email is required!",
        },
      ],
    },
    {
      span: 12,
      component: "date",
      label: "Start Date",
      name: "start_date",
      required: true,
      placeholder: "Select start date",
      rules: [
        {
          required: true,
          message: "Start date is required!",
        },
      ],
    },
    {
      span: 12,
      component: "date",
      label: "End Date",
      name: "end_date",
      required: true,
      placeholder: "Select end date",
      rules: [
        {
          required: true,
          message: "End date is required!",
        },
      ],
    },
    {
      span: 24,
      component: "editor",
      label: "Notes",
      name: "notes",
      placeholder: "Enter notes",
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
