import { axios } from "../../../../../App";
import { v4 } from "uuid";
import config from "../config";

export const makeConfig = ({ navigate, auth }) => ({
  id: `${config?.slugs?.plural}-add`,
  title: `Add New ${config?.entityNames?.singular}`,
  pageTitle: `Add New ${config?.entityNames?.singular}`,
  breadcrumbs: [
    {
      path: "/quick-setup",
      title: "Home",
    },
    {
      path: `/quick-setup/${config?.slugs?.plural}`,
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
      component: "input",
      label: "Qualification No",
      name: "qualification_no",
      required: true,
      placeholder: "Enter qualification no",
      rules: [
        {
          required: true,
          message: "Qualification no is required!",
        },
      ],
    },
    {
      span: 12,
      component: "select",
      label: "Employee",
      name: "employee",
      placeholder: "Select employee",
      required: true,
      rules: [
        {
          required: true,
          message: "Employee is required!",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "Degree",
      name: "degree",
      required: true,
      placeholder: "Enter degree",
      rules: [
        {
          required: true,
          message: "Degree is required!",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "Course",
      name: "course",
      required: true,
      placeholder: "Enter course",
      rules: [
        {
          required: true,
          message: "Course is required!",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "University",
      name: "university",
      required: true,
      placeholder: "Enter university",
      rules: [
        {
          required: true,
          message: "University is required!",
        },
      ],
    },
    {
      span: 12,
      component: "select",
      label: "Passing",
      name: "passing",
      placeholder: "Select year",
      required: true,
      rules: [
        {
          required: true,
          message: "Passing is required!",
        },
      ],
    },
    {
      span: 12,
      component: "uploader",
      label: "Front Side",
      name: "front_side",
      placeholder: "Upload front side",
    },
    {
      span: 24,
      component: "editor",
      label: "Description",
      name: "description",
      placeholder: "Enter description",
      rows: 5,
    },
    {
      span: 24,
      component: "input",
      type: "hidden",
      name: "front_side",
    },
  ],
  actions: {
    onBack: () => navigate(`/quick-setup/${config?.slugs?.plural}`),
    onFinish: async (values) => {
      try {
        const response = await axios.post(`/${config?.slugs?.plural}`, {
          data: {
            ...values,
            uid: v4(),
            front_side: values?.front_side !== "" ? values?.front_side : null,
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
