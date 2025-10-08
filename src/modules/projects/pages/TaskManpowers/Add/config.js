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
      span: 12,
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
      component: "input",
      label: "Number of Manpower",
      name: "labour",
      required: true,
      placeholder: "Enter Number of Manpower",
      // I want to add only numerical values with out using component number
      rules: [
        {
          required: true,
          message: "Number of Manpower is required!",
        },
        {
          pattern: new RegExp("^[0-9]*$"),
          message: "Only numbers are allowed!",
        },
      ],
    },
    {
      span: 12,
      component: "select",
      label: "Manpower Type",
      name: "manpower_type",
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
      component: "select",
      label: "Work Hours",
      name: "work_hour",
      placeholder: "Select Work Hours",
      required: true,
      rules: [
        {
          required: true,
          message: "Work Hours is required!",
        },
      ],
    },
    {
      span: 12,
      component: "number",
      label: "Overtime Hours",
      name: "overtime_hour",
      required: true,
      placeholder: "Enter Overtime Hours",
      // I want to add only numerical values with out using component number
      rules: [
        {
          required: true,
          message: "Overtime Hours is required!",
        },
      ],
    },
    {
      span: 12,
      component: "uploader",
      label: "Attachment",
      name: "attachment",
      placeholder: "Upload attachment",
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
    onFinish: async (values) => {
      try {
        const response = await axios.post(`/${config?.slugs?.plural}`, {
          data: {
            ...values,
            uid: v4(),
            // creator: auth?.user?.id,
            attachment: values?.attachment || null,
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
