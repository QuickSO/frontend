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
      span: 12,
      component: "input",
      label: "Name",
      name: "name",
      required: true,
      placeholder: "Enter name",
      rules: [
        {
          required: true,
          message: "Name is required!",
        },
      ],
    },
    {
      span: 12,
      component: "select",
      label: "Manpower Type",
      name: "type",
      placeholder: "Select manpower type",
      required: true,
      rules: [
        {
          required: true,
          message: "Manpower type is required!",
        },
      ],
    },
    {
      span: 12,
      component: "number",
      label: "Cost per Hour",
      name: "cost_per_day",
      required: true,
      placeholder: "Enter Cost per Hour",
      rules: [
        {
          required: true,
          message: "Cost per Hour required!",
        },
      ],
    },
    {
      span: 12,
      component: "number",
      label: "Overtime Cost",
      name: "overtime_cost",
      required: true,
      placeholder: "Enter Overtime Cost",
      // I want to add only numerical values with out using component number
      rules: [
        {
          required: true,
          message: "Overtime Cost is required!",
        },
      ],
    },
    {
      span: 24,
      component: "editor",
      label: "Description",
      name: "description",
      placeholder: "Enter description",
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
