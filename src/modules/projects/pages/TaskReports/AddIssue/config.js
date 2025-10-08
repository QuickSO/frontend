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
