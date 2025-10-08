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
      component: "input",
      label: "Project Issue",
      name: "project_issue",
      required: true,
      placeholder: "Enter project issue",
      rules: [
        {
          required: true,
          message: "Project issue is required!",
        },
      ],
    },
    {
      span: 24,
      component: "editor",
      label: "Risk",
      name: "risk",
      placeholder: "Enter risk",
      rows: 5,
    },
    {
      span: 24,
      component: "editor",
      label: "Mitigation",
      name: "mitigation",
      placeholder: "Enter mitigation",
      rows: 5,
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
